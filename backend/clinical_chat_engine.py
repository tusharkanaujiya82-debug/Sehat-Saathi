"""
Deterministic Clinical Chat Engine for Dr. Asha.
Provides intelligent, multi-condition symptom triage and biomarker correlation
even when external GenAI APIs are unavailable or rate-limited.
"""
from typing import Dict, List, Any, Optional

def generate_asha_clinical_reply(
    message: str,
    patient_context: Optional[Dict[str, Any]] = None,
    lab_parameters: Optional[List[Dict[str, Any]]] = None,
    imaging_summary: Optional[Dict[str, Any]] = None,
    conversation_history: Optional[List[Dict[str, Any]]] = None
) -> str:
    msg = message.lower().strip()
    name = (patient_context.get("name") if patient_context else None) or "Arjun"
    
    # Extract symptoms from text
    has_fever = any(w in msg for w in ["fever", "bukhar", "temperature", "taap", "pyrexia", "hot", "garam"])
    has_rash = any(w in msg for w in ["rash", "rashes", "red spot", "chakte", "itching", "khujli", "spots", "laal"])
    has_fatigue = any(w in msg for w in ["fatigue", "thakan", "weakness", "kamzori", "tired", "exhausted", "lethargic", "susti"])
    has_body_pain = any(w in msg for w in ["body ache", "joint pain", "muscle pain", "haddi dard", "jodo me", "dard", "badan dard", "pain", "backache"])
    has_eye_pain = any(w in msg for w in ["eye pain", "behind eye", "retro-orbital", "aankh", "aankhon"])
    has_cough = any(w in msg for w in ["cough", "khansi", "phlegm", "balgam", "sputum", "cold", "sardi"])
    has_breathing = any(w in msg for w in ["breath", "saans", "wheezing", "asthma", "chest tight", "suffocat"])
    has_chest_pain = any(w in msg for w in ["chest pain", "seene me dard", "chest"])
    has_vomiting = any(w in msg for w in ["vomit", "ulti", "nausea", "mali", "jee ghabrana"])
    has_stomach = any(w in msg for w in ["stomach", "pet dard", "abdominal", "cramp", "belly", "loose motion", "diarrhea", "dast"])
    has_chills = any(w in msg for w in ["chill", "shiver", "thand", "kaanp"])
    has_bleeding = any(w in msg for w in ["bleed", "khoon", "bleeding gum", "bleeding gums", "masoodo se khoon", "nose bleed", "nakseer"])
    
    # Dental / Gum symptoms
    has_dental_gum = (
        any(w in msg for w in ["gum", "gums", "tooth", "teeth", "daant", "dant", "masooda", "masoodo", "masuda", "gingiv", "periodon", "pyorrhea", "mouth sore", "cavity", "ulcer", "chhale"]) or
        (("swollen" in msg or "soojan" in msg) and any(w in msg for w in ["gum", "mouth", "daant", "masood"]))
    )

    # Disease mentions
    mentions_dengue = "dengue" in msg
    mentions_malaria = "malaria" in msg
    mentions_typhoid = "typhoid" in msg
    mentions_pneumonia = "pneumonia" in msg or "opacity" in msg or "infiltrate" in msg
    mentions_covid = "covid" in msg or "corona" in msg

    # Lab biomarker checks
    platelets_val = None
    platelets_status = None
    wbc_val = None
    wbc_status = None
    crp_val = None
    crp_status = None
    abnormal_labs_list = []

    if lab_parameters:
        for p in lab_parameters:
            t_name = p.get("test_name", "").lower()
            val = p.get("value")
            status = p.get("status")
            if status in ["HIGH", "LOW"]:
                abnormal_labs_list.append(f"{p.get('test_name')} ({val} {p.get('unit', '')} - {status})")
            
            if "platelet" in t_name:
                platelets_val = val
                platelets_status = status
            elif "wbc" in t_name or "leukocyte" in t_name or "tlc" in t_name:
                wbc_val = val
                wbc_status = status
            elif "crp" in t_name or "c-reactive" in t_name:
                crp_val = val
                crp_status = status

    # Imaging checks
    has_scan_opacity = False
    if imaging_summary:
        if imaging_summary.get("prediction") == "PNEUMONIA / LUNG OPACITY":
            has_scan_opacity = True

    # -------------------------------------------------------------
    # CASE 1: DENTAL / GUM / ORAL HEALTH EVALUATION
    # Triggered by swollen gums, toothache, gingivitis, bleeding gums
    # -------------------------------------------------------------
    if has_dental_gum:
        lab_insight = ""
        if platelets_status == "LOW":
            lab_insight = (
                f"\n⚠️ **Lab Correlation:** Aapki active report mein platelet count low ({platelets_val}) darj hai. "
                "Thrombocytopenia ki sthiti mein masoodon se bleeding ka risk badh sakta hai, isliye iska vishesh dhyan rakhein."
            )
        elif abnormal_labs_list:
            lab_insight = f"\nAapki blood report mein {abnormal_labs_list[0]} active hai, jo sharir mein inflammatory reaction dikha sakta hai."

        return (
            f"Namaste {name}! Masoodon mein soojan (swollen gums) ya dard aamtaur par **Gingivitis (masoodon ki soojan)**, "
            f"daanton ke aas-paas bacterial plaque jama hone, ya oral infection ka sanket hota hai.{lab_insight}\n\n"
            f"🔍 **Sambhavit Kaaran (Possible Causes):**\n"
            f"• Bacterial Plaque ya Tartar ka jamav\n"
            f"• Masoodon ki bacterial inflammation ya mild gingivitis\n"
            f"• Hard toothbrush se brush karna ya masoodon par zyada pressure\n"
            f"• Vitamin C ya jaruri nutrients ki kami\n\n"
            f"📋 **Gharelu v Turant Rahat ke Kadam (Immediate Relief & Care):**\n"
            f"1. **Gungune Paani ka Gargle:** Din mein 2 se 3 baar halke gungune paani mein chauthai chammach namak daalkar kulla karein (warm salt water rinse). Yeh bacteria ko kam karta hai aur soojan ghatata hai.\n"
            f"2. **Soft Brush:** Keval **ultra-soft bristle** wale toothbrush ka prayog karein aur masoodon par halke haath se circular motion mein brush karein.\n"
            f"3. **Khan-paan:** Zyada garam, behad theekha (spicy), ya sakht khana khane se bachein taaki masoodon par chot na pahuche.\n\n"
            f"🏥 **Professional OPD Consultation:**\n"
            f"Masoodon ki takleef ko nazarandaz na karein. Ek qualified **Dentist (Dental Surgeon)** se OPD checkup karwayein taaki proper evaluation aur scaling/cleaning ho sake.\n"
            f"⚠️ *Red Flag:* Agar soojan gaal ya chehre tak phail rahi ho, bukhar ho, ya nigalne mein takleef ho, toh bina deri kiye turant dental emergency clinic dikhayein."
        )

    # -------------------------------------------------------------
    # CASE 2: DENGUE / VIRAL EXANTHEM EVALUATION
    # Triggered by: fever + rash, or fever + fatigue + rash, or mentions dengue,
    # or fever + low platelets.
    # -------------------------------------------------------------
    is_dengue_suspect = (
        mentions_dengue or
        (has_fever and has_rash) or
        (has_fever and has_fatigue and has_rash) or
        (has_fever and has_body_pain and has_rash) or
        (has_fever and platelets_status == "LOW") or
        (has_rash and platelets_status == "LOW")
    )

    if is_dengue_suspect:
        lab_insight = ""
        if platelets_val:
            lab_insight = f"\nAapki active blood report mein Platelets count {platelets_val} darj hai. "
            if platelets_status == "LOW" or (isinstance(platelets_val, (int, float)) and platelets_val < 150000):
                lab_insight += "Platelet count kam (Thrombocytopenia) hona viral dengue infection ka mukhya hallmark biomarker hai."
            else:
                lab_insight += "Dengue mein bukhar ke 3rd se 6th din ke beech platelets achanak gir sakte hain, isliye repeat monitoring behad zaroori hai."
        elif abnormal_labs_list:
            lab_insight = f"\nAapke blood report ke parameters ({', '.join(abnormal_labs_list[:2])}) active viral/inflammatory response darsha rahe hain."

        return (
            f"Namaste {name}! Aapne jo lakshan bataye hain — **tez bukhar (high fever), atyadhik thakan (fatigue), aur skin par rashes** — "
            f"yeh clinical presentation **Dengue fever (ya kisi acute viral infection jaise viral exanthem / chikungunya)** ki taraf kafi prabal sanket (strong indicator) karti hai.{lab_insight}\n\n"
            f"🔍 **Clinical Correlation & Samajh:**\n"
            f"• Dengue mein achanak tez bukhar ke saath sharir tootna, aankhon ke peeche dard, aur 2-4 din mein twacha par laal chakte (erythematous rash) aana behad aam hai.\n"
            f"• Is dauran blood mein platelets aur white blood cells (WBC) tezi se kam ho sakte hain.\n\n"
            f"📋 **Turant Zaroori Kadam (Immediate Action Plan):**\n"
            f"1. **Tests:** Turant ek **Dengue NS1 Antigen** (bukhar ke shuruati dinon ke liye) aur **Complete Blood Count (CBC)** test karwayein taaki platelets aur Hematocrit (PCV) monitor ho sakein.\n"
            f"2. **Hydration (Sabse Zaroori):** Har ghante paani, **ORS ka ghol**, nariyal paani, aur nimbu paani piyein taaki dehydration aur plasma leakage na ho.\n"
            f"3. **Dawai ki Savdhani:** Bukhar ke liye keval **Paracetamol** lein. **Bhool kar bhi Ibuprofen (Brufen), Combiflam, ya Aspirin na lein**, kyunki yeh platelets ko rok kar bleeding ka khatra badha sakti hain.\n\n"
            f"⚠️ **Khatre ke Sanket (Red Flags):**\n"
            f"Agar masoodon ya naak se bleeding ho, lagatar ulti aaye, pet mein tez dard ho, ya achanak chakkar aayein, toh bina 1 minute gawaye turant nazdeeki Hospital Emergency (ER) jayein. "
            f"Kripya turant kisi qualified general physician se physical examination zaroor karwayein."
        )

    # -------------------------------------------------------------
    # CASE 3: RESPIRATORY / PNEUMONIA CORRELATION
    # -------------------------------------------------------------
    if mentions_pneumonia or (has_cough and (has_fever or has_breathing or has_scan_opacity)):
        scan_note = ""
        if has_scan_opacity:
            scan_note = "Aapke chest scan mein bhi pulmonary opacity (consolidation) paayi gayi hai, jo fefdon mein active infection darshata hai."
        return (
            f"Namaste {name}! Aapki khansi aur bukhar ke lakshan lower respiratory tract infection ya bronchopneumonia ki sambhavna darsha rahe hain. {scan_note}\n\n"
            f"• **Recommended Actions:** Kisi chest physician ya doctor se stethoscope auscultation karwayein. "
            f"Sputum test aur Complete Blood Count (CBC) review karwayein.\n"
            f"• **Savdhani:** Saans lene mein takleef ya chest tightness hone par turant emergency medical care lein. Khansi ki dawai bina doctor ki salah ke na badlein."
        )

    # -------------------------------------------------------------
    # CASE 4: TYPHOID / ENTERIC FEVER
    # -------------------------------------------------------------
    if mentions_typhoid or (has_fever and (has_stomach or has_vomiting) and not has_rash):
        return (
            f"Namaste {name}! Bukhar ke saath pet dard ya ulti enteric fever (Typhoid) ya gastro-intestinal infection ka lakshan ho sakta hai.\n\n"
            f"• **Recommended Tests:** Typhidot / Widal test aur Blood Culture doctor ki salah se karwayein.\n"
            f"• **Diet:** Ubla hua paani, halki khichdi aur ORS lein. Bahar ka khana bilkul band karein aur physician se OPD checkup karwayein."
        )

    # -------------------------------------------------------------
    # CASE 5: MALARIA
    # -------------------------------------------------------------
    if mentions_malaria or (has_fever and has_chills):
        return (
            f"Namaste {name}! Thand aur kapkapi (chills/shivering) ke saath tez bukhar aana Malaria ya acute pyrexial illness ka lakshan ho sakta hai.\n\n"
            f"• **Action:** Malarial Antigen Card Test aur Peripheral Smear test karwayein.\n"
            f"• Khoob paani piyein aur doctor se proper antimalarial course ke liye consult karein."
        )

    # -------------------------------------------------------------
    # CASE 6: GASTROENTERITIS / DEHYDRATION
    # -------------------------------------------------------------
    if has_vomiting or has_stomach:
        return (
            f"Namaste {name}! Ulti ya pet mein dard acute gastroenteritis ya food infection ka sanket ho sakta hai.\n\n"
            f"• **Primary Care:** ORS (Oral Rehydration Solution) ghunt-ghunt karke piyein taaki dehydration na ho.\n"
            f"• Agar dehydration ke lakshan dikhein (jaise sookha gala, chakkar), toh turant doctor se injectables ya anti-emetic medicine ke liye sampark karein."
        )

    # -------------------------------------------------------------
    # CASE 7: GENERAL COMPREHENSIVE MULTIMODAL ADVICE (NO PRE-ASSUMED SYMPTOMS)
    # -------------------------------------------------------------
    active_labs_snippet = ""
    if abnormal_labs_list:
        active_labs_snippet = f"Aapki blood report mein {', '.join(abnormal_labs_list[:3])} abnormal biomarkers note kiye gaye hain. "
    
    chronic_note = ""
    if patient_context and patient_context.get("chronic_conditions"):
        conds = ", ".join(patient_context.get("chronic_conditions"))
        chronic_note = f"Aapki history mein {conds} darj hai, isliye iska vishesh dhyan rakhna zaroori hai. "

    return (
        f"Namaste {name}! Maine aapki baat dhyaan se sun li hai. {active_labs_snippet}{chronic_note}\n\n"
        f"Aapne jo takleef batayi hai, use sahi se monitor karna zaroori hai.\n\n"
        f"Kripya thoda aur vistar se batayein:\n"
        f"1. Yeh takleef aapko kitne dinon se mehsus ho rahi hai?\n"
        f"2. Kya yeh kisi specific samay ya kisi aahaar/activity ke baad badh jaati hai?\n"
        f"3. Kya iske saath sharir mein koi anya lakshan (jaise dard, kamzori ya bechaini) bhi mehsus ho rahe hain?\n\n"
        f"Aapke reports aur clinical situation ko dhyan mein rakhte hue kisi qualified physician se physical consultation lena sabse surakshit kadam hoga."
    )
