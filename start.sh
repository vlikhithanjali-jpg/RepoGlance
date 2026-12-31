#!/usr/bin/env bash

# RepoGlance Full-Stack Runner
# Starts Python Flask Backend & Vite React Frontend concurrently

set -e

echo "=========================================================="
echo "    🚀 Starting RepoGlance (Full-Stack Mode)"
echo "    Tagline: Every Repository Has a Story. Discover Its Health."
echo "=========================================================="

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Free ports 5001 and 3000 if previously occupied
lsof -ti:5001,3000 2>/dev/null | xargs kill -9 2>/dev/null || true

# 1. Check Python virtualenv
if [ ! -d "venv" ]; then
    echo "Creating Python virtualenv..."
    python3 -m venv venv
    ./venv/bin/pip install --upgrade pip
    ./venv/bin/pip install pandas matplotlib flask flask-cors requests
fi

# 2. Check if Matplotlib charts are generated
if [ ! -f "charts/language_distribution.png" ]; then
    echo "Running Python dataset analysis..."
    ./venv/bin/python analysis/data_analysis.py
fi

# 3. Start Python Backend in background
echo "Starting Flask Backend on http://localhost:5001 ..."
./venv/bin/python backend/app.py &
BACKEND_PID=$!

# Trap signals to cleanly kill backend when user exits
trap "echo 'Stopping RepoGlance...'; kill $BACKEND_PID 2>/dev/null || true; exit" SIGINT SIGTERM EXIT

# 4. Start React Frontend
echo ""
echo "=========================================================="
echo "    ✅ BACKEND RUNNING ON:  http://localhost:5001"
echo "    👉 OPEN FRONTEND UI AT: http://localhost:3000"
echo "    ⚠️ IMPORTANT: Keep this terminal window OPEN while testing!"
echo "=========================================================="
echo ""
cd frontend
npm run dev -- --host --port 3000
