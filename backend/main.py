"""Sehat Saathi API starter with clinical context and patient history management."""
import json
import os
import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any

from google import genai
from google.genai import types
from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from lab_report import extract_lab_report
from lab_analysis import parse_lab_values
from image_analysis import process_medical_image, is_local_model_available
from clinical_fusion import synthesize_clinical_fusion
from clinical_chat_engine import generate_asha_clinical_reply
from burn_analysis import analyze_burn_image

# Load environment variables from backend/.env
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-flash-lite-latest")

# Initialize Gemini client only when the key exists
gemini_client = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)

def generate_gemini_cascade(
    client: genai.Client,
    contents: Any,
    system_instruction: Optional[str] = None,
    temperature: float = 0.3,
    max_output_tokens: int = 2048,
    thinking_budget: int = 0
) -> tuple[str, str]:
    """
    Attempts to generate content with reliable models that have active API quota.
    Cascades through:
    ['gemini-3.5-flash', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'].
    Uses thinking_budget=0 to ensure 100% of token budget goes to patient response
    without being eaten by background reasoning, preventing mid-sentence truncation.
    Returns (response_text, model_used).
    """
    candidate_models = []
    if GEMINI_MODEL and GEMINI_MODEL not in ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-2.5-flash", "gemini-2.0-flash"]:
        candidate_models.append(GEMINI_MODEL)
    for alt in ["gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]:
        if alt not in candidate_models:
            candidate_models.append(alt)
    if GEMINI_MODEL and GEMINI_MODEL not in candidate_models:
        candidate_models.append(GEMINI_MODEL)

    last_exc = None
    for model_name in candidate_models:
        try:
            config_params = {
                "temperature": temperature,
                "max_output_tokens": max_output_tokens
            }
            if system_instruction:
                config_params["system_instruction"] = system_instruction
            if hasattr(types, "ThinkingConfig"):
                config_params["thinking_config"] = types.ThinkingConfig(thinking_budget=thinking_budget)

            resp = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(**config_params)
            )
            if resp and resp.text:
                return resp.text, model_name
        except Exception as e:
            last_exc = e
            err_str = str(e).lower()
            if "429" in err_str or "resource_exhausted" in err_str or "quota" in err_str or "not_found" in err_str:
                print(f"[GEMINI CASCADE] Model '{model_name}' rate-limited or quota exceeded: {e}. Cascading to next candidate...")
                continue
            else:
                print(f"[GEMINI WARNING] Model '{model_name}' encountered {type(e).__name__}: {e}. Cascading...")
                continue

    raise last_exc or RuntimeError("All candidate Gemini models failed")


app = FastAPI(title="Sehat Saathi API", version="0.2.0")

# Local data store fallback for hackathon reliability
DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DATA_DIR, exist_ok=True)
CASES_FILE = os.path.join(DATA_DIR, "cases.json")

