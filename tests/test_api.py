import pytest
import requests
import json

BASE_URL = "http://localhost:8000/api/checklists"

def test_create_checklist_positive():
    """
    Test Case 1: Valid Submission
    """
    payload = {
        "patient_id": "TEST-QA-POS-001",
        "surgery_type": "Cataract Surgery",
        "staff_id": "DR-QA",
        "role": "Anesthesiologist",
        "time_in": "2025-12-09T10:00:00",
        "checklist_data": {
            "signInCheck1": True,
            "signInCheck2": True
        }
    }
    response = requests.post(BASE_URL, json=payload)
    
    # Assertions
    assert response.status_code == 200, f"Expected 200, got {response.status_code}. Body: {response.text}"
    data = response.json()
    assert "id" in data
    assert data["patient_id"] == "TEST-QA-POS-001"
    print("\n[PASS] Positive Test: Valid Submission saved successfully.")

def test_create_checklist_negative_missing_field():
    """
    Test Case 2: Negative Test - Missing Patient ID
    """
    payload = {
        # "patient_id": "MISSING",
        "surgery_type": "Test Surgery",
        "staff_id": "NURSE-FAIL",
        "role": "Nurse",
        "checklist_data": {}
    }
    response = requests.post(BASE_URL, json=payload)
    
    # Assertions
    assert response.status_code == 422, f"Expected 422 for missing field, got {response.status_code}"
    print("\n[PASS] Negative Test: Missing field correctly rejected.")

def test_create_checklist_boundary_long_text():
    """
    Test Case 3: Boundary Test - Long String
    """
    long_string = "A" * 5000
    payload = {
        "patient_id": "TEST-QA-BOUND-001",
        "surgery_type": long_string, # Very long surgery type
        "staff_id": "QA-BOT",
        "role": "Tester",
        "checklist_data": {"check": True}
    }
    response = requests.post(BASE_URL, json=payload)
    
    # Assertions
    # We expect 200 OK (SQLite handles Text) or 422 if limited. As long as it's not 500 check is passed.
    assert response.status_code in [200, 422], f"Unexpected status code for long input: {response.status_code}"
    assert response.status_code != 500, "Server crashed on long input!"
    print(f"\n[PASS] Boundary Test: Long input handled with status {response.status_code}.")

if __name__ == "__main__":
    # If run directly (not via pytest command), run manually
    try:
        test_create_checklist_positive()
        test_create_checklist_negative_missing_field()
        test_create_checklist_boundary_long_text()
        print("\nAll Tests Passed!")
    except AssertionError as e:
        print(f"\n[FAIL] Test Failed: {e}")
