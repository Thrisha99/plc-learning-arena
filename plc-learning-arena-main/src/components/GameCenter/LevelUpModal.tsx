import React from 'react';
import { useAuth, getNextLevelXp } from '../../context/AuthContext';
import { Trophy, Award, Sparkles, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

export const LevelUpModal: React.FC = () => {
  const { levelUpInfo, clearLevelUpInfo, user } = useAuth();

  if (!levelUpInfo) return null;

  const handleCelebrate = () => {
    try {
      confetti({ particleCount: 150, spread: 120, origin: { y: 0.5 } });
    } catch {}
    clearLevelUpInfo();
  };

  const nextLevelXp = getNextLevelXp(levelUpInfo.newLevel);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-cyan-950 border-2 border-cyan-500/50 p-6 sm:p-8 shadow-2xl shadow-cyan-500/20 text-center animate-scaleUp">
        {/* Glow backdrop */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Level Emblem */}
        <div className="relative mx-auto w-24 h-24 mb-4 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500 to-amber-400 animate-spin-slow opacity-80 blur-sm" />
          <div className="relative w-20 h-20 rounded-full bg-slate-950 border-2 border-cyan-400 flex flex-col items-center justify-center shadow-inner">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Level</span>
            <span className="text-3xl font-black text-white">{levelUpInfo.newLevel}</span>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Industrial Promotion Unlocked</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Congratulations, Engineer!
        </h2>

        <p className="text-sm text-slate-300 mt-2 max-w-sm mx-auto">
          Your industrial automation knowledge and simulation scores have elevated your engineering rank!
        </p>

        {/* Progression Transition */}
        <div className="my-6 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3">
          <div className="text-left flex-1">
            <span className="text-[10px] uppercase font-bold text-slate-500">Previous Rank</span>
            <div className="text-xs font-semibold text-slate-400 truncate">{levelUpInfo.oldTitle}</div>
            <span className="text-[11px] font-mono text-slate-500">Level {levelUpInfo.oldLevel}</span>
          </div>

          <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
            <ArrowRight className="w-4 h-4" />
          </div>

          <div className="text-right flex-1">
            <span className="text-[10px] uppercase font-bold text-cyan-400">New Rank</span>
            <div className="text-xs font-black text-white truncate">{levelUpInfo.newTitle}</div>
            <span className="text-[11px] font-mono text-emerald-400 font-bold">Level {levelUpInfo.newLevel}</span>
          </div>
        </div>

        {/* Level Up Rewards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-left">
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold mb-1">
              <span>🪙</span>
              <span>Promotion Bonus</span>
            </div>
            <div className="text-base font-black text-white">+50 Coins</div>
            <div className="text-[10px] text-slate-400">Added to your vault</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-left">
            <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Next Milestone</span>
            </div>
            <div className="text-base font-black text-white">{nextLevelXp} XP</div>
            <div className="text-[10px] text-slate-400">Target for Level {levelUpInfo.newLevel + 1}</div>
          </div>
        </div>

        {/* Claim / Continue Button */}
        <button
          onClick={handleCelebrate}
          className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 text-slate-950 font-black text-sm shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Zap className="w-4 h-4 fill-current" />
          <span>Claim Rewards & Continue Training</span>
        </button>
      </div>
    </div>
  );
};
