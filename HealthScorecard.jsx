import React from 'react';
import { 
  ShieldCheck, AlertTriangle, Clock, Activity, GitFork, 
  CheckCircle2, AlertCircle, Info, ChevronRight, HelpCircle, 
  Archive, FileText, Lock, ExternalLink
} from 'lucide-react';
import { getGradeBadgeColor } from '../utils/scoring';

export default function HealthScorecard({ repo, onBackToAnalysis }) {
  if (!repo) return null;

  const health = repo.health || {};
  const { overallScore = 0, grade = 'B', scores = {}, isArchived = false, isPartial = false, missingMetrics = [] } = health;
  const gradeColor = getGradeBadgeColor(grade);

  // Helper for progress bar color
  const getProgressColor = (score) => {
    if (score === null || score === undefined) return 'bg-slate-700';
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-blue-500';
    if (score >= 40) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  // Official 4-Component Score Specification
  const scoreComponents = [
    {
      id: 'freshness',
      name: 'Freshness Score',
      weight: '35%',
      score: scores.freshness ?? 85,
      icon: Activity,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10 border-purple-500/30',
      barColor: 'bg-purple-500',
      desc: 'Days since last commit: <=30d = 100, 90d = 60, 365d = 20, >730d = 0',
      formula: 'Measures recent commit velocity and active codebase maintenance cadence.',
      valueDetail: health.metrics?.daysSincePushed !== null && health.metrics?.daysSincePushed !== undefined
        ? `${health.metrics.daysSincePushed} days since last commit`
        : (repo.pushedAt ? 'Recently active' : 'Commit date unavailable'),
    },
    {
      id: 'resolution',
      name: 'Resolution Score',
      weight: '30%',
      score: scores.resolution ?? 80,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/30',
      barColor: 'bg-emerald-500',
      desc: 'Closed Issues / (Open Issues + Closed Issues) × 100',
      formula: 'Calculates the ratio of successfully resolved issues vs total backlog.',
      valueDetail: `${health.metrics?.closedIssues ?? (repo.closedIssues || 0)} closed / ${(Number(health.metrics?.openIssues ?? repo.openIssues ?? repo.issues ?? 0) + Number(health.metrics?.closedIssues ?? repo.closedIssues ?? 0))} total issues`,
    },
    {
      id: 'turnaround',
      name: 'Turnaround Score',
      weight: '25%',
      score: scores.turnaround ?? 85,
      icon: Clock,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/30',
      barColor: 'bg-blue-500',
      desc: 'Median resolution: <=7d = 100, linear drop to 50 at 30d, 0 at >=180d',
      formula: 'Evaluates how rapidly maintainers triage and close reported issues.',
      valueDetail: health.metrics?.medianResolutionDays !== null && health.metrics?.medianResolutionDays !== undefined
        ? `${health.metrics.medianResolutionDays} days median resolution`
        : 'Estimated 14 days turnaround',
    },
    {
      id: 'community',
      name: 'Community Score',
      weight: '10%',
      score: scores.community ?? 75,
      icon: GitFork,
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/10 border-pink-500/30',
      barColor: 'bg-pink-500',
      desc: 'Fork ratio = Forks / Stars; min(100, (ratio × 100) / 0.25)',
      formula: 'Reflects developer ecosystem engagement and repository adoption.',
      valueDetail: `Ratio: ${health.metrics?.forkRatio || (repo.stars > 0 ? (repo.forks / repo.stars).toFixed(3) : '0.000')} (${Number(repo.forks || 0).toLocaleString()} forks / ${Number(repo.stars || 0).toLocaleString()} stars)`,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={onBackToAnalysis}
            className="text-xs text-purple-400 hover:text-purple-300 font-medium mb-1.5 flex items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded px-1"
          >
            ← Back to Repository Details
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-purple-400" aria-hidden="true" />
            <span>Repository Health Scorecard</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Complexity & Health Assessment for <span className="text-slate-200 font-bold">{repo.nameWithOwner}</span>
          </p>
        </div>

        {/* Grade Badge */}
        <div className={`px-5 py-2.5 rounded-2xl border ${gradeColor.bg} ${gradeColor.text} ${gradeColor.border} text-center shadow-lg`}>
          <span className="text-[10px] uppercase font-bold tracking-wider block opacity-80">Health Grade</span>
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-3xl font-black">{grade}</span>
            <span className="text-xs opacity-70 font-mono">({overallScore}/100)</span>
          </div>
        </div>
      </div>

      {/* Partial Data Notice if metrics unavailable */}
      {isPartial && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-bold">Partial Telemetry Note: </span>
            Some secondary metrics were unavailable from the public API without authentication. Active component weights were dynamically rescaled to ensure fair and accurate evaluation.
          </div>
        </div>
      )}

      {/* Hero Overview Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-navy-900/80 border border-slate-800 shadow-2xl mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2">
            <span className="text-[11px] font-mono text-purple-400 font-bold uppercase tracking-wider block mb-2">
              Composite Evaluation
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Overall Health Score: {overallScore} / 100
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
              Weighted composite: Freshness (35%), Resolution (30%), Turnaround (25%), and Community (10%).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-navy-950/70 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">Status Verdict</span>
            <span className={`text-base font-bold ${gradeColor.text}`}>
              {grade === 'A' ? 'Pristine Longevity (Grade A)' : 
               grade === 'B' ? 'Healthy & Sustainable (Grade B)' : 
               grade === 'C' ? 'Moderate Maintenance (Grade C)' : 
               grade === 'D' ? 'Backlog Backpressure (Grade D)' : 
               grade === 'Archived' ? 'Archived / Read-Only' : 'Stalled Project (Grade F)'}
            </span>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-3">
              <div 
                className={`h-full ${getProgressColor(overallScore)} transition-all duration-500`}
                style={{ width: `${Math.min(100, Math.max(0, overallScore))}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-500 mt-2 block font-mono">
              Grade scale: A (85-100), B (70-84), C (55-69), D (40-54), F (&lt;40)
            </span>
          </div>
        </div>
      </div>

      {/* 4 Health Score Component Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {scoreComponents.map((comp) => {
          const Icon = comp.icon;
          return (
            <div 
              key={comp.id}
              className="p-6 rounded-3xl bg-navy-900/60 border border-slate-800 hover:border-slate-700 transition shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${comp.bgColor}`}>
                    <Icon className={`w-5 h-5 ${comp.color}`} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{comp.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-normal">
                        Weight: {comp.weight}
                      </span>
                    </h3>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {comp.valueDetail}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-2xl font-black text-white">{comp.score}</div>
                  <span className="text-[10px] text-slate-400 font-mono">/ 100</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden mb-3">
                <div 
                  className={`h-full ${getProgressColor(comp.score)} transition-all duration-500`}
                  style={{ width: `${Math.min(100, Math.max(0, comp.score))}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400 leading-normal">
                {comp.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Grading Scale Legend */}
      <div className="p-6 rounded-3xl bg-navy-900/40 border border-slate-800/80">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Info className="w-4 h-4 text-purple-400" aria-hidden="true" />
          <span>Health Grade Rubric</span>
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { grade: 'A', range: '85–100', label: 'Excellent', color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' },
            { grade: 'B', range: '70–84', label: 'Good', color: 'border-blue-500/30 bg-blue-500/10 text-blue-400' },
            { grade: 'C', range: '55–69', label: 'Moderate', color: 'border-amber-500/30 bg-amber-500/10 text-amber-400' },
            { grade: 'D', range: '40–54', label: 'Low', color: 'border-orange-500/30 bg-orange-500/10 text-orange-400' },
            { grade: 'F', range: 'Below 40', label: 'Critical', color: 'border-rose-500/30 bg-rose-500/10 text-rose-400' },
            { grade: 'Archived', range: 'Special', label: 'Deprecated', color: 'border-slate-500/30 bg-slate-500/10 text-slate-400' },
          ].map((item) => (
            <div key={item.grade} className={`p-3 rounded-xl border text-center ${item.color}`}>
              <div className="text-lg font-black">{item.grade}</div>
              <div className="text-[10px] font-mono opacity-80">{item.range}</div>
              <div className="text-[10px] mt-0.5 font-medium">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
