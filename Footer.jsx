import React from 'react';
import { Activity, ShieldCheck, Heart } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="border-t border-slate-800/80 bg-navy-950 py-12 text-xs text-slate-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-600/20 text-purple-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-slate-300 text-sm">RepoGlance</span>
              <p className="text-[11px] text-slate-500">Every Repository Has a Story. Discover Its Health.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-slate-400">
            <button onClick={() => onNavigate('landing')} className="hover:text-purple-400 transition">Home</button>
            <button onClick={() => onNavigate('dashboard')} className="hover:text-purple-400 transition">Dashboard</button>
            <button onClick={() => onNavigate('scorecard')} className="hover:text-purple-400 transition">Health Card</button>
            <button onClick={() => onNavigate('analytics')} className="hover:text-purple-400 transition">Analytics</button>
            <a href="https://docs.github.com/en/rest" target="_blank" rel="noreferrer" className="hover:text-purple-400 transition">GitHub REST API</a>
          </div>

          <div className="text-center md:text-right text-[11px]">
            <p className="text-slate-400 font-medium">College Capstone Demonstration & Viva Ready</p>
            <p className="text-slate-600 mt-0.5">Built with React, Tailwind, Recharts, and Python Pandas.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