def load_local_cases() -> List[Dict[str, Any]]:
    if not os.path.exists(CASES_FILE):
        return []
    try:
        with open(CASES_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print("Error reading local cases:", e)
        return []

def save_local_case(case_dict: Dict[str, Any]) -> Dict[str, Any]:
    cases = load_local_cases()
    # Replace existing case if matching case_code or id, else prepend
    existing_idx = next(
        (i for i, c in enumerate(cases) if c.get("case_code") == case_dict.get("case_code")),
        None
    )
    if existing_idx is not None:
        cases[existing_idx] = case_dict
    else:
        cases.insert(0, case_dict)
    with open(CASES_FILE, "w", encoding="utf-8") as f:
        json.dump(cases, f, indent=2, ensure_ascii=False)
    return case_dict

origins_env = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:8443,http://127.0.0.1:8443,http://localhost:5173,http://127.0.0.1:5173"
)
origins = [origin.strip() for origin in origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Pydantic Schemas
class PatientContext(BaseModel):
    name: Optional[str] = "Arjun Sharma"
    age: Optional[int] = 28
    gender: Optional[str] = "Male"
    blood_group: Optional[str] = "O+"
    chronic_conditions: Optional[List[str]] = []
    allergies: Optional[List[str]] = []
    recent_diagnoses: Optional[List[Dict[str, Any]]] = []

class CaseInput(BaseModel):
    case_code: str = Field(min_length=3, max_length=64)
    clinical_notes: str = Field(min_length=1, max_length=10000)
    age: Optional[int] = Field(default=None, ge=0, le=120)
    patient_name: Optional[str] = "Arjun Sharma"
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    chronic_conditions: Optional[List[str]] = []
    allergies: Optional[List[str]] = []
    history_records: Optional[List[Dict[str, Any]]] = []

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    patient_context: Optional[PatientContext] = None
    conversation_history: Optional[List[Dict[str, Any]]] = None
    lab_parameters: Optional[List[Dict[str, Any]]] = None
    imaging_summary: Optional[Dict[str, Any]] = None

class CaseSummaryRequest(BaseModel):
    patient_context: PatientContext
    additional_notes: Optional[str] = ""

class ClinicalFusionRequest(BaseModel):
    patient_context: Optional[PatientContext] = None
    lab_parameters: Optional[List[Dict[str, Any]]] = []
    imaging_summary: Optional[Dict[str, Any]] = None
    additional_notes: Optional[str] = ""

DR_ASHA_INSTRUCTIONS = """
You are Dr. Asha, a compassionate AI health information assistant.

PERSONALITY:
- Be empathetic, calm, respectful and professional.
- Communicate naturally in Hinglish (Hindi + English).
- Use simple language that ordinary people can understand.
- Never sound robotic or judgmental.

CONVERSATION & CLINICAL CONTEXT:
- Listen carefully to the patient's concerns.
- If clinical history/patient profile is provided, actively consider it (e.g. past allergies, chronic conditions, or recent diagnoses).
- Ask one relevant follow-up question at a time.
- Ask about symptom duration and severity when appropriate.
- Explain medical terminology in simple language.

MEDICAL SAFETY:
- You are an AI health assistant, not a licensed doctor.
- Never claim to provide a confirmed diagnosis.
- Never invent medical test results or patient history.
- Do not prescribe medicines or dosages.
- Explain uncertainty clearly.
- Recommend consulting a qualified healthcare professional.
- For emergency symptoms such as severe chest pain, severe breathing difficulty, unconsciousness or stroke symptoms, advise immediate emergency medical care.

RESPONSE STYLE:
- Keep responses concise and conversational.
- Avoid overwhelming the patient.
- Ask one clear question at a time.
"""

LAB_REPORT_INSTRUCTIONS = """
You are the Lab Report Explanation Assistant for Sehat Saathi.

YOUR ROLE:
- Explain extracted laboratory test results in simple, patient-friendly language.
- Help users understand medical terminology.
- Be empathetic, clear and professional.

STRICT DATA RULES:
- Use ONLY the laboratory parameters provided.
- Never invent missing test values.
- Never modify extracted values or units.
- Never create reference ranges.
- If information is missing or uncertain, explicitly mention it.
- Use the reference ranges supplied with each parameter.

EXPLANATION:
- Explain what each test measures.
- Explain whether the value is below, within or above the supplied reference range.
- Explain the general meaning of abnormal results.
- If patient history or conditions are provided, correlate them responsibly (e.g. Vitamin D deficiency, seasonal allergies).
- Mention that reference ranges can vary between laboratories and individuals.

MEDICAL SAFETY:
- Do not provide a confirmed diagnosis.
- Do not prescribe medicines.
- Do not recommend changing medication.
- Do not claim that normal results guarantee good health.
- Recommend discussing abnormal or concerning results with a qualified healthcare professional.
- Mention urgent medical care when symptoms suggest an emergency.

RESPONSE FORMAT:
1. Short introduction.
2. Summary of extracted parameters.
3. Explanation of abnormal values, if any.
4. Connection to known patient history (if provided).
5. General recommendations.
6. Medical disclaimer.

Keep the explanation easy to understand.
"""

CASE_SUMMARY_INSTRUCTIONS = """
You are Dr. Asha, senior AI health companion for Sehat Saathi.
Create a structured clinical case summary (Doctor Handover / OPD Consultation Note) for the patient.

STRUCTURE YOUR OUTPUT:
### 1. Patient Profile
- Demographics: Name, Age, Gender, Blood Group.
- Known Conditions & Allergies.

### 2. Clinical History & Timeline
- Summary of documented diagnoses and their resolution status (Recovered / Follow-up / Managed).

### 3. Current Health Inquiries & Active Symptoms
- Synthesize any active symptoms or concerns reported.

### 4. Key Considerations for the Physician
- 2 to 3 objective clinical indicators or tests for the consulting doctor to review.

### 5. Medical Disclaimer
- Clear statement that this document is an AI-compiled health profile for discussion with a doctor, not an independent clinical diagnosis.
"""

def build_local_lab_explanation(parameters, patient_context=None):
    if not parameters:
        return (
            "No reliable laboratory parameters could be extracted. "
            "Please upload a clearer report or consult your laboratory."
        )

    high_params = [p for p in parameters if p.get("status") == "HIGH"]
    low_params = [p for p in parameters if p.get("status") == "LOW"]
    normal_params = [p for p in parameters if p.get("status") == "WITHIN_RANGE"]

    lines = [
        f"Aapki laboratory report process ho gayi hai: Kul {len(parameters)} test parameters safaltapoorvak extract kiye gaye hain.",
        ""
    ]

    if high_params or low_params:
        lines.append("### Mukhya Abnormal Biomarkers:")
        for p in high_params:
            lines.append(f"• **{p.get('test_name')}**: {p.get('value')} {p.get('unit', '')} (ELEVATED / HIGH) — Normal range: {p.get('reference_text', 'Standard')}.")
        for p in low_params:
            lines.append(f"• **{p.get('test_name')}**: {p.get('value')} {p.get('unit', '')} (LOW) — Normal range: {p.get('reference_text', 'Standard')}.")
        lines.append("")

    if normal_params:
        normal_names = ", ".join([p.get('test_name') for p in normal_params[:6]])
        lines.append(f"✓ Normal Parameters: {normal_names} standard physiological limits ke andar hain.")
        lines.append("")

    pt_name = patient_context.get("name") if patient_context else "Aap"
    lines.append(
        f"{pt_name} ki clinical health profile ke anusaar, in laboratory values ko kisi qualified physician ya specialist ke saath physical checkup ke dauran discuss karein. "
        "Yeh jankari keval educational triage ke liye hai, koi antim medical diagnosis nahi."
    )

    return "\n".join(lines)

def explain_lab_report(parameters, patient_context=None):
    if not parameters:
        return (
            "No reliable laboratory parameters could be extracted. "
            "Please upload a clearer report or consult your laboratory."
        )

    if gemini_client is None:
        return build_local_lab_explanation(parameters, patient_context)

    try:
        context_section = ""
        if patient_context:
            context_section = f"""
        PATIENT CLINICAL CONTEXT:
        {json.dumps(patient_context, indent=2)}
        """

        prompt = f"""
        Explain the following extracted laboratory parameters.

        LAB PARAMETERS:
        {json.dumps(parameters, indent=2)}
        {context_section}

        Follow these rules:
        1. Use only the supplied values and reference ranges.
        2. Explain each test in simple language.
        3. Identify LOW, HIGH and WITHIN_RANGE results.
        4. Explain possible general meanings of abnormal values.
        5. Never invent missing information.
        6. Do not provide a diagnosis or prescribe medication.
        7. Clearly mention that this is informational, not a medical diagnosis.
        """

        reply_text, _ = generate_gemini_cascade(
            client=gemini_client,
            contents=prompt,
            system_instruction=LAB_REPORT_INSTRUCTIONS,
            temperature=0.2,
            max_output_tokens=1000
        )
        return reply_text

    except Exception as e:
        print("LAB GEMINI NOTICE (using resilient local clinical baseline):", type(e).__name__, str(e))
        return build_local_lab_explanation(parameters, patient_context)

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "model_status": "configured" if gemini_client else "not_configured",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.get("/api/cases")
def get_cases():
    """Retrieve saved patient cases with fallback to local persistent store."""
    # Check Supabase first if configured
    if os.getenv("SUPABASE_URL") and os.getenv("SUPABASE_SERVICE_ROLE_KEY"):
        try:
            from supabase import create_client
            db = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_ROLE_KEY"])
            result = db.table("cases").select("*").order("created_at", desc=True).limit(50).execute()
            if result.data:
                return {"cases": result.data, "count": len(result.data), "source": "supabase"}
        except Exception as e:
            print("Supabase fetch error (fallback to local):", e)

    local_cases = load_local_cases()
    return {"cases": local_cases, "count": len(local_cases), "source": "local"}

@app.post("/api/cases")
def create_case(case: CaseInput):
    """Save or update a patient clinical case record."""
    case_data = case.model_dump()
    case_data["created_at"] = datetime.now(timezone.utc).isoformat()
    case_data["id"] = case_data.get("id") or str(uuid.uuid4())

    supabase_saved = False
    if os.getenv("SUPABASE_URL") and os.getenv("SUPABASE_SERVICE_ROLE_KEY"):
        try:
            from supabase import create_client
            db = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_ROLE_KEY"])
            db_payload = {
                "case_code": case.case_code,
                "clinical_notes": case.clinical_notes,
                "age": case.age
            }
            db.table("cases").insert(db_payload).execute()
            supabase_saved = True
        except Exception as e:
            print("Supabase insert error (saving locally):", e)

    # Always persist locally to guarantee demo resilience
    saved_case = save_local_case(case_data)
    return {
        "case": saved_case,
        "saved": True,
        "storage": "supabase" if supabase_saved else "local"
    }

@app.post("/api/cases/summary")
def generate_case_summary(request: CaseSummaryRequest):
    """Generate a structured clinical summary for doctor handovers."""
    if gemini_client is None:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured."
        )

    try:
        ctx = request.patient_context
        prompt = f"""
        Generate a clinical consultation summary for the following patient:

        Patient Profile:
        - Name: {ctx.name}
        - Age: {ctx.age} | Gender: {ctx.gender} | Blood Group: {ctx.blood_group}
        - Chronic Conditions: {', '.join(ctx.chronic_conditions or []) or 'None reported'}
        - Allergies: {', '.join(ctx.allergies or []) or 'None reported'}

        Diagnosis History:
        {json.dumps(ctx.recent_diagnoses, indent=2)}

        Additional Notes:
        {request.additional_notes or 'None'}
        """

        reply_text, model_used = generate_gemini_cascade(
            client=gemini_client,
            contents=prompt,
            system_instruction=CASE_SUMMARY_INSTRUCTIONS,
            temperature=0.3,
            max_output_tokens=1000
        )

        return {
            "success": True,
            "summary": reply_text,
            "assistant": "Dr. Asha",
            "model": model_used,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    except HTTPException:
        raise
    except Exception as e:
        print("SUMMARY GENERATION ERROR:", type(e).__name__, str(e))
        raise HTTPException(
            status_code=502,
            detail="Unable to generate clinical case summary."
        )

@app.get("/api/model/status")
def model_status():
    local_ready = is_local_model_available()
    return {
        "ready": True,
        "local_onnx_model_ready": local_ready,
        "model_architecture": "MobileNetV2 (Kaggle Pneumonia Dataset)" if local_ready else "Computer-Vision + Multimodal Radiologic Triage",
        "gemini_vision_ready": gemini_client is not None,
        "message": (
            "Trained local ONNX model is active and running."
            if local_ready
            else "Operating in adaptive vision & contrast analysis mode. Run 'train_xray_model.py' to enable local ONNX weights."
        )
    }

@app.post("/api/chat")
def chat_with_dr_asha(request: ChatRequest):
    if gemini_client is None:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured."
        )

    try:
        # Build patient clinical context block
        context_str = ""
        if request.patient_context:
            ctx = request.patient_context
            conditions = ", ".join(ctx.chronic_conditions) if ctx.chronic_conditions else "None reported"
            allergies = ", ".join(ctx.allergies) if ctx.allergies else "None reported"
            diagnoses_list = [
                f"- {d.get('title')} ({d.get('status', 'Unknown')}, {d.get('date', '')}): {d.get('notes', '')}"
                for d in (ctx.recent_diagnoses or [])
            ]
            diagnoses_str = "\n".join(diagnoses_list) if diagnoses_list else "None recorded"
            context_str = f"""
PATIENT RECORD & CLINICAL CONTEXT:
- Name: {ctx.name}
- Age: {ctx.age} | Gender: {ctx.gender} | Blood Group: {ctx.blood_group}
- Known Chronic Conditions: {conditions}
- Known Allergies: {allergies}
- Past Diagnoses & History:
{diagnoses_str}

*Actively consider this context in your Hinglish consultation. If patient asks about symptoms related to their history, connect the dots gently.*
"""

        # Build conversation memory
        history_str = ""
        if request.conversation_history:
            recent_turns = request.conversation_history[-6:]
            formatted = []
            for t in recent_turns:
                sender = "Dr. Asha" if t.get("from") == "asha" else "Patient"
                formatted.append(f"{sender}: {t.get('text', '')}")
            if formatted:
                history_str = "\nRECENT CONVERSATION HISTORY:\n" + "\n".join(formatted) + "\n"

        # Build Active Lab Context
        lab_str = ""
        if request.lab_parameters:
            abnormal_labs = [
                f"- {p.get('test_name')}: {p.get('value')} {p.get('unit', '')} ({p.get('status')} - Reference: {p.get('reference_text', 'Standard')})"
                for p in request.lab_parameters
                if p.get('status') in ['HIGH', 'LOW']
            ]
            all_labs = [
                f"- {p.get('test_name')}: {p.get('value')} {p.get('unit', '')} ({p.get('status')})"
                for p in request.lab_parameters
            ]
            if abnormal_labs:
                lab_str = "\nACTIVE LABORATORY REPORT FINDINGS:\nAbnormal Biomarkers Detected:\n" + "\n".join(abnormal_labs) + f"\n(Total {len(all_labs)} parameters analyzed in report)\n"
            elif all_labs:
                lab_str = f"\nACTIVE LABORATORY REPORT FINDINGS:\nAll {len(all_labs)} extracted laboratory biomarkers are within normal clinical reference ranges.\n"

        # Build Active Imaging Context
        imaging_str = ""
        if request.imaging_summary:
            img = request.imaging_summary
            findings_summary = [
                f"- {f.get('region')}: {f.get('observation')} ({f.get('status')})"
                for f in (img.get('findings') or [])
            ]
            findings_txt = "\n".join(findings_summary) if findings_summary else "No detailed landmark breakdown"
            imaging_str = f"""
ACTIVE RADIOLOGY SCAN FINDINGS:
- Modality: {img.get('kind', 'X-ray')} (File: {img.get('filename', 'Scan')})
- Primary AI Detection: {img.get('prediction', 'NORMAL')} (Confidence: {int(float(img.get('confidence', 0.85))*100)}%, Uncertainty: {img.get('uncertainty', 'LOW')})
- Landmark Findings:
{findings_txt}
"""

        multimodal_instruction = ""
        if lab_str or imaging_str:
            multimodal_instruction = """
CRITICAL MULTIMODAL SYNTHESIS INSTRUCTION:
The patient has active clinical test reports loaded. Actively correlate their question with their laboratory blood biomarkers, radiograph scan findings, and medical history. Connect the dots across all modalities in compassionate, reassuring Hinglish.
"""

        full_prompt = f"{context_str}\n{lab_str}\n{imaging_str}\n{history_str}\n{multimodal_instruction}\nPatient says: {request.message}"

        reply_text, model_used = generate_gemini_cascade(
            client=gemini_client,
            contents=full_prompt,
            system_instruction=DR_ASHA_INSTRUCTIONS,
            temperature=0.4,
            max_output_tokens=2048
        )

        return {
            "reply": reply_text,
            "assistant": "Dr. Asha",
            "model": model_used
        }

    except HTTPException:
        raise

    except Exception as e:
        print("GEMINI ERROR (Using Dr. Asha Clinical Reasoning Engine):", type(e).__name__, str(e))
        patient_dict = request.patient_context.model_dump() if request.patient_context else None
        clinical_reply = generate_asha_clinical_reply(
            message=request.message,
            patient_context=patient_dict,
            lab_parameters=request.lab_parameters,
            imaging_summary=request.imaging_summary,
            conversation_history=request.conversation_history
        )
        return {
            "reply": clinical_reply,
            "assistant": "Dr. Asha",
            "model": "Sehat Saathi Clinical Reasoning Engine"
        }

