# Engineering Agent Protocols

## 1. File Integrity (The "Ghost File" Rule)
- **Problem:** We often create Routes (e.g., "app/details.tsx") pointing to Components that don't exist yet.
- **Rule:** NEVER create an import statement for a component unless you have CONFIRMED the file exists.
- **Procedure:**
  1. Create the UI Component first (e.g., "components/MyScreen.jsx").
  2. Create the Route second (e.g., "app/my-screen.tsx").

## 2. Path Safety (The "GPS" Rule)
- **Problem:** We frequently use "../../" which breaks in nested folders.
- **Rule:** When importing from the "components" folder into the "app" folder, ALWAYS use standard paths.
- **Guideline:** Prefer absolute paths (if configured) or carefully check directory depth.

## 3. Connectivity (The "CORS" Rule)
- **Problem:** Mobile apps fail to connect to Backend due to CORS or localhost issues.
- **Rule:** Every new Backend "main.py" MUST include:
  - CORSMiddleware allowing origins=["*"].
  - Bind to "0.0.0.0" in Docker.

## 4. Mobile Setup (The "Missing Engine" Rule)
- **Problem:** "expo" module is often missing after scaffolding.
- **Rule:** After generating a mobile folder, YOU MUST verify that "npm install" has run inside "mobile/".
