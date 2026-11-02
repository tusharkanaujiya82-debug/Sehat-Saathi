"""Laboratory Report Parameter Extraction and Reference Range Evaluation.

Supports comprehensive multi-panel test dictionaries:
- Complete Blood Count (CBC)
- Diabetes & Blood Glucose (FBS, PPBS, RBS, HbA1c)
- Kidney Function Test (KFT / RFT)
- Liver Function Test (LFT)
- Lipid Profile (Cholesterol, Triglycerides, HDL, LDL)
- Thyroid Profile (TSH, T3, T4)
- Vitamins & Inflammatory Markers (Vitamin D, B12, CRP, Calcium)
"""
import re
from typing import List, Dict, Any, Optional

# Comprehensive catalog of recognizable laboratory tests
LAB_TESTS: Dict[str, tuple[str, str]] = {
    # --- Complete Blood Count (CBC) ---
    "hemoglobin": ("Hemoglobin", "CBC"),
    "haemoglobin": ("Hemoglobin", "CBC"),
    "hb": ("Hemoglobin", "CBC"),
    "total rbc count": ("Total RBC Count", "CBC"),
    "rbc count": ("Total RBC Count", "CBC"),
    "red blood cell count": ("Total RBC Count", "CBC"),
    "total leukocyte count": ("Total Leukocyte Count (WBC)", "CBC"),
    "total leucocyte count": ("Total Leukocyte Count (WBC)", "CBC"),
    "wbc count": ("Total Leukocyte Count (WBC)", "CBC"),
    "wbc": ("Total Leukocyte Count (WBC)", "CBC"),
    "tlc": ("Total Leukocyte Count (WBC)", "CBC"),
    "neutrophils": ("Neutrophils", "CBC"),
    "neutrophil": ("Neutrophils", "CBC"),
    "lymphocytes": ("Lymphocytes", "CBC"),
    "lymphocyte": ("Lymphocytes", "CBC"),
    "eosinophils": ("Eosinophils", "CBC"),
    "eosinophil": ("Eosinophils", "CBC"),
    "monocytes": ("Monocytes", "CBC"),
    "monocyte": ("Monocytes", "CBC"),
    "basophils": ("Basophils", "CBC"),
    "basophil": ("Basophils", "CBC"),
    "platelet count": ("Platelet Count", "CBC"),
    "platelets": ("Platelet Count", "CBC"),
    "packed cell volume": ("Packed Cell Volume (PCV)", "CBC"),
    "pcv": ("Packed Cell Volume (PCV)", "CBC"),
    "hematocrit": ("Hematocrit", "CBC"),
    "mcv": ("MCV", "CBC"),
    "mch": ("MCH", "CBC"),
    "mchc": ("MCHC", "CBC"),
    "rdw": ("RDW", "CBC"),
    "rdw-cv": ("RDW-CV", "CBC"),
    "esr": ("ESR", "CBC"),

    # --- Diabetes & Blood Sugar ---
    "fasting blood sugar": ("Fasting Blood Glucose", "Diabetes"),
    "glucose fasting": ("Fasting Blood Glucose", "Diabetes"),
    "fasting glucose": ("Fasting Blood Glucose", "Diabetes"),
    "fbs": ("Fasting Blood Glucose", "Diabetes"),
    "post prandial blood sugar": ("Post Prandial Glucose", "Diabetes"),
    "glucose post prandial": ("Post Prandial Glucose", "Diabetes"),
    "postprandial glucose": ("Post Prandial Glucose", "Diabetes"),
    "ppbs": ("Post Prandial Glucose", "Diabetes"),
    "random blood sugar": ("Random Blood Glucose", "Diabetes"),
    "glucose random": ("Random Blood Glucose", "Diabetes"),
    "random glucose": ("Random Blood Glucose", "Diabetes"),
    "rbs": ("Random Blood Glucose", "Diabetes"),
    "hba1c": ("HbA1c (Glycated Hemoglobin)", "Diabetes"),
    "glycated hemoglobin": ("HbA1c (Glycated Hemoglobin)", "Diabetes"),
    "glycosylated hemoglobin": ("HbA1c (Glycated Hemoglobin)", "Diabetes"),

    # --- Kidney Function (KFT / RFT) ---
    "serum creatinine": ("Serum Creatinine", "Kidney Function"),
    "creatinine": ("Serum Creatinine", "Kidney Function"),
    "blood urea nitrogen": ("Blood Urea Nitrogen (BUN)", "Kidney Function"),
    "bun": ("Blood Urea Nitrogen (BUN)", "Kidney Function"),
    "blood urea": ("Blood Urea", "Kidney Function"),
    "urea": ("Blood Urea", "Kidney Function"),
    "uric acid": ("Uric Acid", "Kidney Function"),
    "egfr": ("eGFR", "Kidney Function"),

    # --- Liver Function (LFT) ---
    "total bilirubin": ("Total Bilirubin", "Liver Function"),
    "bilirubin total": ("Total Bilirubin", "Liver Function"),
    "direct bilirubin": ("Direct Bilirubin", "Liver Function"),
    "bilirubin direct": ("Direct Bilirubin", "Liver Function"),
    "indirect bilirubin": ("Indirect Bilirubin", "Liver Function"),
    "sgot (ast)": ("SGOT / AST", "Liver Function"),
    "sgot": ("SGOT / AST", "Liver Function"),
    "ast": ("SGOT / AST", "Liver Function"),
    "aspartate aminotransferase": ("SGOT / AST", "Liver Function"),
    "sgpt (alt)": ("SGPT / ALT", "Liver Function"),
    "sgpt": ("SGPT / ALT", "Liver Function"),
    "alt": ("SGPT / ALT", "Liver Function"),
    "alanine aminotransferase": ("SGPT / ALT", "Liver Function"),
    "alkaline phosphatase": ("Alkaline Phosphatase (ALP)", "Liver Function"),
    "alp": ("Alkaline Phosphatase (ALP)", "Liver Function"),
    "total protein": ("Total Protein", "Liver Function"),
    "serum albumin": ("Serum Albumin", "Liver Function"),
    "albumin": ("Serum Albumin", "Liver Function"),
    "serum globulin": ("Serum Globulin", "Liver Function"),
    "globulin": ("Serum Globulin", "Liver Function"),
    "a/g ratio": ("A/G Ratio", "Liver Function"),

    # --- Lipid Profile ---
    "total cholesterol": ("Total Cholesterol", "Lipid Profile"),
    "cholesterol total": ("Total Cholesterol", "Lipid Profile"),
    "cholesterol": ("Total Cholesterol", "Lipid Profile"),
    "triglycerides": ("Triglycerides", "Lipid Profile"),
    "triglyceride": ("Triglycerides", "Lipid Profile"),
    "hdl cholesterol": ("HDL Cholesterol", "Lipid Profile"),
    "hdl": ("HDL Cholesterol", "Lipid Profile"),
    "ldl cholesterol": ("LDL Cholesterol", "Lipid Profile"),
    "ldl": ("LDL Cholesterol", "Lipid Profile"),
    "vldl cholesterol": ("VLDL Cholesterol", "Lipid Profile"),
    "vldl": ("VLDL Cholesterol", "Lipid Profile"),
    "non-hdl cholesterol": ("Non-HDL Cholesterol", "Lipid Profile"),

    # --- Thyroid Profile ---
    "tsh": ("TSH (Thyroid Stimulating Hormone)", "Thyroid"),
    "thyroid stimulating hormone": ("TSH (Thyroid Stimulating Hormone)", "Thyroid"),
    "total t3": ("Total T3", "Thyroid"),
    "t3": ("Total T3", "Thyroid"),
    "total t4": ("Total T4", "Thyroid"),
    "t4": ("Total T4", "Thyroid"),
    "free t3": ("Free T3", "Thyroid"),
    "ft3": ("Free T3", "Thyroid"),
    "free t4": ("Free T4", "Thyroid"),
    "ft4": ("Free T4", "Thyroid"),

    # --- Vitamins & Inflammatory Markers ---
    "vitamin d (25-oh)": ("Vitamin D (25-OH)", "Vitamins"),
    "vitamin d": ("Vitamin D (25-OH)", "Vitamins"),
    "25-oh vitamin d": ("Vitamin D (25-OH)", "Vitamins"),
    "vitamin b12": ("Vitamin B12", "Vitamins"),
    "b12": ("Vitamin B12", "Vitamins"),
    "crp": ("C-Reactive Protein (CRP)", "Inflammation"),
    "c-reactive protein": ("C-Reactive Protein (CRP)", "Inflammation"),
    "serum calcium": ("Serum Calcium", "Minerals"),
    "calcium": ("Serum Calcium", "Minerals"),
}

