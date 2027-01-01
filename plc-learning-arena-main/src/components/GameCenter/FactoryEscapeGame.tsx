import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  Key,
  Unlock,
  Lock,
  Zap,
  Timer,
  Hash,
  Binary,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ChevronRight,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface FactoryEscapeGameProps {
  onBackToHub: () => void;
}

export const FactoryEscapeGame: React.FC<FactoryEscapeGameProps> = ({ onBackToHub }) => {
  const { recordPLCGameResult } = useAuth();

  const [currentRoom, setCurrentRoom] = useState<number>(1);
  const [roomCompleted, setRoomCompleted] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [score, setScore] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Room 1 Puzzle State (Logic Gates: AND / OR / XOR combination)
  const [gateSwitchA, setGateSwitchA] = useState<boolean>(false);
  const [gateSwitchB, setGateSwitchB] = useState<boolean>(false);
  const [gateSwitchC, setGateSwitchC] = useState<boolean>(false);

  // Room 2 Puzzle State (Cascading Timer Sequence)
  const [timerStage, setTimerStage] = useState<number>(0); // 0: Idle, 1: Outer Sealed, 2: Purged, 3: Vented & Unlocked
  const [timerProgress, setTimerProgress] = useState<number>(0);

  // Room 3 Puzzle State (Counter Keypad)
  const [currentCount, setCurrentCount] = useState<number>(0);
  const targetPasscodeCount = 7;

  // Room 4 Puzzle State (Memory Bit Matrix: 4 bits)
  const [memoryBits, setMemoryBits] = useState<boolean[]>([false, true, false, false]);

  // Room 5 Puzzle State (Master Override Sequence: 4 steps)
  const [estopReset, setEstopReset] = useState<boolean>(false);
  const [loopContinuity, setLoopContinuity] = useState<boolean>(false);
  const [alarmBypassed, setAlarmBypassed] = useState<boolean>(false);
  const [hydraulicReleased, setHydraulicReleased] = useState<boolean>(false);

  const roomsData = [
    {
      room: 1,
      title: 'Sector 1: Power Substation',
      desc: 'Lockout breaker active! Arrange the 3 digital input switches to satisfy: (Switch A AND Switch B) OR (NOT Switch A AND Switch C) to energize the main 480V contactor coil.',
      hint: 'Try turning ON Switch A and Switch B, or turn OFF Switch A and turn ON Switch C.',
      baseXp: 260,
      baseCoins: 90
    },
    {
      room: 2,
      title: 'Sector 2: Chemical Decon Airlock',
      desc: 'Initiate the cascading TON timer sequence. Seal outer door → Run 4s Nitrogen Purge → Run 3s Vacuum Exhaust to equalize pressure and pop the exit solenoid.',
      hint: 'Press "Seal Outer Door", wait for the nitrogen purge bar to fill, then trigger vacuum exhaust.',
      baseXp: 300,
      baseCoins: 100
    },
    {
      room: 3,
      title: 'Sector 3: Robotic Vault Keypad',
      desc: 'Security keypad requires an exact pulse count of 7. Pulse the optical proximity switch to increment the CTU counter without exceeding 7 (overcounting triggers a reset!).',
      hint: 'Click the Pulse button exactly 7 times to energize the Counter Done (DN) bit.',
      baseXp: 340,
      baseCoins: 115
    },
    {
      room: 4,
      title: 'Sector 4: Magnetic Bit Matrix',
      desc: 'Cross-coupled internal memory words (B3:0). Toggling one relay bit flips adjacent interlocks. Align all 4 bits to TRUE (HIGH) to de-energize the magnetic lock array.',
      hint: 'Each switch inverts itself and its neighbors. Experiment with corners and center toggles.',
      baseXp: 380,
      baseCoins: 130
    },
    {
      room: 5,
      title: 'Sector 5: Central SCADA Control & Blast Door',
      desc: 'The master plant exit blast door! Execute the mandatory 4-step safety sequence in order: 1. Pull E-Stop Reset → 2. Verify 24V Loop → 3. Clear Alarm Latch → 4. Release Hydraulic Cylinder.',
      hint: 'Steps must be completed strictly in sequence from left to right.',
      baseXp: 450,
      baseCoins: 160
    }
  ];

  const currentRoomData = roomsData[currentRoom - 1];

  // Countdown timer per room
  useEffect(() => {
    if (roomCompleted || isGameOver) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [roomCompleted, isGameOver]);

  // Room 1 Validation: (A AND B) OR (!A AND C)
  useEffect(() => {
    if (currentRoom === 1 && !roomCompleted) {
      const condition = (gateSwitchA && gateSwitchB) || (!gateSwitchA && gateSwitchC);
      if (condition) {
        handleRoomUnlock();
      }
    }
  }, [currentRoom, gateSwitchA, gateSwitchB, gateSwitchC, roomCompleted]);

  // Room 3 Validation: Count === 7
  useEffect(() => {
    if (currentRoom === 3 && !roomCompleted) {
      if (currentCount === targetPasscodeCount) {
        handleRoomUnlock();
      }
    }
  }, [currentRoom, currentCount, roomCompleted]);

  // Room 4 Validation: All 4 bits TRUE
  useEffect(() => {
    if (currentRoom === 4 && !roomCompleted) {
      if (memoryBits.every(b => b === true)) {
        handleRoomUnlock();
      }
    }
  }, [currentRoom, memoryBits, roomCompleted]);

  // Room 5 Validation: All 4 safety steps completed
  useEffect(() => {
    if (currentRoom === 5 && !roomCompleted) {
      if (estopReset && loopContinuity && alarmBypassed && hydraulicReleased) {
        handleRoomUnlock();
      }
    }
  }, [currentRoom, estopReset, loopContinuity, alarmBypassed, hydraulicReleased, roomCompleted]);

  const handleRoomUnlock = () => {
    setRoomCompleted(true);
    setScore(s => s + 250 + timeLeft * 10);
    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {}
  };

  const handleNextRoom = async () => {
    if (currentRoom < 5) {
      setCurrentRoom(r => r + 1);
      setRoomCompleted(false);
      setTimeLeft(60);
      setShowHint(false);
    } else {
      // Completed all 5 rooms!
      setIsGameOver(true);
      await recordPLCGameResult({
        gameId: 'factory-escape',
        gameTitle: 'Factory Escape',
        levelNumber: 5,
        score: score + 1000,
        maxScore: 3000,
        timeSeconds: 180,
        stars: 3,
        xpEarned: 450,
        coinsEarned: 160,
        details: 'Successfully solved all 5 PLC security sector logic rooms and escaped the automated factory.'
      });
    }
  };

  const resetCurrentRoom = () => {
    setRoomCompleted(false);
    setTimeLeft(60);
    setShowHint(false);

    if (currentRoom === 1) {
      setGateSwitchA(false);
      setGateSwitchB(false);
      setGateSwitchC(false);
    } else if (currentRoom === 2) {
      setTimerStage(0);
      setTimerProgress(0);
    } else if (currentRoom === 3) {
      setCurrentCount(0);
    } else if (currentRoom === 4) {
      setMemoryBits([false, true, false, false]);
    } else if (currentRoom === 5) {
      setEstopReset(false);
      setLoopContinuity(false);
      setAlarmBypassed(false);
      setHydraulicReleased(false);
    }
  };

  // Room 2 Timer Cascade Runner
  const startRoom2Sequence = () => {
    setTimerStage(1);
    setTimerProgress(20);

    setTimeout(() => {
      setTimerStage(2);
      setTimerProgress(60);

      setTimeout(() => {
        setTimerStage(3);
        setTimerProgress(100);
        handleRoomUnlock();
      }, 3000);
    }, 3000);
  };

  // Room 4 Toggle Logic: flips clicked bit and immediate neighbors
  const toggleMemoryBit = (idx: number) => {
    setMemoryBits(prev => {
      const next = [...prev];
      next[idx] = !next[idx];
      if (idx > 0) next[idx - 1] = !next[idx - 1];
      if (idx < next.length - 1) next[idx + 1] = !next[idx + 1];
      return next;
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHub}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                PLC Puzzle Adventure
              </span>
              <span className="text-xs font-mono text-slate-400">
                Sector {currentRoom} of 5
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
              <span>🗝️ Factory Escape</span>
              <span className="text-sm font-normal text-slate-400">• {currentRoomData.title}</span>
            </h1>
          </div>
        </div>

        {/* Action Header Stats */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <Timer className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400">TIME REMAINING:</span>
            <strong className={`font-black ${timeLeft <= 10 ? 'text-rose-400 animate-pulse' : 'text-cyan-400'}`}>
              {timeLeft}s
            </strong>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">SCORE:</span>
            <strong className="text-amber-400 font-black">{score} pts</strong>
          </div>

          <button
            onClick={() => setShowHint(!showHint)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>Hint</span>
          </button>

          <button
            onClick={resetCurrentRoom}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hint Alert */}
      {showHint && (
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs flex items-start gap-3 shadow-md animate-fadeIn">
          <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold uppercase tracking-wider text-amber-300">AI Mentor Engineering Clue:</span>
            <p className="mt-0.5 text-slate-300 leading-relaxed">{currentRoomData.hint}</p>
          </div>
        </div>
      )}

      {/* Main Room Viewport & Puzzle Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Sector Visual & Puzzle Interface (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950 rounded-3xl border border-slate-800 p-6 relative overflow-hidden shadow-2xl flex flex-col justify-between min-h-[500px]">
          {/* Room Header Info */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono font-bold text-slate-400">
                FACILITY SECTOR {currentRoom} // FACILITY_GRID_SEC_0{currentRoom}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-black flex items-center gap-1.5 ${
                roomCompleted
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                  : 'bg-rose-950 text-rose-400 border border-rose-800'
              }`}>
                {roomCompleted ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{roomCompleted ? 'SECTOR UNLOCKED' : 'LOCKDOWN ACTIVE'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{currentRoomData.desc}</p>
          </div>

          {/* Interactive Room Puzzles */}
          <div className="my-8 flex items-center justify-center">
            {/* ROOM 1: LOGIC GATES */}
            {currentRoom === 1 && (
              <div className="w-full max-w-md p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="text-xs font-mono text-cyan-400 font-bold mb-2 text-center">
                  BREAKER INTERLOCK LOGIC: (A ∧ B) ∨ (¬A ∧ C)
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setGateSwitchA(!gateSwitchA)}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      gateSwitchA ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span className="text-xs font-bold font-mono">INPUT A</span>
                    <span className="text-xl font-black">{gateSwitchA ? 'ON (1)' : 'OFF (0)'}</span>
                  </button>

                  <button
                    onClick={() => setGateSwitchB(!gateSwitchB)}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      gateSwitchB ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span className="text-xs font-bold font-mono">INPUT B</span>
                    <span className="text-xl font-black">{gateSwitchB ? 'ON (1)' : 'OFF (0)'}</span>
                  </button>

                  <button
                    onClick={() => setGateSwitchC(!gateSwitchC)}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      gateSwitchC ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span className="text-xs font-bold font-mono">INPUT C</span>
                    <span className="text-xl font-black">{gateSwitchC ? 'ON (1)' : 'OFF (0)'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ROOM 2: CASCADING TIMERS */}
            {currentRoom === 2 && (
              <div className="w-full max-w-md p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-center">
                <div className="text-xs font-mono text-cyan-400 font-bold mb-2">
                  DECONTAMINATION AIRLOCK PURGE CYCLE
                </div>

                <div className="space-y-3">
                  <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full transition-all duration-300"
                      style={{ width: `${timerProgress}%` }}
                    />
                  </div>

                  <div className="text-xs font-mono text-slate-300">
                    STATUS: {timerStage === 0 ? 'READY FOR SEAL' : timerStage === 1 ? 'NITROGEN PURGING...' : timerStage === 2 ? 'VACUUM VENTING...' : 'DECON COMPLETE'}
                  </div>

                  <button
                    onClick={startRoom2Sequence}
                    disabled={timerStage !== 0}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 text-white font-bold text-xs shadow-lg transition-all cursor-pointer disabled:opacity-50"
                  >
                    {timerStage === 0 ? 'Initiate Automatic Decon Sequence (TON)' : 'Sequence Running...'}
                  </button>
                </div>
              </div>
            )}

            {/* ROOM 3: COUNTER KEYPAD */}
            {currentRoom === 3 && (
              <div className="w-full max-w-md p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-center">
                <div className="text-xs font-mono text-amber-400 font-bold mb-1">
                  OPTICAL PROX PULSE PASSCODE: TARGET 7 PULSES
                </div>

                <div className="text-4xl font-black font-mono text-white p-4 rounded-xl bg-slate-950 border border-slate-800">
                  {currentCount} / 7
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      if (currentCount < 7) {
                        setCurrentCount(c => c + 1);
                      } else {
                        // Overcount penalty
                        setCurrentCount(0);
                      }
                    }}
                    className="flex-1 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-lg transition-all cursor-pointer active:scale-95"
                  >
                    <span>Pulse Prox Sensor (CTU.CU)</span>
                  </button>

                  <button
                    onClick={() => setCurrentCount(0)}
                    className="px-4 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
                  >
                    Reset (RES)
                  </button>
                </div>
              </div>
            )}

            {/* ROOM 4: MEMORY BIT MATRIX */}
            {currentRoom === 4 && (
              <div className="w-full max-w-md p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 text-center">
                <div className="text-xs font-mono text-cyan-400 font-bold mb-2">
                  INTERNAL MEMORY MATRIX (B3:0 REGISTER)
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {memoryBits.map((bit, idx) => (
                    <button
                      key={idx}
                      onClick={() => toggleMemoryBit(idx)}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                        bit ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      <span className="text-[10px] font-mono">B3:0/{idx}</span>
                      <span className="text-lg font-black">{bit ? '1' : '0'}</span>
                    </button>
                  ))}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  All 4 internal bits must be flipped to 1 to disengage magnetic locks.
                </div>
              </div>
            )}

            {/* ROOM 5: MASTER SAFETY SEQUENCE */}
            {currentRoom === 5 && (
              <div className="w-full max-w-md p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="text-xs font-mono text-rose-400 font-bold mb-2 text-center">
                  MASTER BLAST DOOR SAFETY CIRCUIT
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => setEstopReset(true)}
                    className={`w-full p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
                      estopReset ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <span>1. Reset Master E-Stop Relay</span>
                    <span>{estopReset ? 'VERIFIED' : 'PENDING'}</span>
                  </button>

                  <button
                    onClick={() => { if (estopReset) setLoopContinuity(true); }}
                    disabled={!estopReset}
                    className={`w-full p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
                      loopContinuity ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 text-slate-400 border-slate-800 disabled:opacity-50'
                    }`}
                  >
                    <span>2. Verify 24V Loop Continuity</span>
                    <span>{loopContinuity ? 'CLOSED' : 'OPEN'}</span>
                  </button>

                  <button
                    onClick={() => { if (loopContinuity) setAlarmBypassed(true); }}
                    disabled={!loopContinuity}
                    className={`w-full p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
                      alarmBypassed ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 text-slate-400 border-slate-800 disabled:opacity-50'
                    }`}
                  >
                    <span>3. Clear Facility Alarm Latch</span>
                    <span>{alarmBypassed ? 'CLEARED' : 'LATCHED'}</span>
                  </button>

                  <button
                    onClick={() => { if (alarmBypassed) setHydraulicReleased(true); }}
                    disabled={!alarmBypassed}
                    className={`w-full p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer ${
                      hydraulicReleased ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 text-slate-400 border-slate-800 disabled:opacity-50'
                    }`}
                  >
                    <span>4. Release Hydraulic Blast Door Solenoid</span>
                    <span>{hydraulicReleased ? 'RELEASED' : 'LOCKED'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Advancement Bar */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
            <div className="text-xs font-mono text-slate-400">
              Sector Progress: {currentRoom} / 5
            </div>

            {roomCompleted && (
              <button
                onClick={handleNextRoom}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition-all cursor-pointer animate-pulse"
              >
                <span>{currentRoom < 5 ? 'Proceed to Next Sector' : 'Exit Facility to Safety!'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Facility Map & Diagnostics (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Facility Escape Map */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Facility Security Map
            </h3>

            <div className="space-y-2">
              {roomsData.map((rm) => (
                <div
                  key={rm.room}
                  className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                    rm.room === currentRoom
                      ? 'bg-purple-950/40 border-purple-500 text-purple-200'
                      : rm.room < currentRoom
                      ? 'bg-slate-950/80 border-slate-800 text-emerald-400'
                      : 'bg-slate-950/40 border-slate-800/60 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {rm.room < currentRoom ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    ) : rm.room === currentRoom ? (
                      <Key className="w-4 h-4 text-purple-400 animate-bounce" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-600" />
                    )}
                    <span className="font-bold">{rm.title}</span>
                  </div>
                  <span className="text-[10px] font-mono">
                    {rm.room < currentRoom ? 'CLEARED' : rm.room === currentRoom ? 'IN PROGRESS' : 'LOCKED'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Escape Rewards */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Sector Clearance Rewards
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500">BASE XP</span>
                <div className="text-sm font-black text-cyan-400">+{currentRoomData.baseXp} XP</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500">COINS VAULT</span>
                <div className="text-sm font-black text-amber-400">+{currentRoomData.baseCoins} 🪙</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Game Over / Total Escape Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-emerald-500 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto text-3xl">
              🏆
            </div>
            <h3 className="text-2xl font-black text-white">Facility Escape Successful!</h3>
            <p className="text-xs text-slate-300">
              You cracked every logic gate, cascading timer, counter passkey, and safety relay in the plant. Master automation badge unlocked!
            </p>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-2 gap-3 text-left">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">Total Score</div>
                <div className="text-base font-black text-amber-400">{score} pts</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">Total Coins</div>
                <div className="text-base font-black text-amber-400">+160 🪙</div>
              </div>
            </div>

            <button
              onClick={onBackToHub}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
            >
              Return to Arcade Hub
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
