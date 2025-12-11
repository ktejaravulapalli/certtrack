def assess_risk(data: dict) -> dict:
    """
    Analyzes surgical data to determine risk level, safety score, and recommendations.
    
    Rules:
    1. Cardiac or Neuro surgery -> HIGH Risk (Score 40).
    2. Patient Age > 70 -> MEDIUM Risk (Score 75).
    3. Default -> LOW Risk (Score 100).
    """
    surgery_type = data.get("surgery_type", "").lower()
    patient_age = data.get("patient_age")
    
    score = 100
    recommendation = "Standard Post-Op Care"
    warnings = []
    
    # Rule 1: High Risk Surgeries
    if "cardiac" in surgery_type or "neuro" in surgery_type:
        score = 40
        recommendation = "ICU Monitoring Required"
        warnings.append("High Risk Surgery Detected based on Type.")
        
    # Rule 2: Geriatric Patient (Accumulative risk, but for simplicity we take the lowest score or modify)
    elif patient_age is not None and int(patient_age) > 70:
        score = min(score, 75)
        recommendation = "Geriatric Care Protocol & Monitor Vitals closely"
        warnings.append("Geriatric Patient Risk.")
        
    # If score is still 100, no warnings
    if score == 100:
        recommendation = "Standard Post-Op Care"
        
    return {
        "safety_score": score,
        "recommendation": recommendation,
        "warnings": warnings
    }
