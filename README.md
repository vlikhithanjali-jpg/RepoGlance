# RepoGlance — GitHub Repository Complexity & Health Card

> **Tagline:** Every Repository Has a Story. Discover Its Health.

RepoGlance is a developer-focused SaaS platform and developer tool that analyzes GitHub repositories to deliver a multi-dimensional health scorecard evaluating repository activity, maintenance velocity, issue resolution, and community traction.

---

## 🌟 Key Features

1. **Premium Dark Developer SaaS Dashboard**
   - Built with React, Tailwind CSS, and Recharts.
   - Deep navy aesthetic (`#070b14` / `#0b0f19`) with purple/blue glowing accents.
   - Live repository exploration across verified open-source benchmarks.

2. **Multi-Factor Health Scorecard (Phase 4 Specification)**
   - **Freshness Score (35%)**: Tracks commit push velocity (`<=30d: 100`, linear to `60 at 90d`, `20 at 365d`, `0 beyond 730d`).
   - **Resolution Score (30%)**: Issue resolution efficiency: `Closed Issues / (Open Issues + Closed Issues) × 100`.
   - **Turnaround Score (25%)**: Median issue closure turnaround (`<=7d: 100`, down to `50 at 30d`, `0 at 180+d`).
   - **Community Score (10%)**: Active developer engagement: `min(100, (Forks / Stars) × 100 / 0.25)`.
   - **Dynamic Weight Rescaling**: Seamlessly handles partial data without inventing artificial values.
   - **Standardized Health Grade**:
     - `85 – 100`: **Grade A** (Pristine Health)
     - `70 – 84`: **Grade B** (Healthy & Sustainable)
     - `55 – 69`: **Grade C** (Moderate Activity)
     - `40 – 54`: **Grade D** (Maintenance Backlog)
     - `< 40`: **Grade F** (Stalled)
     - Archived repositories display **Archived** status.

3. **Python Pandas Data Analysis & Matplotlib Visualizations**
   - Rigorous data cleaning, deduplication, and missing-value handling on `github_repos.csv`.
   - Generates 4 high-resolution Matplotlib charts:
     - `charts/language_distribution.png`
     - `charts/top_repos_stars.png`
     - `charts/top_repos_forks.png`
     - `charts/repo_activity.png`

4. **Zero-Token GitHub REST API Integration**
   - Parses URLs (`https://github.com/owner/repo` or `owner/repo`).
   - Extracts real-time telemetry (stars, forks, open issues, language, size, last push, branch).
   - Graceful fallback for rate limits (403), repository not found (404), and offline states.

5. **Chrome Extension (Manifest V3)**
   - Detects GitHub repository pages automatically.
   - Injects the RepoGlance health scorecard directly into the GitHub repository interface.
   - Caches responses in `chrome.storage.local` for 6 hours.
   - Supports GitHub light and dark themes.

---

## 📁 Project Structure

```text
repository/
├── analysis/
│   ├── data_analysis.py          # Pandas data processing & Matplotlib chart generation
│   └── dataset_report.json       # Exported statistical summary of dataset
├── backend/
│   ├── app.py                    # Flask REST API server & GitHub API proxy
│   └── scoring.py                # Python implementation of Health Score algorithm
├── charts/                       # Generated Matplotlib charts (.png)
│   ├── language_distribution.png
│   ├── repo_activity.png
│   ├── top_repos_forks.png
│   └── top_repos_stars.png
├── extension/                    # Chrome Extension (Manifest V3)
│   ├── content.js                # GitHub repository page injection & scoring
│   ├── manifest.json             # Manifest V3 specification
│   ├── popup.html / popup.js     # Toolbar popup search
│   └── styles.css                # Scoped GitHub light/dark theme styling
├── frontend/                     # React + Vite + Tailwind + Recharts
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── RepoAnalysisPage.jsx
│   │   │   ├── HealthScorecard.jsx
│   │   │   ├── DatasetAnalyticsPage.jsx
│   │   │   └── Footer.jsx
│   │   ├── data/
│   │   │   └── dataset.js        # Integrated verified dataset
│   │   ├── utils/
│   │   │   ├── githubApi.js      # Public REST API client & parser
│   │   │   └── scoring.js        # JavaScript Health Scoring engine
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
├── github_repos.csv              # Real dataset (92 top repositories)
├── start.sh                      # One-click startup script
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. One-Click Launch (Recommended)
Run the automated launch script:
```bash
./start.sh
```
This script checks the Python environment, runs data analysis, starts the Flask API on `http://localhost:5001`, and starts the React frontend on `http://localhost:3000`.

---

### 2. Manual Component Setup

#### Python Environment & Data Analysis
```bash
# Create and activate virtual environment
python3 -m venv venv
./venv/bin/pip install pandas matplotlib flask flask-cors requests

# Run dataset analysis and generate Matplotlib charts
./venv/bin/python analysis/data_analysis.py
```

#### Run Flask Backend
```bash
./venv/bin/python backend/app.py
```
Backend API will be accessible at `http://localhost:5001`.

#### Run React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:3000`.

---

### 3. Loading the Chrome Extension
1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top-right corner).
3. Click **Load unpacked**.
4. Select the `extension/` folder in this repository.
5. Visit any GitHub repository (e.g. `https://github.com/facebook/react` or `https://github.com/freeCodeCamp/freeCodeCamp`) to see the RepoGlance health card automatically injected!

---

## 🎓 College Viva & Interview Guide

### Q1: Why use dynamic weight rescaling instead of filling missing metrics with zero?
> **Answer:** Filling missing metrics with zero artificially penalizes repositories where data is unavailable (e.g., if issue tracking is disabled or closed issue count is rate-limited). By dynamically rescaling the active weights ($\sum w_i = 1.0$), the score accurately reflects the dimensions that *can* be verified without introducing synthetic bias.

### Q2: How does the Chrome Extension handle single-page navigation on GitHub?
> **Answer:** GitHub uses Turbo / pjax for soft page transitions without full browser reloads. RepoGlance listens to `turbo:load`, `pjax:end`, and `popstate` events to re-extract the repository slug and refresh the scorecard seamlessly.

### Q3: How are unauthenticated GitHub API rate limits handled?
> **Answer:** GitHub's public REST API allows 60 unauthenticated requests per hour per IP. RepoGlance handles HTTP 403 responses by displaying the reset time, falling back to cached local dataset benchmarks, and caching browser extension queries in `chrome.storage.local` for 6 hours.
