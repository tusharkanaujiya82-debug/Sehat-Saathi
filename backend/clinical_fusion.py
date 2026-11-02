"""Multimodal Clinical Fusion Engine for Sehat Saathi.

Synthesizes three clinical data streams:
1. Patient Profile & Longitudinal History (Phase 2)
2. Laboratory Blood Biomarkers (Phase 1)
3. Diagnostic Radiographs & Scans (Phase 3)

Generates:
- Cross-Modal Clinical Correlation
- Tri-Level Triage Rating (Routine, Priority OPD, Urgent Attention)
- SBAR (Situation, Background, Assessment, Recommendation) Handover Note
- Diagnostic Checklist for the Physician
"""
import json
import re
from datetime import datetime, timezone
from typing import Dict, Any, Optional, List

FUSION_SYSTEM_INSTRUCTION = """
You are Dr. Asha, Chief Clinical Intelligence AI for Sehat Saathi.
Your mission is to perform Multimodal Clinical Fusion by connecting the dots across:
1. Patient Demographics & History (Chronic illnesses, allergies, past diagnoses)
2. Laboratory Blood Biomarkers (Extracted numerical values & reference ranges)
3. Medical Imaging (Chest X-ray / Ultrasound prediction, opacity detection, uncertainty)

CRITICAL RULES:
1. Cross-correlate modalities: relate lab inflammation markers (e.g., elevated WBC or CRP) with radiographic opacities or respiratory symptoms.
2. Formulate a Tri-Level Triage Category:
   - "ROUTINE" (Green): Normal or mild stable markers, routine follow-up.
   - "PRIORITY_OPD" (Amber): Definite abnormal lab or focal opacity without immediate distress; physician OPD visit recommended within 24-48 hours.
   - "URGENT_ATTENTION" (Red): Severe combined indicators (e.g. high leukocytosis + prominent lung consolidation, or critical organ values) requiring urgent hospital or emergency clinic evaluation.
3. Generate a comprehensive SBAR (Situation, Background, Assessment, Recommendation) note for the doctor.
4. Provide an empathetic explanation in Hinglish addressing the patient directly.
5. Return PURE JSON with NO markdown formatting fences.

JSON SCHEMA:
{
  "triage_level": "ROUTINE" | "PRIORITY_OPD" | "URGENT_ATTENTION",
  "triage_color": "green" | "amber" | "red",
  "primary_assessment": "One or two concise sentences summarizing the cross-modal clinical picture.",
  "cross_modal_findings": [
    "Correlation point between lab values, imaging, and patient history"
  ],
  "recommended_clinical_actions": [
    "Recommended physical exam or confirmatory step for the consulting physician"
  ],
  "sbar_note": "Structured SBAR clinical handover note with Situation, Background, Assessment, Recommendation",
  "asha_summary": "Empathetic, clear Hinglish explanation for the patient explaining what all their tests together mean."
}
"""

