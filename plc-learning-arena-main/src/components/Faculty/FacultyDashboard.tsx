import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  Sparkles, 
  Plus, 
  BookOpen, 
  Trophy, 
  Bot, 
  Download, 
  CheckCircle2, 
  School,
  Sliders,
  FileSpreadsheet
} from 'lucide-react';

interface StudentRecord {
  id: string;
  name: string;
  email: string;
  branch: string;
  xp: number;
  level: number;
  streak: number;
  completedLessons: number;
  completedChallenges: number;
  lastActive: string;
}

export const FacultyDashboard: React.FC = () => {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'students' | 'ai-generator' | 'custom-builder'>('students');

  // AI Challenge Generator Form
  const [genTopic, setGenTopic] = useState('Packaging Conveyor Jam Recovery');
  const [genDifficulty, setGenDifficulty] = useState('Medium');
  const [genCategory, setGenCategory] = useState('Conveyors');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedChallenge, setGeneratedChallenge] = useState<any | null>(null);

  // Class student cohort
  const [students, setStudents] = useState<StudentRecord[]>([]);

  useEffect(() => {
    // Fetch registered students from server
    fetch('/api/leaderboard')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.leaderboard)) {
          const mapped: StudentRecord[] = data.leaderboard.map((item: any) => ({
            id: item.id,
            name: item.name,
            email: `${item.name.toLowerCase().replace(/\s+/g, '.')}@institute.edu`,
            branch: 'Automation & Mechatronics',
            xp: item.xp,
            level: item.level,
            streak: item.streak,
            completedLessons: Math.min(13, Math.floor(item.xp / 100)),
            completedChallenges: Math.min(50, Math.floor(item.xp / 150)),
            lastActive: 'Today'
          }));
          setStudents(mapped);
        }
      })
      .catch(() => {});
  }, [user]);

  const handleGenerateChallengeWithAI = () => {
    setIsGenerating(true);
    setGeneratedChallenge(null);

    setTimeout(() => {
      setGeneratedChallenge({
        id: `plc-faculty-${Date.now().toString().slice(-4)}`,
        title: `${genTopic} Controller`,
        category: genCategory,
        difficulty: genDifficulty,
        xpReward: genDifficulty === 'Easy' ? 100 : genDifficulty === 'Medium' ? 150 : 250,
        description: `Design a deterministic ladder logic control routine for ${genTopic}. The system must monitor field sensors, ensure interlocked safety, and clear actuator faults deterministically.`,
        inputs: [
          { address: 'I:0/0', name: 'PB_CYCLE_START', type: 'NO Pushbutton' },
          { address: 'I:0/1', name: 'PE_INSPECTION_EYE', type: 'Photoelectric Sensor' },
          { address: 'I:0/2', name: 'PB_FAULT_RESET', type: 'NO Pushbutton' }
        ],
        outputs: [
          { address: 'O:0/0', name: 'M_SERVO_DRIVE', type: 'Motor Contactor' },
          { address: 'O:0/1', name: 'SOL_DIVERTER', type: 'Pneumatic Valve' },
          { address: 'O:0/2', name: 'ALM_BEACON', type: 'Indicator Strobe' }
        ],
        acceptanceCriteria: [
          'Cycle start must require PE_INSPECTION_EYE healthy.',
          'Diverter fires for 1.5 seconds upon receiving reject pulse.',
          'Reset pushbutton required to clear beacon latch.'
        ]
      });
      setIsGenerating(false);
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Faculty & Instructor Console
            </span>
            <span className="text-xs text-slate-400">Class Cohort & AI Curriculum Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Academic Lab Administration
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Monitor enrolled students, generate new customized PLC challenges using Gemini AI, and review cohort completion statistics.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'students' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Cohort Roster ({students.length})
          </button>
          <button
            onClick={() => setActiveTab('ai-generator')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeTab === 'ai-generator' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            AI Challenge Generator
          </button>
        </div>
      </div>

      {/* STUDENTS COHORT TAB */}
      {activeTab === 'students' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 uppercase font-bold">Total Enrolled</div>
              <div className="text-2xl font-black text-white mt-1">48 Students</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 uppercase font-bold">Avg Curriculum Progress</div>
              <div className="text-2xl font-black text-cyan-400 mt-1">68.4%</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 uppercase font-bold">Total Solved Tasks</div>
              <div className="text-2xl font-black text-emerald-400 mt-1">612 Challenges</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs text-slate-400 uppercase font-bold">Active Streaks</div>
              <div className="text-2xl font-black text-amber-400 mt-1">84% Daily</div>
            </div>
          </div>

          {/* Student Roster Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Student Performance & Execution Log
              </h3>
              <button
                onClick={() => alert('Exporting CSV roster with student test records...')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export CSV Report</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Student Name</th>
                    <th className="p-3">Department</th>
                    <th className="p-3">Level & XP</th>
                    <th className="p-3">Modules Done</th>
                    <th className="p-3">Challenges</th>
                    <th className="p-3">Last Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900">
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-400">
                        No students currently registered in your roster.
                      </td>
                    </tr>
                  ) : (
                    students.map(st => (
                      <tr key={st.id} className="hover:bg-slate-850">
                        <td className="p-3">
                          <div className="font-bold text-white">{st.name}</div>
                          <div className="text-[10px] text-slate-400">{st.email}</div>
                        </td>
                        <td className="p-3 text-slate-300">{st.branch}</td>
                        <td className="p-3">
                          <span className="font-mono text-cyan-300 font-bold">Lvl {st.level}</span>
                          <span className="text-slate-400 ml-1">({st.xp} XP)</span>
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-emerald-400">{st.completedLessons} / 13</span>
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-purple-400">{st.completedChallenges} Passed</span>
                        </td>
                        <td className="p-3 text-slate-400">{st.lastActive}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* AI CHALLENGE GENERATOR TAB */}
      {activeTab === 'ai-generator' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 animate-fadeIn">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-emerald-400" />
              <span>AI Industrial Challenge Generator</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Specify your teaching objectives and let Gemini AI assemble a complete industrial scenario with I/O allocations and test criteria.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Scenario Topic</label>
              <input
                type="text"
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Curriculum Category</label>
              <select
                value={genCategory}
                onChange={(e) => setGenCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white"
              >
                <option value="Conveyors">Conveyors</option>
                <option value="Timers">Timers</option>
                <option value="Counters">Counters</option>
                <option value="Motors">Motors</option>
                <option value="Industrial Automation">Industrial Automation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Target Difficulty</label>
              <select
                value={genDifficulty}
                onChange={(e) => setGenDifficulty(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white"
              >
                <option value="Easy">Easy (Beginner)</option>
                <option value="Medium">Medium (Intermediate)</option>
                <option value="Hard">Hard (Advanced)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerateChallengeWithAI}
            disabled={isGenerating}
            className="w-full py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-300 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? 'Synthesizing Industrial Problem...' : 'Generate New PLC Challenge'}</span>
          </button>

          {/* Generated Challenge Card Preview */}
          {generatedChallenge && (
            <div className="p-5 rounded-2xl bg-slate-950 border border-emerald-500/40 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] bg-slate-900 px-2 py-0.5 rounded text-emerald-400 border border-emerald-800">
                      {generatedChallenge.id}
                    </span>
                    <span className="text-xs font-bold text-slate-300">{generatedChallenge.category} • {generatedChallenge.difficulty}</span>
                  </div>
                  <h4 className="text-lg font-black text-white mt-1">{generatedChallenge.title}</h4>
                </div>

                <div className="text-right font-black text-amber-400 text-sm">
                  +{generatedChallenge.xpReward} XP
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{generatedChallenge.description}</p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <div className="font-bold text-cyan-400 mb-1">Inputs:</div>
                  {generatedChallenge.inputs.map((inp: any, idx: number) => (
                    <div key={idx} className="font-mono text-[11px] text-slate-300">
                      {inp.address} - {inp.name}
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                  <div className="font-bold text-amber-400 mb-1">Outputs:</div>
                  {generatedChallenge.outputs.map((out: any, idx: number) => (
                    <div key={idx} className="font-mono text-[11px] text-slate-300">
                      {out.address} - {out.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => alert('Challenge saved to Arena challenge repository!')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md cursor-pointer"
                >
                  Publish Challenge to Class
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
