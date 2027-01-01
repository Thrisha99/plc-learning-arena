import React from 'react';
import { 
  Cpu, 
  ArrowRight, 
  CheckCircle2, 
  Zap, 
  Layers, 
  Sparkles, 
  BookOpen, 
  Award, 
  Trophy, 
  Bot, 
  Sliders, 
  ShieldCheck, 
  Users, 
  Play,
  Flame,
  Binary,
  GraduationCap
} from 'lucide-react';

interface LandingPageProps {
  onNavigateToLogin: () => void;
  onNavigateToRegister: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateToLogin,
  onNavigateToRegister
}) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-emerald-400 p-[1.5px] shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Cpu className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-base tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-400 bg-clip-text text-transparent">
                  PLC LEARNING ARENA
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-cyan-400 uppercase bg-cyan-950/80 border border-cyan-500/40 rounded">
                  IEC 61131-3
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Industrial Automation Training & Simulation Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateToLogin}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 transition-all cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={onNavigateToRegister}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 shadow-md shadow-cyan-500/25 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 border-b border-slate-800/60 bg-gradient-to-b from-slate-900/50 via-slate-950 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(6,182,212,0.15),rgba(255,255,255,0))]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Interactive Industrial Digital Twin & Ladder Logic Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-tight sm:leading-none">
            Master Programmable Logic Controllers with <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">Zero Hardware Required</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The complete virtual industrial lab for engineering students and automation technicians. Build IEC 61131-3 ladder schematics, operate virtual machines, and solve 50 real-world factory challenges.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onNavigateToRegister}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-black text-sm bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 shadow-xl shadow-cyan-500/30 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onNavigateToLogin}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-sm bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-700 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Already Registered? Sign In</span>
            </button>
          </div>

          {/* Quick trust metrics */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-black text-cyan-400">13 Modules</div>
              <div className="text-xs text-slate-400 mt-0.5">Comprehensive Academy</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-black text-emerald-400">50 Challenges</div>
              <div className="text-xs text-slate-400 mt-0.5">Automated PLC Test Suite</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-black text-amber-400">Digital Twin</div>
              <div className="text-xs text-slate-400 mt-0.5">Conveyor & Actuator Lab</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-black text-purple-400">Gemini AI</div>
              <div className="text-xs text-slate-400 mt-0.5">Industrial Mentor Tutor</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Deep Dive Section */}
      <section className="py-16 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-bold uppercase tracking-widest text-cyan-400 mb-2">
              Everything You Need To Excel
            </h2>
            <p className="text-2xl sm:text-3xl font-black text-white">
              Industrial Grade Architecture Built for Future Automation Engineers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-105 transition-transform">
                <Binary className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Ladder Logic Studio</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Design schematics with NO/NC contacts, coils, timers (TON/TOF), and high-speed counters. Inspect active power flow paths and live conducting circuits.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-105 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Virtual Hardware Lab</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Control a live factory cell featuring animated conveyors, 3-phase AC induction motors, pneumatic cylinder pushers, photoelectric sensors, and E-Stop loops.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-105 transition-transform">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">HackerRank-Style Hub</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tackle 50 progressive industry challenges. An automated test runner injects sensor vectors, verifies PLC memory bits, and calculates scan times.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-105 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Gemini AI Automation Mentor</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Stuck on a seal-in latch or interlock? Consult our 24/7 AI Automation Mentor for electrical schematics, sinking/sourcing advice, and troubleshooting tips.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-teal-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 mb-4 group-hover:scale-105 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">13 Guided Academy Modules</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                From basic PLC scan cycles to SCADA architectures and Industry 4.0 IIoT, complete interactive quizzes to level up and earn XP.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-rose-500/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4 group-hover:scale-105 transition-transform">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Verifiable Certificates</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Demonstrate proficiency with digital credentials including Certified PLC Fundamentals Associate and Industrial Automation Specialist.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Footer Banner */}
      <section className="py-12 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <GraduationCap className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
          <h2 className="text-2xl font-black text-white">
            Ready to Begin Your Automation Journey?
          </h2>
          <p className="text-xs text-slate-400 mt-2 max-w-lg mx-auto">
            Create an account in under 30 seconds. Start at Level 1, configure field I/O, and build real automation logic today.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={onNavigateToRegister}
              className="px-6 py-3 rounded-xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              Register New Student Account
            </button>
            <button
              onClick={onNavigateToLogin}
              className="px-6 py-3 rounded-xl font-semibold text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            >
              Sign In to Existing Account
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-6 bg-slate-950 border-t border-slate-900 text-center text-xs text-slate-500">
        <p>© 2026 PLC Learning Arena. Engineered for IEC 61131-3 Industrial Automation Education.</p>
      </footer>
    </div>
  );
};