def compute_heuristic_triage(
    patient_context: Optional[Dict[str, Any]],
    lab_parameters: Optional[List[Dict[str, Any]]],
    imaging_summary: Optional[Dict[str, Any]]
) -> Dict[str, Any]:
    """Deterministic clinical rule-based triage fallback."""
    has_opacity = False
    opacity_uncertainty = "LOW"
    scan_modality = "Scan"

    is_ultrasound = (scan_modality.lower() == "ultrasound")
    has_abnormal_scan = False

    if imaging_summary:
        scan_modality = imaging_summary.get("kind", "X-ray")
        is_ultrasound = (scan_modality.lower() == "ultrasound")
        pred = str(imaging_summary.get("prediction", "")).upper()
        if "PNEUMONIA" in pred or "OPACITY" in pred or "CALCULI" in pred or "LESION" in pred or "FATTY" in pred:
            has_abnormal_scan = True
        has_opacity = has_abnormal_scan
        opacity_uncertainty = imaging_summary.get("uncertainty", "LOW")

    high_wbc = False
    low_hb = False
    high_crp = False
    high_sugar = False
    abnormal_labs_count = 0

    if lab_parameters:
        for p in lab_parameters:
            name = str(p.get("test_name", "")).lower()
            val = float(p.get("value", 0))
            status = str(p.get("status", "")).upper()

            if status in ["HIGH", "LOW"]:
                abnormal_labs_count += 1

            if ("wbc" in name or "leukocyte" in name or "tlc" in name) and (status == "HIGH" or val > 11000):
                high_wbc = True
            if ("crp" in name or "c-reactive" in name) and (status == "HIGH" or val > 10):
                high_crp = True
            if ("hemoglobin" in name or "hb" == name) and (status == "LOW" or val < 11.5):
                low_hb = True
            if ("glucose" in name or "sugar" in name or "hba1c" in name) and status == "HIGH":
                high_sugar = True

    # Check patient age / vulnerabilities
    age = 28
    conditions = []
    if patient_context:
        age = int(patient_context.get("age", 28))
        conditions = patient_context.get("chronic_conditions", []) or []

    is_vulnerable = (age >= 65 or age <= 5 or len(conditions) > 0)

    # Cross-modal correlation logic
    cross_modal: List[str] = []
    actions: List[str] = (
        [
            "Targeted physical examination and clinical palpation",
            "Record vital signs (Pulse, Blood Pressure, Temperature)"
        ]
        if is_ultrasound
        else [
            "Auscultation of bilateral lung fields with stethoscope for crackles or bronchial breath sounds",
            "Record vital signs (Pulse, Blood Pressure, Respiratory Rate, SpO2 saturation)"
        ]
    )

    if has_abnormal_scan and (high_wbc or high_crp):
        triage = "URGENT_ATTENTION" if is_vulnerable else "PRIORITY_OPD"
        color = "red" if triage == "URGENT_ATTENTION" else "amber"
        if is_ultrasound:
            primary = (
                f"Cross-modal concordance: Sonographic finding on {scan_modality} accompanied by "
                f"elevated inflammatory blood biomarkers (Leukocytosis/CRP), suggesting acute inflammatory response."
            )
            cross_modal.append("Ultrasound sonographic findings correlate with active systemic inflammatory blood markers.")
            actions.append("Correlate sonographic focal findings with physical abdominal/pelvic palpation.")
            actions.append("Consult gastroenterologist/surgeon or general physician for definitive clinical management.")
            asha = (
                f"Aapke {scan_modality} scan mein focal sonographic observation detect hui hai aur blood test mein bhi infection/WBC markers elevated hain. "
                "Yeh acute inflammation ya infection ka sanket ho sakta hai. Kripya bina deri kiye kisi general physician ya specialist se OPD examination karwayein."
            )
        else:
            primary = (
                f"Cross-modal concordance: Pulmonary radiodensity on {scan_modality} accompanied by "
                f"elevated inflammatory blood biomarkers (Leukocytosis/CRP), strongly suggesting active acute respiratory infection."
            )
            cross_modal.append("Radiographic consolidation correlates directly with elevated systemic infection markers.")
            actions.append("Consider confirmatory sputum microbiology or targeted antibiotic regimen if clinically indicated.")
            actions.append("Check SpO2 oxygen saturation at rest and on 6-minute ambulation.")
            asha = (
                "Aapke scan mein lung opacity dikh rahi hai aur blood test mein bhi infection/WBC markers thode badhe hue hain. "
                "Yeh bacterial ya viral lung infection (jaise pneumonia) ka sanket ho sakta hai. Kripya bina deri kiye kisi doctor ya chest specialist se physical stethoscope checkup karwayein."
            )

        if conditions:
            cross_modal.append(f"Patient's known history of {', '.join(conditions)} may increase clinical susceptibility.")

    elif has_abnormal_scan:
        triage = "PRIORITY_OPD"
        color = "amber"
        if is_ultrasound:
            primary = f"Sonographic observation noted on {scan_modality} without marked systemic leukocytosis."
            cross_modal.append(f"Sonographic variant or lesion noted on {scan_modality}; blood inflammatory markers are within stable limits.")
            actions.append("Clinical evaluation and correlation with patient symptoms and fasting/full-bladder state.")
            asha = (
                f"Aapke {scan_modality} scan mein observation paayi gayi hai, halanki blood test mein active infection nahi dikh raha. "
                "Kripya apne radiologist ki complete written report ke saath doctor se consultation karein."
            )
        else:
            primary = f"Radiographic density shift identified on {scan_modality} without marked systemic leukocytosis."
            cross_modal.append("Focal opacity detected on radiograph; blood parameters do not show marked leukocytosis at this point.")
            actions.append("Clinical physical auscultation to rule out early infiltrates vs post-inflammatory atelectasis/scarring.")
            asha = (
                f"Aapke {scan_modality} mein halki opacity (dhabba) detect hui hai, halanki blood tests mein tezz infection nahi dikh raha. "
                "Doctor se stethoscope checkup karwayein taaki woh confirm kar sakein ki yeh purana daag hai ya koi active cold/cough ka asar."
            )

    elif high_wbc or high_crp:
        triage = "PRIORITY_OPD"
        color = "amber"
        primary = f"Systemic inflammatory/infection markers elevated on blood panel; {scan_modality} image appears grossly clear."
        cross_modal.append(f"Leukocytosis/CRP elevation without acute focal finding on {scan_modality} points toward systemic or non-imaging focus of infection.")
        actions.append("Examine clinical focus of infection (ENT, urinary, viral, or soft tissue).")
        asha = (
            f"Aapke blood test mein WBC/infection ke sanket hain, par achhi baat yeh hai ki aapke {scan_modality} scan mein koi major acute abnormality nahi dikhi. "
            "Doctor se check karwayein taaki bukhar ya infection ka sahi ilaj shuru ho sake."
        )

    elif abnormal_labs_count > 0:
        triage = "PRIORITY_OPD"
        color = "amber"
        primary = f"Metabolic or nutritional variation detected across {abnormal_labs_count} laboratory parameter(s); imaging clear."
        if low_hb:
            cross_modal.append("Mildly reduced hemoglobin levels detected; requires dietary or iron evaluation.")
        if high_sugar:
            cross_modal.append("Elevated blood glucose markers require glycemic follow-up.")
        asha = "Aapka chest scan normal hai, lekin blood test ke kuch parameters par dhyan dene ki zaroorat hai. Routine OPD consultation mein doctor se routine lifestyle/diet guidance lein."

    else:
        triage = "ROUTINE"
        color = "green"
        primary = "Grossly stable multi-modal findings: Key laboratory biomarkers within normal limits and clear radiographic landmarks."
        cross_modal.append("Concordant normal evaluation: Laboratory parameters and imaging landmarks within standard physiological parameters.")
        actions.append("Routine preventative annual health check-up and standard lifestyle maintenance.")
        asha = "Bohat badhiya! Aapka scan aur lab parameters dono hi normal range mein hain. Koi chinta ki baat nahi dikh rahi hai. Healthy diet aur routine checkup banaye rakhein."

    # Generate SBAR note
    patient_name = patient_context.get("name", "Arjun Sharma") if patient_context else "Arjun Sharma"
    gender = patient_context.get("gender", "Male") if patient_context else "Male"
    blood_grp = patient_context.get("blood_group", "O+") if patient_context else "O+"
    allergies = ", ".join(patient_context.get("allergies", []) or []) if patient_context else "None"

    sbar = f"""[SBAR CLINICAL HANDOVER SUMMARY]
S (Situation):
- Patient: {patient_name}, {age}y, {gender} (Blood Group: {blood_grp})
- Overall Tri-Modal Triage Level: {triage}
- Chief Observation: {primary}

B (Background):
- Chronic Medical Conditions: {', '.join(conditions) if conditions else 'None reported'}
- Known Allergies: {allergies}
- Diagnostic History: {len(patient_context.get('recent_diagnoses', []) if patient_context else [])} documented events on timeline.

A (Assessment):
- Laboratory Synthesis: {f'{abnormal_labs_count} abnormal values identified' if abnormal_labs_count else 'All extracted lab markers within normal reference intervals'}.
- Imaging Synthesis: {f'Opacity detected on {scan_modality}' if has_opacity else f'Clear lung fields on {scan_modality}'} (Uncertainty: {opacity_uncertainty}).
- Cross-Modal Correlation: {cross_modal[0] if cross_modal else 'Concordant stable presentation'}.

R (Recommendation):
- Physical Examination: {actions[0]}
- Monitoring: {actions[1]}
- Follow-up: Clinical evaluation with attending physician."""

    return {
        "triage_level": triage,
        "triage_color": color,
        "primary_assessment": primary,
        "cross_modal_findings": cross_modal,
        "recommended_clinical_actions": actions,
        "sbar_note": sbar,
        "asha_summary": asha,
        "source": "deterministic_clinical_heuristics",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

def synthesize_clinical_fusion(
    patient_context: Optional[Dict[str, Any]],
    lab_parameters: Optional[List[Dict[str, Any]]],
    imaging_summary: Optional[Dict[str, Any]],
    additional_notes: Optional[str] = "",
    gemini_client: Optional[Any] = None,
    gemini_model: str = "gemini-3.8-flash"
) -> Dict[str, Any]:
    """Execute Multimodal Clinical Fusion using Gemini with instant heuristic fallback."""
    # Compute deterministic baseline
    fallback_result = compute_heuristic_triage(
        patient_context, lab_parameters, imaging_summary
    )

    if not gemini_client:
        return fallback_result

    try:
        from google.genai import types

        prompt = f"""
Analyze the following multi-modal patient dataset and perform clinical fusion:

1. PATIENT PROFILE & TIMELINE:
{json.dumps(patient_context, indent=2) if patient_context else 'None provided'}

2. LABORATORY BLOOD PARAMETERS:
{json.dumps(lab_parameters, indent=2) if lab_parameters else 'None provided'}

3. RADIOLOGY SCAN ANALYSIS:
{json.dumps(imaging_summary, indent=2) if imaging_summary else 'None provided'}

4. ADDITIONAL CLINICIAN NOTES:
{additional_notes or 'None'}

Return a pure JSON object according to the specified schema.
"""

        candidate_models = []
        if gemini_model and gemini_model not in ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-2.5-flash", "gemini-2.0-flash"]:
            candidate_models.append(gemini_model)
        for m in ["gemini-3.5-flash", "gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]:
            if m not in candidate_models:
                candidate_models.append(m)
        if gemini_model and gemini_model not in candidate_models:
            candidate_models.append(gemini_model)

        for m_name in candidate_models:
            try:
                config_args = {
                    "system_instruction": FUSION_SYSTEM_INSTRUCTION,
                    "temperature": 0.2,
                    "max_output_tokens": 2500
                }
                if hasattr(types, "ThinkingConfig"):
                    config_args["thinking_config"] = types.ThinkingConfig(thinking_budget=0)

                response = gemini_client.models.generate_content(
                    model=m_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(**config_args)
                )

                if response and response.text:
                    cleaned = response.text.strip()
                    if cleaned.startswith("```"):
                        cleaned = re.sub(r"^```[a-zA-Z]*\n?", "", cleaned)
                        cleaned = re.sub(r"\n?```$", "", cleaned)

                    parsed = json.loads(cleaned)
                    parsed["source"] = f"multimodal_gemini_fusion ({m_name})"
                    parsed["timestamp"] = datetime.now(timezone.utc).isoformat()
                    return parsed
            except Exception as e:
                err_str = str(e).lower()
                if "429" in err_str or "resource_exhausted" in err_str or "quota" in err_str:
                    print(f"[FUSION CASCADE] Model '{m_name}' hit rate limit/quota: {e}. Cascading...")
                    continue
                else:
                    print(f"[FUSION NOTICE] Model '{m_name}' encountered: {e}. Cascading...")
                    continue

    except Exception as e:
        print("Gemini fusion notice (using deterministic heuristic baseline):", e)

    return fallback_result
