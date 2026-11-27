import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';
import { BarChart3, Star, GitFork, Code2, Activity, ArrowUpRight, Filter } from 'lucide-react';
import { getGradeBadgeColor } from '../utils/scoring';

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#6366f1', '#a855f7'];

export default function DatasetAnalyticsPage({ stats, repositories, onSelectRepo }) {
  const [activeChart, setActiveChart] = useState('stars');

  // Prepare Language Distribution Data
  const languageData = Object.entries(stats?.topLanguages || {}).map(([name, count]) => ({
    name: name || 'Other',
    count: count,
  }));

  // Top 10 by Stars
  const topStarsData = [...(repositories || [])]
    .sort((a, b) => (b.stars || 0) - (a.stars || 0))
    .slice(0, 10)
    .map(r => ({
      name: r.name || 'repo',
      fullName: r.nameWithOwner || `${r.owner || ''}/${r.name || ''}`,
      stars: r.stars,
      language: r.primaryLanguage || 'N/A',
      repo: r
    }));

  // Top 10 by Forks
  const topForksData = [...(repositories || [])]
    .sort((a, b) => (b.forks || 0) - (a.forks || 0))
    .slice(0, 10)
    .map(r => ({
      name: r.name || 'repo',
      fullName: r.nameWithOwner || `${r.owner || ''}/${r.name || ''}`,
      forks: r.forks,
      language: r.primaryLanguage || 'N/A',
      repo: r
    }));

  // Activity Data: Issues vs Pull Requests
  const activityData = [...(repositories || [])]
    .filter(r => r.issues > 0)
    .slice(0, 12)
    .map(r => ({
      name: r.name,
      issues: r.issues || 0,
      pullRequests: r.pullRequests || 0,
      repo: r
    }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
          <BarChart3 className="w-7 h-7 text-purple-400" />
          <span>Dataset Analytics & Visualizations</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Deep telemetry analysis of open-source projects sourced from <code>github_repos.csv</code>.
        </p>
      </div>

      {/* Row 1: Languages & Top Stars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Language Distribution */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-purple-400" />
              <span>Programming Language Distribution</span>
            </h2>
            <span className="text-xs text-slate-500 font-mono">Dataset sample</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={languageData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={11} 
                  angle={-25} 
                  textAnchor="end" 
                  interval={0}
                />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#c084fc' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {languageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Repositories by Stars */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" />
              <span>Top 10 Repositories by Stars</span>
            </h2>
            <span className="text-xs text-slate-500 font-mono">Stargazer rank</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStarsData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <XAxis type="number" stroke="#64748b" fontSize={10} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={90} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(val) => [Number(val).toLocaleString(), 'Stars']}
                />
                <Bar dataKey="stars" fill="#8b5cf6" radius={[0, 6, 6, 0]}>
                  {topStarsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(260, 80%, ${65 - index * 3}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Top Forks & Repository Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Top Repositories by Forks */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <GitFork className="w-5 h-5 text-blue-400" />
              <span>Top 10 Repositories by Forks</span>
            </h2>
            <span className="text-xs text-slate-500 font-mono">Developer forks</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topForksData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <XAxis type="number" stroke="#64748b" fontSize={10} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={90} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(val) => [Number(val).toLocaleString(), 'Forks']}
                />
                <Bar dataKey="forks" fill="#3b82f6" radius={[0, 6, 6, 0]}>
                  {topForksData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={`hsl(215, 85%, ${65 - index * 3}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Repository Activity: Issues vs Pull Requests */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <span>Repository Activity: Issues vs Pull Requests</span>
            </h2>
            <span className="text-xs text-slate-500 font-mono">Triage volume</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} angle={-25} textAnchor="end" interval={0} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="issues" name="Issues" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pullRequests" name="Pull Requests" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Dataset Summary Table with Instant Analyze Action */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">Full Dataset Repository Explorer</h2>
          <span className="text-xs text-slate-400">{repositories.length} total entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-navy-900/80 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 font-semibold">Repository</th>
                <th className="py-3 px-4 font-semibold">Primary Language</th>
                <th className="py-3 px-4 font-semibold text-right">Stars</th>
                <th className="py-3 px-4 font-semibold text-right">Forks</th>
                <th className="py-3 px-4 font-semibold text-center">Health Grade</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {repositories.slice(0, 15).map(r => {
                const colors = getGradeBadgeColor(r.health?.grade || 'B');
                return (
                  <tr key={r.nameWithOwner} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4 font-mono font-medium text-white">
                      {r.nameWithOwner}
                    </td>
                    <td className="py-3 px-4 text-purple-300">
                      {r.primaryLanguage || 'Markdown'}
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      {Number(r.stars).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      {Number(r.forks).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold border ${colors.bg} ${colors.text} ${colors.border}`}>
                        Grade {r.health?.grade || 'B'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectRepo(r)}
                        className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white transition inline-flex items-center gap-1 font-semibold"
                      >
                        <span>Analyze</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
