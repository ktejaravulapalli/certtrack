import requests
import json
import pytest

BASE_URL = "http://localhost:8000/api/checklists"

def test_ai_risk_high():
    """
    Test Case 1: High Risk (Cardiac Surgery)
    """
    payload = {
        "patient_id": "TEST-AI-HIGH",
        "surgery_type": "Cardiac Bypass",
        "staff_id": "DR-AI",
        "role": "Anesthesiologist",
        "patient_age": 45,
        "checklist_data": {"ready": True}
    }
    response = requests.post(BASE_URL, json=payload)
    assert response.status_code == 200
    data = response.json()
    
    print(f"\n[HIGH RISK CHECK] Score: {data.get('safety_score')}, Warn: {data.get('warnings')}")
    assert data["safety_score"] == 40
    assert "High Risk Surgery Detected based on Type." in data["warnings"]

def test_ai_risk_medium():
    """
    Test Case 2: Medium Risk (Age > 70)
    """
    payload = {
        "patient_id": "TEST-AI-MED",
        "surgery_type": "Cataract",
        "staff_id": "DR-AI",
        "role": "Ophthalmologist",
        "patient_age": 75,
        "checklist_data": {"ready": True}
    }
    response = requests.post(BASE_URL, json=payload)
    assert response.status_code == 200
    data = response.json()
    
    print(f"\n[MEDIUM RISK CHECK] Score: {data.get('safety_score')}, Warn: {data.get('warnings')}")
    assert data["safety_score"] == 75
    assert "Geriatric Patient Risk." in data["warnings"]

def test_ai_risk_low():
    """
    Test Case 3: Low Risk (Standard)
    """
    payload = {
        "patient_id": "TEST-AI-LOW",
        "surgery_type": "Knee Arthroscopy",
        "staff_id": "DR-AI",
        "role": "Surgeon",
        "patient_age": 30,
        "checklist_data": {"ready": True}
    }
    response = requests.post(BASE_URL, json=payload)
    assert response.status_code == 200
    data = response.json()
    
    print(f"\n[LOW RISK CHECK] Score: {data.get('safety_score')}")
    assert data["safety_score"] == 100
    assert len(data["warnings"]) == 0

if __name__ == "__main__":
    try:
        test_ai_risk_high()
        test_ai_risk_medium()
        test_ai_risk_low()
        print("\nAll AI Logic Tests Passed!")
    except AssertionError as e:
        print(f"\n[FAIL] Test Failed: {e}")