def clean_ocr_artifacts(text: str) -> str:
    """Correct frequent OCR character mergers and unit corruptions."""
    text = re.sub(r'\b(mgidL|mgi/dL|mg/di|mg/dl)\b', 'mg/dL', text, flags=re.I)
    text = re.sub(r'\b(gidL|gi/dL|g/di)\b', 'g/dL', text, flags=re.I)
    text = re.sub(r'\b(cellsuL|cells/ul|cellsu/L)\b', 'cells/uL', text, flags=re.I)
    text = re.sub(r'\b(uiu/ml|uiulml|ulu/ml)\b', 'uIU/mL', text, flags=re.I)
    text = re.sub(r'\b(ng/di|ngidl)\b', 'ng/mL', text, flags=re.I)
    return text

def sanitize_decimal_omissions(test_name: str, val: float, low: float, high: float) -> tuple[float, float, float]:
    """Auto-heal missing decimal points caused by faint OCR dots."""
    # Hemoglobin: 135 -> 13.5 (Normal adult hb is 10-18)
    if "hemoglobin" in test_name.lower():
        if 40.0 <= val <= 250.0:
            val = round(val / 10.0, 1)
        if 40.0 <= low <= 250.0:
            low = round(low / 10.0, 1)
        if 40.0 <= high <= 250.0:
            high = round(high / 10.0, 1)

    # Creatinine: 11 -> 1.1 or 14 -> 1.4
    elif "creatinine" in test_name.lower():
        if 5.0 <= val <= 35.0:
            val = round(val / 10.0, 1)
        if 5.0 <= low <= 35.0:
            low = round(low / 10.0, 1)
        if 5.0 <= high <= 35.0:
            high = round(high / 10.0, 1)

    # HbA1c: 64 -> 6.4
    elif "hba1c" in test_name.lower():
        if 30.0 <= val <= 180.0:
            val = round(val / 10.0, 1)
        if 30.0 <= low <= 180.0:
            low = round(low / 10.0, 1)
        if 30.0 <= high <= 180.0:
            high = round(high / 10.0, 1)

    # TSH: 65 -> 6.5
    elif "tsh" in test_name.lower():
        if 20.0 <= val <= 200.0:
            val = round(val / 10.0, 2)
        if 20.0 <= low <= 200.0:
            low = round(low / 10.0, 2)
        if 20.0 <= high <= 200.0:
            high = round(high / 10.0, 2)

    # Bilirubin: 12 -> 1.2
    elif "bilirubin" in test_name.lower():
        if 5.0 <= val <= 30.0:
            val = round(val / 10.0, 1)
        if 5.0 <= low <= 30.0:
            low = round(low / 10.0, 1)
        if 5.0 <= high <= 30.0:
            high = round(high / 10.0, 1)

    return val, low, high

