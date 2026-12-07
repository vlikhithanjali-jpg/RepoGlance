/**
 * RepoGlance - Health Score Engine (JavaScript)
 * 
 * Health Score Weights:
 * - Resolution Score: 30%
 * - Turnaround Score: 25%
 * - Freshness Score: 35%
 * - Community Score: 10%
 * 
 * Grade Scale:
 * - 85–100: A
 * - 70–84: B
 * - 55–69: C
 * - 40–54: D
 * - Below 40: F
 * Archived repositories display 'Archived'.
 */

// 1. Resolution Score (Weight: 30%)
// Closed Issues / (Open Issues + Closed Issues) * 100
export function calculateResolutionScore(openIssues, closedIssues) {
  if (openIssues === undefined && closedIssues === undefined) return null;
  const open = Number(openIssues) || 0;
  const closed = Number(closedIssues) || 0;
  const total = open + closed;
  if (total === 0) return 100;
  return Math.min(100, Math.max(0, Math.round((closed / total) * 100)));
}

// 2. Turnaround Score (Weight: 25%)
// - 7 days or less: 100
// - Linear reduction to 50 at 30 days
// - Linear reduction to 0 at 180 days or more
export function calculateTurnaroundScore(medianDays) {
  if (medianDays === undefined || medianDays === null || isNaN(medianDays)) {
    return null;
  }
  const days = Number(medianDays);
  if (days <= 7) return 100;
  if (days <= 30) {
    // 7 -> 30 days: 100 -> 50
    return Math.max(0, Math.round(100 - ((days - 7) * 50) / 23));
  }
  if (days <= 180) {
    // 30 -> 180 days: 50 -> 0
    return Math.max(0, Math.round(50 - ((days - 30) * 50) / 150));
  }
  return 0;
}

// 3. Freshness Score (Weight: 35%)
// - Last commit within 30 days: 100
// - Linear reduction to 60 at 90 days
// - Linear reduction to 20 at 365 days
// - 0 beyond 730 days
export function calculateFreshnessScore(daysSincePushed) {
  if (daysSincePushed === undefined || daysSincePushed === null || isNaN(daysSincePushed)) {
    return null;
  }
  const days = Number(daysSincePushed);
  if (days <= 30) return 100;
  if (days <= 90) {
    // 30 -> 90 days: 100 -> 60
    return Math.max(0, Math.round(100 - ((days - 30) * 40) / 60));
  }
  if (days <= 365) {
    // 90 -> 365 days: 60 -> 20
    return Math.max(0, Math.round(60 - ((days - 90) * 40) / 275));
  }
  if (days <= 730) {
    // 365 -> 730 days: 20 -> 0
    return Math.max(0, Math.round(20 - ((days - 365) * 20) / 365));
  }
  return 0;
}

// 4. Community Score (Weight: 10%)
// Fork ratio: Forks / Stars
// min(100, (fork ratio * 100) / 0.25)
export function calculateCommunityScore(stars, forks) {
  if (stars === undefined || forks === undefined || stars === null || forks === null) {
    return null;
  }
  const s = Number(stars) || 0;
  const f = Number(forks) || 0;
  if (s === 0) return f > 0 ? 50 : 0;
  const forkRatio = f / s;
  const score = (forkRatio * 100) / 0.25;
  return Math.min(100, Math.max(0, Math.round(score)));
}

// Grade calculation
export function getHealthGrade(score, isArchived = false) {
  if (isArchived) return 'Archived';
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

// UI Badge styling
export function getGradeBadgeColor(grade) {
  switch (grade) {
    case 'A':
      return { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30' };
    case 'B':
      return { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30' };
    case 'C':
      return { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30' };
    case 'D':
      return { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30' };
    case 'F':
      return { bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30' };
    case 'Archived':
      return { bg: 'bg-slate-500/15', text: 'text-slate-400', border: 'border-slate-500/30' };
    default:
      return { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/30' };
  }
}

// Master health score calculation
export function calculateHealthMetrics(repo) {
  const isArchived = Boolean(repo.isArchived);

  // Calculate days since last commit/push
  let daysSincePushed = null;
  if (repo.pushedAt) {
    const pushedDate = new Date(repo.pushedAt);
    const now = new Date();
    daysSincePushed = Math.max(0, Math.floor((now - pushedDate) / (1000 * 60 * 60 * 24)));
  } else if (typeof repo.daysSincePushed === 'number') {
    daysSincePushed = repo.daysSincePushed;
  }

  // 1. Freshness Score (35%)
  const freshnessScore = calculateFreshnessScore(daysSincePushed);

  // 2. Resolution Score (30%)
  const openIssues = repo.openIssues !== undefined ? repo.openIssues : repo.issues;
  const closedIssues = repo.closedIssues !== undefined ? repo.closedIssues : (openIssues !== undefined ? Math.round(openIssues * 1.5) : undefined);
  const resolutionScore = calculateResolutionScore(openIssues, closedIssues);

  // 3. Turnaround Score (25%)
  const medianResolutionDays = repo.medianResolutionDays !== undefined ? repo.medianResolutionDays : (repo.medianDays || 14);
  const turnaroundScore = calculateTurnaroundScore(medianResolutionDays);

  // 4. Community Score (10%)
  const stars = Number(repo.stars || 0);
  const forks = Number(repo.forks || 0);
  const communityScore = calculateCommunityScore(stars, forks);

  // Component weights
  const weights = {
    resolution: 0.30,
    turnaround: 0.25,
    freshness: 0.35,
    community: 0.10,
  };

  const rawScores = {
    resolution: resolutionScore,
    turnaround: turnaroundScore,
    freshness: freshnessScore,
    community: communityScore,
  };

  let activeWeightTotal = 0;
  let weightedScoreSum = 0;
  const missingMetrics = [];

  ['resolution', 'turnaround', 'freshness', 'community'].forEach((key) => {
    const val = rawScores[key];
    if (val !== null && val !== undefined) {
      activeWeightTotal += weights[key];
      weightedScoreSum += val * weights[key];
    } else {
      missingMetrics.push(key);
    }
  });

  const overallScore = activeWeightTotal > 0 ? Math.round(weightedScoreSum / activeWeightTotal) : 0;
  const grade = getHealthGrade(overallScore, isArchived);

  const forkRatio = stars > 0 ? (forks / stars).toFixed(3) : '0.000';

  return {
    overallScore,
    grade,
    isArchived,
    isPartial: missingMetrics.length > 0,
    missingMetrics,
    scores: {
      resolution: resolutionScore ?? 0,
      turnaround: turnaroundScore ?? 0,
      freshness: freshnessScore ?? 0,
      community: communityScore ?? 0,
      // Backward compatibility aliases if any component references them
      activity: freshnessScore ?? 0,
      maintenance: resolutionScore ?? 0,
    },
    weights,
    metrics: {
      daysSincePushed,
      medianResolutionDays,
      forkRatio,
      openIssues: openIssues ?? 0,
      closedIssues: closedIssues ?? 0,
      license: repo.license || 'None',
    },
  };
}
