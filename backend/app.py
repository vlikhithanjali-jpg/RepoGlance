"""
RepoGlance - Flask Backend Server

This backend handles 3 core responsibilities:
1. Loads and caches the local GitHub repository dataset (github_repos.csv)
2. Serves dataset analytics and summary statistics for the frontend dashboard
3. Acts as an API proxy to the GitHub Public REST API to fetch live repo data
   and compute health scores without requiring user authentication tokens.
"""

import os
import sys
import requests
import pandas as pd
import numpy as np
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

# Add backend directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scoring import compute_repository_health

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin requests so the React frontend can call this API

# Resolve dataset file location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.abspath(os.path.join(BASE_DIR, '..'))

DATASET_CANDIDATES = [
    os.path.join(PROJECT_ROOT, 'github_repos.csv'),
    os.path.join(PROJECT_ROOT, 'github_repos(1).csv')
]

DATASET_PATH = next((p for p in DATASET_CANDIDATES if os.path.exists(p)), DATASET_CANDIDATES[0])
CHARTS_DIR = os.path.join(PROJECT_ROOT, 'charts')
FRONTEND_DIST = os.path.join(PROJECT_ROOT, 'frontend', 'dist')

# In-memory storage for fast lookups
cached_repositories = []
cached_statistics = {}


def load_dataset():
    """
    Reads the CSV file, cleans missing values, and pre-computes health scores
    for all repositories so they are instantly accessible via the API.
    """
    global cached_repositories, cached_statistics

    if not os.path.exists(DATASET_PATH):
        print(f"[Warning] Dataset not found at: {DATASET_PATH}")
        return

    print(f"[Backend] Loading dataset from: {os.path.basename(DATASET_PATH)}")
    df = pd.read_csv(DATASET_PATH)

    # Ensure nameWithOwner exists
    if 'nameWithOwner' not in df.columns or df['nameWithOwner'].isnull().any():
        owner_col = df['owner'].fillna('unknown') if 'owner' in df.columns else 'unknown'
        name_col = df['name'].fillna('repo') if 'name' in df.columns else 'repo'
        df['nameWithOwner'] = owner_col + '/' + name_col

    # Replace pandas NaN with None so it serializes properly to JSON
    df = df.replace({np.nan: None})
    records = df.to_dict(orient='records')

    # Pre-calculate health metrics for dataset repos
    for repo in records:
        if not repo.get('nameWithOwner'):
            repo['nameWithOwner'] = f"{repo.get('owner', 'unknown')}/{repo.get('name', 'repo')}"

        # In the dataset, closed issues aren't directly provided, so we estimate a healthy ratio
        issue_count = repo.get('issues') or 0
        repo['health'] = compute_repository_health({
            **repo,
            'closedIssues': int(issue_count * 1.5),
            'medianResolutionDays': 14
        })

    cached_repositories = records

    # Summary statistics for the dashboard cards
    cached_statistics = {
        'totalRepos': len(df),
        'avgStars': round(float(df['stars'].mean()), 1) if 'stars' in df.columns else 0,
        'totalForks': int(df['forks'].sum()) if 'forks' in df.columns else 0,
        'avgForks': round(float(df['forks'].mean()), 1) if 'forks' in df.columns else 0,
        'archivedCount': int(df['isArchived'].sum()) if 'isArchived' in df.columns else 0,
        'topLanguages': df['primaryLanguage'].dropna().value_counts().head(8).to_dict() if 'primaryLanguage' in df.columns else {},
    }
    print(f"[Backend] Successfully loaded {len(cached_repositories)} repositories.")


# Load data once at server startup
load_dataset()


# ============================================================================
# API Endpoints
# ============================================================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Simple health check endpoint to verify backend status."""
    return jsonify({
        'status': 'healthy',
        'service': 'RepoGlance API',
        'recordsLoaded': len(cached_repositories)
    })


@app.route('/api/dataset/stats', methods=['GET'])
def get_dataset_stats():
    """Returns overall summary statistics from the dataset."""
    return jsonify({
        'success': True,
        'stats': cached_statistics
    })


@app.route('/api/dataset/repositories', methods=['GET'])
def get_dataset_repositories():
    """Returns repositories from the dataset with optional limit parameter."""
    limit = request.args.get('limit', type=int)
    results = cached_repositories[:limit] if limit else cached_repositories
    return jsonify({
        'success': True,
        'count': len(results),
        'repositories': results
    })


