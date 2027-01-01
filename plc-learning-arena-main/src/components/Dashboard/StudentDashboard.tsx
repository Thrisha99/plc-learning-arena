import React from 'react';
import { useAuth, getRoleTitleForLevel, getNextLevelXp } from '../../context/AuthContext';
import { XPProgressBar } from '../XPProgressBar';
import { ALL_BADGES } from '../../data/badgesData';
import { ACADEMY_LESSONS } from '../../data/academyLessons';
import { CURATED_CHALLENGES } from '../../data/curatedChallenges';
import {
  Flame,
  Zap,
  Award,
  BookOpen,
  Trophy,
  Sliders,
  CheckCircle2,
  Calendar,
  ArrowRight,
  TrendingUp,
  Sparkles,
  School,
  Clock,
  ChevronRight,
  Bot,
  Gamepad2,
  Car,
  Swords
} from 'lucide-react';

interface StudentDashboardProps {
  setActiveView: (view: string) => void;
  onOpenDailyChallenge: () => void;
  onOpenMentor: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  setActiveView,
  onOpenDailyChallenge,
  onOpenMentor
}) => {
  const { user } = useAuth();
  if (!user) return null;

  const totalLessons = ACADEMY_LESSONS.length;
  const completedLessonsCount = user.completedLessons.length;
  const lessonProgressPct = Math.round((completedLessonsCount / totalLessons) * 100);

  const totalChallenges = CURATED_CHALLENGES.length;
  const completedChallengesCount = user.completedChallenges.length;
  const challengeProgressPct = Math.round((completedChallengesCount / totalChallenges) * 100);

  // Today's featured challenge (plc-07 or dynamic)
  const dailyChallenge = CURATED_CHALLENGES.find(c => c.id === 'plc-07') || CURATED_CHALLENGES[0];
  const isDailyCompleted = user.completedChallenges.includes(dailyChallenge.id);

  // Recommended next lesson
  const nextLesson = ACADEMY_LESSONS.find(l => !user.completedLessons.includes(l.id)) || ACADEMY_LESSONS[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/20 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Level {user.level} • {getRoleTitleForLevel(user.level)}
              </span>
              <span className="text-xs text-slate-400">
                {user.college}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome back, <span className="text-cyan-400">{user.fullName}</span>!
            </h1>
            <p className="text-sm text-slate-300 max-w-xl mt-1.5 leading-relaxed">
              Industrial automation skills ready for action. You are currently ranked in the top <strong className="text-emerald-400">5%</strong> of student control engineers this term.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setActiveView('academy')}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Resume Academy</span>
            </button>
            <button
              onClick={() => setActiveView('simulator')}
              className="px-4 py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Open PLC Lab</span>
            </button>
          </div>
        </div>
      </div>

      {/* Global XP & Streak Progress Bar */}
      <XPProgressBar />

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total XP */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold uppercase tracking-wider">Experience Points</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">{user.xp.toLocaleString()} <span className="text-xs text-amber-400 font-bold">XP</span></div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400 font-semibold">+150 XP</span> this session
          </div>
        </div>

        {/* Learning Streak */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold uppercase tracking-wider">Active Streak</span>
            <Flame className="w-4 h-4 fill-amber-400 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-400">{user.streak} <span className="text-xs text-slate-300 font-normal">Days</span></div>
          <div className="text-[11px] text-slate-400 mt-1">
            Log in tomorrow for <strong>+50 streak bonus</strong>
          </div>
        </div>

        {/* Modules Completed */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold uppercase tracking-wider">Modules Finished</span>
            <BookOpen className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white">{completedLessonsCount} <span className="text-xs text-slate-400 font-normal">/ {totalLessons}</span></div>
          <div className="text-[11px] text-slate-400 mt-1">
            <span className="text-cyan-400 font-semibold">{lessonProgressPct}%</span> curriculum mastery
          </div>
        </div>

        {/* Challenges Solved */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold uppercase tracking-wider">Challenges Passed</span>
            <Trophy className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{completedChallengesCount} <span className="text-xs text-slate-400 font-normal">/ {totalChallenges}</span></div>
          <div className="text-[11px] text-slate-400 mt-1">
            <span className="text-emerald-400 font-semibold">{challengeProgressPct}%</span> arena completion
          </div>
        </div>
      </div>

      {/* Main Grid: Daily Challenge & Recommended Next Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Daily Challenge & Curriculum Roadmap */}
        <div className="lg:col-span-2 space-y-6">
          {/* PLC Industrial Game Center Featured Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/50 via-indigo-950/50 to-slate-900 border-2 border-indigo-500/40 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-xl shadow-indigo-500/30 text-3xl">
                  🎮
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      TRAINING ARCADE
                    </span>
                    <span className="text-xs text-amber-300 font-mono font-bold flex items-center gap-1">
                      <span>🪙 {typeof user.coins === 'number' ? user.coins : 150} Coins</span>
                    </span>
                    <span className="text-xs text-slate-400 font-mono">5 Industrial Games</span>
                  </div>
                  <h3 className="text-lg font-black text-white">PLC Game Center – Play & Learn</h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                    Practice Traffic Quest, Water Tank Rescue, Conveyor Challenge, Factory Escape, and PLC Boss Battles. Earn XP, coins, and climb the Leaderboards!
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveView('game-center')}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 hover:from-cyan-300 text-slate-950 font-black text-xs shadow-xl shadow-cyan-500/25 flex items-center gap-2 shrink-0 cursor-pointer transition-all hover:scale-105"
              >
                <Gamepad2 className="w-4 h-4 fill-current" />
                <span>Open Game Center</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Game Launch Bar */}
            <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-mono">
              <button
                onClick={() => setActiveView('game-center')}
                className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer group"
              >
                <div className="text-base group-hover:scale-110 transition-transform">🚦</div>
                <div className="text-[11px] font-bold text-white mt-1 truncate">Traffic Quest</div>
                <div className="text-[9px] text-slate-500">Timer Preemption</div>
              </button>

              <button
                onClick={() => setActiveView('game-center')}
                className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer group"
              >
                <div className="text-base group-hover:scale-110 transition-transform">💧</div>
                <div className="text-[11px] font-bold text-white mt-1 truncate">Tank Rescue</div>
                <div className="text-[9px] text-slate-500">Hydrostatic Hysteresis</div>
              </button>

              <button
                onClick={() => setActiveView('game-center')}
                className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer group"
              >
                <div className="text-base group-hover:scale-110 transition-transform">📦</div>
                <div className="text-[11px] font-bold text-white mt-1 truncate">Conveyor Run</div>
                <div className="text-[9px] text-slate-500">Optical Sorting</div>
              </button>

              <button
                onClick={() => setActiveView('game-center')}
                className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer group"
              >
                <div className="text-base group-hover:scale-110 transition-transform">🗝️</div>
                <div className="text-[11px] font-bold text-white mt-1 truncate">Factory Escape</div>
                <div className="text-[9px] text-slate-500">Logic Puzzle Vaults</div>
              </button>

              <button
                onClick={() => setActiveView('game-center')}
                className="p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer group col-span-2 sm:col-span-1"
              >
                <div className="text-base group-hover:scale-110 transition-transform">⚔️</div>
                <div className="text-[11px] font-bold text-white mt-1 truncate">Boss Battles</div>
                <div className="text-[9px] text-slate-500">Plant Diagnostics</div>
              </button>
            </div>
          </div>

          {/* SmartPark Gamified Arena Featured Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-indigo-950/40 to-slate-900 border border-cyan-500/30 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-cyan-500/20 text-2xl">
                  🚗
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      NEW MODULE
                    </span>
                    <span className="text-xs text-slate-400 font-mono">10 Autonomous Games</span>
                  </div>
                  <h3 className="text-base font-black text-white">SmartPark Gamified Arena</h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
                    Practice spatial precision, computer vision detection, and dynamic collision avoidance. Earn driver XP up to Level 50!
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveView('parking-arena')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 text-slate-950 font-black text-xs shadow-md shadow-cyan-500/20 flex items-center gap-2 shrink-0 cursor-pointer transition-all"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Enter Arena</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick stats footer */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400 flex-wrap gap-2">
              <span>Completed Sessions: <strong className="text-cyan-400">{user.gameHistory?.length || 0}</strong></span>
              <span>Total Arena Score: <strong className="text-amber-400">{user.gameHistory?.reduce((acc, g) => acc + (g.score || 0), 0) || 0} pts</strong></span>
              <span>Unlocked Lots: <strong className="text-emerald-400">{user.unlockedParkingLots?.length || 1}/5</strong></span>
            </div>
          </div>

          {/* Daily Challenge Widget */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/30 via-slate-900 to-slate-900 border border-amber-500/30 shadow-md">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span>Daily PLC Challenge</span>
                    <span className="px-1.5 py-0.2 bg-amber-400 text-slate-950 text-[10px] font-black rounded">
                      +100 BONUS XP
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">Resets in 14 hours 20 mins</p>
                </div>
              </div>

              {isDailyCompleted && (
                <span className="flex items-center gap-1 text-xs text-emerald-400 font-bold bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-700/50">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Completed</span>
                </span>
              )}
            </div>

            <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-amber-400 font-bold uppercase">{dailyChallenge.category} • {dailyChallenge.difficulty}</div>
                <h4 className="text-base font-black text-white mt-0.5">{dailyChallenge.title}</h4>
                <p className="text-xs text-slate-300 mt-1 max-w-md line-clamp-2">
                  {dailyChallenge.description}
                </p>
              </div>

              <button
                onClick={onOpenDailyChallenge}
                className={`px-4 py-2.5 rounded-xl font-bold text-xs shrink-0 transition-all flex items-center gap-1.5 cursor-pointer ${
                  isDailyCompleted
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg shadow-amber-500/20'
                }`}
              >
                <span>{isDailyCompleted ? 'Re-Practice Logic' : 'Solve & Claim 150 XP'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Continue Next Lesson Widget */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Recommended Next Training Module
                </h3>
                <p className="text-xs text-slate-400">Continuous progression along IEC 61131 standards</p>
              </div>
              <button
                onClick={() => setActiveView('academy')}
                className="text-xs text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All 13 Modules</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-black text-lg border border-cyan-500/30">
                  {nextLesson.moduleNumber}
                </div>
                <div>
                  <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">{nextLesson.category}</div>
                  <h4 className="text-sm font-bold text-white">{nextLesson.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-1">{nextLesson.summary}</p>
                </div>
              </div>

              <button
                onClick={() => setActiveView('academy')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shrink-0 transition-all cursor-pointer"
              >
                Start Module
              </button>
            </div>
          </div>

          {/* Recent Activity Stream */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              Recent Learning Activity
            </h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-slate-200">Completed Knowledge Quiz: <strong>PLC Scan Cycle</strong></span>
                </div>
                <span className="text-[10px] text-slate-500">Today</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span className="text-slate-200">Passed Challenge: <strong>Direct Lamp Control (plc-01)</strong></span>
                </div>
                <span className="text-[10px] text-slate-500">Yesterday</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span className="text-slate-200">Earned Badge: <strong>First Challenge</strong></span>
                </div>
                <span className="text-[10px] text-slate-500">2 days ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Badges Showcase & Leaderboard Teaser */}
        <div className="space-y-6">
          {/* Badges Widget */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Badges & Honors
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-semibold">
                {user.unlockedBadges.length} / {ALL_BADGES.length}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mb-4">
              {ALL_BADGES.slice(0, 6).map((badge) => {
                const isUnlocked = user.unlockedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    title={badge.title + ': ' + badge.description}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isUnlocked
                        ? 'bg-slate-950 border-amber-500/40 shadow-sm'
                        : 'bg-slate-950/40 border-slate-800/80 opacity-40 grayscale'
                    }`}
                  >
                    <div className="text-2xl mb-1">{badge.icon}</div>
                    <div className="text-[10px] font-bold text-slate-200 truncate">{badge.title}</div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setActiveView('certificates')}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all text-center cursor-pointer"
            >
              View All Certificates & Badges
            </button>
          </div>

          {/* Quick AI Tutor Help Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/50 via-slate-900 to-slate-900 border border-cyan-500/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-white">Ask AI Mentor</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              Need help understanding Sinking vs Sourcing wiring, or how a seal-in latch works? Your AI tutor is online.
            </p>
            <button
              onClick={onOpenMentor}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
            >
              Open AI Tutor Chat
            </button>
          </div>

          {/* Quick Mock Test Link */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Interview Readiness
            </h4>
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="text-slate-300">PLC Mock Exam</span>
              <span className="text-emerald-400 font-bold">10 Questions • 15 Mins</span>
            </div>
            <button
              onClick={() => setActiveView('interview-prep')}
              className="w-full py-2 px-4 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-all cursor-pointer"
            >
              Launch Mock Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
