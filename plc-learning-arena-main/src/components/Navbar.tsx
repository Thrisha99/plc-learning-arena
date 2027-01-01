import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Flame, 
  Zap, 
  Bot, 
  User as UserIcon, 
  Calendar, 
  Cpu, 
  Code2, 
  Award,
  Terminal
} from 'lucide-react';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenMentor: () => void;
  onOpenDailyChallenge: () => void;
  onOpenFastApiSpecs: () => void;
  activeView: string;
  setActiveView: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenMentor,
  onOpenDailyChallenge,
  onOpenFastApiSpecs,
  activeView,
  setActiveView
}) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo & Title */}
        <div 
          onClick={() => setActiveView('dashboard')}
          className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-emerald-400 p-[1.5px] shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Cpu className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-base tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-400 bg-clip-text text-transparent">
                PLC LEARNING ARENA
              </span>
              <span className="hidden md:inline-block px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/80 border border-cyan-500/40 rounded">
                PROD v2.4
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block tracking-wide">
              AI-Powered Industrial Automation & Challenge Platform
            </p>
          </div>
        </div>

        {/* Action Widgets Center/Right */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Daily Challenge Button */}
          <button
            onClick={onOpenDailyChallenge}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 hover:from-amber-500/20 hover:to-orange-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold transition-all shadow-sm cursor-pointer"
            title="Today's Featured Challenge (+100 Bonus XP)"
          >
            <Calendar className="w-4 h-4 text-amber-400" />
            <span className="hidden md:inline">Daily Challenge</span>
            <span className="text-[10px] font-bold px-1.5 py-0.2 bg-amber-500/30 rounded text-amber-200">+100 XP</span>
          </button>

          {/* AI Mentor Trigger */}
          <button
            onClick={onOpenMentor}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-semibold transition-all shadow-sm cursor-pointer"
            title="Ask AI Mentor (Gemini 3.8 Flash)"
          >
            <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="hidden sm:inline">AI Mentor</span>
          </button>

          {/* FastAPI & Specs Modal Trigger */}
          <button
            onClick={onOpenFastApiSpecs}
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-all cursor-pointer"
            title="View Python FastAPI Architecture & uvicorn runner"
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>FastAPI Specs</span>
          </button>

          {/* User Stats Pill */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              {/* Streak */}
              <div 
                className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-amber-400 text-xs font-bold"
                title={`${user.streak} day learning streak`}
              >
                <Flame className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{user.streak}d</span>
              </div>

              {/* XP */}
              <div 
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-cyan-300 text-xs font-bold"
                title={`${user.xp} Total Experience Points`}
              >
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>{user.xp.toLocaleString()}</span>
              </div>

              {/* Profile Avatar Button */}
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 p-1 pl-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
              >
                <div className="text-right hidden xl:block">
                  <div className="text-[11px] text-white leading-tight font-bold">{user.fullName.split(' ')[0]}</div>
                  <div className="text-[9px] text-cyan-400 uppercase tracking-wider font-semibold">Lvl {user.level} {user.role}</div>
                </div>
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-400 text-slate-950 font-bold flex items-center justify-center text-xs shadow-sm">
                  {user.fullName[0]}
                </div>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
