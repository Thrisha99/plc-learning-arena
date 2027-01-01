import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ACADEMY_LESSONS } from '../../data/academyLessons';
import { LessonModule } from '../../types';
import {
  BookOpen,
  CheckCircle2,
  Lock,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  HelpCircle,
  Play,
  RotateCcw,
  Zap,
  Clock,
  Layers,
  Check
} from 'lucide-react';

export const AcademyModuleView: React.FC = () => {
  const { user, completeLesson } = useAuth();
  const [selectedModuleId, setSelectedModuleId] = useState<string>('mod-01');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number } | null>(null);

  // Active module
  const currentModule = ACADEMY_LESSONS.find(m => m.id === selectedModuleId) || ACADEMY_LESSONS[0];
  const isCompleted = user?.completedLessons.includes(currentModule.id) || false;

  // Check if a module is unlocked: Module 1 is always unlocked; subsequent modules require previous module completion or faculty/admin role
  const isModuleUnlocked = (index: number) => {
    if (index === 0) return true;
    if (user?.role === 'faculty' || user?.role === 'admin') return true;
    const prevModuleId = ACADEMY_LESSONS[index - 1].id;
    return user?.completedLessons.includes(prevModuleId) || false;
  };

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    let correctCount = 0;
    currentModule.quiz.forEach(q => {
      if (quizAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });
    const total = currentModule.quiz.length;
    setQuizScore({ correct: correctCount, total });
    setQuizSubmitted(true);

    // If passed at least 66%, mark module completed and grant XP
    if (correctCount >= Math.ceil(total * 0.6)) {
      completeLesson(currentModule.id, currentModule.xpReward);
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Interactive Learning Academy
            </span>
            <span className="text-xs text-slate-400">13 Structured Modules</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Industrial PLC Mastery Curriculum
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Progress step-by-step from fundamental relay physics to IEC 61131 ladder logic, timers, sensors, and Industry 4.0 smart automation.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <div className="text-xs text-slate-400 font-semibold">Progress</div>
            <div className="text-lg font-black text-cyan-400">
              {user?.completedLessons.length || 0} / {ACADEMY_LESSONS.length} <span className="text-xs text-slate-400 font-normal">Modules</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Modules Sidebar Navigator (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1 mb-2">
            Curriculum Roadmap
          </h2>

          <div className="space-y-1.5 max-h-[700px] overflow-y-auto pr-1">
            {ACADEMY_LESSONS.map((mod, idx) => {
              const unlocked = isModuleUnlocked(idx);
              const done = user?.completedLessons.includes(mod.id);
              const isSelected = mod.id === selectedModuleId;

              return (
                <button
                  key={mod.id}
                  disabled={!unlocked}
                  onClick={() => {
                    setSelectedModuleId(mod.id);
                    handleResetQuiz();
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-500/50 shadow-md text-white'
                      : unlocked
                      ? 'bg-slate-900 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                      : 'bg-slate-950/40 border-slate-800/40 opacity-50 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                      done
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : isSelected
                        ? 'bg-cyan-500 text-slate-950 font-black'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {done ? <Check className="w-4 h-4" /> : mod.moduleNumber}
                    </div>

                    <div className="min-w-0">
                      <div className="text-[10px] uppercase font-bold text-cyan-400 truncate">
                        {mod.category}
                      </div>
                      <div className="text-xs font-bold text-slate-200 truncate">
                        {mod.title}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5 text-xs">
                    {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-600" />}
                    {unlocked && (
                      <span className="text-[10px] font-bold text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded">
                        +{mod.xpReward} XP
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Module Content & Quiz (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
            {/* Module header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/40">
                  Module {currentModule.moduleNumber} • {currentModule.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-1.5">
                  {currentModule.title}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>{currentModule.estimatedMinutes} Mins</span>
                </div>
                {isCompleted && (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </span>
                )}
              </div>
            </div>

            {/* Theory Text */}
            <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed space-y-4">
              {currentModule.content.theory.split('\n\n').map((paragraph, pIdx) => {
                if (paragraph.startsWith('### ')) {
                  return (
                    <h3 key={pIdx} className="text-base font-bold text-white pt-2 border-t border-slate-800">
                      {paragraph.replace('### ', '')}
                    </h3>
                  );
                }
                return <p key={pIdx}>{paragraph}</p>;
              })}
            </div>

            {/* Interactive Industrial Diagram */}
            <div className="my-6 p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
                <span>Technical Schematic & Signal Diagram</span>
                <span className="text-[10px] text-cyan-400">IEC Standard Visualizer</span>
              </div>

              {/* Diagram switch based on module */}
              {currentModule.id === 'mod-04' ? (
                // Scan Cycle SVG Diagram
                <div className="w-full py-4 flex flex-col items-center justify-center">
                  <svg className="w-full max-w-md h-52" viewBox="0 0 400 200">
                    <rect x="20" y="20" width="80" height="60" rx="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
                    <text x="60" y="45" fill="#38bdf8" fontSize="10" textAnchor="middle" fontWeight="bold">1. INPUT SCAN</text>
                    <text x="60" y="62" fill="#94a3b8" fontSize="8" textAnchor="middle">Read Field Pins</text>

                    <path d="M 100 50 L 140 50" stroke="#06b6d4" strokeWidth="2" markerEnd="url(#arrow)" />

                    <rect x="150" y="20" width="100" height="60" rx="8" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                    <text x="200" y="45" fill="#34d399" fontSize="10" textAnchor="middle" fontWeight="bold">2. SOLVE LOGIC</text>
                    <text x="200" y="62" fill="#94a3b8" fontSize="8" textAnchor="middle">Execute Ladder</text>

                    <path d="M 250 50 L 290 50" stroke="#10b981" strokeWidth="2" markerEnd="url(#arrow)" />

                    <rect x="300" y="20" width="80" height="60" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
                    <text x="340" y="45" fill="#fbbf24" fontSize="10" textAnchor="middle" fontWeight="bold">3. OUTPUT SCAN</text>
                    <text x="340" y="62" fill="#94a3b8" fontSize="8" textAnchor="middle">Update Coils</text>

                    <path d="M 340 80 L 340 140 L 60 140 L 60 80" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" />
                    <text x="200" y="130" fill="#94a3b8" fontSize="9" textAnchor="middle">4. Housekeeping, Watchdog Reset & SCADA Comms (1-10 ms)</text>
                  </svg>
                </div>
              ) : currentModule.id === 'mod-06' ? (
                // Timer Timing Diagram
                <div className="w-full py-4 flex flex-col items-center justify-center font-mono text-xs">
                  <div className="w-full max-w-lg space-y-2 bg-slate-900/90 p-4 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-3">
                      <span className="w-16 font-bold text-slate-300">Rung In:</span>
                      <div className="flex-1 h-6 bg-slate-950 rounded flex items-center px-2">
                        <div className="h-3 w-1/3 bg-slate-700"></div>
                        <div className="h-3 w-2/3 bg-emerald-500 flex items-center justify-center text-[10px] text-slate-950 font-bold">TRUE (Active Input)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-16 font-bold text-amber-400">Timer.TT:</span>
                      <div className="flex-1 h-6 bg-slate-950 rounded flex items-center px-2">
                        <div className="h-3 w-1/3 bg-slate-700"></div>
                        <div className="h-3 w-1/3 bg-amber-500 flex items-center justify-center text-[10px] text-slate-950 font-bold">TIMING (ACC &lt; PRE)</div>
                        <div className="h-3 w-1/3 bg-slate-700"></div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-16 font-bold text-cyan-400">Timer.DN:</span>
                      <div className="flex-1 h-6 bg-slate-950 rounded flex items-center px-2">
                        <div className="h-3 w-2/3 bg-slate-700"></div>
                        <div className="h-3 w-1/3 bg-cyan-400 flex items-center justify-center text-[10px] text-slate-950 font-bold">DONE (ACC = PRE)</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                // General Ladder Schematic
                <div className="w-full py-4 flex items-center justify-center font-mono text-xs bg-slate-900/60 rounded-lg p-4">
                  <div className="space-y-3 w-full max-w-md">
                    <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-1">
                      <span>L1 (+24V)</span>
                      <span>L2 (0V)</span>
                    </div>
                    <div className="flex items-center justify-between text-cyan-300 font-bold">
                      <span>|--[ ]-- I:0/0 (START) ----[/]-- I:0/1 (STOP) ----( )-- O:0/0 (MOTOR) --|</span>
                    </div>
                    <div className="flex items-center justify-between text-cyan-400 pl-4">
                      <span>|--[ ]-- O:0/0 (SEAL-IN) --+</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Key Takeaways */}
            <div className="p-4 rounded-xl bg-cyan-950/20 border border-cyan-900/40 mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Engineering Key Takeaways</span>
              </h4>
              <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                {currentModule.content.keyPoints.map((kp, idx) => (
                  <li key={idx}>{kp}</li>
                ))}
              </ul>
            </div>

            {/* Knowledge Check Quiz Section */}
            <div className="pt-6 border-t border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-400" />
                    <span>Knowledge Verification Quiz</span>
                  </h3>
                  <p className="text-xs text-slate-400">Score at least 60% to unlock next module and earn {currentModule.xpReward} XP</p>
                </div>

                {quizSubmitted && (
                  <button
                    onClick={handleResetQuiz}
                    className="flex items-center gap-1 text-xs text-cyan-400 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake Quiz</span>
                  </button>
                )}
              </div>

              {quizScore && (
                <div className={`p-4 rounded-xl border flex items-center justify-between ${
                  quizScore.correct >= Math.ceil(quizScore.total * 0.6)
                    ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                    : 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                }`}>
                  <div>
                    <div className="font-bold text-sm">
                      Quiz Score: {quizScore.correct} / {quizScore.total} Correct ({Math.round((quizScore.correct / quizScore.total) * 100)}%)
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {quizScore.correct >= Math.ceil(quizScore.total * 0.6)
                        ? `Module Mastered! +${currentModule.xpReward} XP has been added to your profile.`
                        : 'Review the theory above and retake the quiz to unlock the next module.'}
                    </div>
                  </div>

                  <div className="text-2xl font-black">
                    {quizScore.correct >= Math.ceil(quizScore.total * 0.6) ? 'PASS' : 'RETRY'}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {currentModule.quiz.map((q, qIndex) => {
                  const selected = quizAnswers[q.id];
                  const isCorrect = selected === q.correctIndex;

                  return (
                    <div key={q.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2.5">
                      <div className="text-xs font-bold text-slate-200">
                        {qIndex + 1}. {q.question}
                      </div>

                      <div className="space-y-1.5">
                        {q.options.map((opt, optIndex) => {
                          const isOptionSelected = selected === optIndex;
                          let btnStyle = 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850';

                          if (quizSubmitted) {
                            if (optIndex === q.correctIndex) {
                              btnStyle = 'bg-emerald-950/80 border-emerald-600 text-emerald-200 font-bold';
                            } else if (isOptionSelected && !isCorrect) {
                              btnStyle = 'bg-red-950/80 border-red-600 text-red-200';
                            }
                          } else if (isOptionSelected) {
                            btnStyle = 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold';
                          }

                          return (
                            <button
                              key={optIndex}
                              disabled={quizSubmitted}
                              onClick={() => handleSelectAnswer(q.id, optIndex)}
                              className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${btnStyle}`}
                            >
                              <span className="font-mono text-slate-500 mr-2">{String.fromCharCode(65 + optIndex)}.</span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-2.5 rounded-lg bg-slate-900/90 text-xs text-slate-300 border border-slate-800 mt-2">
                          <strong className="text-cyan-400">Explanation: </strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted && (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(quizAnswers).length < currentModule.quiz.length}
                  className="w-full py-3 px-6 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 shadow-lg shadow-cyan-500/20 hover:from-cyan-300 hover:to-teal-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Submit Answers & Validate Module
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