@app.route('/api/repo/<owner>/<repo>', methods=['GET'])
def analyze_repository(owner, repo):
    """
    Main analysis endpoint:
    1. Checks local dataset cache for instant match.
    2. Calls GitHub Public REST API (no auth required).
    3. Handles 404, rate limit (403), or network issues gracefully with fallback.
    4. Computes the 4-pillar health score.
    """
    full_name = f"{owner}/{repo}".lower()

    # Step 1: Check if repo is in our local dataset
    local_match = next(
        (r for r in cached_repositories if (r.get('nameWithOwner') or '').lower() == full_name),
        None
    )

    # Step 2: Query the live GitHub REST API
    github_api_url = f"https://api.github.com/repos/{owner}/{repo}"
    request_headers = {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'RepoGlance-Health-Analyzer'
    }

    try:
        response = requests.get(github_api_url, headers=request_headers, timeout=8)

        # Handle 404: Not Found
        if response.status_code == 404:
            if local_match:
                return jsonify({'success': True, 'source': 'dataset', 'data': local_match})
            return jsonify({'success': False, 'error': f'Repository "{owner}/{repo}" not found on GitHub.'}), 404

        # Handle 403: Rate Limit Exceeded
        if response.status_code == 403:
            if local_match:
                return jsonify({'success': True, 'source': 'dataset_rate_limit_fallback', 'data': local_match})
            return jsonify({
                'success': False,
                'error': 'GitHub API rate limit exceeded (60 requests/hr). Please try again shortly.'
            }), 403

        if not response.ok:
            if local_match:
                return jsonify({'success': True, 'source': 'dataset_error_fallback', 'data': local_match})
            return jsonify({'success': False, 'error': f'GitHub API error ({response.status_code})'}), response.status_code

        # Step 3: Extract relevant repository fields
        gh_data = response.json()

        # Optional: Query closed issues count for more accurate resolution score
        closed_issues_count = None
        try:
            search_url = f"https://api.github.com/search/issues?q=repo:{owner}/{repo}+type:issue+state:closed&per_page=1"
            search_res = requests.get(search_url, headers=request_headers, timeout=4)
            if search_res.ok:
                closed_issues_count = search_res.json().get('total_count')
        except Exception:
            # If search rate-limit is reached, scoring will dynamically adapt
            pass

        repo_info = {
            'owner': gh_data.get('owner', {}).get('login', owner),
            'ownerAvatar': gh_data.get('owner', {}).get('avatar_url'),
            'name': gh_data.get('name', repo),
            'nameWithOwner': gh_data.get('full_name', f"{owner}/{repo}"),
            'description': gh_data.get('description') or 'No description provided.',
            'primaryLanguage': gh_data.get('language') or 'Unknown',
            'stars': gh_data.get('stargazers_count', 0),
            'forks': gh_data.get('forks_count', 0),
            'watchers': gh_data.get('watchers_count', 0),
            'openIssues': gh_data.get('open_issues_count', 0),
            'closedIssues': closed_issues_count,
            'diskUsageKb': gh_data.get('size', 0),
            'isArchived': gh_data.get('archived', False),
            'isFork': gh_data.get('fork', False),
            'createdAt': gh_data.get('created_at'),
            'pushedAt': gh_data.get('pushed_at'),
            'license': gh_data.get('license', {}).get('name') if gh_data.get('license') else 'None',
            'defaultBranch': gh_data.get('default_branch', 'main'),
            'htmlUrl': gh_data.get('html_url')
        }

        # Step 4: Calculate Health Score using our formula engine
        health_assessment = compute_repository_health(repo_info)
        repo_info['health'] = health_assessment

        return jsonify({
            'success': True,
            'source': 'github_api',
            'data': repo_info
        })

    except requests.exceptions.RequestException as net_err:
        # Fallback to local dataset on network failure
        if local_match:
            return jsonify({'success': True, 'source': 'dataset_network_fallback', 'data': local_match})
        return jsonify({
            'success': False,
            'error': f'Network error connecting to GitHub: {str(net_err)}'
        }), 500


@app.route('/api/charts/<filename>')
def serve_chart(filename):
    """Serves generated Matplotlib charts to the frontend or extension."""
    return send_from_directory(CHARTS_DIR, filename)


# Serve built React frontend directly from Flask if available
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    if path and os.path.exists(os.path.join(FRONTEND_DIST, path)):
        return send_from_directory(FRONTEND_DIST, path)
    if os.path.exists(os.path.join(FRONTEND_DIST, 'index.html')):
        return send_from_directory(FRONTEND_DIST, 'index.html')
    if path == 'index.css' and os.path.exists(os.path.join(PROJECT_ROOT, 'index.css')):
        return send_from_directory(PROJECT_ROOT, 'index.css')
    if os.path.exists(os.path.join(PROJECT_ROOT, 'index.html')):
        return send_from_directory(PROJECT_ROOT, 'index.html')
    return jsonify({
        'status': 'RepoGlance Backend Running',
        'message': 'To view the frontend UI, open http://localhost:5173 or build frontend.'
    })


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"RepoGlance Backend server starting on http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=False)
