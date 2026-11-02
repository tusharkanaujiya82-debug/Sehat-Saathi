"""Unit test verification for multi-panel lab parameter parsing and reference range comparison."""
from lab_analysis import parse_lab_values

def test_multi_panel_extraction():
    sample_report = """
    CENTRAL DIAGNOSTIC LABORATORY
    Patient: Arjun Sharma | Age: 28 | Gender: Male

    COMPLETE BLOOD COUNT (CBC)
    Hemoglobin: 13.5 g/dL (12.0 - 15.0)
    Total Leukocyte Count    7500 cells/uL 4000 - 11000
    Platelet Count: 250000 cells/uL 150000 - 450000
    Packed Cell Volume (PCV): 42.0 % 36.0 - 46.0

    DIABETIC PROFILE
    Fasting Blood Sugar 115 mg/dL < 100
    HbA1c 6.4 % 4.0 - 5.6

    LIPID PROFILE
    Total Cholesterol: 220 mg/dL < 200
    Triglycerides 165 mg/dL < 150
    HDL Cholesterol 35 mg/dL > 40
    LDL Cholesterol 145 mg/dL < 100

    KIDNEY FUNCTION (RFT / KFT)
    Serum Creatinine 1.4 mg/dL 0.7 - 1.3
    Blood Urea Nitrogen 18 mg/dL 7 - 20
    Uric Acid 6.2 mg/dL 3.5 - 7.2

    LIVER FUNCTION (LFT)
    Total Bilirubin 0.9 mg/dL 0.2 - 1.2
    SGPT (ALT) 52 U/L 10 - 40
    SGOT (AST) 32 U/L 10 - 35
    Alkaline Phosphatase 85 U/L 44 - 147

    THYROID PROFILE
    TSH: 6.5 uIU/mL 0.4 - 4.2

    VITAMINS & MARKERS
    Vitamin D (25-OH) 14 ng/mL 30 - 100
    Vitamin B12 350 pg/mL 200 - 900
    """

    results = parse_lab_values(sample_report)
    results_map = {r["test_name"]: r for r in results}

    print(f"Extracted {len(results)} parameters across all panels:")
    for r in results:
        print(f"  [{r['category']}] {r['test_name']}: {r['value']} {r['unit']} (Ref: {r['reference_text']}) -> {r['status']}")

    # Verifications
    assert "Hemoglobin" in results_map
    assert results_map["Hemoglobin"]["status"] == "WITHIN_RANGE"
    assert results_map["Hemoglobin"]["value"] == 13.5

    assert "Fasting Blood Glucose" in results_map
    assert results_map["Fasting Blood Glucose"]["status"] == "HIGH"

    assert "HbA1c (Glycated Hemoglobin)" in results_map
    assert results_map["HbA1c (Glycated Hemoglobin)"]["status"] == "HIGH"

    assert "HDL Cholesterol" in results_map
    assert results_map["HDL Cholesterol"]["status"] == "LOW"

    assert "Serum Creatinine" in results_map
    assert results_map["Serum Creatinine"]["status"] == "HIGH"

    assert "SGPT / ALT" in results_map
    assert results_map["SGPT / ALT"]["status"] == "HIGH"

    assert "TSH (Thyroid Stimulating Hormone)" in results_map
    assert results_map["TSH (Thyroid Stimulating Hormone)"]["status"] == "HIGH"

    assert "Vitamin D (25-OH)" in results_map
    assert results_map["Vitamin D (25-OH)"]["status"] == "LOW"

    print("\nALL MULTI-PANEL EXTRACTION AND STATUS EVALUATION TESTS PASSED!")

if __name__ == "__main__":
    test_multi_panel_extraction()
