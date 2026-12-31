#!/usr/bin/env bash

# RepoGlance Stop Runner
# Cleanly terminates background Flask backend & React dashboard

echo "Stopping RepoGlance..."
lsof -ti:5001,3000 2>/dev/null | xargs kill -9 2>/dev/null || true
pkill -f "backend/app.py" 2>/dev/null || true
pkill -f "http.server 3000" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
echo "✓ RepoGlance servers stopped."
