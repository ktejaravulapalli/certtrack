# AIQure - Hospital Staff Lifestyle App

## Directory Structure

| Directory | Responsible Agent | Stack |
|-----------|-------------------|-------|
| `/backend` | EngineeringAgent, AILogicAgent | Python, FastAPI |
| `/mobile` | EngineeringAgent | React Native, Expo |
| `/web` | BusinessOpsAgent | React, Vite |
| `/infrastructure` | DevOpsAgent | Docker, Terraform |
| `/docs` | ProductDesignAgent | Markdown |
| `/tests` | QAAgent | Pytest, Jest |

## Getting Started

### Backend
\`\`\`bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
\`\`\`

### Mobile
\`\`\`bash
cd mobile
npm install
npx expo start
\`\`\`

### Web
\`\`\`bash
cd web
npm install
npm run dev
\`\`\`
