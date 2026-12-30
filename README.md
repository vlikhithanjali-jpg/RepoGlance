# RepoGlance

RepoGlance is a web app that takes a GitHub repository link and gives it a health score and grade.

## Features

- Accepts a full GitHub URL or the `owner/repo` shorthand
- Shows repository details such as stars, forks, open issues, language and license
- Breaks the health score down in a scorecard
- Includes a dashboard and charts built from a bundled sample dataset

## How the score works

| Part | Weight | What it measures |
|---|---|---|
| Freshness | 35% | Days since the last push. Full marks within 30 days, zero after 730 |
| Resolution | 30% | Closed issues as a share of all issues |
| Turnaround | 25% | Median days to resolve an issue. Full marks at 7 days or less, zero at 180 |
| Community | 10% | Forks divided by stars. Full marks at a ratio of 0.25 or more |

Grades: **A** (85 and above), **B** (70 to 84), **C** (55 to 69), **D** (40 to 54), **F** (below 40). Archived repositories are marked "Archived".

## Tech stack

React, Vite, Tailwind CSS, Recharts and Lucide icons. Live data comes from the GitHub REST API.

## Run it locally

You need Node.js (the deployment workflow uses version 20).

```bash
git clone https://github.com/vlikhithanjali-jpg/RepoGlance.git
cd RepoGlance/frontend
npm ci
npm run dev
```

Then open http://localhost:3000.

To create a production build, run `npm run build`.

## Deployment

A GitHub Actions workflow (`.github/workflows/deploy.yml`) builds the frontend and deploys it to GitHub Pages on each push to `main`.

## Known limitations

- Turnaround time is not measured yet. The app assumes a median of 14 days.
- Scores for the sample dataset also use an estimate of closed issues (1.5 times the dataset's issue count).
- If a live lookup fails and the repository is not in the sample dataset, the app shows placeholder figures with a notice. These are not real data.
- The open issue count from GitHub includes open pull requests, while the closed count covers issues only. This can lower the resolution score.
- GitHub limits requests made without signing in, so lookups may fail after heavy use.
