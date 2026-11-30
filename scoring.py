"""
RepoGlance - Health Score Engine (Python)

Health Score Specification:
- Resolution Score: 30%
- Turnaround Score: 25%
- Freshness Score: 35%
- Community Score: 10%
"""

from datetime import datetime, timezone
import math


def parse_iso_date(date_str):
    if not date_str:
        return None
    try:
        if date_str.endswith('Z'):
            date_str = date_str[:-1] + '+00:00'
        return datetime.fromisoformat(date_str)
    except Exception:
        return None


def calculate_resolution_score(open_issues, closed_issues):
    total = open_issues + closed_issues
    if total == 0:
        return 80.0
    ratio = closed_issues / total
    return round(ratio * 100, 1)


def calculate_turnaround_score(median_days):
    if median_days is None:
        return None
    if median_days <= 7:
        return 100.0
    if median_days <= 30:
        return round(100.0 - ((median_days - 7) / 23) * 50.0, 1)
    if median_days <= 180:
        return round(50.0 - ((median_days - 30) / 150) * 50.0, 1)
    return 0.0


def calculate_freshness_score(pushed_at):
    if not pushed_at:
        return 20.0
    dt = parse_iso_date(pushed_at)
    if not dt:
        return 20.0

    now = datetime.now(timezone.utc)
    days_since_push = max(0, (now - dt).total_seconds() / 86400.0)

    if days_since_push <= 30:
        return 100.0
    if days_since_push <= 90:
        return round(100.0 - ((days_since_push - 30) / 60) * 40.0, 1)
    if days_since_push <= 365:
        return round(60.0 - ((days_since_push - 90) / 275) * 40.0, 1)
    if days_since_push <= 730:
        return round(20.0 - ((days_since_push - 365) / 365) * 20.0, 1)
    return 0.0


def calculate_community_score(stars, forks):
    stars = max(0, stars or 0)
    forks = max(0, forks or 0)
    combined = stars + (forks * 2.0)
    if combined <= 0:
        return 10.0
    score = (math.log10(combined) / math.log10(100000)) * 100.0
    return round(min(100.0, max(10.0, score)), 1)


def compute_repository_health(repo_data):
    open_issues = int(repo_data.get('openIssues') or repo_data.get('issues') or 0)
    closed_issues = repo_data.get('closedIssues')
    median_days = repo_data.get('medianResolutionDays')
    pushed_at = repo_data.get('pushedAt')
    stars = int(repo_data.get('stars') or 0)
    forks = int(repo_data.get('forks') or 0)

    weights = {
        'resolution': 0.30,
        'turnaround': 0.25,
        'freshness': 0.35,
        'community': 0.10
    }

    scores = {}
    active_weights = {}

    if closed_issues is not None:
        scores['resolution'] = calculate_resolution_score(open_issues, int(closed_issues))
        active_weights['resolution'] = weights['resolution']

    turnaround = calculate_turnaround_score(median_days)
    if turnaround is not None:
        scores['turnaround'] = turnaround
        active_weights['turnaround'] = weights['turnaround']

    scores['freshness'] = calculate_freshness_score(pushed_at)
    active_weights['freshness'] = weights['freshness']

    scores['community'] = calculate_community_score(stars, forks)
    active_weights['community'] = weights['community']

    weight_sum = sum(active_weights.values())
    if weight_sum > 0:
        normalized_weights = {k: v / weight_sum for k, v in active_weights.items()}
        composite = sum(scores[k] * normalized_weights[k] for k in scores)
    else:
        composite = 50.0

    composite = round(min(100.0, max(0.0, composite)), 1)

    if composite >= 80:
        grade = 'A'
        tier = 'Exceptional'
        badge_color = '#10b981'
    elif composite >= 65:
        grade = 'B'
        tier = 'Healthy'
        badge_color = '#3b82f6'
    elif composite >= 50:
        grade = 'C'
        tier = 'Moderate'
        badge_color = '#f59e0b'
    elif composite >= 35:
        grade = 'D'
        tier = 'At Risk'
        badge_color = '#f97316'
    else:
        grade = 'F'
        tier = 'Critical'
        badge_color = '#ef4444'

    return {
        'composite': composite,
        'grade': grade,
        'tier': tier,
        'badgeColor': badge_color,
        'components': {
            'resolution': scores.get('resolution'),
            'turnaround': scores.get('turnaround'),
            'freshness': scores.get('freshness'),
            'community': scores.get('community')
        }
    }
