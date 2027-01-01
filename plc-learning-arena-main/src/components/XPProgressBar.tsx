import React from 'react';
import { useAuth, getRoleTitleForLevel, getNextLevelXp } from '../context/AuthContext';
import { Flame, Zap, Award } from 'lucide-react';

export const XPProgressBar: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  const currentLevel = user.level;
  const currentXp = user.xp;
  const nextLevelTarget = getNextLevelXp(currentLevel);
  const prevLevelBase = currentLevel === 1 ? 0 : currentLevel === 5 ? 1000 : currentLevel === 10 ? 2500 : currentLevel === 20 ? 6000 : 0;
  
  const span = Math.max(1, nextLevelTarget - prevLevelBase);
  const progressInLevel = Math.max(0, currentXp - prevLevelBase);
  const percentage = Math.min(100, Math.round((progressInLevel / span) * 100));

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-md">
      <div className="flex items-center justify-between gap-3 text-xs mb-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-400 font-bold border border-cyan-500/30">
            L{currentLevel}
          </span>
          <div>
            <span className="font-semibold text-slate-200">Level {currentLevel}</span>
            <span className="text-slate-400 ml-1.5 hidden sm:inline">
              • {getRoleTitleForLevel(currentLevel)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-amber-400 font-bold">
            <Flame className="w-4 h-4 fill-amber-400 text-amber-500 animate-pulse" />
            <span>{user.streak}d Streak</span>
          </div>
          <div className="flex items-center gap-1 text-cyan-300 font-bold">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>{currentXp.toLocaleString()} XP</span>
          </div>
        </div>
      </div>

      <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800 relative">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 transition-all duration-500 rounded-full shadow-sm"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
        <span>{currentXp} XP</span>
        <span>{percentage}% to Level {currentLevel + 1} ({nextLevelTarget} XP)</span>
      </div>
    </div>
  );
};
