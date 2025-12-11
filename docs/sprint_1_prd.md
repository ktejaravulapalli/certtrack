# Product Requirements Document (PRD)
## Product: CertTrack (Pre-Op Surgical Safety)

### 1. Overview
CertTrack is a critical mobile application within the AIQure ecosystem. It ensures that all necessary safety checks are performed by Anesthesiologists and Nurses before a surgery begins, reducing errors and improving patient outcomes.

### 2. User Stories

#### For Anesthesiologists
- **US 1.1:** As an Anesthesiologist, I want to view a list of assigned surgeries so that I can select the correct patient.
- **US 1.2:** As an Anesthesiologist, I want to complete the "Sign In" phase checklist (e.g., anesthesia equipment check, pulse oximetry on patient) to ensure readiness for induction.
- **US 1.3:** As an Anesthesiologist, I want to add notes to specific checklist items to document any anomalies or special considerations.

#### For Nurses
- **US 2.1:** As a Nurse, I want to verify the patient's identity (Patient ID, Name, DOB) against the wristband to prevent patient mix-ups.
- **US 2.2:** As a Nurse, I want to confirm the surgical site marking with the patient to ensure the correct operation is performed.
- **US 2.3:** As a Nurse, I want to record the "Time In" when the patient enters the OR and "Time Out" when the surgery concludes for accurate logging.

### 3. Data Requirements

The following data fields are required for the checklist feature:

| Field Name | Type | Description |
|------------|------|-------------|
| `checklist_id` | UUID | Unique identifier for the checklist instance. |
| `patient_id` | String | Unique ID of the patient (linked to EMR). |
| `surgery_type` | String | Type of surgery (e.g., "Appendectomy"). |
| `staff_id` | String | ID of the staff member filling the checklist. |
| `role` | Enum | Role of the staff member (Anesthesiologist, Nurse). |
| `time_in` | DateTime | Timestamp when the patient enters the OR. |
| `time_out` | DateTime | Timestamp when the patient leaves the OR. |
| `checklist_items` | JSON | Key-value pairs of checklist items and their status (True/False/NA). |
| `notes` | String | Optional notes or comments. |
| `status` | Enum | Current status of the checklist (Pending, In Progress, Completed). |

### 4. Mobile UI Wireframe Description

#### Screen 1: Patient Selection
- **Header:** "CertTrack"
- **Body:** List of patients scheduled for surgery today. Each card shows: Name, Patient ID, Surgery Type, Scheduled Time.
- **Action:** Tapping a card navigates to the Checklist Screen.

#### Screen 2: Checklist Interface
- **Header:** Patient Name & ID. Status indicator (e.g., "Pending").
- **Tabs/Steps:** Segmented control for phases: "Sign In", "Time Out", "Sign Out".
- **List View:**
    - Each check item is a row.
    - **Left:** Description text (e.g., "Patient confirmed identity").
    - **Right:** Toggle switch or Yes/No/NA buttons.
- **Input Fields:**
    - "Time In" and "Time Out" are shown as specific fields at the top or appropriate section, tapping them opens a DateTime picker.
- **Footer:** "Submit / Complete" button. Disabled if required fields are missing.

#### Screen 3: Summary & Confirmation
- **Display:** Read-only view of completed checks.
- **Action:** "Confirm & Sign" button.
- **Feedback:** Success modal "Checklist Saved" upon completion, returning to Patient Selection.
