import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { INTERVIEW_QUESTIONS } from '../../data/interviewQuestions';
import { InterviewQuestion } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { 
  HelpCircle, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Play, 
  Award, 
  Sparkles,
  Zap,
  BookOpen
} from 'lucide-react';

export const InterviewPrepView: React.FC = () => {
  const { user, updateUser } = useAuth();

  // Mode: 'browse' (question bank) or 'mock' (timed test)
  const [viewMode, setViewMode] = useState<'browse' | 'mock'>('browse');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  // Mock test states
  const [mockQuestions, setMockQuestions] = useState<InterviewQuestion[]>([]);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [timeLeftSec, setTimeLeftSec] = useState<number>(15 * 60); // 15 mins
  const [mockCompleted, setMockCompleted] = useState<boolean>(false);
  const [mockScore, setMockScore] = useState<{ correct: number; total: number } | null>(null);

  const categories = ['All', 'Hardware & Wiring', 'Ladder Logic', 'SCADA & Protocols', 'Troubleshooting & Safety'];

  const filteredQuestions = INTERVIEW_QUESTIONS.filter(q => {
    if (selectedCategory !== 'All' && q.category !== selectedCategory) return false;
    return true;
  });

  // Mock timer
  useEffect(() => {
    if (viewMode !== 'mock' || mockCompleted) return;
    const interval = setInterval(() => {
      setTimeLeftSec(prev => {
        if (prev <= 1) {
          handleFinishMockTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [viewMode, mockCompleted, mockAnswers]);

  const startMockTest = () => {
    // Shuffle and pick 10 questions
    const shuffled = [...INTERVIEW_QUESTIONS].sort(() => 0.5 - Math.random());
    setMockQuestions(shuffled.slice(0, 10));
    setMockAnswers({});
    setTimeLeftSec(15 * 60);
    setMockCompleted(false);
    setMockScore(null);
    setViewMode('mock');
  };

  const handleFinishMockTest = () => {
    let correct = 0;
    mockQuestions.forEach(q => {
      if (mockAnswers[q.id] === q.correctIndex) correct += 1;
    });
    setMockScore({ correct, total: mockQuestions.length });
    setMockCompleted(true);

    if (correct >= 7 && user) {
      updateUser({ xp: user.xp + 200 });
      try {
        confetti({ particleCount: 80, spread: 70 });
      } catch {}
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Automation Career Readiness
            </span>
            <span className="text-xs text-slate-400">Technical Interview Bank</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            PLC Interview Prep & Mock Exams
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Prepare for top automation engineering, instrumentation, and controls roles. Master wiring topologies, IEC ladder logic, and industrial protocols.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {viewMode === 'browse' ? (
            <button
              onClick={startMockTest}
              className="px-5 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch 15-Min Mock Test</span>
            </button>
          ) : (
            <button
              onClick={() => setViewMode('browse')}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
            >
              Exit Mock Test
            </button>
          )}
        </div>
      </div>

      {/* MOCK TEST MODE */}
      {viewMode === 'mock' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Mock Test Timer Banner */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
              <div>
                <div className="text-xs text-slate-400 uppercase font-bold">Mock Exam Clock</div>
                <div className="text-lg font-black font-mono text-white">{formatTime(timeLeftSec)}</div>
              </div>
            </div>

            <div>
              {!mockCompleted ? (
                <button
                  onClick={handleFinishMockTest}
                  disabled={Object.keys(mockAnswers).length < mockQuestions.length}
                  className="px-5 py-2 rounded-xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  Submit & Score Exam
                </button>
              ) : (
                <button
                  onClick={startMockTest}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retake New Mock Exam</span>
                </button>
              )}
            </div>
          </div>

          {/* Score Result if Completed */}
          {mockScore && (
            <div className={`p-5 rounded-2xl border flex items-center justify-between ${
              mockScore.correct >= 7
                ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                : 'bg-amber-950/50 border-amber-800 text-amber-300'
            }`}>
              <div>
                <h3 className="text-lg font-black">
                  Mock Interview Result: {mockScore.correct} / {mockScore.total} Correct ({Math.round((mockScore.correct / mockScore.total) * 100)}%)
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  {mockScore.correct >= 7
                    ? 'Outstanding! You have demonstrated strong industrial automation competency. +200 XP granted.'
                    : 'Review the detailed explanations below to reinforce key electrical and logic concepts.'}
                </p>
              </div>

              <div className="text-2xl font-black">
                {mockScore.correct >= 7 ? 'PASSED' : 'PRACTICE NEEDED'}
              </div>
            </div>
          )}

          {/* Mock Questions List */}
          <div className="space-y-4">
            {mockQuestions.map((q, qIdx) => {
              const selectedOpt = mockAnswers[q.id];
              const isCorrect = selectedOpt === q.correctIndex;

              return (
                <div key={q.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      Question {qIdx + 1} • {q.category}
                    </span>
                    <span className="text-xs text-slate-500">{q.difficulty}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white">
                    {q.question}
                  </h3>

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedOpt === optIdx;
                      let btnStyle = 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850';

                      if (mockCompleted) {
                        if (optIdx === q.correctIndex) {
                          btnStyle = 'bg-emerald-950/80 border-emerald-600 text-emerald-200 font-bold';
                        } else if (isSelected && !isCorrect) {
                          btnStyle = 'bg-red-950/80 border-red-600 text-red-200';
                        }
                      } else if (isSelected) {
                        btnStyle = 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold';
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={mockCompleted}
                          onClick={() => setMockAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                          className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer ${btnStyle}`}
                        >
                          <span className="font-mono text-slate-500 mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {mockCompleted && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                      <strong className="text-cyan-400">Detailed Explanation: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BROWSE MODE (Question Bank) */}
      {viewMode === 'browse' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {filteredQuestions.map((q, idx) => {
              const isRevealed = revealedAnswers[q.id];

              return (
                <div key={q.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-cyan-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {q.category}
                      </span>
                      <span className="text-xs text-slate-500">
                        Difficulty: {q.difficulty}
                      </span>
                    </div>

                    <button
                      onClick={() => setRevealedAnswers(prev => ({ ...prev, [q.id]: !prev[q.id] }))}
                      className="text-xs font-bold text-cyan-400 hover:underline cursor-pointer"
                    >
                      {isRevealed ? 'Hide Answer' : 'Reveal Answer & Notes'}
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-white">
                    {idx + 1}. {q.question}
                  </h3>

                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={`p-2.5 rounded-lg border text-xs ${
                          isRevealed && optIdx === q.correctIndex
                            ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200 font-bold'
                            : 'bg-slate-950 border-slate-800/80 text-slate-300'
                        }`}
                      >
                        <span className="font-mono text-slate-500 mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>

                  {isRevealed && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-emerald-800/40 text-xs text-emerald-300/90 leading-relaxed font-sans animate-fadeIn">
                      <strong className="text-emerald-400">Technical Rationale: </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
