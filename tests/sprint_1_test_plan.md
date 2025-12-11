# Test Plan: Pre-Op Surgical Safety Checklist (Sprint 1)

## Overview
This test plan covers the backend API validation for the "CertTrack" Pre-Op Surgical Safety Checklist feature.

## Test Scope
- **Component**: Backend API (`/api/checklists`)
- **Type**: Functional, Validation, Boundary
- **Tools**: Pytest, Requests

## Test Cases

### 1. Positive Test: Valid Submission
**Description**: Verify that a checklist with all valid fields (including required timestamps and boolean flags) is saved correctly.
- **Input**:
    ```json
    {
        "patient_id": "TEST-POS-001",
        "surgery_type": "Knee Replacement",
        "staff_id": "NURSE-A",
        "role": "Nurse",
        "time_in": "2023-10-27T10:00:00",
        "time_out": "2023-10-27T12:00:00",
        "checklist_data": {"verified": true}
    }
    ```
- **Expected Result**: HTTP 200 OK, Response contains valid `id`.

### 2. Negative Test: Missing Required Field
**Description**: Verify that submission fails if `patient_id` is missing.
- **Input**: Payload without `patient_id`.
- **Expected Result**: HTTP 422 Unprocessable Entity.

### 3. Boundary Test: Extremely Long Input
**Description**: Verify system behavior when `surgery_type` receives a very long string.
- **Input**: `surgery_type` with 5000+ characters.
- **Expected Result**:
    - Ideally: HTTP 422 (if constrained) or HTTP 200 (if database supports Text).
    - For this sprint: We expect it to be handled (likely 200 OK or 422, but not 500 Crash).

## Execution Strategy
- Automated Python script using `pytest` and `requests`.
- Target: `http://localhost:8000` (Docker Backend).
