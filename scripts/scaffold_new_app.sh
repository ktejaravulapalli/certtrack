#!/bin/bash
set -e

# AIQure App Splitter / Generator
# Usage: ./scripts/scaffold_new_app.sh

echo "============================================="
echo "   AIQure App Generator (Based on CertTrack)   "
echo "============================================="

# 1. Ask for New App Name
echo "Enter the name of the new app (CamelCase, e.g., NursePal):"
read -r APP_NAME

if [ -z "$APP_NAME" ]; then
  echo "Error: App Name cannot be empty."
  exit 1
fi

# Convert to lowercase for package/slug usage
APP_SLUG=$(echo "$APP_NAME" | tr '[:upper:]' '[:lower:]')
CURRENT_DIR=$(pwd)
TARGET_DIR="$CURRENT_DIR/../$APP_NAME"

echo "---------------------------------------------"
echo "New App Name: $APP_NAME"
echo "New App Slug: $APP_SLUG"
echo "Target Directory: $TARGET_DIR"
echo "---------------------------------------------"
read -p "Proceed? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

# 2. Copy Project (Excluding generated/heavy folders)
echo "Creating directory..."
mkdir -p "$TARGET_DIR"

echo "Copying files (this may take a moment)..."
rsync -av --progress . "$TARGET_DIR" \
    --exclude 'node_modules' \
    --exclude 'venv' \
    --exclude '__pycache__' \
    --exclude '.git' \
    --exclude '.DS_Store' \
    --exclude '.idea' \
    --exclude '.vscode' \
    --exclude 'aiqure.db' \
    --exclude 'dist' \
    --exclude 'build' \
    --exclude '.expo'

# 3. Rename Logic (Find & Replace "CertTrack" and "certtrack")
echo "Renaming configuration..."
cd "$TARGET_DIR"

# Platform: Mac/Linux sed differences. Using compatible loop with temp files or -i ''
# Find files to replace (standard config files & source)
grep -rl "CertTrack" . | while read -r file ; do
    sed -i '' "s/CertTrack/$APP_NAME/g" "$file"
done

grep -rl "certtrack" . | while read -r file ; do
    sed -i '' "s/certtrack/$APP_SLUG/g" "$file"
done

# 3.1 Rename Assets (Logo)
echo "Renaming Assets..."
# Rename any existing *_logo.svg to match the new app slug
find mobile/assets -name "*_logo.svg" -maxdepth 1 | while read -r file; do
    echo "Renaming asset: $file -> mobile/assets/${APP_SLUG}_logo.svg"
    mv "$file" "mobile/assets/${APP_SLUG}_logo.svg"
done

# 3.2 Ensure CORS is Permissive (Fix for Web Simulator)
echo "Configuring Backend CORS..."
if [ -f "backend/main.py" ]; then
    # Inject CORSMiddleware if missing (Naive check)
    if ! grep -q "CORSMiddleware" backend/main.py; then
        echo "Injecting CORS Middleware..."
        # Insert Import at top (simplistic)
        sed -i '' '1s/^/from fastapi.middleware.cors import CORSMiddleware\n/' backend/main.py
        # Insert Middleware add after app creation (looking for app = FastAPI(...))
        sed -i '' '/app = FastAPI/a\
app.add_middleware(\
    CORSMiddleware,\
    allow_origins=["*"],\
    allow_credentials=True,\
    allow_methods=["*"],\
    allow_headers=["*"],\
)' backend/main.py
    else
        # Replace existing allow_origins list with ["*"]
        sed -i '' 's/allow_origins=\[.*\].*/allow_origins=["*"],/g' backend/main.py
    fi
fi

# 3.3 Install Mobile Dependencies (Paper, Vector Icons)
echo "Installing Mobile Dependencies (Hardened)..."
if [ -d "mobile" ]; then
    cd mobile
    # Protocol: Force install to prevent "missing expo"
    echo "Running npm install..."
    npm install
    # Protocol: UI Kit Pre-load
    echo "Installing UI Kit (React Native Paper)..."
    npm install react-native-paper react-native-safe-area-context react-native-vector-icons
    cd ..
fi

# 4. Reset Database
echo "Resetting Database..."
if [ -f "backend/aiqure.db" ]; then
    rm backend/aiqure.db
fi
# Clear migrations if we had Alembic (we don't yet, but good practice to clear pycache)
find . -name "*.pyc" -delete
find . -name "__pycache__" -delete

echo "============================================="
echo "   SUCCESS! New App Created at:   "
echo "   $TARGET_DIR   "
echo "============================================="
echo "Next Steps:"
echo "1. cd $TARGET_DIR"
echo "2. git init"
echo "3. (Backend) cd backend && pip install -r requirements.txt"
echo "4. (Mobile) cd mobile && npm start (Dependencies already installed!)"
echo "5. Start coding '$APP_NAME'!"