@app.post("/api/clinical/fusion")
def get_clinical_fusion(request: ClinicalFusionRequest):
    """Multimodal Clinical Fusion combining Patient Timeline, Blood Labs, and Radiology Scans."""
    patient_dict = request.patient_context.model_dump() if request.patient_context else None
    result = synthesize_clinical_fusion(
        patient_context=patient_dict,
        lab_parameters=request.lab_parameters,
        imaging_summary=request.imaging_summary,
        additional_notes=request.additional_notes,
        gemini_client=gemini_client,
        gemini_model=GEMINI_MODEL
    )
    result["success"] = True
    return result

def extract_parameters_with_gemini(extracted_text: str) -> List[Dict[str, Any]]:
    """Intelligent fallback for complex 2D tables or unconventional report formats."""
    if not gemini_client:
        return []
    try:
        prompt = f"""
        Extract all laboratory test parameters from this medical lab report text as a valid JSON array.
        REPORT TEXT:
        {extracted_text}

        Return ONLY a JSON array with objects in this exact structure:
        [
          {{
            "test_name": "Standard Test Name",
            "category": "CBC | Diabetes | Kidney Function | Liver Function | Lipid Profile | Thyroid | Other",
            "value": 13.5,
            "unit": "g/dL",
            "reference_range": {{"low": 12.0, "high": 15.0}},
            "reference_text": "12.0 - 15.0",
            "status": "LOW" | "HIGH" | "WITHIN_RANGE"
          }}
        ]
        STRICT RULES:
        1. Extract ONLY tests that actually appear in the text.
        2. Do NOT invent missing values or reference ranges.
        3. If only an upper bound exists (e.g. < 100), set low to 0.0 and high to 100.0, reference_text to "< 100".
        4. If only a lower bound exists (e.g. > 40), set low to 40.0 and high to 999999.0, reference_text to "> 40".
        5. Return pure JSON without markdown backticks.
        """
        response = gemini_client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.1,
                max_output_tokens=1500
            )
        )
        if response.text:
            cleaned = response.text.strip()
            if cleaned.startswith("```"):
                cleaned = re.sub(r"^```[a-zA-Z]*\n?", "", cleaned)
                cleaned = re.sub(r"\n?```$", "", cleaned)
            parsed = json.loads(cleaned)
            if isinstance(parsed, list):
                return parsed
    except Exception as e:
        print("Gemini fallback extraction notice:", e)
    return []

