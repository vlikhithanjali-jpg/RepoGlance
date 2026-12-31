#!/usr/bin/env bash

# RepoGlance Background Runner
# Runs Flask Backend and React Frontend silently in background

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=========================================================="
echo "    🚀 Launching RepoGlance in BACKGROUND Mode"
echo "=========================================================="

# Stop any already running instances
lsof -ti:5001,3000 2>/dev/null | xargs kill -9 2>/dev/null || true
pkill -f "backend/app.py" 2>/dev/null || true
pkill -f "http.server 3000" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true

# 1. Build frontend if needed
if [ ! -d "frontend/dist" ] || [ ! -f "frontend/dist/index.html" ]; then
    echo "Building frontend..."
    cd frontend && npm run build && cd ..
fi

# 2. Start Python Backend in background (port 5001)
nohup ./venv/bin/python backend/app.py > backend.log 2>&1 &
echo "✓ Flask Backend started in background (port 5001)"

# 3. Start Frontend server in background (port 3000)
cd frontend/dist
nohup python3 -m http.server 3000 > /dev/null 2>&1 &
cd ../..
echo "✓ React Dashboard server started in background (port 3000)"

sleep 1

echo ""
echo "=========================================================="
echo "    🎉 SUCCESS! RepoGlance is running in background!"
echo "    👉 Web Dashboard:    http://localhost:3000"
echo "    👉 Flask & Built UI: http://localhost:5001"
echo "    ℹ️ You can close this terminal anytime, it will KEEP RUNNING."
echo "    🛑 To stop it later, run: ./stop.sh"
echo "=========================================================="
