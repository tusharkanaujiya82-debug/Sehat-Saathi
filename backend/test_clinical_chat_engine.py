from clinical_chat_engine import generate_asha_clinical_reply

def test_dengue_recognition():
    # Test 1: User prompt from screenshot
    msg1 = "i have high fever , fatigue and skin rash what exact problem i have ?"
    reply1 = generate_asha_clinical_reply(
        message=msg1,
        patient_context={"name": "Arjun Sharma"},
        lab_parameters=[
            {"test_name": "Platelet Count", "value": 110000, "unit": "/mcL", "status": "LOW"},
            {"test_name": "Total Leukocyte Count (WBC)", "value": 3600, "unit": "/mcL", "status": "LOW"}
        ]
    )
    assert "Dengue" in reply1
    assert "Platelet" in reply1
    assert "NS1" in reply1
    assert "Paracetamol" in reply1
    assert "Ibuprofen" in reply1
    print("[PASS] Test 1: Dengue symptom triad + thrombocytopenia verified!")

    # Test 2: Hinglish prompt from screenshot
    msg2 = "fever hai bhot , fatigue, and skin rash"
    reply2 = generate_asha_clinical_reply(
        message=msg2,
        patient_context={"name": "Arjun Sharma"}
    )
    assert "Dengue" in reply2
    assert "bukhar" in reply2
    assert "rashes" in reply2
    print("[PASS] Test 2: Hinglish fever + fatigue + rash verified!")

    # Test 3: Respiratory / pneumonia
    msg3 = "I have severe cough and chest tightness with fever"
    reply3 = generate_asha_clinical_reply(
        message=msg3,
        patient_context={"name": "Arjun Sharma"},
        imaging_summary={"prediction": "PNEUMONIA / LUNG OPACITY"}
    )
    assert "khansi" in reply3 or "respiratory" in reply3
    print("[PASS] Test 3: Respiratory / pneumonia verified!")

    # Test 4: Swollen gums / dental query (Direct user question)
    msg4 = "i have swollen gums and slight pain"
    reply4 = generate_asha_clinical_reply(
        message=msg4,
        patient_context={"name": "Arjun Sharma"}
    )
    assert "Gingivitis" in reply4 or "Masoodon" in reply4
    assert "Dentist" in reply4
    assert "salt water" in reply4 or "namak" in reply4
    # Ensure it NEVER asks about fever or skin rashes when user asked about gums
    assert "bukhar, thakan, skin par koi rashes" not in reply4
    print("[PASS] Test 4: Swollen gums & dental triage verified!")

    # Test 5: General query fallback does not ask irrelevant questions
    msg5 = "I feel a bit dizzy in the morning"
    reply5 = generate_asha_clinical_reply(
        message=msg5,
        patient_context={"name": "Arjun Sharma"}
    )
    assert "bukhar, thakan, skin par koi rashes" not in reply5
    print("[PASS] Test 5: General query clean fallback verified!")

    print("\n=== ALL CLINICAL CHAT ENGINE TESTS PASSED ===")

if __name__ == "__main__":
    test_dengue_recognition()

