import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  GraduationCap,
  Sliders,
  GitBranch,
  Trophy,
  Briefcase,
  HelpCircle,
  Medal,
  Award,
  Users,
  ShieldAlert,
  Bot,
  LogOut,
  Gamepad2,
  Car
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  onOpenMentor: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, onOpenMentor }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'game-center', label: 'Game Center', icon: Gamepad2, badge: '5 Games' },
    { id: 'parking-arena', label: 'Parking Arena', icon: Car, badge: '10 Games' },
    { id: 'academy', label: 'Learning Academy', icon: GraduationCap, badge: '13 Modules' },
    { id: 'simulator', label: 'Virtual PLC Lab', icon: Sliders, badge: 'Live Bench' },
    { id: 'ladder-editor', label: 'Ladder Logic Editor', icon: GitBranch, badge: 'Drag & Drop' },
    { id: 'challenges', label: 'Challenge Hub', icon: Trophy, badge: '50 Tasks' },
    { id: 'case-studies', label: 'Industrial Cases', icon: Briefcase, badge: '6 Plants' },
    { id: 'interview-prep', label: 'PLC Interview Prep', icon: HelpCircle, badge: 'Mock Tests' },
    { id: 'leaderboard', label: 'Leaderboards', icon: Medal, badge: 'Rankings' },
    { id: 'certificates', label: 'Certificates', icon: Award, badge: 'PDF Export' },
  ];

  const isFacultyOrAdmin = user?.role === 'faculty' || user?.role === 'admin';
  const isAdmin = user?.role === 'admin';

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 select-none">
      {/* Navigation List */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Core Training
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                  isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 text-[9px]'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Role Portals */}
        {isFacultyOrAdmin && (
          <div className="pt-4 mt-4 border-t border-slate-800">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Faculty & Academic
            </div>
            <button
              onClick={() => setActiveView('faculty')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                activeView === 'faculty'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Users className={`w-4 h-4 ${activeView === 'faculty' ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>Faculty Console</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/50">
                AI Generator
              </span>
            </button>
          </div>
        )}

        {isAdmin && (
          <div className="pt-2">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-purple-400">
              Administration
            </div>
            <button
              onClick={() => setActiveView('admin')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className={`w-4 h-4 ${activeView === 'admin' ? 'text-purple-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>Admin Console</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800/50">
                Full Control
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Footer Banner: Gemini AI Tutor Prompt */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        <div 
          onClick={onOpenMentor}
          className="p-3 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-cyan-500/30 hover:border-cyan-500/60 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
              Gemini AI Tutor
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Stuck on ladder logic or need circuit hints? Ask your real-time automation mentor.
          </p>
        </div>

        <button
          onClick={logout}
          className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 border border-rose-900/40 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
