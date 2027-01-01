import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './components/Auth/LandingPage';
import { RegisterPage } from './components/Auth/RegisterPage';
import { EmailVerificationPage } from './components/Auth/EmailVerificationPage';
import { LoginPage } from './components/Auth/LoginPage';
import { ForgotPasswordPage } from './components/Auth/ForgotPasswordPage';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { StudentDashboard } from './components/Dashboard/StudentDashboard';
import { AcademyModuleView } from './components/Academy/AcademyModuleView';
import { VirtualPlcLab } from './components/Simulator/VirtualPlcLab';
import { LadderLogicEditor } from './components/LadderEditor/LadderLogicEditor';
import { ChallengeHub } from './components/Challenges/ChallengeHub';
import { CaseStudiesView } from './components/CaseStudies/CaseStudiesView';
import { InterviewPrepView } from './components/Interview/InterviewPrepView';
import { LeaderboardView } from './components/Leaderboards/LeaderboardView';
import { CertificateView } from './components/Certificates/CertificateView';
import { FacultyDashboard } from './components/Faculty/FacultyDashboard';
import { AdminDashboard } from './components/Admin/AdminDashboard';
import { AuthModal } from './components/Auth/AuthModal';
import { AIMentorPanel } from './components/AIMentor/AIMentorPanel';
import { FastApiSpecsModal } from './components/FastApiSpecsModal';
import { BadgeNotificationModal } from './components/BadgeNotificationModal';
import { ParkingArenaView } from './components/ParkingArena/ParkingArenaView';
import { GameCenterView } from './components/GameCenter/GameCenterView';
import { LevelUpModal } from './components/GameCenter/LevelUpModal';
import { Cpu } from 'lucide-react';

type AuthFlowView = 'landing' | 'register' | 'verify' | 'login' | 'forgot';

const AppContent: React.FC = () => {
  const { user, isLoading, recentlyUnlockedBadge, clearRecentBadge } = useAuth();

  // Authentication Flow State (when not logged in)
  const [authFlowView, setAuthFlowView] = useState<AuthFlowView>('landing');
  const [pendingEmail, setPendingEmail] = useState<string>('');
  const [pendingCode, setPendingCode] = useState<string | undefined>(undefined);

  // Authenticated Workspace State
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isMentorOpen, setIsMentorOpen] = useState<boolean>(false);
  const [mentorInitialPrompt, setMentorInitialPrompt] = useState<string | null>(null);
  const [isFastApiSpecsOpen, setIsFastApiSpecsOpen] = useState<boolean>(false);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);

  // Loading Screen while verifying JWT session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center font-sans p-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-emerald-400 p-[2px] shadow-2xl shadow-cyan-500/30 animate-pulse mb-4">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Cpu className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
        </div>
        <div className="text-base font-black tracking-tight text-white">PLC LEARNING ARENA</div>
        <div className="text-xs text-cyan-400 font-mono mt-1">Initializing Secure Session & Hardware Engine...</div>
      </div>
    );
  }

  // UN-AUTHENTICATED FLOW: Users cannot access dashboard or modules without logging in
  if (!user) {
    if (authFlowView === 'register') {
      return (
        <RegisterPage
          onNavigateToLogin={() => setAuthFlowView('login')}
          onNavigateToVerification={(email, code) => {
            setPendingEmail(email);
            setPendingCode(code);
            setAuthFlowView('verify');
          }}
          onNavigateToLanding={() => setAuthFlowView('landing')}
        />
      );
    }

    if (authFlowView === 'verify') {
      return (
        <EmailVerificationPage
          email={pendingEmail}
          sampleCode={pendingCode}
          onVerificationComplete={() => {
            // Once verified, if user is in context, they proceed to dashboard; otherwise login
            if (!user) setAuthFlowView('login');
          }}
          onSkip={() => {
            if (!user) setAuthFlowView('login');
          }}
        />
      );
    }

    if (authFlowView === 'login') {
      return (
        <LoginPage
          onNavigateToRegister={() => setAuthFlowView('register')}
          onNavigateToForgotPassword={() => setAuthFlowView('forgot')}
          onNavigateToLanding={() => setAuthFlowView('landing')}
          onLoginSuccess={() => {
            // User state will update and automatically switch to authenticated workspace
            setActiveView('dashboard');
          }}
        />
      );
    }

    if (authFlowView === 'forgot') {
      return (
        <ForgotPasswordPage
          onNavigateToLogin={() => setAuthFlowView('login')}
        />
      );
    }

    // Default: Landing Page
    return (
      <LandingPage
        onNavigateToLogin={() => setAuthFlowView('login')}
        onNavigateToRegister={() => setAuthFlowView('register')}
      />
    );
  }

  // AUTHENTICATED APPLICATION: Protected Workspace
  const handleOpenDailyChallenge = () => {
    setSelectedChallengeId('plc-07');
    setActiveView('challenges');
  };

  const handleAskMentor = (prompt: string) => {
    setMentorInitialPrompt(prompt);
    setIsMentorOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenMentor={() => {
          setMentorInitialPrompt(null);
          setIsMentorOpen(true);
        }}
        onOpenDailyChallenge={handleOpenDailyChallenge}
        onOpenFastApiSpecs={() => setIsFastApiSpecsOpen(true)}
        activeView={activeView}
        setActiveView={setActiveView}
      />

      {/* Main App Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          activeView={activeView}
          setActiveView={setActiveView}
          onOpenMentor={() => {
            setMentorInitialPrompt(null);
            setIsMentorOpen(true);
          }}
        />

        {/* Dynamic Protected Views */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeView === 'dashboard' && (
            <StudentDashboard
              setActiveView={setActiveView}
              onOpenDailyChallenge={handleOpenDailyChallenge}
              onOpenMentor={() => handleAskMentor('Can you explain the difference between NO and NC contacts in ladder logic?')}
            />
          )}

          {activeView === 'game-center' && <GameCenterView />}

          {activeView === 'parking-arena' && <ParkingArenaView />}

          {activeView === 'academy' && <AcademyModuleView />}

          {activeView === 'simulator' && <VirtualPlcLab />}

          {activeView === 'ladder-editor' && <LadderLogicEditor />}

          {activeView === 'challenges' && (
            <ChallengeHub
              onAskMentor={handleAskMentor}
              selectedChallengeId={selectedChallengeId}
              onClearSelectedChallenge={() => setSelectedChallengeId(null)}
            />
          )}

          {activeView === 'case-studies' && <CaseStudiesView />}

          {activeView === 'interview-prep' && <InterviewPrepView />}

          {activeView === 'leaderboard' && <LeaderboardView />}

          {activeView === 'certificates' && <CertificateView />}

          {activeView === 'faculty' && <FacultyDashboard />}

          {activeView === 'admin' && <AdminDashboard />}
        </main>
      </div>

      {/* User Profile & Edit Credentials Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab="profile"
      />

      {/* Gemini AI Mentor Drawer */}
      <AIMentorPanel
        isOpen={isMentorOpen}
        onClose={() => {
          setIsMentorOpen(false);
          setMentorInitialPrompt(null);
        }}
        initialPrompt={mentorInitialPrompt}
      />

      {/* FastAPI Specifications Modal */}
      <FastApiSpecsModal
        isOpen={isFastApiSpecsOpen}
        onClose={() => setIsFastApiSpecsOpen(false)}
      />

      {/* Badge Achievement Celebration Popup */}
      <BadgeNotificationModal
        badge={recentlyUnlockedBadge}
        onClose={clearRecentBadge}
      />

      {/* Rank Promotion & Level-Up Modal */}
      <LevelUpModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
