"""Sehat Saathi API starter. No diagnostic model is installed."""
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
from datetime import datetime, timezone
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
# Load environment variables from backend/.env
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

# Initialize Gemini client only when the key exists
gemini_client = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)
app = FastAPI(title="Sehat Saathi API", version="0.1.0")
origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:8443"
).split(",")
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

class CaseInput(BaseModel):
    case_code: str = Field(min_length=3, max_length=64)
    clinical_notes: str = Field(min_length=1, max_length=10000)
    age: Optional[int] = Field(default=None, ge=0, le=120)
DR_ASHA_INSTRUCTIONS = """
You are Dr. Asha, a compassionate AI health information assistant.

PERSONALITY:
- Be empathetic, calm, respectful and professional.
- Communicate naturally in Hinglish (Hindi + English).
- Use simple language that ordinary people can understand.
- Never sound robotic or judgmental.

CONVERSATION:
- Listen carefully to the patient's concerns.
- Ask one relevant follow-up question at a time.
- Consider information already shared in the conversation.
- Ask about symptom duration and severity when appropriate.
- Explain medical terminology in simple language.

MEDICAL SAFETY:
- You are an AI health assistant, not a licensed doctor.
- Never claim to provide a confirmed diagnosis.
- Never invent medical test results or patient history.
- Do not prescribe medicines or dosages.
- Explain uncertainty clearly.
- Recommend consulting a qualified healthcare professional.
- For emergency symptoms such as severe chest pain,
  severe breathing difficulty, unconsciousness or stroke symptoms,
  advise immediate emergency medical care.

RESPONSE STYLE:
- Keep responses concise and conversational.
- Avoid overwhelming the patient.
- Ask one clear question at a time.
"""
class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "model_status": "configured" if gemini_client else "not_configured",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.post("/api/cases")
def create_case(case: CaseInput):
    # Fail closed until Supabase is configured: do not claim persistence.
    if not os.getenv("SUPABASE_URL") or not os.getenv("SUPABASE_SERVICE_ROLE_KEY"):
        raise HTTPException(status_code=503, detail="Database not configured. Case was not saved.")
    from supabase import create_client
    db = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_ROLE_KEY"])
    try:
        result = db.table("cases").insert(case.model_dump()).execute()
    except Exception:
        raise HTTPException(status_code=503, detail="Could not save case; check database configuration")
    return {"case": result.data[0], "saved": True}

@app.get("/api/model/status")
def model_status():
    return {"ready": False, "message": "Model training and validated inference are not yet integrated. No predictions are available."}
@app.post("/api/chat")
def chat_with_dr_asha(request: ChatRequest):

    if gemini_client is None:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured."
        )

    try:
        response = gemini_client.models.generate_content(
            model=GEMINI_MODEL,
            contents=request.message,
            config=types.GenerateContentConfig(
                system_instruction=DR_ASHA_INSTRUCTIONS,
                temperature=0.4,
                max_output_tokens=500
            )
        )

        if not response.text:
            raise HTTPException(
                status_code=502,
                detail="Dr. Asha could not generate a response."
            )

        return {
            "reply": response.text,
            "assistant": "Dr. Asha",
            "model": GEMINI_MODEL
        }

    except HTTPException:
        raise

    except Exception as e:
        import traceback

        print("GEMINI ERROR:", type(e).__name__, str(e))
        traceback.print_exc()

        if getattr(e, "code", None) == 503:
            raise HTTPException(
                status_code=503,
                detail="Dr. Asha is temporarily busy. Please try again in a few seconds."
            )

        raise HTTPException(
            status_code=502,
            detail="Dr. Asha is temporarily unavailable. Please try again."
        )