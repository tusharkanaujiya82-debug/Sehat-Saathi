import os
import shutil
from PIL import Image, ImageDraw, ImageFont

def generate_mock_lab_report(output_path: str):
    # Dimensions: standard A4 ratio in pixels (800 x 1130)
    width = 850
    height = 1150
    
    # Clean white background
    image = Image.new("RGB", (width, height), color="#ffffff")
    draw = ImageDraw.Draw(image)
    
    # Try to load standard fonts, fallback to default if not available
    try:
        title_font = ImageFont.truetype("arial.ttf", 20)
        subtitle_font = ImageFont.truetype("arial.ttf", 11)
        bold_font = ImageFont.truetype("arialbd.ttf", 13)
        regular_font = ImageFont.truetype("arial.ttf", 12)
        small_font = ImageFont.truetype("arial.ttf", 10)
        flag_font = ImageFont.truetype("arialbd.ttf", 11)
    except Exception:
        title_font = ImageFont.load_default()
        subtitle_font = ImageFont.load_default()
        bold_font = ImageFont.load_default()
        regular_font = ImageFont.load_default()
        small_font = ImageFont.load_default()
        flag_font = ImageFont.load_default()

    # --- TOP HEADER BANNER ---
    draw.rectangle([(0, 0), (width, 85)], fill="#173f3a")
    draw.rectangle([(0, 85), (width, 90)], fill="#d9f374")
    
    # Brand Title
    draw.text((30, 20), "METRO CARE DIAGNOSTICS & PATHOLOGY LAB", fill="#ffffff", font=title_font)
    draw.text((30, 48), "NABL ACCREDITED CLINICAL LABORATORY | ISO 15189:2022 CERTIFIED", fill="#d9f374", font=subtitle_font)
    draw.text((30, 64), "Plot 42, Health City Complex, New Delhi - 110029 | Tel: +91 11 4982 7700", fill="#c3ded8", font=small_font)
    
    # Emergency / Report ID badge
    draw.rectangle([(width - 190, 20), (width - 30, 68)], fill="#23544d", outline="#d9f374", width=1)
    draw.text((width - 180, 26), "LAB REF: #MC-98421", fill="#d9f374", font=bold_font)
    draw.text((width - 180, 46), "DATE: 01-NOV-2026", fill="#ffffff", font=small_font)

    # --- PATIENT DEMOGRAPHICS BOX ---
    draw.rectangle([(30, 105), (width - 30, 195)], fill="#f6faf8", outline="#d5e5e0", width=1)
    
    # Left column: Patient details
    draw.text((45, 115), "Patient Name:", fill="#66827b", font=small_font)
    draw.text((140, 115), "ARJUN SHARMA", fill="#173f3a", font=bold_font)
    
    draw.text((45, 138), "Age / Gender:", fill="#66827b", font=small_font)
    draw.text((140, 138), "28 Yrs / Male", fill="#173f3a", font=regular_font)
    
    draw.text((45, 161), "Referred By:", fill="#66827b", font=small_font)
    draw.text((140, 161), "Dr. R. K. Gupta, MD (Internal Med)", fill="#173f3a", font=regular_font)

    # Right column: Sample details
    draw.text((460, 115), "Sample ID:", fill="#66827b", font=small_font)
    draw.text((560, 115), "S-20261101-789", fill="#173f3a", font=bold_font)
    
    draw.text((460, 138), "Collection Date:", fill="#66827b", font=small_font)
    draw.text((560, 138), "01-Nov-2026 08:30 AM", fill="#173f3a", font=regular_font)
    
    draw.text((460, 161), "Report Status:", fill="#66827b", font=small_font)
    draw.text((560, 161), "FINAL / VERIFIED", fill="#1e7054", font=bold_font)

    # --- TABLE HEADER ---
    y = 215
    draw.rectangle([(30, y), (width - 30, y + 32)], fill="#eaf4f1")
    draw.text((45, y + 9), "TEST DESCRIPTION", fill="#173f3a", font=bold_font)
    draw.text((320, y + 9), "OBSERVED VALUE", fill="#173f3a", font=bold_font)
    draw.text((470, y + 9), "UNIT", fill="#173f3a", font=bold_font)
    draw.text((560, y + 9), "REFERENCE INTERVAL", fill="#173f3a", font=bold_font)
    draw.text((735, y + 9), "STATUS", fill="#173f3a", font=bold_font)
    
    draw.line([(30, y + 32), (width - 30, y + 32)], fill="#173f3a", width=2)
    y += 38

    # --- SECTION 1: COMPLETE BLOOD COUNT (CBC) ---
    draw.text((45, y), "COMPLETE BLOOD COUNT (CBC) & INFLAMMATORY PANEL", fill="#173f3a", font=bold_font)
    draw.line([(45, y + 18), (420, y + 18)], fill="#b2d4cb", width=1)
    y += 28

    cbc_tests = [
        ("Hemoglobin (Hb)", "13.8", "g/dL", "13.0 - 17.0", "NORMAL", False),
        ("Total Leukocyte Count (WBC)", "15,600", "/mcL", "4,000 - 11,000", "HIGH", True),
        ("Neutrophils", "79", "%", "40 - 70", "HIGH", True),
        ("Absolute Neutrophil Count", "12,324", "/mcL", "2,000 - 7,000", "HIGH", True),
        ("Lymphocytes", "15", "%", "20 - 40", "LOW", True),
        ("Monocytes", "4", "%", "2 - 8", "NORMAL", False),
        ("Eosinophils", "2", "%", "1 - 6", "NORMAL", False),
        ("Basophils", "0.5", "%", "0 - 1", "NORMAL", False),
        ("Platelet Count", "245,000", "/mcL", "150,000 - 450,000", "NORMAL", False),
        ("Erythrocyte Sedimentation Rate (ESR)", "38", "mm/hr", "0 - 15", "HIGH", True),
    ]

    for name, val, unit, ref, status, is_flagged in cbc_tests:
        # Alternating row background for flagged
        if is_flagged:
            draw.rectangle([(30, y - 2), (width - 30, y + 22)], fill="#fef2f2")
        
        draw.text((45, y + 2), name, fill="#1c3d37", font=bold_font if is_flagged else regular_font)
        draw.text((320, y + 2), val, fill="#991b1b" if is_flagged else "#173f3a", font=bold_font if is_flagged else regular_font)
        draw.text((470, y + 2), unit, fill="#5a746e", font=regular_font)
        draw.text((560, y + 2), ref, fill="#5a746e", font=regular_font)
        
        # Status pill
        if is_flagged:
            draw.rectangle([(735, y), (795, y + 20)], fill="#fee2e2", outline="#f87171", width=1)
            draw.text((745, y + 3), status, fill="#991b1b", font=flag_font)
        else:
            draw.text((745, y + 3), "Normal", fill="#1e7054", font=small_font)
            
        draw.line([(30, y + 24), (width - 30, y + 24)], fill="#edf3f0", width=1)
        y += 28

    # --- SECTION 2: ACUTE PHASE REACTANTS & BIOCHEMISTRY ---
    y += 12
    draw.text((45, y), "ACUTE PHASE REACTANTS & BIOCHEMICAL SCREEN", fill="#173f3a", font=bold_font)
    draw.line([(45, y + 18), (380, y + 18)], fill="#b2d4cb", width=1)
    y += 28

    chem_tests = [
        ("C-Reactive Protein (CRP), Quantitative", "48.5", "mg/L", "< 5.0", "HIGH", True),
        ("Fasting Blood Sugar (FBS)", "94", "mg/dL", "70 - 100", "NORMAL", False),
        ("Serum Creatinine", "0.9", "mg/dL", "0.7 - 1.3", "NORMAL", False),
        ("Blood Urea Nitrogen (BUN)", "14.2", "mg/dL", "7 - 20", "NORMAL", False),
        ("Serum Bilirubin (Total)", "0.8", "mg/dL", "0.2 - 1.2", "NORMAL", False),
        ("SGPT / ALT", "28", "U/L", "7 - 56", "NORMAL", False),
    ]

    for name, val, unit, ref, status, is_flagged in chem_tests:
        if is_flagged:
            draw.rectangle([(30, y - 2), (width - 30, y + 22)], fill="#fef2f2")
            
        draw.text((45, y + 2), name, fill="#1c3d37", font=bold_font if is_flagged else regular_font)
        draw.text((320, y + 2), val, fill="#991b1b" if is_flagged else "#173f3a", font=bold_font if is_flagged else regular_font)
        draw.text((470, y + 2), unit, fill="#5a746e", font=regular_font)
        draw.text((560, y + 2), ref, fill="#5a746e", font=regular_font)
        
        if is_flagged:
            draw.rectangle([(735, y), (795, y + 20)], fill="#fee2e2", outline="#f87171", width=1)
            draw.text((745, y + 3), status, fill="#991b1b", font=flag_font)
        else:
            draw.text((745, y + 3), "Normal", fill="#1e7054", font=small_font)
            
        draw.line([(30, y + 24), (width - 30, y + 24)], fill="#edf3f0", width=1)
        y += 28

    # --- PATHOLOGY CLINICAL IMPRESSION ---
    y += 18
    draw.rectangle([(30, y), (width - 30, y + 90)], fill="#f8faf9", outline="#d5e5e0", width=1)
    draw.text((45, y + 10), "PATHOLOGIST CLINICAL IMPRESSION & INTERPRETATION:", fill="#173f3a", font=bold_font)
    impression_text = (
        "1. Marked Leukocytosis (15,600 /mcL) with absolute neutrophilia (79%) and low lymphocyte fraction.\n"
        "2. Significantly elevated C-Reactive Protein (48.5 mg/L) and ESR (38 mm/hr), strongly consistent\n"
        "   with an active acute bacterial or lower respiratory tract infectious / inflammatory process.\n"
        "3. Renal function (Creatinine/BUN) and fasting blood glucose within normal baseline limits."
    )
    draw.text((45, y + 30), impression_text, fill="#27433e", font=small_font)
    
    # --- FOOTER & SIGNATURES ---
    y += 110
    draw.line([(30, y), (width - 30, y)], fill="#173f3a", width=1)
    
    draw.text((45, y + 15), "Technologist: Rajesh Kumar, DMLT", fill="#66827b", font=small_font)
    draw.text((45, y + 30), "Laboratory verified via automated Abbott Alinity & Sysmex XN-550 analyzers", fill="#8aa29c", font=small_font)
    
    draw.text((width - 250, y + 15), "Dr. Sunita Kapoor, MD (Pathology)", fill="#173f3a", font=bold_font)
    draw.text((width - 250, y + 32), "Consultant Pathologist & Lab Director", fill="#66827b", font=small_font)
    draw.text((width - 250, y + 46), "Reg No: DMC/R/48201", fill="#8aa29c", font=small_font)

    # Save
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    image.save(output_path, "PNG", dpi=(150, 150))
    print(f"Generated mock blood report at: {output_path}")

if __name__ == "__main__":
    target_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "mock_reports"))
    os.makedirs(target_dir, exist_ok=True)
    
    # 1. Generate Blood Report
    out_file = os.path.join(target_dir, "mock_blood_report_infection.png")
    generate_mock_lab_report(out_file)
    
    # 2. Copy AI-generated X-ray with opacity into mock_reports
    xray_src = r"C:\Users\TUSHAR\.gemini\antigravity\brain\01375c76-46f2-488d-ada4-ffec50d0fb1c\mock_chest_xray_1793539803549.jpg"
    if os.path.exists(xray_src):
        xray_dst = os.path.join(target_dir, "mock_chest_xray_pneumonia.jpg")
        shutil.copy2(xray_src, xray_dst)
        print(f"Copied mock chest radiograph to: {xray_dst}")

    # 3. Copy normal chest radiograph
    norm_src = os.path.abspath(os.path.join(os.path.dirname(__file__), "data", "demo_xray", "val", "NORMAL", "sample_0.png"))
    if os.path.exists(norm_src):
        norm_dst = os.path.join(target_dir, "mock_chest_xray_normal.png")
        shutil.copy2(norm_src, norm_dst)
        print(f"Copied normal chest radiograph to: {norm_dst}")
