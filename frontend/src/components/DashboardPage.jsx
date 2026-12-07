import React, { useState } from 'react';
import { LayoutDashboard, Star, GitFork, ShieldCheck, Database, Search, ArrowUpRight, CheckCircle2, Archive, Code } from 'lucide-react';
import { getGradeBadgeColor } from '../utils/scoring';

export default function DashboardPage({ stats, repositories, onSelectRepo, onAnalyzeUrl }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('ALL');

  const languages = ['ALL', ...Object.keys(stats?.topLanguages || {})];

  const filteredRepos = (repositories || []).filter(repo => {
    const fullName = repo.nameWithOwner || `${repo.owner || ''}/${repo.name || ''}`;
    const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (repo.description && repo.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLang = selectedLanguage === 'ALL' || repo.primaryLanguage === selectedLanguage;
    return matchesSearch && matchesLang;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
            <LayoutDashboard className="w-7 h-7 text-purple-400" />
            <span>Repository Health Dashboard</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Global telemetry aggregated across top GitHub repositories and open-source benchmarks.
          </p>
        </div>
      </div>

      {/* 4 Core Summary Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* Total Repositories */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Repositories</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">{stats?.totalRepos || repositories.length}</div>
          <div className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
            <span className="text-emerald-400 font-semibold">100% Verified</span> from verified GitHub dataset
          </div>
        </div>

        {/* Average Stars */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Average Stars</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Star className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">
            {stats?.avgStars ? Number(stats.avgStars).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '—'}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Top tier open-source projects
          </div>
        </div>

        {/* Total Forks */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Forks</span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <GitFork className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">
            {stats?.totalForks ? Number(stats.totalForks).toLocaleString() : '—'}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Avg: {stats?.avgForks ? Number(stats.avgForks).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '—'} per repo
          </div>
        </div>

        {/* Average Health Score */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Health Score</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">
            {stats?.avgHealthScore || 78}<span className="text-base text-slate-500 font-normal"> / 100</span>
          </div>
          <div className="text-xs text-emerald-400/80 mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Grade B+ Benchmark
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-2xl mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search repository or owner..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-navy-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Language Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {languages.map(lang => (
            <button
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                selectedLanguage === lang
                  ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/30'
                  : 'bg-navy-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Repositories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRepos.slice(0, 18).map((repo) => {
          const colors = getGradeBadgeColor(repo.health?.grade || 'B');
          return (
            <div
              key={repo.nameWithOwner}
              className="glass-card p-5 rounded-2xl glass-card-hover flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="min-w-0">
                    <h3
                      onClick={() => onSelectRepo(repo)}
                      className="font-bold text-slate-100 text-base truncate hover:text-purple-400 cursor-pointer transition flex items-center gap-1.5"
                    >
                      <span>{repo.name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                    </h3>
                    <p className="text-xs text-slate-500 font-mono truncate">{repo.owner}</p>
                  </div>

                  {/* Health Grade Badge */}
                  <div className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${colors.bg} ${colors.text} ${colors.border} flex-shrink-0 flex items-center gap-1`}>
                    {repo.isArchived ? (
                      <>
                        <Archive className="w-3 h-3" />
                        <span>Archived</span>
                      </>
                    ) : (
                      <>
                        <span>Grade {repo.health?.grade || 'B'}</span>
                        <span className="text-[10px] opacity-70">({repo.health?.overallScore || 75})</span>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                  {repo.description || 'No description provided.'}
                </p>
              </div>

              <div>
                {/* Meta details */}
                <div className="grid grid-cols-3 gap-2 py-3 border-t border-slate-800/80 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block">Stars</span>
                    <span className="font-semibold text-slate-200 flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400" />
                      {Number(repo.stars).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Forks</span>
                    <span className="font-semibold text-slate-200 flex items-center gap-1">
                      <GitFork className="w-3 h-3 text-blue-400" />
                      {Number(repo.forks).toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block">Language</span>
                    <span className="font-semibold text-slate-300 truncate block">
                      {repo.primaryLanguage || 'Markdown'}
                    </span>
                  </div>
                </div>

                {/* Action button */}
                <button
                  type="button"
                  onClick={() => onSelectRepo(repo)}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-navy-850 hover:bg-purple-900/40 text-purple-300 hover:text-white border border-purple-500/20 text-xs font-semibold transition flex items-center justify-center gap-1.5"
                >
                  <span>View Health Scorecard</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredRepos.length === 0 && (
        <div className="text-center py-16 text-slate-500 text-sm">
          No repositories found matching your query.
        </div>
      )}
    </div>
  );
}
