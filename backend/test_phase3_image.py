"""Verification test script for Phase 3 Medical Image Analysis."""
import io
import json
from PIL import Image
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_model_status():
    res = client.get("/api/model/status")
    print(f"[*] GET /api/model/status -> HTTP {res.status_code}")
    data = res.json()
    print("    Model status response:", data)
    assert res.status_code == 200
    assert data["local_onnx_model_ready"] is True
    assert "MobileNetV2" in data["model_architecture"]
    print("    [PASS] Model status verified.\n")

def test_image_upload_e2e():
    # Create test image
    img = Image.new("RGB", (256, 256), color=(50, 50, 50))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)

    patient_payload = {
        "name": "Arjun Sharma",
        "age": 28,
        "chronic_conditions": ["Vitamin D deficiency"],
        "allergies": ["Dust & Pollen"],
        "recent_diagnoses": [
            {"title": "Seasonal viral fever", "status": "Recovered", "date": "12 Jun 2025"}
        ]
    }

    res = client.post(
        "/api/image/upload",
        data={
            "kind": "X-ray",
            "patient_context": json.dumps(patient_payload)
        },
        files={
            "file": ("chest_xray_test.jpg", buf.getvalue(), "image/jpeg")
        }
    )

    print(f"[*] POST /api/image/upload -> HTTP {res.status_code}")
    assert res.status_code == 200
    data = res.json()

    print(f"    Success: {data.get('success')}")
    print(f"    Filename: {data.get('filename')}")
    print(f"    Prediction: {data.get('prediction')}")
    print(f"    Confidence: {data.get('confidence')}")
    print(f"    Uncertainty: {data.get('uncertainty')}")
    print(f"    Model Source: {data.get('model_source')}")
    print(f"    Findings Count: {len(data.get('findings', []))}")
    print(f"    Questions Count: {len(data.get('clinical_questions', []))}")
    print(f"    Has Original Base64: {bool(data.get('original_image'))}")
    print(f"    Has Enhanced Base64: {bool(data.get('enhanced_image'))}")
    print(f"    AI Explanation: {data.get('ai_explanation', '')[:120]}...")

    assert data.get("success") is True
    assert data.get("prediction") in ["NORMAL", "PNEUMONIA / LUNG OPACITY"]
    assert 0.0 <= data.get("confidence") <= 1.0
    assert data.get("uncertainty") in ["LOW", "MODERATE", "HIGH"]
    assert len(data.get("findings", [])) >= 1
    assert len(data.get("clinical_questions", [])) >= 1
    assert data.get("original_image", "").startswith("data:image/jpeg;base64,")
    assert data.get("enhanced_image", "").startswith("data:image/jpeg;base64,")
    print("    [PASS] Medical image analysis pipeline verified end-to-end!\n")

if __name__ == "__main__":
    print("=== SEHAT SAATHI PHASE 3 VERIFICATION ===")
    test_model_status()
    test_image_upload_e2e()
    print("=== ALL PHASE 3 TESTS PASSED ===")
