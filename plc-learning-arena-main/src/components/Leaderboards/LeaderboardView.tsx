import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Trophy, Medal, Flame, Zap, School, Crown, Sparkles, UserCheck } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  college: string;
  xp: number;
  level: number;
  streak: number;
  badgesCount: number;
}

export const LeaderboardView: React.FC = () => {
  const { user } = useAuth();
  const [scope, setScope] = useState<'global' | 'weekly' | 'college'>('global');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoading(true);
        const res = await fetch('/api/leaderboard');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.leaderboard)) {
            setLeaderboard(data.leaderboard);
            return;
          }
        }
      } catch (err) {
        console.warn('Could not fetch leaderboard:', err);
      } finally {
        setIsLoading(false);
      }

      // Fallback: If no users returned or network fails, use only the current active authenticated user
      if (user) {
        setLeaderboard([
          {
            rank: 1,
            id: user.id,
            name: user.fullName,
            college: user.college,
            xp: user.xp,
            level: user.level,
            streak: user.streak,
            badgesCount: user.unlockedBadges?.length || 0
          }
        ]);
      } else {
        setLeaderboard([]);
      }
    };

    fetchLeaderboard();
  }, [user]);

  // Filter based on scope
  const filtered = leaderboard.filter(item => {
    if (scope === 'college' && user?.college) {
      return item.college.toLowerCase().includes(user.college.toLowerCase());
    }
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Competitive Rankings
            </span>
            <span className="text-xs text-slate-400">Live Database Leaderboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Leaderboard & Hall of Fame
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Rankings are computed directly from registered engineers. Solve challenges, complete modules, and maintain daily streaks to climb higher.
          </p>
        </div>

        {/* Scope Tabs */}
        <div className="flex items-center bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setScope('global')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              scope === 'global' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Global All-Time
          </button>
          <button
            onClick={() => setScope('weekly')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              scope === 'weekly' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Weekly Sprint
          </button>
          <button
            onClick={() => setScope('college')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              scope === 'college' ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            My College
          </button>
        </div>
      </div>

      {/* Podium Cards (Only if >= 3 users or >= 1 user) */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Rank 2 */}
          {filtered.length >= 2 ? (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center text-center relative order-2 md:order-1">
              <div className="w-12 h-12 rounded-full bg-slate-700/60 text-slate-300 flex items-center justify-center font-bold text-xl border-2 border-slate-500 mb-2">
                2
              </div>
              <div className="font-bold text-white text-sm">{filtered[1].name}</div>
              <div className="text-[11px] text-slate-400 truncate max-w-[200px]">{filtered[1].college}</div>
              <div className="text-sm font-black text-cyan-400 mt-2">{filtered[1].xp.toLocaleString()} XP</div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center order-2 md:order-1 text-slate-500 text-xs">
              <span>Rank #2 Spot Open</span>
            </div>
          )}

          {/* Rank 1 */}
          <div className="p-6 rounded-2xl bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-900 border-2 border-amber-500/50 flex flex-col items-center text-center relative order-1 md:order-2 shadow-xl shadow-amber-500/10">
            <Crown className="w-6 h-6 text-amber-400 mb-1" />
            <div className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-black text-2xl border-2 border-amber-400 mb-2">
              1
            </div>
            <div className="font-black text-white text-base">{filtered[0].name}</div>
            <div className="text-xs text-slate-300 truncate max-w-[220px]">{filtered[0].college}</div>
            <div className="text-lg font-black text-amber-400 mt-2">{filtered[0].xp.toLocaleString()} XP</div>
          </div>

          {/* Rank 3 */}
          {filtered.length >= 3 ? (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center text-center relative order-3">
              <div className="w-12 h-12 rounded-full bg-amber-900/40 text-amber-600 flex items-center justify-center font-bold text-xl border-2 border-amber-700 mb-2">
                3
              </div>
              <div className="font-bold text-white text-sm">{filtered[2].name}</div>
              <div className="text-[11px] text-slate-400 truncate max-w-[200px]">{filtered[2].college}</div>
              <div className="text-sm font-black text-cyan-400 mt-2">{filtered[2].xp.toLocaleString()} XP</div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center order-3 text-slate-500 text-xs">
              <span>Rank #3 Spot Open</span>
            </div>
          )}
        </div>
      ) : null}

      {/* Leaderboard Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            <UserCheck className="w-8 h-8 text-cyan-400 mx-auto mb-2 opacity-50" />
            <p className="font-semibold text-slate-300">No leaderboard entries found yet.</p>
            <p className="mt-1">Complete your first challenge or module to claim the #1 rank!</p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5 w-16 text-center">Rank</th>
                <th className="p-3.5">Engineer</th>
                <th className="p-3.5">College / Department</th>
                <th className="p-3.5">Level</th>
                <th className="p-3.5">Streak</th>
                <th className="p-3.5 text-right">Total XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900">
              {filtered.map((item) => {
                const isCurrentUser = user && (item.id === user.id || item.name === user.fullName);
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isCurrentUser ? 'bg-cyan-500/10 font-bold border-l-4 border-cyan-400' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="p-3.5 text-center font-black">
                      {item.rank === 1 ? '🥇' : item.rank === 2 ? '🥈' : item.rank === 3 ? '🥉' : `#${item.rank}`}
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span>{item.name}</span>
                        {isCurrentUser && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 uppercase">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-slate-400">{item.college}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-slate-950 text-cyan-400 font-mono text-[11px] font-bold">
                        Lvl {item.level}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="flex items-center gap-1 text-amber-400 font-semibold">
                        <Flame className="w-3.5 h-3.5 fill-current" />
                        <span>{item.streak}d</span>
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-cyan-300">
                      {item.xp.toLocaleString()} XP
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
