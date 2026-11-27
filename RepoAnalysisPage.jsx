import React from 'react';
import { 
  Star, GitFork, AlertCircle, GitPullRequest, HardDrive, Calendar, 
  ExternalLink, ShieldCheck, ArrowRight, GitCommit, Copy, Check, Archive, Tag,
  Clock, Activity, FileText, Lock, Info, Database, CheckCircle2
} from 'lucide-react';
import { getGradeBadgeColor } from '../utils/scoring';

export default function RepoAnalysisPage({ repo, onGoToScorecard, onAnalyzeAnother }) {
  const [copied, setCopied] = React.useState(false);

  if (!repo) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-purple-500/10 text-purple-400 mx-auto flex items-center justify-center mb-4">
          <ShieldCheck className="w-8 h-8" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">No Repository Selected</h2>
        <p className="text-sm text-slate-400 mb-6">Enter a GitHub repository URL or choose from the dashboard.</p>
        <button
          onClick={onAnalyzeAnother}
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          Go to Search
        </button>
      </div>
    );
  }

  const health = repo.health || {};
  const grade = health.grade || (repo.isArchived ? 'Archived' : 'B');
  const gradeColor = getGradeBadgeColor(grade);
  const scores = health.scores || {};

  // Format size in KB or MB
  const formatSize = (kb) => {
    if (!kb) return '0 KB';
    if (kb >= 1024 * 1024) return `${(kb / (1024 * 1024)).toFixed(1)} GB`;
    if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
    return `${kb} KB`;
  };

  // Format dates
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const copySummary = () => {
    const text = `RepoGlance Health Report: ${repo.nameWithOwner}
Health Grade: ${grade} (${health.overallScore || 'N/A'}/100)
Stars: ${Number(repo.stars).toLocaleString()} | Forks: ${Number(repo.forks).toLocaleString()}
Language: ${repo.primaryLanguage || 'N/A'} | License: ${repo.license || 'N/A'}
Resolution (30%): ${scores.resolution ?? 'N/A'}
Turnaround (25%): ${scores.turnaround ?? 'N/A'}
Freshness (35%): ${scores.freshness ?? 'N/A'}
Community (10%): ${scores.community ?? 'N/A'}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Determine source label
  const isMock = Boolean(repo.isFallbackNotice);
  const dataSourceLabel = isMock 
    ? 'Simulated Demonstration Data (Mock)' 
    : (repo.fromDataset ? 'Verified Dataset Benchmark' : 'Live GitHub REST API');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-slate-100">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <button onClick={onAnalyzeAnother} className="hover:text-purple-400 transition">Repositories</button>
          <span>/</span>
          <span className="text-slate-200 font-semibold">{repo.nameWithOwner}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Data source badge */}
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium border ${
            isMock 
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
              : 'bg-purple-500/10 border-purple-500/30 text-purple-300'
          }`}>
            <Database className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{dataSourceLabel}</span>
          </span>

          <button
            onClick={copySummary}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 hover:bg-slate-800 text-slate-300 text-xs border border-slate-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{copied ? 'Copied' : 'Copy Report'}</span>
          </button>

          <a
            href={repo.htmlUrl || `https://github.com/${repo.nameWithOwner}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs border border-purple-500/30 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Notice Banner if Fallback or Rate-Limit Mode */}
      {repo.isFallbackNotice && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" aria-hidden="true" />
          <div>
            <span className="font-bold">Mock / Demo Notice: </span>
            {repo.isFallbackNotice}
          </div>
        </div>
      )}

      {/* Main Repository Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-navy-900/80 border border-slate-800 shadow-2xl mb-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            {repo.ownerAvatar ? (
              <img
                src={repo.ownerAvatar}
                alt={repo.owner}
                className="w-16 h-16 rounded-2xl border border-slate-700 bg-navy-950 p-1 flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center font-bold text-xl flex-shrink-0">
                {(repo.name || 'R').charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                  {repo.name}
                </h1>
                <span className="text-xs text-slate-500 font-mono">
                  by {repo.owner}
                </span>
                {repo.isArchived && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-[11px] font-semibold">
                    <Archive className="w-3 h-3" aria-hidden="true" />
                    <span>Archived</span>
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed mb-3">
                {repo.description || 'No description provided.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-purple-400" aria-hidden="true" />
                  <span className="text-slate-200 font-medium">{repo.primaryLanguage || 'Unknown'}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>{repo.license || (repo.licenseInfo && repo.licenseInfo.spdxId) || 'No License'}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>Last Updated: {formatDate(repo.pushedAt)}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Health Grade Widget */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto justify-end border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-800">
            <div className={`px-6 py-4 rounded-2xl border ${gradeColor.bg} ${gradeColor.text} ${gradeColor.border} text-center min-w-[140px]`}>
              <span className="text-[10px] uppercase font-bold tracking-wider block opacity-80 mb-0.5">
                Health Grade
              </span>
              <div className="text-4xl font-black">
                {grade}
              </div>
              <span className="text-xs font-mono opacity-80 block mt-1">
                Score: {health.overallScore || '—'}/100
              </span>
            </div>

            <button
              onClick={onGoToScorecard}
              className="w-full sm:w-auto px-5 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
            >
              <span>View Health Scorecard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 Health Score Components Cards */}
      <div className="mb-8">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 px-1">
          Health Score Breakdown (4 Pillars)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="p-4 rounded-2xl bg-navy-900/70 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-4 h-4 text-purple-400" aria-hidden="true" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">35%</span>
            </div>
            <span className="text-xs font-semibold text-slate-400 block">Freshness Score</span>
            <span className="text-2xl font-black text-white font-mono mt-1 block">
              {scores.freshness ?? 85}
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">
              Commit cadence & push velocity
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-navy-900/70 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">30%</span>
            </div>
            <span className="text-xs font-semibold text-slate-400 block">Resolution Score</span>
            <span className="text-2xl font-black text-white font-mono mt-1 block">
              {scores.resolution ?? 80}
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">
              Closed / total issues ratio
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-navy-900/70 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-4 h-4 text-blue-400" aria-hidden="true" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">25%</span>
            </div>
            <span className="text-xs font-semibold text-slate-400 block">Turnaround Score</span>
            <span className="text-2xl font-black text-white font-mono mt-1 block">
              {scores.turnaround ?? 85}
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">
              Median issue resolution speed
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-navy-900/70 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <GitFork className="w-4 h-4 text-pink-400" aria-hidden="true" />
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-300">10%</span>
            </div>
            <span className="text-xs font-semibold text-slate-400 block">Community Score</span>
            <span className="text-2xl font-black text-white font-mono mt-1 block">
              {scores.community ?? 75}
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">
              Fork / star engagement ratio
            </span>
          </div>

        </div>
      </div>

      {/* Repository Telemetry Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="p-4 rounded-2xl bg-navy-900/50 border border-slate-800">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <Star className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span>Stars</span>
          </div>
          <span className="text-lg font-bold text-white font-mono">
            {Number(repo.stars || 0).toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-navy-900/50 border border-slate-800">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <GitFork className="w-4 h-4 text-blue-400" aria-hidden="true" />
            <span>Forks</span>
          </div>
          <span className="text-lg font-bold text-white font-mono">
            {Number(repo.forks || 0).toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-navy-900/50 border border-slate-800">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <AlertCircle className="w-4 h-4 text-rose-400" aria-hidden="true" />
            <span>Issues</span>
          </div>
          <span className="text-lg font-bold text-white font-mono">
            {Number(repo.openIssues ?? repo.issues ?? 0).toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-navy-900/50 border border-slate-800">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <GitPullRequest className="w-4 h-4 text-purple-400" aria-hidden="true" />
            <span>Pull Requests</span>
          </div>
          <span className="text-lg font-bold text-white font-mono">
            {Number(repo.pullRequests || 0).toLocaleString()}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-navy-900/50 border border-slate-800">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <HardDrive className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>Disk Size</span>
          </div>
          <span className="text-lg font-bold text-white font-mono">
            {formatSize(repo.diskUsageKb)}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-navy-900/50 border border-slate-800">
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <Calendar className="w-4 h-4 text-indigo-400" aria-hidden="true" />
            <span>Created</span>
          </div>
          <span className="text-xs font-bold text-white font-mono">
            {formatDate(repo.createdAt)}
          </span>
        </div>
      </div>

      {/* Decision Aid Notice */}
      <div className="p-5 rounded-2xl bg-purple-950/30 border border-purple-500/30 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs text-slate-300 leading-relaxed">
          <span className="font-bold text-white">Decision Aid Notice: </span>
          RepoGlance health scores evaluate repository activity, maintenance responsiveness, community adoption, and commit freshness. Scores provide an objective guide to open-source repository longevity and health.
        </div>
      </div>
    </div>
  );
}
