import React, { useState } from 'react';
import { useAuth, calculateLevelFromXp, getRoleTitleForLevel, getNextLevelXp } from '../../context/AuthContext';
import {
  PARKING_GAMES,
  UNLOCKABLE_LOTS,
  DAILY_CHALLENGES,
  WEEKLY_CHALLENGES
} from '../../data/parkingArenaData';
import { ALL_BADGES } from '../../data/badgesData';
import { BeginnerParkingGame } from './BeginnerParkingGame';
import { ReverseParkingGame } from './ReverseParkingGame';
import { ParallelParkingGame } from './ParallelParkingGame';
import { MultiLevelParkingGame } from './MultiLevelParkingGame';
import { SmartSlotHuntGame } from './SmartSlotHuntGame';
import { CollisionAvoidanceGame } from './CollisionAvoidanceGame';
import { ParkingLotNavigationGame } from './ParkingLotNavigationGame';
import { TrafficFlowManagerGame } from './TrafficFlowManagerGame';
import { ValetModeSimulationGame } from './ValetModeSimulationGame';
import { EmergencyExitGame } from './EmergencyExitGame';
import { SmartParkDetectionSimulator } from './SmartParkDetectionSimulator';

import {
  Gamepad2,
  Trophy,
  Target,
  Flame,
  Zap,
  Lock,
  Play,
  CheckCircle2,
  Calendar,
  Layers,
  BarChart3,
  Sparkles,
  Camera,
  Car,
  ChevronRight,
  ShieldCheck,
  Award
} from 'lucide-react';