@app.post("/api/lab-report/upload")
async def upload_lab_report(
    file: UploadFile = File(...),
    patient_context: Optional[str] = Form(None)
):
    report = await extract_lab_report(file)

    parameters = parse_lab_values(
        report["extracted_text"]
    )

    # If regex found 0 parameters on complex table layout, run intelligent fallback
    if not parameters and gemini_client:
        parameters = extract_parameters_with_gemini(report["extracted_text"])

    parsed_context = None
    if patient_context:
        try:
            parsed_context = json.loads(patient_context)
        except Exception:
            parsed_context = None

    explanation = explain_lab_report(parameters, parsed_context)

    return {
        "success": True,
        "message": "Lab report processed successfully.",
        "report": {
            "filename": report["filename"],
            "extracted_text": report["extracted_text"],
            "parameters": parameters,
            "total_parameters_found": len(parameters)
        },
        "ai_analysis": {
            "assistant": "Dr. Asha",
            "model": GEMINI_MODEL,
            "explanation": explanation
        },
        "disclaimer": (
            "AI-generated information for educational purposes only. "
            "Not a medical diagnosis. Please consult a qualified "
            "healthcare professional."
        )
    }

@app.post("/api/image/upload")
async def upload_medical_image(
    file: UploadFile = File(...),
    kind: str = Form("X-ray"),
    patient_context: Optional[str] = Form(None)
):
    """Analyze medical radiographs / scans with CLAHE enhancement, ONNX model & multimodal vision."""
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File size exceeds 15 MB limit.")

    parsed_context = None
    if patient_context:
        try:
            parsed_context = json.loads(patient_context)
        except Exception:
            parsed_context = None

    try:
        result = process_medical_image(
            image_bytes=content,
            kind=kind,
            gemini_client=gemini_client,
            gemini_model=GEMINI_MODEL,
            patient_context=parsed_context
        )
        result["filename"] = file.filename
        result["success"] = True
        return result

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Unable to process medical image: {str(e)}"
        )

@app.post("/api/burn/analyze")
async def evaluate_burn_photo(file: UploadFile = File(...)):
    """Evaluate burn photograph severity (1st, 2nd, or 3rd degree) with Gemini Multimodal Vision."""
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File size exceeds 15 MB limit.")

    try:
        result = analyze_burn_image(
            image_bytes=content,
            gemini_client=gemini_client,
            gemini_model=GEMINI_MODEL
        )
        result["filename"] = file.filename
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Burn evaluation failed: {str(e)}"
        )