import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Zap,
  AlertTriangle,
  ShieldCheck,
  Droplets,
  Activity,
  Sliders,
  ChevronRight,
  Gauge
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface WaterTankRescueGameProps {
  onBackToHub: () => void;
}

export const WaterTankRescueGame: React.FC<WaterTankRescueGameProps> = ({ onBackToHub }) => {
  const { recordPLCGameResult } = useAuth();

  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isCrashed, setIsCrashed] = useState<boolean>(false);
  const [stars, setStars] = useState<number>(0);

  // Hydraulic Process State
  const [tank1Level, setTank1Level] = useState<number>(45); // 0 to 100%
  const [tank2Level, setTank2Level] = useState<number>(30); // 0 to 100%
  const [pump1Running, setPump1Running] = useState<boolean>(false); // Intake Pump P101
  const [pump2Running, setPump2Running] = useState<boolean>(false); // Transfer Pump P102
  const [standbyPumpRunning, setStandbyPumpRunning] = useState<boolean>(false); // Backup P103
  const [dumpValveOpen, setDumpValveOpen] = useState<boolean>(false); // V102 Dump
  const [outflowDemand, setOutflowDemand] = useState<number>(1.2); // m3/s
  const [stormSurgeActive, setStormSurgeActive] = useState<boolean>(false);
  const [pump1Faulted, setPump1Faulted] = useState<boolean>(false);
  const [alarmActive, setAlarmActive] = useState<boolean>(false);

  // Ladder Hysteresis Setpoints
  const [lowSetpoint, setLowSetpoint] = useState<number>(25);
  const [highSetpoint, setHighSetpoint] = useState<number>(80);

  // Time and scoring
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());

  const levelConfigs = [
    {
      level: 1,
      title: 'Hysteresis Reservoir Control',
      desc: 'Maintain Tank 1 level safely between 25% and 80%. Automatically start P101 when level drops below Low threshold, and stop when High threshold is reached.',
      targetDuration: 30,
      baseXp: 220,
      baseCoins: 75
    },
    {
      level: 2,
      title: 'Storm Surge & Overflow Defense',
      desc: 'A massive storm brings torrential inflow (+300%). Interlock the high-capacity emergency dump valve V102 to prevent catastrophic High-High (95%) tank overflow!',
      targetDuration: 35,
      baseXp: 260,
      baseCoins: 90
    },
    {
      level: 3,
      title: 'Dual-Tank Cascade Equalization',
      desc: 'Cascade water from Tank 1 to Tank 2 using transfer pump P102. Enforce dry-run protection (do not run P102 if Tank 1 is below 15%) while satisfying downstream demand.',
      targetDuration: 40,
      baseXp: 300,
      baseCoins: 110
    },
    {
      level: 4,
      title: 'Duty / Standby Pump Auto-Failover',
      desc: 'Simulate pump mechanical cavitation and stator burnout. Program automatic switchover to Standby Pump P103 within 3 seconds of fault detection.',
      targetDuration: 45,
      baseXp: 380,
      baseCoins: 140
    }
  ];

  const currentConfig = levelConfigs[currentLevel - 1];

  // Random Disturbances based on level
  useEffect(() => {
    if (!isPlaying || isGameOver || isCrashed) return;

    if (currentLevel === 2) {
      // Trigger storm surge after 8 seconds
      const stormTimer = setTimeout(() => {
        setStormSurgeActive(true);
      }, 7000);
      return () => clearTimeout(stormTimer);
    }

    if (currentLevel === 4) {
      // Trigger pump fault after 10 seconds
      const faultTimer = setTimeout(() => {
        setPump1Faulted(true);
        setPump1Running(false);
        setAlarmActive(true);
      }, 10000);
      return () => clearTimeout(faultTimer);
    }
  }, [isPlaying, isGameOver, isCrashed, currentLevel]);

  // Main Hydraulic Physics & PLC Control Loop
  useEffect(() => {
    if (!isPlaying || isGameOver || isCrashed) return;

    const loop = () => {
      const now = Date.now();
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setElapsedTime(prev => {
        const next = prev + dt;
        if (next >= currentConfig.targetDuration) {
          handleSuccess();
          return currentConfig.targetDuration;
        }
        return next;
      });

      // PLC Hysteresis Evaluation for Tank 1
      setTank1Level(prev => {
        let inflow = 0;
        if (pump1Running && !pump1Faulted) inflow += 4.5;
        if (standbyPumpRunning) inflow += 4.5;
        if (stormSurgeActive) inflow += 7.0; // Huge flood inflow

        let outflow = outflowDemand;
        if (pump2Running && prev > 10) outflow += 3.0; // transfer to Tank 2
        if (dumpValveOpen) outflow += 7.5; // dump valve open

        const netRate = inflow - outflow;
        const newLevel = Math.max(0, Math.min(100, prev + netRate * dt));

        // Automatic PLC Hysteresis Coil Action
        if (newLevel <= lowSetpoint && !pump1Faulted && !pump1Running) {
          setPump1Running(true);
        } else if (newLevel >= highSetpoint && pump1Running) {
          setPump1Running(false);
        }

        // Catastrophic Overflow Failure (> 95%)
        if (newLevel >= 96) {
          handleCrash('High-High Overflow condition triggered! Facility flooded.');
        }

        // Dry Run Failure (< 5%)
        if (newLevel <= 4 && (pump2Running || outflowDemand > 2)) {
          handleCrash('Dry-Run cavitation trip! Pump impellers destroyed.');
        }

        // Alarm status
        setAlarmActive(newLevel >= 85 || newLevel <= 15 || pump1Faulted);

        return newLevel;
      });

      // Tank 2 Level Physics (for Level 3 & 4)
      setTank2Level(prev => {
        let inflow = 0;
        if (pump2Running && tank1Level > 10) inflow += 3.0;
        let outflow = 1.8; // municipal supply demand
        const newLvl = Math.max(0, Math.min(100, prev + (inflow - outflow) * dt));
        return newLvl;
      });

      // Earn points for smooth operation
      setScore(s => s + Math.round(dt * 30));

      animFrameRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = Date.now();
    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    isPlaying,
    isGameOver,
    isCrashed,
    pump1Running,
    pump2Running,
    standbyPumpRunning,
    dumpValveOpen,
    stormSurgeActive,
    pump1Faulted,
    lowSetpoint,
    highSetpoint,
    tank1Level,
    currentConfig
  ]);

  const handleCrash = (reason: string) => {
    setIsCrashed(true);
    setIsPlaying(false);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  };

  const handleSuccess = async () => {
    setIsGameOver(true);
    setIsPlaying(false);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const calcStars = !pump1Faulted || standbyPumpRunning ? 3 : 2;
    setStars(calcStars);

    const earnedXp = currentConfig.baseXp + calcStars * 35;
    const earnedCoins = currentConfig.baseCoins + calcStars * 20;

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } catch {}

    await recordPLCGameResult({
      gameId: 'water-tank-rescue',
      gameTitle: 'Water Tank Rescue',
      levelNumber: currentLevel,
      score: score + 500,
      maxScore: 2000,
      timeSeconds: Math.round(elapsedTime),
      stars: calcStars,
      xpEarned: earnedXp,
      coinsEarned: earnedCoins,
      details: `Completed Level ${currentLevel} in ${Math.round(elapsedTime)}s with zero overflow events.`
    });
  };

  const resetGame = () => {
    setIsPlaying(false);
    setIsGameOver(false);
    setIsCrashed(false);
    setTank1Level(45);
    setTank2Level(30);
    setPump1Running(false);
    setPump2Running(false);
    setStandbyPumpRunning(false);
    setDumpValveOpen(false);
    setStormSurgeActive(false);
    setPump1Faulted(false);
    setAlarmActive(false);
    setScore(0);
    setElapsedTime(0);
  };

  const handleNextLevel = () => {
    if (currentLevel < 4) {
      setCurrentLevel(l => l + 1);
      resetGame();
    }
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
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Process Control Lab
              </span>
              <span className="text-xs font-mono text-slate-400">
                Level {currentLevel} of 4
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
              <span>💧 Water Tank Rescue</span>
              <span className="text-sm font-normal text-slate-400">• {currentConfig.title}</span>
            </h1>
          </div>
        </div>

        {/* Action Header Stats */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">TIME:</span>
            <strong className="text-cyan-400 font-black">{Math.round(elapsedTime)}s / {currentConfig.targetDuration}s</strong>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">SCORE:</span>
            <strong className="text-amber-400 font-black">{score} pts</strong>
          </div>

          {!isPlaying && !isGameOver && !isCrashed ? (
            <button
              onClick={() => setIsPlaying(true)}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Process</span>
            </button>
          ) : (
            <button
              onClick={resetGame}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Hydraulic Graphic + PLC Diagnostic Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Industrial SCADA Fluid Graphic (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950 rounded-3xl border border-slate-800 p-6 relative overflow-hidden shadow-2xl flex flex-col items-center justify-center min-h-[520px]">
          {/* Alarm Banner */}
          {alarmActive && (
            <div className="absolute top-4 inset-x-4 z-20 p-2.5 rounded-xl bg-rose-950/90 border border-rose-500 text-rose-300 text-xs font-black flex items-center justify-center gap-2 shadow-lg animate-pulse">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>PROCESS ALARM: {pump1Faulted ? 'P101 STATOR THERMAL OVERLOAD' : tank1Level >= 85 ? 'HIGH-HIGH IMMINENT OVERFLOW' : 'LOW LEVEL DRY-RUN WARNING'}</span>
            </div>
          )}

          {/* Tanks Architecture */}
          <div className="w-full max-w-lg flex items-end justify-around gap-6 pt-12 pb-6">
            {/* Tank 1 (Primary Reservoir) */}
            <div className="flex flex-col items-center">
              <div className="text-xs font-mono font-bold text-slate-300 mb-2 flex items-center gap-2">
                <span>RESERVOIR TK-101</span>
                <span className={`text-[11px] px-2 py-0.5 rounded font-black ${
                  tank1Level >= 85 ? 'bg-rose-950 text-rose-400' : 'bg-cyan-950 text-cyan-400'
                }`}>
                  {tank1Level.toFixed(1)}%
                </span>
              </div>

              {/* Tank Vessel */}
              <div className="relative w-44 h-72 rounded-b-2xl border-4 border-slate-700 bg-slate-900/90 overflow-hidden shadow-2xl flex flex-col justify-end">
                {/* Level Scale Markers */}
                <div className="absolute inset-y-0 right-2 flex flex-col justify-between py-2 text-[9px] font-mono text-slate-600 pointer-events-none select-none z-10">
                  <span className="text-rose-500 font-bold">HH: 95%</span>
                  <span className="text-amber-400 font-bold">H: 80%</span>
                  <span className="text-slate-400">50%</span>
                  <span className="text-cyan-400 font-bold">L: 25%</span>
                  <span className="text-rose-400 font-bold">LL: 10%</span>
                </div>

                {/* Animated Liquid */}
                <div
                  className="w-full bg-gradient-to-t from-cyan-600 via-cyan-500 to-sky-400 transition-all duration-150 relative overflow-hidden"
                  style={{ height: `${tank1Level}%` }}
                >
                  <div className="absolute inset-x-0 top-0 h-3 bg-white/30 animate-pulse" />
                </div>
              </div>

              {/* Float Switches Indicators */}
              <div className="mt-3 flex gap-1.5 text-[9px] font-mono">
                <span className={`px-1.5 py-0.5 rounded font-bold ${tank1Level <= 10 ? 'bg-rose-950 text-rose-400' : 'bg-slate-800 text-slate-500'}`}>LL</span>
                <span className={`px-1.5 py-0.5 rounded font-bold ${tank1Level <= 25 ? 'bg-cyan-950 text-cyan-400' : 'bg-slate-800 text-slate-500'}`}>L</span>
                <span className={`px-1.5 py-0.5 rounded font-bold ${tank1Level >= 80 ? 'bg-amber-950 text-amber-400' : 'bg-slate-800 text-slate-500'}`}>H</span>
                <span className={`px-1.5 py-0.5 rounded font-bold ${tank1Level >= 95 ? 'bg-rose-950 text-rose-400 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>HH</span>
              </div>
            </div>

            {/* Inter-tank Piping & Transfer Pump */}
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400">
                <span>P-102 TRANSFER</span>
              </div>
              <button
                onClick={() => setPump2Running(!pump2Running)}
                disabled={!isPlaying}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  pump2Running
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Activity className={`w-5 h-5 ${pump2Running ? 'animate-spin' : ''}`} />
              </button>
              <div className="text-[10px] font-mono text-slate-500">
                {pump2Running ? '3.0 m³/s' : '0.0 m³/s'}
              </div>
            </div>

            {/* Tank 2 (Secondary Vessel) */}
            <div className="flex flex-col items-center">
              <div className="text-xs font-mono font-bold text-slate-300 mb-2 flex items-center gap-2">
                <span>DISTRIBUTION TK-102</span>
                <span className="text-[11px] px-2 py-0.5 rounded font-black bg-blue-950 text-blue-400">
                  {tank2Level.toFixed(1)}%
                </span>
              </div>

              {/* Tank Vessel 2 */}
              <div className="relative w-40 h-72 rounded-b-2xl border-4 border-slate-700 bg-slate-900/90 overflow-hidden shadow-2xl flex flex-col justify-end">
                <div
                  className="w-full bg-gradient-to-t from-blue-700 via-blue-600 to-indigo-400 transition-all duration-150 relative overflow-hidden"
                  style={{ height: `${tank2Level}%` }}
                >
                  <div className="absolute inset-x-0 top-0 h-3 bg-white/20 animate-pulse" />
                </div>
              </div>

              <div className="mt-3 text-[10px] font-mono text-slate-500">
                Municipal Feed
              </div>
            </div>
          </div>

          {/* Actuator Quick Toggles Bar */}
          <div className="w-full mt-4 pt-4 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            {/* Primary Pump P101 */}
            <button
              onClick={() => setPump1Running(!pump1Running)}
              disabled={!isPlaying || pump1Faulted}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                pump1Faulted
                  ? 'bg-rose-950 text-rose-400 border border-rose-800 opacity-60'
                  : pump1Running
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500 shadow-md'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <span>Pump P-101 ({pump1Faulted ? 'FAULT' : pump1Running ? 'RUNNING' : 'STOPPED'})</span>
            </button>

            {/* Standby Pump P103 */}
            {currentLevel === 4 && (
              <button
                onClick={() => setStandbyPumpRunning(!standbyPumpRunning)}
                disabled={!isPlaying}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  standbyPumpRunning
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500 shadow-md'
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                <span>Standby Pump P-103 ({standbyPumpRunning ? 'ENGAGED' : 'STANDBY'})</span>
              </button>
            )}

            {/* Storm Dump Valve V102 */}
            <button
              onClick={() => setDumpValveOpen(!dumpValveOpen)}
              disabled={!isPlaying}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                dumpValveOpen
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500 shadow-md'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <span>Storm Relief V-102 ({dumpValveOpen ? 'DISCHARGING' : 'CLOSED'})</span>
            </button>
          </div>
        </div>

        {/* Right Column: PLC Ladder Logic & HMI Configuration (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* HMI Setpoints */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 mb-3">
              <Sliders className="w-4 h-4" />
              <span>HMI Level Setpoint Controller</span>
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Low Setpoint (Pump Start: %L)</span>
                  <span className="font-bold text-cyan-400">{lowSetpoint}%</span>
                </div>
                <input
                  type="range"
                  min="15"
                  max="45"
                  value={lowSetpoint}
                  onChange={e => setLowSetpoint(parseInt(e.target.value, 10))}
                  disabled={isPlaying}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>High Setpoint (Pump Stop: %H)</span>
                  <span className="font-bold text-amber-400">{highSetpoint}%</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="90"
                  value={highSetpoint}
                  onChange={e => setHighSetpoint(parseInt(e.target.value, 10))}
                  disabled={isPlaying}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Live Ladder Rungs */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Ladder Logic Rungs (IEC 61131-3)
            </h4>

            {/* Rung 0: Pump Start Latch */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 000: Hysteresis Auto-Fill Interlock</div>
              <div className="text-cyan-300 flex items-center gap-1.5 flex-wrap">
                <span className={tank1Level <= lowSetpoint ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                  --[ LEQ LT101 {lowSetpoint} ]--
                </span>
                <span className={tank1Level >= highSetpoint ? 'text-rose-400 font-bold' : 'text-slate-600'}>
                  --[/ GEQ LT101 {highSetpoint} ]--
                </span>
                <span className={pump1Running ? 'text-cyan-400 font-bold' : 'text-slate-600'}>
                  --( PUMP_101_COIL O:0/0 )--
                </span>
              </div>
            </div>

            {/* Rung 1: High-High Trip */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 001: High-High Safety Shutoff Valve</div>
              <div className="text-rose-400 flex items-center gap-1.5 flex-wrap">
                <span className={tank1Level >= 95 ? 'text-rose-400 font-bold animate-pulse' : 'text-slate-600'}>
                  --[ GEQ LT101 95 ]--
                </span>
                <span className="text-yellow-400 font-bold">--( DUMP_VALVE_V102 O:0/2 )--</span>
              </div>
            </div>

            {/* Rung 2: Dry Run Interlock */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 002: Dry-Run Low-Low Cavitation Lockout</div>
              <div className="text-amber-400 flex items-center gap-1.5 flex-wrap">
                <span className={tank1Level <= 10 ? 'text-rose-400 font-bold' : 'text-slate-600'}>
                  --[ LEQ LT101 10 ]--
                </span>
                <span className="text-rose-400 font-bold">--( LOCKOUT_P102 B3:1 )--</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Crash / Overflow Modal */}
      {isCrashed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-rose-500 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center mx-auto text-3xl">
              💥
            </div>
            <h3 className="text-2xl font-black text-white">Hydraulic Process Tripped!</h3>
            <p className="text-xs text-rose-300">
              The safety interlock tripped due to High-High overflow or dry-run cavitation. Adjust your setpoints and valve overrides!
            </p>
            <button
              onClick={resetGame}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
            >
              Reset & Try Again
            </button>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {isGameOver && !isCrashed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-emerald-500 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto text-3xl">
              💧
            </div>
            <h3 className="text-2xl font-black text-white">Level {currentLevel} Completed!</h3>
            <p className="text-xs text-slate-300">
              Process parameters maintained within safe operational bounds throughout the entire test interval.
            </p>

            <div className="flex justify-center gap-2 py-1">
              {[1, 2, 3].map(s => (
                <span key={s} className={`text-2xl ${s <= stars ? 'text-amber-400' : 'text-slate-700'}`}>
                  ★
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-slate-950 border border-slate-800 text-left">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">XP Earned</div>
                <div className="text-base font-black text-cyan-400">+{currentConfig.baseXp + stars * 35} XP</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">Coins Earned</div>
                <div className="text-base font-black text-amber-400">+{currentConfig.baseCoins + stars * 20} 🪙</div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={resetGame}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all cursor-pointer"
              >
                Replay Level
              </button>
              {currentLevel < 4 ? (
                <button
                  onClick={handleNextLevel}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Next Level</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={onBackToHub}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
                >
                  Return to Arcade Hub
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
