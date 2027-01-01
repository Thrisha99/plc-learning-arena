import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User } from '../../types';
import { 
  ShieldAlert, 
  Users, 
  Database, 
  Server, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  Key, 
  Activity,
  Terminal,
  Cpu
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user, resetProgress } = useAuth();
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const loadUsers = () => {
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.leaderboard)) {
          const mapped = data.leaderboard.map((item: any) => ({
            id: item.id,
            fullName: item.name,
            email: `${item.name.toLowerCase().replace(/\s+/g, '.')}@institute.edu`,
            role: (user && user.id === item.id ? user.role : 'student') as 'student' | 'faculty' | 'admin',
            college: item.college,
            branch: 'Automation Engineering',
            year: '3rd Year',
            xp: item.xp,
            level: item.level,
            streak: item.streak,
            lastActiveDate: new Date().toISOString().split('T')[0],
            completedLessons: [],
            completedChallenges: [],
            unlockedBadges: [],
            earnedCertificates: [],
            createdAt: new Date().toISOString()
          }));
          setAllUsers(mapped);
        } else if (user) {
          setAllUsers([user]);
        }
      })
      .catch(() => {
        if (user) setAllUsers([user]);
      });
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const changeUserRole = (userId: string, newRole: 'student' | 'faculty' | 'admin') => {
    try {
      const updated = allUsers.map(u => u.id === userId ? { ...u, role: newRole } : u);
      localStorage.setItem('plc_arena_users_v2', JSON.stringify(updated));
      setAllUsers(updated);
      setStatusNotice(`User role updated to ${newRole}`);
      setTimeout(() => setStatusNotice(null), 3000);
    } catch {}
  };

  const handleResetData = () => {
    if (confirm('Are you sure you want to reset all test user data to factory seed?')) {
      localStorage.removeItem('plc_arena_users_v2');
      localStorage.removeItem('plc_arena_session_v2');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              System Administration
            </span>
            <span className="text-xs text-slate-400">Root Access Control</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Platform Operations & Security
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Manage user accounts, assign faculty and administrative privileges, audit database transactions, and execute system maintenance routines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/80 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Factory Reset Database</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* System Health Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-bold">FastAPI Status</div>
          <div className="text-xl font-black text-emerald-400 mt-1 flex items-center gap-1.5">
            <Server className="w-4 h-4" />
            <span>RUNNING :3000</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Uvicorn ASGI Loop</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-bold">Database Store</div>
          <div className="text-xl font-black text-cyan-400 mt-1 flex items-center gap-1.5">
            <Database className="w-4 h-4" />
            <span>SQLite Active</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Single-file zero config</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-bold">Registered Users</div>
          <div className="text-xl font-black text-white mt-1 flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>{allUsers.length} Profiles</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Persistent local storage</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] text-slate-400 uppercase font-bold">AI Tutor Model</div>
          <div className="text-xl font-black text-purple-400 mt-1 flex items-center gap-1.5">
            <Cpu className="w-4 h-4" />
            <span>Gemini 3.8 Flash</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Deterministic temperature</div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            User Accounts & Security Roles
          </h3>
          <span className="text-xs text-slate-400">Total: {allUsers.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">User Profile</th>
                <th className="p-3">College & Department</th>
                <th className="p-3">Level & XP</th>
                <th className="p-3">Current Role</th>
                <th className="p-3 text-right">Role Elevation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-900">
              {allUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-850">
                  <td className="p-3">
                    <div className="font-bold text-white">{u.fullName}</div>
                    <div className="text-[10px] text-slate-400">{u.email}</div>
                  </td>
                  <td className="p-3 text-slate-300">{u.college}</td>
                  <td className="p-3">
                    <span className="font-mono text-cyan-300 font-bold">Lvl {u.level}</span>
                    <span className="text-slate-400 ml-1">({u.xp} XP)</span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      u.role === 'admin'
                        ? 'bg-purple-950 text-purple-300 border border-purple-700'
                        : u.role === 'faculty'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                        : 'bg-cyan-950 text-cyan-300 border border-cyan-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {u.role !== 'student' && (
                        <button
                          onClick={() => changeUserRole(u.id, 'student')}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] cursor-pointer"
                        >
                          Make Student
                        </button>
                      )}
                      {u.role !== 'faculty' && (
                        <button
                          onClick={() => changeUserRole(u.id, 'faculty')}
                          className="px-2 py-1 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 text-[10px] border border-emerald-800 cursor-pointer"
                        >
                          Make Faculty
                        </button>
                      )}
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => changeUserRole(u.id, 'admin')}
                          className="px-2 py-1 rounded bg-purple-950 hover:bg-purple-900 text-purple-300 text-[10px] border border-purple-800 cursor-pointer"
                        >
                          Make Admin
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