export const ParkingArenaView: React.FC = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'games' | 'cv-detection' | 'quests' | 'lots' | 'analytics' | 'leaderboard'>('games');
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [leaderboardData, setLeaderboardData] = useState<any[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(false);

  // User Stats
  const userLevel = user?.level || 1;
  const userXp = user?.xp || 0;
  const nextXp = getNextLevelXp(userLevel);
  const roleTitle = getRoleTitleForLevel(userLevel);
  const streak = user?.streak || 0;
  const gameHistory = user?.gameHistory || [];
  const highScores = user?.parkingHighScores || {};
  const unlockedLots = user?.unlockedParkingLots || ['lot-downtown-surface'];

  // Calculate aggregated stats
  const totalGamesPlayed = gameHistory.length;
  const totalParkingScore = gameHistory.reduce((sum, g) => sum + (g.score || 0), 0);
  const avgAccuracy = totalGamesPlayed > 0
    ? Math.round(gameHistory.reduce((sum, g) => sum + (g.accuracy || 0), 0) / totalGamesPlayed)
    : 0;

  // Fetch parking leaderboard when tab is clicked
  const fetchParkingLeaderboard = async () => {
    setActiveTab('leaderboard');
    setLoadingLeaderboard(true);
    try {
      const res = await fetch('/api/parking/leaderboard');
      const data = await res.json();
      if (data.success) {
        setLeaderboardData(data.leaderboard || []);
      }
    } catch (err) {
      console.error('Failed to load parking leaderboard:', err);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  // Render individual game if selected
  if (selectedGameId) {
    switch (selectedGameId) {
      case 'beginner-parking':
        return <BeginnerParkingGame onBack={() => setSelectedGameId(null)} />;
      case 'reverse-parking':
        return <ReverseParkingGame onBack={() => setSelectedGameId(null)} />;
      case 'parallel-parking':
        return <ParallelParkingGame onBack={() => setSelectedGameId(null)} />;
      case 'multi-level':
        return <MultiLevelParkingGame onBack={() => setSelectedGameId(null)} />;
      case 'smart-slot-hunt':
        return <SmartSlotHuntGame onBack={() => setSelectedGameId(null)} />;
      case 'collision-avoidance':
        return <CollisionAvoidanceGame onBack={() => setSelectedGameId(null)} />;
      case 'parking-lot-navigation':
        return <ParkingLotNavigationGame onBack={() => setSelectedGameId(null)} />;
      case 'traffic-flow-manager':
        return <TrafficFlowManagerGame onBack={() => setSelectedGameId(null)} />;
      case 'valet-mode-simulation':
        return <ValetModeSimulationGame onBack={() => setSelectedGameId(null)} />;
      case 'emergency-exit':
        return <EmergencyExitGame onBack={() => setSelectedGameId(null)} />;
      default:
        setSelectedGameId(null);
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Hero Banner with Level 1-50 Progression */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-indigo-900/40 rounded-3xl p-6 sm:p-8 overflow-hidden shadow-2xl">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 tracking-wider">
                SMARTPARK ARENA
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-slate-800 text-slate-300">
                10 CHALLENGES ACTIVE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Gamified Autonomous Parking Arena
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Test your spatial driving precision, autonomous algorithms, and parking efficiency across 10 interactive simulations. Earn XP, rank up to Level 50, and collect Grandmaster badges.
            </p>
          </div>

          {/* Player Level & XP Gauge Badge */}
          <div className="bg-slate-950/80 backdrop-blur-md border border-slate-800 p-4 rounded-2xl flex items-center gap-4 min-w-[280px]">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 text-white font-black text-xl shadow-lg shadow-cyan-500/25">
              <span>{userLevel}</span>
              <div className="absolute -bottom-2 text-[9px] font-mono tracking-wider px-1.5 py-0.5 rounded bg-slate-950 text-cyan-300 border border-cyan-800">
                LVL
              </div>
            </div>

            <div className="flex-1 space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-white">{roleTitle}</span>
                <span className="font-mono text-cyan-400 font-bold">{userXp} XP</span>
              </div>

              {/* Progress bar to next level */}
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((userXp / nextXp) * 100))}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-400" />
                  <span>{streak} Day Streak</span>
                </span>
                <span>Next Lvl: {nextXp} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-5 border-t border-slate-800/80 overflow-x-auto pb-1 text-xs font-bold">
          <button
            onClick={() => setActiveTab('games')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'games'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/20'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            <span>10 Parking Games</span>
          </button>

          <button
            onClick={() => setActiveTab('cv-detection')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'cv-detection'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/20'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>CV Spot Detection</span>
          </button>

          <button
            onClick={() => setActiveTab('quests')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'quests'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/20'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>Quests & Challenges</span>
          </button>

          <button
            onClick={() => setActiveTab('lots')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'lots'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/20'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Unlockable Lots ({unlockedLots.length}/5)</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/20'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Driver Telemetry</span>
          </button>

          <button
            onClick={fetchParkingLeaderboard}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-cyan-500 text-slate-950 font-black shadow-lg shadow-cyan-500/20'
                : 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Arena Leaderboards</span>
          </button>
        </div>
      </div>

      {/* TAB 1: 10 PARKING GAMES */}
      {activeTab === 'games' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-cyan-400" />
              <span>Interactive Parking Simulators</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Completed Games: {gameHistory.length} Sessions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PARKING_GAMES.map(game => {
              const isLocked = userLevel < game.unlockLevel;
              const personalBest = highScores[game.id] || 0;

              return (
                <div
                  key={game.id}
                  className={`relative rounded-3xl border p-5 flex flex-col justify-between transition-all group ${
                    isLocked
                      ? 'bg-slate-900/40 border-slate-800/80 opacity-75'
                      : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/60 hover:shadow-xl hover:shadow-cyan-500/10'
                  }`}
                >
                  <div>
                    {/* Top Badges */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-3xl p-2 rounded-2xl bg-slate-950 border border-slate-800">
                        {game.icon}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          game.difficulty === 'Easy'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : game.difficulty === 'Medium'
                            ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                            : game.difficulty === 'Hard'
                            ? 'bg-amber-950 text-amber-400 border border-amber-800'
                            : 'bg-rose-950 text-rose-400 border border-rose-800'
                        }`}>
                          {game.difficulty}
                        </span>

                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-950 text-slate-400 border border-slate-800">
                          LVL {game.unlockLevel}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-base font-black text-white group-hover:text-cyan-400 transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {game.description}
                    </p>

                    {/* Features list */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {game.features.slice(0, 3).map((f, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-950 text-[10px] font-mono text-slate-400 border border-slate-800"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Action & Stats */}
                  <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="text-xs font-mono">
                      <div className="text-[10px] text-slate-500 uppercase">Max Reward</div>
                      <div className="font-bold text-amber-400">+{game.xpReward} XP</div>
                    </div>

                    {isLocked ? (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 text-slate-500 text-xs font-bold border border-slate-800">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Unlocks at Lvl {game.unlockLevel}</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedGameId(game.id)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 text-slate-950 font-black text-xs shadow-md shadow-cyan-500/20 transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-slate-950" />
                        <span>PLAY GAME</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: COMPUTER VISION SPOT DETECTION */}
      {activeTab === 'cv-detection' && (
        <SmartParkDetectionSimulator />
      )}

      {/* TAB 3: DAILY & WEEKLY QUESTS */}
      {activeTab === 'quests' && (
        <div className="space-y-6">
          {/* Daily Quests */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-black text-white">Daily Missions (Resets in 14h)</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DAILY_CHALLENGES.map(quest => (
                <div key={quest.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-white">{quest.title}</span>
                      <span className="text-xs font-mono font-bold text-amber-400">+{quest.xpReward} XP</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">{quest.description}</p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400">
                      <span>Progress</span>
                      <span>0 / {quest.targetGoal}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500 w-0" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Missions */}
          <div className="pt-4 border-t border-slate-800">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-black text-white">Weekly Master Challenges</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {WEEKLY_CHALLENGES.map(quest => (
                <div key={quest.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white">{quest.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">{quest.description}</p>
                    <div className="text-[11px] font-mono text-cyan-400 mt-2">
                      Reward: +{quest.xpReward} XP + {quest.badgeReward} Badge
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('games')}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
                  >
                    Go to Game
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: UNLOCKABLE PARKING LOTS */}
      {activeTab === 'lots' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>Unlockable Smart Garages & Environments</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              {unlockedLots.length} of {UNLOCKABLE_LOTS.length} Environments Unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {UNLOCKABLE_LOTS.map(lot => {
              const isUnlocked = unlockedLots.includes(lot.id);

              return (
                <div
                  key={lot.id}
                  className={`rounded-3xl border p-5 flex flex-col justify-between transition-all ${
                    isUnlocked
                      ? 'bg-slate-900/90 border-indigo-900/60 shadow-lg'
                      : 'bg-slate-900/40 border-slate-800/80 opacity-70'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-950 text-indigo-400 border border-indigo-800">
                        {lot.capacity} SPACES
                      </span>
                      {isUnlocked ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>UNLOCKED</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                          <Lock className="w-3.5 h-3.5" />
                          <span>REQ LVL {lot.requiredLevel}</span>
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-black text-white">{lot.name}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{lot.theme}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {lot.perks.map((p, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-slate-950 text-[10px] font-mono text-slate-300 border border-slate-800"
                        >
                          ✓ {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800 flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-400">Environment Access:</span>
                    <span className={isUnlocked ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {isUnlocked ? 'Active' : `Reach Level ${lot.requiredLevel}`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: TELEMETRY & DRIVER ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Total Arena Score</div>
              <div className="text-2xl font-black text-white mt-1">{totalParkingScore.toLocaleString()}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Completed Runs</div>
              <div className="text-2xl font-black text-cyan-400 mt-1">{totalGamesPlayed}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Avg Alignment Precision</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">{avgAccuracy}%</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
              <div className="text-[10px] text-slate-400 uppercase font-mono">Active Streak</div>
              <div className="text-2xl font-black text-amber-400 mt-1">{streak} Days</div>
            </div>
          </div>

          {/* Session History Log */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-sm font-black text-white mb-4">Recent Driving Performance History</h3>

            {gameHistory.length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs font-mono">
                No parking challenge runs recorded yet. Pick any game above to start your telemetry log!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
                    <tr>
                      <th className="p-3">Challenge</th>
                      <th className="p-3">Score</th>
                      <th className="p-3">Accuracy</th>
                      <th className="p-3">Time</th>
                      <th className="p-3">Collisions</th>
                      <th className="p-3">XP Earned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {gameHistory.slice(0, 10).map(rec => (
                      <tr key={rec.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-bold text-white">{rec.gameTitle}</td>
                        <td className="p-3 font-mono text-amber-400 font-bold">{rec.score}</td>
                        <td className="p-3 font-mono text-emerald-400">{rec.accuracy}%</td>
                        <td className="p-3 font-mono text-slate-300">{rec.timeSeconds}s</td>
                        <td className="p-3 font-mono text-rose-400">{rec.collisions}</td>
                        <td className="p-3 font-mono text-cyan-400">+{rec.xpEarned}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: LEADERBOARDS */}
      {activeTab === 'leaderboard' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <span>SmartPark Arena Global Leaderboards</span>
              </h3>
              <p className="text-xs text-slate-400">Live dynamic rankings across all registered student drivers.</p>
            </div>

            <button
              onClick={fetchParkingLeaderboard}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
            >
              Refresh Rankings
            </button>
          </div>

          {loadingLeaderboard ? (
            <div className="text-center py-12 text-slate-400 font-mono text-xs">
              Calculating real-time driver scores...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
                  <tr>
                    <th className="p-3">Rank</th>
                    <th className="p-3">Driver Name</th>
                    <th className="p-3">Institution</th>
                    <th className="p-3">Level</th>
                    <th className="p-3">Arena Score</th>
                    <th className="p-3">Total XP</th>
                    <th className="p-3">Precision Avg</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {leaderboardData.map(player => {
                    const isSelf = player.id === user?.id;

                    return (
                      <tr
                        key={player.id}
                        className={`hover:bg-slate-800/40 transition-colors ${
                          isSelf ? 'bg-cyan-950/40 border-l-4 border-cyan-400' : ''
                        }`}
                      >
                        <td className="p-3 font-mono font-bold">
                          {player.rank === 1 ? '🥇 1' : player.rank === 2 ? '🥈 2' : player.rank === 3 ? '🥉 3' : `#${player.rank}`}
                        </td>
                        <td className="p-3 font-bold text-white flex items-center gap-2">
                          <span>{player.name}</span>
                          {isSelf && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] bg-cyan-500 text-slate-950 font-black">
                              YOU
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-400">{player.college || 'Engineering College'}</td>
                        <td className="p-3 font-mono font-bold text-cyan-400">LVL {player.level}</td>
                        <td className="p-3 font-mono font-black text-amber-400">
                          {player.totalParkingScore?.toLocaleString() || 0}
                        </td>
                        <td className="p-3 font-mono text-slate-300">{player.xp} XP</td>
                        <td className="p-3 font-mono text-emerald-400">{player.avgAccuracy || 0}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