def parse_lab_values(extracted_text: str) -> List[Dict[str, Any]]:
    """Parse structured lab parameters across multiple clinical panels."""
    results: List[Dict[str, Any]] = []
    seen_tests = set()

    # Sort test terms from longest to shortest to prevent prefix collision
    sorted_tests = sorted(LAB_TESTS.items(), key=lambda item: len(item[0]), reverse=True)

    cleaned_text = clean_ocr_artifacts(extracted_text)

    for raw_line in cleaned_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        normalized = line.lower()

        matched_test = None
        for key, info in sorted_tests:
            if normalized.startswith(key):
                matched_test = (key, info[0], info[1])
                break

        if not matched_test:
            continue

        key, display_name, category = matched_test

        # Don't add duplicate tests from the same report
        if display_name in seen_tests:
            continue

        remaining = normalized[len(key):].strip()
        remaining = remaining.lstrip(" :|\t")

        # Regex Pattern 1: Standard interval [value] [unit] [low] - [high]
        m_range = re.search(
            r'(\d+(?:\.\d+)?)\s*([a-zA-Z/%µμ\^0-9\.\-]*?)\s*(?:\(|\[)?\s*(\d+(?:\.\d+)?)\s*(?:-|–|—|to)\s*(\d+(?:\.\d+)?)\s*(?:\)|\])?',
            remaining
        )

        # Regex Pattern 2: Upper bound [value] [unit] < [high]
        m_upper = re.search(
            r'(\d+(?:\.\d+)?)\s*([a-zA-Z/%µμ\^0-9\.\-]*?)\s*(?:<|<=|upto|less than)\s*(\d+(?:\.\d+)?)',
            remaining
        )

        # Regex Pattern 3: Lower bound [value] [unit] > [low]
        m_lower = re.search(
            r'(\d+(?:\.\d+)?)\s*([a-zA-Z/%µμ\^0-9\.\-]*?)\s*(?:>|>=|greater than)\s*(\d+(?:\.\d+)?)',
            remaining
        )

        if m_range:
            value = float(m_range.group(1))
            unit = m_range.group(2).strip() or "units"
            low = float(m_range.group(3))
            high = float(m_range.group(4))

            value, low, high = sanitize_decimal_omissions(display_name, value, low, high)

            if low > high:
                continue

            status = "LOW" if value < low else "HIGH" if value > high else "WITHIN_RANGE"
            ref_text = f"{low} - {high}"

        elif m_upper:
            value = float(m_upper.group(1))
            unit = m_upper.group(2).strip() or "units"
            high = float(m_upper.group(3))
            low = 0.0

            value, low, high = sanitize_decimal_omissions(display_name, value, low, high)
            status = "HIGH" if value > high else "WITHIN_RANGE"
            ref_text = f"< {high}"

        elif m_lower:
            value = float(m_lower.group(1))
            unit = m_lower.group(2).strip() or "units"
            low = float(m_lower.group(3))
            high = 999999.0

            value, low, high = sanitize_decimal_omissions(display_name, value, low, high)
            status = "LOW" if value < low else "WITHIN_RANGE"
            ref_text = f"> {low}"

        else:
            continue

        seen_tests.add(display_name)
        results.append({
            "test_name": display_name,
            "category": category,
            "value": value,
            "unit": unit,
            "reference_range": {
                "low": low,
                "high": high
            },
            "reference_text": ref_text,
            "status": status
        })

    return results
