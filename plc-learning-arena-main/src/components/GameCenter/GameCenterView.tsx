import React, { useState, useEffect } from 'react';
import { useAuth, getRoleTitleForLevel, getNextLevelXp } from '../../context/AuthContext';
import { PLC_GAMES_METADATA, REWARD_STORE_ITEMS, DAILY_GAME_MISSIONS } from '../../data/plcGamesData';
import { ALL_BADGES } from '../../data/badgesData';
import { TrafficQuestGame } from './TrafficQuestGame';
import { WaterTankRescueGame } from './WaterTankRescueGame';
import { ConveyorChallengeGame } from './ConveyorChallengeGame';
import { FactoryEscapeGame } from './FactoryEscapeGame';
import { PLCBossBattlesGame } from './PLCBossBattlesGame';
import {
  Gamepad2,
  Sparkles,
  Award,
  Trophy,
  Flame,
  Coins,
  ShoppingBag,
  TrendingUp,
  Brain,
  ShieldCheck,
  ChevronRight,
  Play,
  RotateCcw,
  Zap,
  Target,
  Users,
  School,
  Activity,
  Layers,
  ArrowRight,
  CheckCircle2,
  Lock
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const GameCenterView: React.FC = () => {
  const { user, buyReward } = useAuth();

  const [activeTab, setActiveTab] = useState<'arcade' | 'shop' | 'leaderboards' | 'analytics' | 'badges'>('arcade');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

  // Leaderboard states
  const [leaderboardType, setLeaderboardType] = useState<'global' | 'college' | 'class'>('global');
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState<boolean>(false);

  // Analytics states
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  // Fetch Leaderboard
  useEffect(() => {
    if (activeTab === 'leaderboards') {
      const fetchLeaderboard = async () => {
        setIsLoadingLeaderboard(true);
        try {
          let url = `/api/game-center/leaderboard?type=${leaderboardType}`;
          if (leaderboardType === 'college' && user?.college) {
            url += `&college=${encodeURIComponent(user.college)}`;
          } else if (leaderboardType === 'class' && user?.branch) {
            url += `&branch=${encodeURIComponent(user.branch)}`;
          }

          const res = await fetch(url);
          if (res.ok) {
            const data = await res.json();
            if (data.success) {
              setLeaderboardData(data.leaderboard);
            }
          }
        } catch (err) {
          console.warn('Error fetching leaderboard:', err);
        } finally {
          setIsLoadingLeaderboard(false);
        }
      };
      fetchLeaderboard();
    }
  }, [activeTab, leaderboardType, user]);

  // Fetch Analytics
  useEffect(() => {
    if (activeTab === 'analytics') {
      const fetchAnalytics = async () => {
        try {
          const token = localStorage.getItem('plc_arena_jwt_token') || sessionStorage.getItem('plc_arena_jwt_token');
          if (token) {
            const res = await fetch('/api/game-center/analytics', {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
              const data = await res.json();
              if (data.success) {
                setAnalyticsData(data.analytics);
              }
            }
          }
        } catch (err) {
          console.warn('Error fetching analytics:', err);
        }
      };
      fetchAnalytics();
    }
  }, [activeTab]);

  if (!user) return null;

  // Render individual games if one is active
  if (activeGameId === 'traffic-quest') {
    return <TrafficQuestGame onBackToHub={() => setActiveGameId(null)} />;
  }
  if (activeGameId === 'water-tank-rescue') {
    return <WaterTankRescueGame onBackToHub={() => setActiveGameId(null)} />;
  }
  if (activeGameId === 'conveyor-challenge') {
    return <ConveyorChallengeGame onBackToHub={() => setActiveGameId(null)} />;
  }
  if (activeGameId === 'factory-escape') {
    return <FactoryEscapeGame onBackToHub={() => setActiveGameId(null)} />;
  }
  if (activeGameId === 'plc-boss-battles') {
    return <PLCBossBattlesGame onBackToHub={() => setActiveGameId(null)} />;
  }

  const nextLevelXp = getNextLevelXp(user.level);
  const userCoins = typeof user.coins === 'number' ? user.coins : 150;
  const history = user.gameCenterHistory || [];
  const totalGameScore = history.reduce((sum, g) => sum + (g.score || 0), 0);

  const handlePurchaseReward = async (item: any) => {
    if (userCoins < item.cost) {
      alert('Insufficient Industrial Coins! Complete more simulation games to earn coins.');
      return;
    }
    const res = await buyReward(item.id, item.cost);
    if (!res.success) {
      alert(res.error || 'Failed to complete purchase');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fadeIn">
      {/* Hero Arcade Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-indigo-500/30 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>PLC Game Center & Arcade</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>{user.streak} Day Streak</span>
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                <span>Level {user.level} • {getRoleTitleForLevel(user.level)}</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Industrial Training & Challenge Arcade
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl mt-2 leading-relaxed">
              Step onto the virtual factory floor. Solve real-time process controls, high-speed conveyor sorting, logic puzzle vaults, and diagnose critical plant faults under pressure.
            </p>
          </div>

          {/* Player Vault Card */}
          <div className="flex items-center gap-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800 shrink-0">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 text-2xl">
              🪙
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Industrial Coins</div>
              <div className="text-2xl font-black text-amber-400 font-mono">{userCoins}</div>
              <div className="text-[10px] text-slate-400">Total Score: {totalGameScore} pts</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
        <button
          onClick={() => setActiveTab('arcade')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'arcade'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          <span>Arcade Simulations (5 Games)</span>
        </button>

        <button
          onClick={() => setActiveTab('shop')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'shop'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Rewards & Coins Shop</span>
        </button>

        <button
          onClick={() => setActiveTab('leaderboards')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'leaderboards'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Multi-Tier Leaderboards</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Performance Analytics & AI Coach</span>
        </button>

        <button
          onClick={() => setActiveTab('badges')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            activeTab === 'badges'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Achievements & Badges</span>
        </button>
      </div>

      {/* TAB 1: ARCADE GAMES CATALOG */}
      {activeTab === 'arcade' && (
        <div className="space-y-6">
          {/* Daily Missions Row */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2 mb-3">
              <Target className="w-4 h-4" />
              <span>Today's Active Game Center Missions</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DAILY_GAME_MISSIONS.map(m => (
                <div key={m.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">{m.gameId}</span>
                    <h4 className="text-xs font-black text-white mt-0.5">{m.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1">{m.requirement}</p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-cyan-400">+{m.rewardXp} XP</span>
                    <span className="text-amber-400 font-bold">+{m.rewardCoins} 🪙</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Games Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PLC_GAMES_METADATA.map(game => {
              const playedRecords = history.filter(h => h.gameId === game.id);
              const bestScore = playedRecords.reduce((max, r) => Math.max(max, r.score || 0), 0);

              return (
                <div
                  key={game.id}
                  className="rounded-3xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between hover:border-slate-700 transition-all shadow-xl group"
                >
                  <div>
                    {/* Top Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform">
                        {game.icon}
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          game.difficulty === 'Beginner' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : game.difficulty === 'Intermediate' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                          : game.difficulty === 'Advanced' ? 'bg-purple-950 text-purple-400 border border-purple-800'
                          : 'bg-rose-950 text-rose-400 border border-rose-800'
                        }`}>
                          {game.difficulty}
                        </span>
                        <div className="text-[10px] font-mono text-slate-500 mt-1">{game.totalLevels} Progressive Levels</div>
                      </div>
                    </div>

                    <h3 className="text-lg font-black text-white group-hover:text-cyan-400 transition-colors">
                      {game.title}
                    </h3>
                    <div className="text-xs font-semibold text-slate-400 mt-0.5">{game.subtitle}</div>

                    <p className="text-xs text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                      {game.description}
                    </p>

                    {/* Features list */}
                    <div className="mt-4 space-y-1">
                      {game.features.slice(0, 2).map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span className="truncate">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer & Launch Button */}
                  <div className="mt-6 pt-4 border-t border-slate-800">
                    <div className="flex items-center justify-between text-xs font-mono mb-3">
                      <span className="text-slate-400">High Score: <strong className="text-amber-400">{bestScore}</strong></span>
                      <span className="text-cyan-400 font-bold">+{game.baseXp} XP • +{game.baseCoins} 🪙</span>
                    </div>

                    <button
                      onClick={() => setActiveGameId(game.id)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Launch Simulation</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: REWARDS & COINS SHOP */}
      {activeTab === 'shop' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <span>🪙 Industrial Rewards Vault & Equipment Shop</span>
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl">
                Redeem your simulation coins for engineering customizations, scan cycle overclock modules, precision multimeter probes, and verified badges.
              </p>
            </div>
            <div className="px-5 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-right shrink-0">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Your Balance</span>
              <div className="text-2xl font-black text-amber-400 font-mono">{userCoins} Coins</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REWARD_STORE_ITEMS.map(item => {
              const isPurchased = (user.purchasedRewards || []).includes(item.id);

              return (
                <div
                  key={item.id}
                  className="rounded-3xl bg-slate-900 border border-slate-800 p-6 flex flex-col justify-between shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-3xl p-3 rounded-2xl bg-slate-950 border border-slate-800">{item.icon}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-slate-800 text-slate-400">
                        {item.category}
                      </span>
                    </div>

                    <h4 className="text-base font-black text-white">{item.name}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                    <div className="text-sm font-black text-amber-400 font-mono">
                      {item.cost} Coins
                    </div>

                    {isPurchased ? (
                      <span className="px-4 py-2 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Equipped</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePurchaseReward(item)}
                        disabled={userCoins < item.cost}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                          userCoins >= item.cost
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-500/20'
                            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {userCoins >= item.cost ? 'Unlock Item' : 'Need Coins'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: LEADERBOARDS */}
      {activeTab === 'leaderboards' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLeaderboardType('global')}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                leaderboardType === 'global' ? 'bg-purple-500/20 text-purple-300 border border-purple-500' : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              🌐 Global Engineers
            </button>
            <button
              onClick={() => setLeaderboardType('college')}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                leaderboardType === 'college' ? 'bg-purple-500/20 text-purple-300 border border-purple-500' : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              🏫 {user.college || 'My College'}
            </button>
            <button
              onClick={() => setLeaderboardType('class')}
              className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                leaderboardType === 'class' ? 'bg-purple-500/20 text-purple-300 border border-purple-500' : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              👥 Branch / Batch ({user.branch || 'My Class'})
            </button>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
            {isLoadingLeaderboard ? (
              <div className="p-12 text-center text-xs font-mono text-slate-500">
                Loading live leaderboards...
              </div>
            ) : leaderboardData.length === 0 ? (
              <div className="p-12 text-center text-xs font-mono text-slate-500">
                No scores recorded for this segment yet. Be the first to conquer the arcade!
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Rank</th>
                    <th className="p-3.5">Engineer</th>
                    <th className="p-3.5">Level & Rank</th>
                    <th className="p-3.5">Arcade Score</th>
                    <th className="p-3.5">Coins</th>
                    <th className="p-3.5">Streak</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono">
                  {leaderboardData.map((item, idx) => {
                    const isSelf = item.id === user.id;
                    return (
                      <tr key={item.id} className={isSelf ? 'bg-cyan-950/30' : 'hover:bg-slate-800/40'}>
                        <td className="p-3.5 font-bold">
                          {idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${item.rank}`}
                        </td>
                        <td className="p-3.5">
                          <div className="font-sans font-bold text-white">{item.name} {isSelf && <span className="text-[10px] text-cyan-400 font-mono">(You)</span>}</div>
                          <div className="text-[10px] text-slate-500 font-sans">{item.college}</div>
                        </td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded bg-slate-950 text-cyan-300 border border-slate-800">
                            Lvl {item.level} • {getRoleTitleForLevel(item.level)}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold text-amber-400">{item.totalScore} pts</td>
                        <td className="p-3.5 text-slate-300">{item.coins} 🪙</td>
                        <td className="p-3.5 text-orange-400 font-bold">{item.streak} days 🔥</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PERFORMANCE ANALYTICS & AI COACH */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">Simulation Attempts</span>
              <div className="text-3xl font-black text-white mt-1">{analyticsData?.totalAttempts || history.length}</div>
              <p className="text-xs text-slate-400 mt-1">Total industrial test runs executed</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">Average Accuracy / Score</span>
              <div className="text-3xl font-black text-cyan-400 mt-1">{analyticsData?.avgScore || 0} pts</div>
              <p className="text-xs text-slate-400 mt-1">Per simulation completed</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">Total Stars Collected</span>
              <div className="text-3xl font-black text-amber-400 mt-1">{analyticsData?.totalStars || 0} ★</div>
              <p className="text-xs text-slate-400 mt-1">Flawless execution ratings</p>
            </div>
          </div>

          {/* Skill Radar / Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Core Competencies Breakdown */}
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                <span>Core Competencies Breakdown (0-100%)</span>
              </h3>

              <div className="space-y-3 text-xs">
                {Object.entries(user.skillsBreakdown || { timers: 60, counters: 60, sequencing: 65, troubleshooting: 50, safety: 70 }).map(([skill, val]) => (
                  <div key={skill}>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span className="capitalize">{skill}</span>
                      <span className="font-mono font-bold text-cyan-400">{val}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                      <div className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full" style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Learning Recommendations */}
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                <Brain className="w-4 h-4" />
                <span>Personalized AI Learning Recommendations</span>
              </h3>

              <div className="space-y-3">
                {(analyticsData?.recommendations || [
                  {
                    title: 'TON Timer Ladder Cascades',
                    type: 'Academy Lesson',
                    reason: 'Strengthen timing coordination for traffic and airlock sequences.',
                    reward: '+80 XP'
                  },
                  {
                    title: 'Hardware Sensor Troubleshooting Lab',
                    type: 'Challenge',
                    reason: 'Improve sensor continuity and contact debouncing accuracy.',
                    reward: '+120 XP'
                  }
                ]).map((rec: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                          {rec.type}
                        </span>
                        <h4 className="text-xs font-black text-white">{rec.title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{rec.reason}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">{rec.reward}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ACHIEVEMENTS & BADGES */}
      {activeTab === 'badges' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Industrial Badges & Honors</h3>
              <p className="text-xs text-slate-400">Awarded for demonstrating mastery in industrial simulations and hardware diagnostics.</p>
            </div>
            <div className="text-xs font-mono text-cyan-400 font-bold">
              Unlocked: {(user.unlockedBadges || []).length} / {ALL_BADGES.length}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {ALL_BADGES.map(badge => {
              const isUnlocked = (user.unlockedBadges || []).includes(badge.id);

              return (
                <div
                  key={badge.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isUnlocked
                      ? 'bg-slate-900 border-cyan-500/30 shadow-md shadow-cyan-500/5'
                      : 'bg-slate-950/60 border-slate-800/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl p-2 rounded-xl bg-slate-950 border border-slate-800">{badge.icon}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      isUnlocked ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-slate-900 text-slate-500'
                    }`}>
                      {isUnlocked ? 'EARNED' : 'LOCKED'}
                    </span>
                  </div>

                  <h4 className="text-xs font-black text-white">{badge.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{badge.description}</p>

                  <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono">
                    {badge.condition}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
