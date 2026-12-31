"""
RepoGlance - Health Score Engine (Python)

Health Score Specification:
- Resolution Score: 30%
- Turnaround Score: 25%
- Freshness Score: 35%
- Community Score: 10%

Resolution Score:
  Closed Issues / (Open Issues + Closed Issues) * 100

Turnaround Score:
  Median issue resolution time:
  - <= 7 days: 100
  - Linear reduction to 50 at 30 days
  - Linear reduction to 0 at 180 days or more

Freshness Score:
  - Last commit within 30 days: 100
  - Linear reduction to 60 at 90 days
  - Linear reduction to 20 at 365 days
  - 0 beyond 730 days

Community Score:
  Fork ratio = Forks / Stars
  min(100, (fork ratio * 100) / 0.25)

Grade:
  - 85–100: A
  - 70–84: B
  - 55–69: C
  - 40–54: D
  - Below 40: F
  Archived repositories display 'Archived' status.
"""

from datetime import datetime, timezone
import math


def calculate_resolution_score(open_issues, closed_issues):
    """
    Resolution Score (Weight: 30%)
    Formula: Closed Issues / (Open Issues + Closed Issues) * 100
    """
    if open_issues is None and closed_issues is None:
        return None
    open_count = open_issues or 0
    closed_count = closed_issues or 0
    total = open_count + closed_count
    if total == 0:
        return 100
    return min(100, max(0, round((closed_count / total) * 100)))


def calculate_turnaround_score(median_days):
    """
    Turnaround Score (Weight: 25%)
    - <= 7 days: 100
    - Linear reduction to 50 at 30 days
    - Linear reduction to 0 at 180 days or more
    """
    if median_days is None or math.isnan(median_days):
        return None
    if median_days <= 7:
        return 100
    elif median_days <= 30:
        # 7 -> 30 days: 100 -> 50
        reduction = ((median_days - 7) * 50) / 23
        return max(0, round(100 - reduction))
    elif median_days <= 180:
        # 30 -> 180 days: 50 -> 0
        reduction = ((median_days - 30) * 50) / 150
        return max(0, round(50 - reduction))
    else:
        return 0


def calculate_freshness_score(days_since_pushed):
    """
    Freshness Score (Weight: 35%)
    - Last commit within 30 days: 100
    - Linear reduction to 60 at 90 days
    - Linear reduction to 20 at 365 days
    - 0 beyond 730 days
    """
    if days_since_pushed is None or math.isnan(days_since_pushed):
        return None
    if days_since_pushed <= 30:
        return 100
    elif days_since_pushed <= 90:
        # 30 -> 90 days: 100 -> 60
        reduction = ((days_since_pushed - 30) * 40) / 60
        return max(0, round(100 - reduction))
    elif days_since_pushed <= 365:
        # 90 -> 365 days: 60 -> 20
        reduction = ((days_since_pushed - 90) * 40) / 275
        return max(0, round(60 - reduction))
    elif days_since_pushed <= 730:
        # 365 -> 730 days: 20 -> 0
        reduction = ((days_since_pushed - 365) * 20) / 365
        return max(0, round(20 - reduction))
    else:
        return 0


def calculate_community_score(stars, forks):
    """
    Community Score (Weight: 10%)
    Formula: min(100, (forks / stars * 100) / 0.25)
    """
    if stars is None or forks is None:
        return None
    if stars == 0:
        return 50 if forks > 0 else 0
    fork_ratio = forks / stars
    score = (fork_ratio * 100) / 0.25
    return min(100, max(0, round(score)))


def get_health_grade(score, is_archived=False):
    """
    Assigns health grade:
    - 85-100: A
    - 70-84:  B
    - 55-69:  C
    - 40-54:  D
    - Below 40: F
    Archived repositories display 'Archived'.
    """
    if is_archived:
        return 'Archived'
    if score >= 85:
        return 'A'
    elif score >= 70:
        return 'B'
    elif score >= 55:
        return 'C'
    elif score >= 40:
        return 'D'
    else:
        return 'F'


def compute_repository_health(repo_data):
    """
    Calculates the 4-component health score:
    - Resolution Score: 30%
    - Turnaround Score: 25%
    - Freshness Score: 35%
    - Community Score: 10%
    Handles partial data by excluding unavailable metrics and rescaling weights.
    """
    is_archived = bool(repo_data.get('isArchived', False))

    # Calculate days since last commit/push
    days_since_pushed = None
    pushed_at = repo_data.get('pushedAt')
    if pushed_at:
        try:
            if isinstance(pushed_at, str):
                pushed_dt = datetime.fromisoformat(pushed_at.replace('Z', '+00:00'))
            else:
                pushed_dt = pushed_at
            now = datetime.now(timezone.utc)
            days_since_pushed = max(0, (now - pushed_dt).days)
        except Exception:
            days_since_pushed = None
    elif 'daysSincePushed' in repo_data:
        days_since_pushed = repo_data.get('daysSincePushed')

    # Component 1: Freshness (35%)
    freshness = calculate_freshness_score(days_since_pushed)

    # Component 2: Resolution (30%)
    open_issues = repo_data.get('openIssues') if 'openIssues' in repo_data else repo_data.get('issues')
    closed_issues = repo_data.get('closedIssues')
    resolution = calculate_resolution_score(open_issues, closed_issues)

    # Component 3: Turnaround (25%)
    median_days = repo_data.get('medianResolutionDays')
    turnaround = calculate_turnaround_score(median_days)

    # Component 4: Community (10%)
    stars = int(repo_data.get('stars', 0)) if repo_data.get('stars') is not None else 0
    forks = int(repo_data.get('forks', 0)) if repo_data.get('forks') is not None else 0
    community = calculate_community_score(stars, forks)

    # Weights configuration
    weights = {
        'resolution': 0.30,
        'turnaround': 0.25,
        'freshness': 0.35,
        'community': 0.10,
    }

    scores = {
        'resolution': resolution,
        'turnaround': turnaround,
        'freshness': freshness,
        'community': community,
    }

    # Dynamic weight rescaling for missing or unavailable metrics
    active_weight_total = 0.0
    weighted_score_sum = 0.0
    missing_metrics = []

    for key, weight in weights.items():
        score_val = scores.get(key)
        if score_val is not None:
            active_weight_total += weight
            weighted_score_sum += score_val * weight
        else:
            missing_metrics.append(key)

    if active_weight_total > 0:
        overall_score = round(weighted_score_sum / active_weight_total)
    else:
        overall_score = 0

    grade = get_health_grade(overall_score, is_archived=is_archived)

    fork_ratio_val = (forks / stars) if stars > 0 else 0.0

    return {
        'overallScore': overall_score,
        'grade': grade,
        'isArchived': is_archived,
        'isPartial': len(missing_metrics) > 0,
        'missingMetrics': missing_metrics,
        'scores': {
            'resolution': resolution if resolution is not None else 0,
            'turnaround': turnaround if turnaround is not None else 0,
            'freshness': freshness if freshness is not None else 0,
            'community': community if community is not None else 0,
        },
        'weights': weights,
        'metrics': {
            'daysSincePushed': days_since_pushed,
            'medianResolutionDays': median_days,
            'forkRatio': f"{fork_ratio_val:.3f}",
            'openIssues': open_issues or 0,
            'closedIssues': closed_issues or 0,
            'license': repo_data.get('license', 'None')
        }
    }
