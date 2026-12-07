import React, { useState } from 'react';
import { 
  Search, ArrowRight, ShieldCheck, Zap, Activity, GitFork, 
  Clock, AlertCircle, CheckCircle2, FileText, Lock, RefreshCw,
  Compass, ExternalLink, Sparkles, Terminal, Info, ChevronRight,
  Database
} from 'lucide-react';

export default function LandingPage({ onAnalyze, isLoading, error, onSelectSample }) {
  const [urlInput, setUrlInput] = useState('');
  const [validationError, setValidationError] = useState('');

  // Handle input submission with validation
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setValidationError('Please enter a GitHub repository URL or owner/repo shorthand (e.g., "facebook/react").');
      return;
    }

    // Basic format check
    const isUrl = /github\.com\/([^/]+)\/([^/]+)/i.test(trimmed);
    const isShorthand = /^[\w.-]+\/[\w.-]+$/.test(trimmed);

    if (!isUrl && !isShorthand && !trimmed.includes('/')) {
      setValidationError('Invalid format. Please use "owner/repo" or "https://github.com/owner/repo".');
      return;
    }

    setValidationError('');
    onAnalyze(trimmed);
  };

  const handleChipClick = (repoName) => {
    setUrlInput(repoName);
    setValidationError('');
    onAnalyze(repoName);
  };

  // Example repository chips
  const sampleRepos = [
    { name: 'facebook/react', lang: 'JavaScript', badge: 'Popular' },
    { name: 'freeCodeCamp/freeCodeCamp', lang: 'TypeScript', badge: 'Community' },
    { name: 'codecrafters-io/build-your-own-x', lang: 'Markdown', badge: 'Education' },
    { name: 'pallets/flask', lang: 'Python', badge: 'Backend' },
    { name: 'torvalds/linux', lang: 'C', badge: 'Kernel' },
    { name: 'sindresorhus/awesome', lang: 'Markdown', badge: 'Curated' },
  ];

  const displayError = validationError || error;

  return (
    <div className="relative overflow-hidden pt-6 pb-24 text-slate-100">
      {/* Background radial glows & ambient purple/blue gradients */}
      <div 
        aria-hidden="true" 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] bg-purple-600/12 blur-[140px] rounded-full pointer-events-none" 
      />
      <div 
        aria-hidden="true" 
        className="absolute top-48 right-0 w-[500px] h-[380px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" 
      />
      <div 
        aria-hidden="true" 
        className="absolute top-96 left-0 w-[400px] h-[300px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" 
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* ======================================================== */}
        {/* HERO SECTION                                             */}
        {/* ======================================================== */}
        <section aria-labelledby="hero-heading" className="text-center max-w-3xl mx-auto pt-6 pb-14">
          
          {/* Small Purple Product Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/70 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-6 shadow-inner backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-purple-400 animate-ping" aria-hidden="true" />
            <span className="flex h-2 w-2 rounded-full bg-purple-400 absolute" aria-hidden="true" />
            <span>RepoGlance 1.0 — GitHub Repository Health & Complexity</span>
          </div>

          {/* Bold Two-Line Headline */}
          <h1 id="hero-heading" className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-5 leading-[1.15]">
            Every Repository Has a Story. <br />
            <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
              Discover Its Health.
            </span>
          </h1>

          {/* Short Supporting Copy */}
          <p className="text-base sm:text-lg text-slate-300/90 mb-8 max-w-2xl mx-auto leading-relaxed font-normal">
            Instant multi-dimensional health scorecard for public GitHub codebases. Evaluate activity, maintenance responsiveness, community, documentation, and security standards — zero API tokens required.
          </p>

          {/* Prominent Repository Search Form */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mb-4" role="search" aria-label="Repository search">
            <label htmlFor="hero-repo-input" className="sr-only">
              Enter GitHub repository URL or owner/repo shorthand
            </label>

            <div className="relative flex flex-col sm:flex-row items-center p-2 rounded-2xl bg-navy-900/95 border border-purple-500/30 shadow-2xl shadow-purple-950/60 backdrop-blur-xl focus-within:border-purple-400 focus-within:ring-2 focus-within:ring-purple-500/30 transition-all">
              <div className="relative flex-1 w-full flex items-center pl-3">
                <Search className="w-5 h-5 text-purple-400 mr-3 flex-shrink-0" aria-hidden="true" />
                <input
                  id="hero-repo-input"
                  type="text"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  placeholder="https://github.com/owner/repository or owner/repo"
                  aria-invalid={Boolean(displayError)}
                  aria-describedby={displayError ? "repo-input-error" : undefined}
                  className="w-full bg-transparent text-slate-100 placeholder-slate-500 py-3 text-sm sm:text-base focus:outline-none font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !urlInput.trim()}
                className="w-full sm:w-auto mt-2 sm:mt-0 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Evaluating...</span>
                  </>
                ) : (
                  <>
                    <span>Analyze Repository</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Validation & Loading Error Feedback */}
          {displayError && (
            <div 
              id="repo-input-error" 
              role="alert" 
              className="max-w-2xl mx-auto mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5 text-left animate-fadeIn"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" aria-hidden="true" />
              <span className="font-medium">{displayError}</span>
            </div>
          )}

          {/* Clickable Example Repository Chips */}
          <div className="mt-5">
            <span className="text-xs text-slate-400 font-medium block mb-2.5">
              Popular public repositories to test:
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Example repositories">
              {sampleRepos.map((repo) => (
                <button
                  key={repo.name}
                  type="button"
                  onClick={() => handleChipClick(repo.name)}
                  className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900/90 hover:bg-purple-900/40 text-slate-300 hover:text-purple-200 border border-slate-800 hover:border-purple-500/40 text-xs font-mono transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                  aria-label={`Analyze sample repository ${repo.name}`}
                >
                  <span className="text-purple-400 group-hover:text-purple-300">◈</span>
                  <span>{repo.name}</span>
                  <span className="text-[10px] text-slate-500 font-sans group-hover:text-slate-400">
                    ({repo.lang})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Transparent Mock / Dataset Fallback Notice */}
          <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-500 font-medium">
            <Database className="w-3.5 h-3.5 text-purple-400/80" aria-hidden="true" />
            <span>Supported by verified open-source benchmarks & zero-token public GitHub REST data</span>
          </div>
        </section>

        {/* ======================================================== */}
        {/* BUILT FOR DEVELOPERS, MAINTAINERS & EVALUATORS           */}
        {/* ======================================================== */}
        <section aria-labelledby="personas-heading" className="pt-8 pb-16">
          <div className="text-center mb-12">
            <h2 id="personas-heading" className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              Built for Developers, Maintainers & Evaluators
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Purpose-built intelligence to inspect open-source health, manage maintenance backlogs, and de-risk dependencies.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: Developers (Purple) */}
            <article className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-5">
                  <Terminal className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-white mb-2.5">
                  For Developers
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Vet dependencies before installing. Check recent commit cadence, abandonment risks, and community responsiveness before adding a library to your codebase.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-800/80 text-[11px] font-semibold text-purple-400 flex items-center gap-1">
                <span>De-risk dependencies</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </article>

            {/* Card 2: Maintainers (Blue) */}
            <article className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-blue-500/40 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-5">
                  <RefreshCw className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-white mb-2.5">
                  For Maintainers
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Benchmark turnaround velocity against open-source standards. Spot issue triage bottlenecks early and showcase responsive project governance.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-800/80 text-[11px] font-semibold text-blue-400 flex items-center gap-1">
                <span>Streamline backlog triage</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </article>

            {/* Card 3: Evaluators (Pink/Rose) */}
            <article className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-pink-500/40 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-5">
                  <Compass className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-white mb-2.5">
                  For Evaluators
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Conduct objective due diligence for architecture reviews and vendor assessments. Gain quantitative insight into repository viability and longevity.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-800/80 text-[11px] font-semibold text-pink-400 flex items-center gap-1">
                <span>Objective due diligence</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </article>

            {/* Card 4: Security & Compliance (Emerald) */}
            <article className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-5">
                  <Lock className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-white mb-2.5">
                  Security & Compliance
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Verify open-source licenses, documentation completeness, and security practices to ensure regulatory conformance across team workflows.
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-800/80 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                <span>Enforce repository hygiene</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </article>

          </div>
        </section>

        {/* ======================================================== */}
        {/* 5 PRD EVALUATION PILLARS & WEIGHTS                       */}
        {/* ======================================================== */}
        <section aria-labelledby="pillars-heading" className="pt-4 pb-16">
          <div className="p-8 sm:p-10 rounded-3xl bg-navy-900/60 border border-slate-800/80 backdrop-blur-xl">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-[11px] uppercase tracking-wider font-bold text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20 mb-3 inline-block">
                PRD Scoring Specification
              </span>
              <h2 id="pillars-heading" className="text-2xl sm:text-3xl font-bold text-white mb-3">
                Five Multi-Dimensional Evaluation Pillars
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                RepoGlance evaluates public GitHub repositories across five weighted dimensions calibrated for accuracy and reliability.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              
              {/* Pillar 1: Activity (25%) */}
              <div className="p-4 rounded-xl bg-navy-950/70 border border-purple-500/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Activity className="w-5 h-5 text-purple-400" aria-hidden="true" />
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                      25% Weight
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1.5">Activity</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Tracks commit cadence, push recency, and branch development velocity.
                  </p>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full w-[25%]" />
                </div>
              </div>

              {/* Pillar 2: Maintenance (25%) */}
              <div className="p-4 rounded-xl bg-navy-950/70 border border-blue-500/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Clock className="w-5 h-5 text-blue-400" aria-hidden="true" />
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                      25% Weight
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1.5">Maintenance</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Measures issue triage ratio, median resolution days, and responsiveness.
                  </p>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full w-[25%]" />
                </div>
              </div>

              {/* Pillar 3: Community (20%) */}
              <div className="p-4 rounded-xl bg-navy-950/70 border border-pink-500/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <GitFork className="w-5 h-5 text-pink-400" aria-hidden="true" />
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-pink-500/20 text-pink-300">
                      20% Weight
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1.5">Community</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Evaluates fork-to-star ratio, developer engagement, and contributor scale.
                  </p>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-pink-500 h-full w-[20%]" />
                </div>
              </div>

              {/* Pillar 4: Documentation (15%) */}
              <div className="p-4 rounded-xl bg-navy-950/70 border border-amber-500/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <FileText className="w-5 h-5 text-amber-400" aria-hidden="true" />
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      15% Weight
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1.5">Documentation</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Checks README completeness, license clarity, and contributing standards.
                  </p>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full w-[15%]" />
                </div>
              </div>

              {/* Pillar 5: Security (15%) */}
              <div className="p-4 rounded-xl bg-navy-950/70 border border-emerald-500/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      15% Weight
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1.5">Security</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Audits security policy existence, branch safety, and vulnerability posture.
                  </p>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[15%]" />
                </div>
              </div>

            </div>

            {/* Decision Aid Notice (Mandatory PRD requirement) */}
            <div className="mt-8 p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 flex items-start gap-3.5">
              <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-slate-300 leading-relaxed">
                <span className="font-bold text-white">Decision Aid Notice: </span>
                RepoGlance health scores are designed as an objective decision aid and comparative indicator to assist engineers and teams. They do not constitute a formal security guarantee, compliance audit, or software warranty.
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================== */}
        {/* HOW REPOGLANCE WORKS                                      */}
        {/* ======================================================== */}
        <section aria-labelledby="how-it-works-heading" className="pt-6 pb-16">
          <div className="text-center mb-12">
            <h2 id="how-it-works-heading" className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
              How RepoGlance Works
            </h2>
            <p className="text-sm text-slate-400 max-w-xl mx-auto">
              Three transparent steps to evaluate repository longevity and maintenance quality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Step 1 */}
            <div className="relative glass-card p-7 rounded-2xl border border-slate-800 hover:border-purple-500/30 transition-all">
              <div className="text-5xl font-black text-slate-800/60 absolute top-4 right-5 select-none" aria-hidden="true">
                01
              </div>
              <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center font-bold text-base mb-5">
                1
              </div>
              <h3 className="text-lg font-bold text-white mb-2.5">
                Enter Any Repository
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Paste any public GitHub repository URL or shorthand slug like <code className="px-1.5 py-0.5 rounded bg-slate-800 text-purple-300 font-mono">owner/repo</code>. RepoGlance validates and sanitizes input in real time.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative glass-card p-7 rounded-2xl border border-slate-800 hover:border-blue-500/30 transition-all">
              <div className="text-5xl font-black text-slate-800/60 absolute top-4 right-5 select-none" aria-hidden="true">
                02
              </div>
              <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-base mb-5">
                2
              </div>
              <h3 className="text-lg font-bold text-white mb-2.5">
                Fetch Public GitHub Data
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Pulls public telemetry — commit cadence, issue counts, fork ratios, licenses, and branch status — from GitHub's public REST API or verified benchmark datasets with zero tokens needed.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative glass-card p-7 rounded-2xl border border-slate-800 hover:border-emerald-500/30 transition-all">
              <div className="text-5xl font-black text-slate-800/60 absolute top-4 right-5 select-none" aria-hidden="true">
                03
              </div>
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-base mb-5">
                3
              </div>
              <h3 className="text-lg font-bold text-white mb-2.5">
                Display Explained Health Score
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Generates a standardized A to F grade and 0–100 score across all 5 PRD dimensions, delivering transparent diagnostic context and actionable metrics for engineering decisions.
              </p>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
