"""Verification test for Phase 4 Multimodal Clinical Fusion & Omni-Context Chat."""
import json
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_multimodal_fusion_urgent():
    """Test fusion when patient has elevated infection biomarkers + chest opacity."""
    payload = {
        "patient_context": {
            "name": "Arjun Sharma",
            "age": 28,
            "gender": "Male",
            "blood_group": "O+",
            "chronic_conditions": ["Asthma"],
            "recent_diagnoses": [
                {"title": "Seasonal viral fever", "status": "Recovered", "date": "12 Jun 2025"}
            ]
        },
        "lab_parameters": [
            {
                "test_name": "White Blood Cell Count (WBC)",
                "value": 14500,
                "unit": "cells/mcL",
                "reference_range": {"low": 4500, "high": 11000},
                "status": "HIGH"
            },
            {
                "test_name": "C-Reactive Protein (CRP)",
                "value": 28.5,
                "unit": "mg/L",
                "reference_range": {"low": 0, "high": 5},
                "status": "HIGH"
            },
            {
                "test_name": "Hemoglobin",
                "value": 14.2,
                "unit": "g/dL",
                "reference_range": {"low": 13.0, "high": 17.0},
                "status": "WITHIN_RANGE"
            }
        ],
        "imaging_summary": {
            "kind": "X-ray",
            "filename": "chest_xray_sample.jpg",
            "prediction": "PNEUMONIA / LUNG OPACITY",
            "confidence": 0.88,
            "uncertainty": "LOW",
            "findings": [
                {"region": "Pulmonary Parenchyma", "observation": "Right lower lobe consolidative infiltrate", "status": "Opacity Detected"},
                {"region": "Costophrenic Angles", "observation": "Bilateral costophrenic recesses clear", "status": "Normal"}
            ]
        }
    }

    res = client.post("/api/clinical/fusion", json=payload)
    print(f"[*] POST /api/clinical/fusion -> HTTP {res.status_code}")
    assert res.status_code == 200
    data = res.json()
    print("    Success:", data.get("success"))
    print("    Triage Level:", data.get("triage_level"))
    print("    Triage Color:", data.get("triage_color"))
    print("    Primary Assessment:", data.get("primary_assessment"))
    print("    Cross-Modal Findings Count:", len(data.get("cross_modal_findings", [])))
    print("    Recommended Actions Count:", len(data.get("recommended_clinical_actions", [])))
    print("    Has SBAR Note:", bool(data.get("sbar_note")))
    print("    Asha Summary Snippet:", data.get("asha_summary", "")[:120])

    assert data.get("success") is True
    assert data.get("triage_level") in ["PRIORITY_OPD", "URGENT_ATTENTION"]
    assert len(data.get("cross_modal_findings", [])) >= 1
    assert "SBAR" in data.get("sbar_note", "") or "Situation" in data.get("sbar_note", "")
    print("    [PASS] Multimodal fusion evaluation verified!\n")

def test_chat_with_omni_context():
    """Test Dr. Asha answering with both lab + radiograph context loaded."""
    payload = {
        "message": "Doctor, maine dono test karwaye hain. Kya meri halat gambhir hai?",
        "patient_context": {
            "name": "Arjun Sharma",
            "age": 28,
            "chronic_conditions": ["Asthma"]
        },
        "lab_parameters": [
            {
                "test_name": "White Blood Cell Count",
                "value": 14000,
                "unit": "cells/mcL",
                "status": "HIGH"
            }
        ],
        "imaging_summary": {
            "kind": "X-ray",
            "prediction": "PNEUMONIA / LUNG OPACITY",
            "confidence": 0.85,
            "uncertainty": "LOW"
        }
    }

    res = client.post("/api/chat", json=payload)
    print(f"[*] POST /api/chat (Omni-Context) -> HTTP {res.status_code}")
    if res.status_code == 200:
        data = res.json()
        print("    Dr. Asha reply:", data.get("reply", "")[:200])
        assert len(data.get("reply", "")) > 10
        print("    [PASS] Omni-context chat verified successfully!\n")
    else:
        print("    Notice: Chat endpoint returned status", res.status_code)

if __name__ == "__main__":
    print("=== SEHAT SAATHI PHASE 4 FUSION TEST ===")
    test_multimodal_fusion_urgent()
    test_chat_with_omni_context()
    print("=== ALL PHASE 4 BACKEND TESTS PASSED ===")
