import React, { useState } from 'react';
import { CURATED_CHALLENGES } from '../../data/curatedChallenges';
import { Challenge } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { ChallengeDetail } from './ChallengeDetail';
import {
  Trophy,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  ArrowRight,
  Zap,
  Sparkles,
  SlidersHorizontal,
  Flame
} from 'lucide-react';

interface ChallengeHubProps {
  onAskMentor: (prompt: string) => void;
  selectedChallengeId?: string | null;
  onClearSelectedChallenge?: () => void;
}

export const ChallengeHub: React.FC<ChallengeHubProps> = ({
  onAskMentor,
  selectedChallengeId,
  onClearSelectedChallenge
}) => {
  const { user } = useAuth();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeDifficulty, setActiveDifficulty] = useState<string>('All');
  const [activeStatus, setActiveStatus] = useState<'All' | 'Solved' | 'Unsolved'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(
    selectedChallengeId ? CURATED_CHALLENGES.find(c => c.id === selectedChallengeId) || null : null
  );

  const categories = [
    'All',
    'PLC Basics',
    'Ladder Logic',
    'Timers',
    'Counters',
    'Sensors',
    'Motors',
    'Conveyors',
    'Industrial Automation'
  ];

  const difficulties = ['All', 'easy', 'medium', 'hard'];

  // Filter challenges
  const filteredChallenges = CURATED_CHALLENGES.filter(ch => {
    if (activeCategory !== 'All' && ch.category !== activeCategory) return false;
    if (activeDifficulty !== 'All' && ch.difficulty.toLowerCase() !== activeDifficulty.toLowerCase()) return false;
    
    const isSolved = user?.completedChallenges.includes(ch.id) || false;
    if (activeStatus === 'Solved' && !isSolved) return false;
    if (activeStatus === 'Unsolved' && isSolved) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.description.toLowerCase().includes(q) ||
        ch.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalChallenges = CURATED_CHALLENGES.length;
  const solvedCount = user?.completedChallenges.length || 0;

  if (activeChallenge) {
    return (
      <ChallengeDetail
        challenge={activeChallenge}
        onBack={() => {
          setActiveChallenge(null);
          if (onClearSelectedChallenge) onClearSelectedChallenge();
        }}
        onAskMentor={onAskMentor}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              HackerRank-Style Challenge Hub
            </span>
            <span className="text-xs text-slate-400">50 Curated Industrial Scenarios</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            PLC Ladder Logic Challenges
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Solve real-world industrial control scenarios. Every challenge is evaluated through an automated test suite with edge cases and instantaneous feedback.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 bg-slate-950/80 p-3 rounded-xl border border-slate-800">
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">Arena Solved</div>
            <div className="text-xl font-black text-emerald-400">
              {solvedCount} <span className="text-xs text-slate-400 font-normal">/ {totalChallenges}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800"></div>
          <div className="text-right">
            <div className="text-[10px] uppercase font-bold text-slate-400">Total Available XP</div>
            <div className="text-xl font-black text-amber-400">
              7,500 <span className="text-xs font-bold">XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Strip */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        {/* Search & Status */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search challenges by title, keyword, or ID (e.g. plc-07)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Status buttons */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0 text-xs">
            {(['All', 'Solved', 'Unsolved'] as const).map(st => (
              <button
                key={st}
                onClick={() => setActiveStatus(st)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                  activeStatus === st
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-slate-800 text-cyan-300 border border-cyan-500/50 shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Difficulties */}
        <div className="flex items-center gap-2 pt-1 text-xs">
          <span className="text-[11px] text-slate-500 uppercase font-bold">Difficulty:</span>
          {difficulties.map(diff => (
            <button
              key={diff}
              onClick={() => setActiveDifficulty(diff)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase transition-all cursor-pointer ${
                activeDifficulty.toLowerCase() === diff.toLowerCase()
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      {/* Challenges Grid (50 items) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredChallenges.map((ch) => {
          const isSolved = user?.completedChallenges.includes(ch.id);
          const diffLower = ch.difficulty.toLowerCase();

          return (
            <div
              key={ch.id}
              onClick={() => setActiveChallenge(ch)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                isSolved
                  ? 'bg-slate-900/90 border-emerald-500/30 hover:border-emerald-500/60 shadow-sm'
                  : 'bg-slate-900 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-850 shadow-sm'
              }`}
            >
              <div>
                {/* Card Top */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-bold text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                      {ch.id}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      diffLower === 'easy'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                        : diffLower === 'medium'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800/60'
                        : 'bg-red-950 text-red-300 border border-red-800/60'
                    }`}>
                      {ch.difficulty}
                    </span>
                  </div>

                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>+{ch.xpReward} XP</span>
                  </span>
                </div>

                <div className="text-[10px] uppercase font-bold text-cyan-400 mb-0.5">
                  {ch.category}
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {ch.title}
                </h3>

                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {ch.description}
                </p>
              </div>

              {/* Card Footer */}
              <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                {isSolved ? (
                  <span className="flex items-center gap-1 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Passed & Verified</span>
                  </span>
                ) : (
                  <span className="text-slate-500 font-medium">
                    {ch.testCases.length} Test Cases
                  </span>
                )}

                <span className="text-cyan-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 text-[11px] font-bold">
                  <span>{isSolved ? 'Review' : 'Solve'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredChallenges.length === 0 && (
        <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="text-sm text-slate-400">No challenges match your search filters.</p>
          <button
            onClick={() => {
              setActiveCategory('All');
              setActiveDifficulty('All');
              setActiveStatus('All');
              setSearchQuery('');
            }}
            className="mt-3 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-cyan-300 hover:bg-slate-700 cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};
