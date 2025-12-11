# CertTrack Product Requirements Document (PRD)

**Version:** 2.0
**Status:** In Development
**Objective:** To become the market-leading "Medical Credential Wallet" by fast-tracking parity with competitors like "EverCheck Wallet" and "Nurse.com".

---

## 1. Competitor Feature Gap Analysis

We acted as Senior Product Managers to analyze the market leaders.
**Benchmark Apps:** *EverCheck Wallet*, *Nurse.com*.

| Feature | EverCheck Wallet | Nurse.com | CertTrack (Current) | CertTrack (Target) |
| :--- | :--- | :--- | :--- | :--- |
| **License Tracking** | Yes (Automated verification) | Yes | Basic List | **Dynamic List + Details** |
| **Smart Notifications** | Yes (Email/Push) | Yes (Renewal reminders) | None | **Push Alerts (90/60/30 days)** |
| **Document Storage** | Yes (Photo capture) | Yes | None | **Photo Upload** |
| **Portability** | Yes (Share with employer) | Yes (Resume builder) | None | **Export Profile (PDF)** |
| **Profile** | Job Role, Dept | Specialty, CE credits | None | **Rich Profile Settings** |

**Conclusion:** CertTrack is currently MVP level. To compete, we must add **Storage**, **Proactive Alerts**, and **Portability**.

---

## 2. Roadmap: Fast-Track Features

The following features have been prioritized to close the gap.

### Feature A: License Photo Upload
*   **User Story:** "As a nurse, I want to snap a picture of my ACLS card so I have a digital backup if I lose the physical copy."
*   **Requirements:**
    *   Add "Photo" button to Add/Edit License screen.
    *   Store image locally (MVP) or cloud (V2).
    *   Display thumbnail in License Detail view.

### Feature B: Smart Notifications
*   **User Story:** "As a traveler, I want to be alerted 60 days before my state license expires so I can start the renewal process."
*   **Requirements:**
    *   Backend job to check `expiration_date` daily.
    *   Trigger Push Notification at:
        *   90 Days out
        *   60 Days out
        *   30 Days out
        *   1 Day out

### Feature C: Export Profile
*   **User Story:** "As a user applying for a job, I want to generate a PDF summary of all my active certifications."
*   **Requirements:**
    *   "Export" button on Home/Settings.
    *   Generate PDF list: Name, Provider, Expiration, Status.
    *   Share via system share sheet (Email/Message).

### Feature D: Profile Settings
*   **User Story:** "As a user, I want to update my job title and specialty so the app feels personalized."
*   **Requirements:**
    *   New "Settings" Tab.
    *   Fields: Name, Job Title (e.g., "RN"), Specialty (e.g., "ICU").
    *   Display "Name" and "Title" on the Home Header.

---

## 3. UI/UX Guidelines Update

To support these features, the UI architecture must evolve.

### Navigation Structure
*   **Tab 1: Licenses (Home)**
    *   List View (Current).
    *   **[NEW] Detail View:** Clicking a card opens a detailed screen with:
        *   Large Status Banner.
        *   License Photo.
        *   History/Notes.
*   **Tab 2: Explore** (Existing placeholder).
*   **Tab 3: Settings [NEW]**
    *   Profile Editor.
    *   Notification Preferences.
    *   Export Button.

### Visual Style
*   **Header:** continue using **Navy Blue (#1A237E)**.
*   **Actions:** Primary buttons (Save, Export) in **Navy Blue**.
*   **Alerts:** Expiring items highlight in **Gold (#FFD700)**.
