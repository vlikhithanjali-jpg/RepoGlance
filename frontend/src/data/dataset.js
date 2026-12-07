import datasetData from './sampleDataset.json';
import { calculateHealthMetrics } from '../utils/scoring';

export const datasetStats = datasetData.stats || {};

// Precompute health metrics for all repositories in the dataset
export const repositories = (datasetData.repositories || []).map(repo => {
  const nameWithOwner = repo.nameWithOwner || `${repo.owner || 'unknown'}/${repo.name || 'repo'}`;
  const issues = Number(repo.issues || 0);
  const health = calculateHealthMetrics({
    ...repo,
    nameWithOwner,
    closedIssues: Math.round(issues * 1.5), // realistic closed issues estimation for dataset
    medianResolutionDays: 14 // standard healthy open-source average
  });
  return {
    ...repo,
    nameWithOwner,
    health,
  };
});

// Calculate average health score across dataset
const totalScore = repositories.reduce((acc, r) => acc + (r.health?.overallScore || 0), 0);
export const averageHealthScore = Math.round(totalScore / (repositories.length || 1));
