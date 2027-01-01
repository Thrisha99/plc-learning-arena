import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  Swords,
  Timer,
  AlertTriangle,
  RotateCcw,
  Zap,
  CheckCircle2,
  Sliders,
  ChevronRight,
  Sparkles,
  ShieldAlert,
  Flame,
  Radio,
  Activity,
  Cpu
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PLCBossBattlesGameProps {
  onBackToHub: () => void;
}

export const PLCBossBattlesGame: React.FC<PLCBossBattlesGameProps> = ({ onBackToHub }) => {
  const { recordPLCGameResult } = useAuth();

  const [currentBoss, setCurrentBoss] = useState<number>(1);
  const [bossHp, setBossHp] = useState<number>(100);
  const [timeLeft, setTimeLeft] = useState<number>(50);
  const [score, setScore] = useState<number>(0);
  const [isBossDefeated, setIsBossDefeated] = useState<boolean>(false);
  const [isPlantFailed, setIsPlantFailed] = useState<boolean>(false);
  const [isVictory, setIsVictory] = useState<boolean>(false);

  // Diagnostic Workbench Tools
  const [activeTool, setActiveTool] = useState<'multimeter' | 'terminal' | 'ladder' | 'scope'>('multimeter');
  const [multimeterMode, setMultimeterMode] = useState<'VDC' | 'OHMS' | 'CONT'>('VDC');
  const [multimeterReading, setMultimeterReading] = useState<string>('0.00 V');

  // Boss 1 Fix State (The Ghost Pulse: Add 50ms Debounce Filter)
  const [b1DebounceAdded, setB1DebounceAdded] = useState<boolean>(false);
  const [b1ShieldGrounded, setB1ShieldGrounded] = useState<boolean>(false);

  // Boss 2 Fix State (The Thermal Meltdown: Motor Cooling Interlock & Reset)
  const [b2FanAuxConnected, setB2FanAuxConnected] = useState<boolean>(false);
  const [b2ThermalReset, setB2ThermalReset] = useState<boolean>(false);

  // Boss 3 Fix State (The Stuck Scan Loop: Eliminate Duplicate Coil)
  const [b3DuplicateCoilRemoved, setB3DuplicateCoilRemoved] = useState<boolean>(false);
  const [b3UnlatchInserted, setB3UnlatchInserted] = useState<boolean>(false);

  // Boss 4 Fix State (Reversed Polarity: NPN to PNP Common Rewire)
  const [b4ComTerminalRewired, setB4ComTerminalRewired] = useState<boolean>(false);
  const [b4PullupResistorAdded, setB4PullupResistorAdded] = useState<boolean>(false);

  // Boss 5 Fix State (Titan Mega-Mixer Meltdown: Triage)
  const [b5ReliefForcedOpen, setB5ReliefForcedOpen] = useState<boolean>(false);
  const [b5SensorCalibrated, setB5SensorCalibrated] = useState<boolean>(false);
  const [b5CoolantDumpEngaged, setB5CoolantDumpEngaged] = useState<boolean>(false);

  const bossesData = [
    {
      id: 1,
      name: 'The Ghost Pulse',
      subtitle: 'Intermittent Sensor Noise & Contact Chatter',
      danger: 'Chattering proximity sensor causing 300 false batch counter triggers per minute.',
      avatar: '👻',
      maxHp: 100,
      timeLimit: 45,
      baseXp: 350,
      baseCoins: 120
    },
    {
      id: 2,
      name: 'The Thermal Meltdown',
      subtitle: '3-Phase Motor Thermal Overload Trip',
      danger: 'Main packaging line motor drawing 28A FLA and tripping bimetal overload every 15s.',
      avatar: '🔥',
      maxHp: 100,
      timeLimit: 50,
      baseXp: 400,
      baseCoins: 140
    },
    {
      id: 3,
      name: 'The Stuck Scan Loop',
      subtitle: 'Ladder Logic Destructive Duplicate Coil Bug',
      danger: 'Race condition: multiple rungs targeting coil O:0/2 causing hydraulic lockup.',
      avatar: '🔄',
      maxHp: 100,
      timeLimit: 50,
      baseXp: 450,
      baseCoins: 160
    },
    {
      id: 4,
      name: 'Reversed Polarity Catastrophe',
      subtitle: 'Sinking NPN vs Sourcing PNP Common Mismatch',
      danger: 'Sensor light is ON, but PLC 24VDC digital card never reads signal (floating COM bus).',
      avatar: '⚡',
      maxHp: 100,
      timeLimit: 55,
      baseXp: 500,
      baseCoins: 180
    },
    {
      id: 5,
      name: 'Titan Mega-Mixer Meltdown',
      subtitle: 'Multi-Fault Chemical Reactor Cascade Crisis',
      danger: 'High-pressure reactor vessel nearing 85 PSI rupture limit! Emergency relief triage required.',
      avatar: '💥',
      maxHp: 100,
      timeLimit: 60,
      baseXp: 600,
      baseCoins: 220
    }
  ];

  const currentBossData = bossesData[currentBoss - 1];

  // Countdown Timer
  useEffect(() => {
    if (isBossDefeated || isPlantFailed || isVictory) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsPlantFailed(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBossDefeated, isPlantFailed, isVictory]);

  // Multimeter updates
  const testMultimeterProbe = (terminal: string) => {
    if (currentBoss === 1) {
      if (terminal === 'PE_SIGNAL') setMultimeterReading('24.2 VDC (Spike to 36V)');
      if (terminal === 'SHIELD_GND') setMultimeterReading(b1ShieldGrounded ? '0.0 Ω (Continuity)' : 'OPEN LOOP (OL)');
    } else if (currentBoss === 4) {
      if (terminal === 'COM_BUS') setMultimeterReading(b4ComTerminalRewired ? '+24.0 VDC (PNP COM)' : '0.0 VDC (Floating NPN)');
      if (terminal === 'SENSOR_OUT') setMultimeterReading('1.2 VDC (Low Level)');
    } else {
      setMultimeterReading('23.9 VDC (Normal Loop)');
    }
  };

  // Evaluate Boss Health when fixes are applied
  useEffect(() => {
    let hp = 100;

    if (currentBoss === 1) {
      if (b1ShieldGrounded) hp -= 50;
      if (b1DebounceAdded) hp -= 50;
    } else if (currentBoss === 2) {
      if (b2FanAuxConnected) hp -= 50;
      if (b2ThermalReset) hp -= 50;
    } else if (currentBoss === 3) {
      if (b3DuplicateCoilRemoved) hp -= 50;
      if (b3UnlatchInserted) hp -= 50;
    } else if (currentBoss === 4) {
      if (b4ComTerminalRewired) hp -= 60;
      if (b4PullupResistorAdded) hp -= 40;
    } else if (currentBoss === 5) {
      if (b5ReliefForcedOpen) hp -= 35;
      if (b5SensorCalibrated) hp -= 35;
      if (b5CoolantDumpEngaged) hp -= 30;
    }

    setBossHp(Math.max(0, hp));

    if (hp <= 0 && !isBossDefeated) {
      handleBossDefeated();
    }
  }, [
    currentBoss,
    b1DebounceAdded,
    b1ShieldGrounded,
    b2FanAuxConnected,
    b2ThermalReset,
    b3DuplicateCoilRemoved,
    b3UnlatchInserted,
    b4ComTerminalRewired,
    b4PullupResistorAdded,
    b5ReliefForcedOpen,
    b5SensorCalibrated,
    b5CoolantDumpEngaged
  ]);

  const handleBossDefeated = () => {
    setIsBossDefeated(true);
    setScore(s => s + 500 + timeLeft * 15);
    try {
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });
    } catch {}
  };

  const handleNextBoss = async () => {
    if (currentBoss < 5) {
      setCurrentBoss(b => b + 1);
      resetBossState(currentBoss + 1);
    } else {
      setIsVictory(true);
      await recordPLCGameResult({
        gameId: 'plc-boss-battles',
        gameTitle: 'PLC Boss Battles',
        levelNumber: 5,
        score: score + 1500,
        maxScore: 3500,
        timeSeconds: 220,
        stars: 3,
        xpEarned: 600,
        coinsEarned: 220,
        details: 'Conquered all 5 industrial troubleshooting bosses with flawless diagnostic methodology.'
      });
    }
  };

  const resetBossState = (bossNum = currentBoss) => {
    setBossHp(100);
    setIsBossDefeated(false);
    setIsPlantFailed(false);
    setTimeLeft(bossesData[bossNum - 1].timeLimit);

    setB1DebounceAdded(false);
    setB1ShieldGrounded(false);
    setB2FanAuxConnected(false);
    setB2ThermalReset(false);
    setB3DuplicateCoilRemoved(false);
    setB3UnlatchInserted(false);
    setB4ComTerminalRewired(false);
    setB4PullupResistorAdded(false);
    setB5ReliefForcedOpen(false);
    setB5SensorCalibrated(false);
    setB5CoolantDumpEngaged(false);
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
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                <Swords className="w-3 h-3 text-rose-400" />
                <span>Troubleshooting Boss Arena</span>
              </span>
              <span className="text-xs font-mono text-slate-400">
                Boss {currentBoss} of 5
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
              <span>{currentBossData.avatar} {currentBossData.name}</span>
              <span className="text-sm font-normal text-slate-400">• {currentBossData.subtitle}</span>
            </h1>
          </div>
        </div>

        {/* Action Header Stats */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <Timer className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-slate-400">EMERGENCY CLOCK:</span>
            <strong className={`font-black ${timeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-amber-400'}`}>
              {timeLeft}s
            </strong>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">SCORE:</span>
            <strong className="text-amber-400 font-black">{score} pts</strong>
          </div>

          <button
            onClick={() => resetBossState()}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Boss Health Bar Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-950/60 via-slate-900 to-slate-900 border border-rose-500/40 shadow-xl">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{currentBossData.avatar}</span>
            <div>
              <div className="text-xs font-black uppercase text-rose-400">BOSS FAULT HEALTH</div>
              <div className="text-sm font-black text-white">{currentBossData.name}</div>
            </div>
          </div>
          <div className="text-lg font-black font-mono text-rose-400">
            {bossHp}% HP
          </div>
        </div>

        {/* Boss HP Bar */}
        <div className="w-full bg-slate-950 h-4 rounded-full overflow-hidden border border-slate-800 shadow-inner">
          <div
            className="bg-gradient-to-r from-rose-600 via-rose-500 to-amber-500 h-full transition-all duration-300"
            style={{ width: `${bossHp}%` }}
          />
        </div>

        <div className="mt-2 text-xs text-slate-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{currentBossData.danger}</span>
        </div>
      </div>

      {/* Diagnostic Workbench & Fix Center */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Tool Selector & Diagnostic Screen (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950 rounded-3xl border border-slate-800 p-6 shadow-2xl space-y-5">
          {/* Tool Tab Bar */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900 border border-slate-800 flex-wrap">
            <button
              onClick={() => setActiveTool('multimeter')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'multimeter' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              ⚡ Digital Multimeter
            </button>
            <button
              onClick={() => setActiveTool('terminal')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'terminal' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              🔩 Terminal Rewiring
            </button>
            <button
              onClick={() => setActiveTool('ladder')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'ladder' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              💻 Ladder Bug Editor
            </button>
            <button
              onClick={() => setActiveTool('scope')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTool === 'scope' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-white'
              }`}
            >
              📈 Oscilloscope Trace
            </button>
          </div>

          {/* Active Diagnostic Viewport */}
          {activeTool === 'multimeter' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400">FLUKE-87V INDUSTRIAL TRUE-RMS MULTIMETER</span>
                <div className="flex gap-1.5">
                  {(['VDC', 'OHMS', 'CONT'] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setMultimeterMode(m)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer ${
                        multimeterMode === m ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Multimeter LCD Screen */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono">
                <div className="text-[10px] text-slate-500 text-left">AUTO RANGE // TRUE-RMS // 1000V CAT-IV</div>
                <div className="text-3xl font-black text-amber-400 tracking-wider py-2">
                  {multimeterReading}
                </div>
              </div>

              {/* Probe Test Points */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-slate-400">Select Test Terminal to probe:</span>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <button
                    onClick={() => testMultimeterProbe('PE_SIGNAL')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer text-left"
                  >
                    🔴 Probe: Terminal 24 (Signal)
                  </button>
                  <button
                    onClick={() => testMultimeterProbe('SHIELD_GND')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer text-left"
                  >
                    ⚫ Probe: Earth Ground / Shield
                  </button>
                  <button
                    onClick={() => testMultimeterProbe('COM_BUS')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer text-left"
                  >
                    🔴 Probe: Input Module COM Bus
                  </button>
                  <button
                    onClick={() => testMultimeterProbe('SENSOR_OUT')}
                    className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer text-left"
                  >
                    ⚫ Probe: Sensor Output Pin 4
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'scope' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-emerald-400">CH1: 24V SENSOR DIGITAL TRACE (50mV / DIV)</span>
                <span className="text-slate-400">SWEEP: 10ms</span>
              </div>
              <div className="h-40 rounded-xl bg-slate-950 border border-emerald-950 relative overflow-hidden flex items-center justify-center">
                {/* Grid */}
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
                {/* Waveform graphic */}
                <svg className="w-full h-full stroke-emerald-400 fill-none stroke-2">
                  <path d={b1DebounceAdded || b1ShieldGrounded ? "M 0 80 L 120 80 L 120 20 L 260 20 L 260 80 L 400 80" : "M 0 80 L 50 80 L 52 10 L 55 80 L 80 80 L 82 20 L 85 80 L 120 80 L 120 20 L 260 20 L 260 80 L 320 80"} />
                </svg>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                {b1DebounceAdded || b1ShieldGrounded ? 'Clean digital pulse achieved. Spurious noise spikes filtered.' : 'High-frequency noise spikes detected on rising edge causing chattering input!'}
              </div>
            </div>
          )}

          {activeTool === 'terminal' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <span className="text-xs font-mono font-bold text-cyan-400">DIN RAIL TERMINAL STRIP (TB-102)</span>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-around gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-500">TERM 1</div>
                  <div className="font-bold text-rose-400">+24VDC</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-500">TERM 2</div>
                  <div className="font-bold text-cyan-400">COM</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-500">TERM 3</div>
                  <div className="font-bold text-emerald-400">IN 0/0</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-500">TERM 4</div>
                  <div className="font-bold text-amber-400">PE GND</div>
                </div>
              </div>
            </div>
          )}

          {activeTool === 'ladder' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <span className="text-xs font-mono font-bold text-purple-400">ONLINE LADDER DEBUGGER (RSLogix / TIA Portal)</span>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300">
                <div>Rung 003: Motor Latch Race Condition</div>
                <div className="text-rose-400 mt-1">--[ I:0/0 ]-------( O:0/2 )-- &lt;-- Duplicate coil detected!</div>
                <div className="text-cyan-400 mt-1">--[ I:0/1 ]-------( O:0/2 )-- &lt;-- Conflicts with Rung 003!</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Boss Fix Actions (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-3 flex items-center gap-2">
              <Flame className="w-4 h-4" />
              <span>Corrective Engineering Actions</span>
            </h3>

            {/* BOSS 1 FIXES */}
            {currentBoss === 1 && (
              <div className="space-y-3">
                <button
                  onClick={() => setB1ShieldGrounded(true)}
                  disabled={b1ShieldGrounded}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b1ShieldGrounded ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>1. Earth-Ground Cable Shield Drain Wire</div>
                    <span className="text-[10px] text-slate-500 font-normal">Diverts 50Hz induced EMF noise away from PE1</span>
                  </div>
                  <span>{b1ShieldGrounded ? 'FIXED' : 'APPLY'}</span>
                </button>

                <button
                  onClick={() => setB1DebounceAdded(true)}
                  disabled={b1DebounceAdded}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b1DebounceAdded ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>2. Insert 50ms TON Filter Rung in Ladder</div>
                    <span className="text-[10px] text-slate-500 font-normal">Ignores contact bounce pulses &lt; 50ms</span>
                  </div>
                  <span>{b1DebounceAdded ? 'FIXED' : 'APPLY'}</span>
                </button>
              </div>
            )}

            {/* BOSS 2 FIXES */}
            {currentBoss === 2 && (
              <div className="space-y-3">
                <button
                  onClick={() => setB2FanAuxConnected(true)}
                  disabled={b2FanAuxConnected}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b2FanAuxConnected ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>1. Wire Forced-Air Cooling Fan Aux Interlock</div>
                    <span className="text-[10px] text-slate-500 font-normal">Ensures cooling fan starts before motor runs</span>
                  </div>
                  <span>{b2FanAuxConnected ? 'FIXED' : 'APPLY'}</span>
                </button>

                <button
                  onClick={() => setB2ThermalReset(true)}
                  disabled={b2ThermalReset}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b2ThermalReset ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>2. Push Thermal Overload Relay Reset</div>
                    <span className="text-[10px] text-slate-500 font-normal">Resets 95/96 NC trip contact to closed state</span>
                  </div>
                  <span>{b2ThermalReset ? 'FIXED' : 'APPLY'}</span>
                </button>
              </div>
            )}

            {/* BOSS 3 FIXES */}
            {currentBoss === 3 && (
              <div className="space-y-3">
                <button
                  onClick={() => setB3DuplicateCoilRemoved(true)}
                  disabled={b3DuplicateCoilRemoved}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b3DuplicateCoilRemoved ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>1. Delete Destructive Duplicate Coil O:0/2</div>
                    <span className="text-[10px] text-slate-500 font-normal">Combines conditions into a parallel branch instead</span>
                  </div>
                  <span>{b3DuplicateCoilRemoved ? 'FIXED' : 'APPLY'}</span>
                </button>

                <button
                  onClick={() => setB3UnlatchInserted(true)}
                  disabled={b3UnlatchInserted}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b3UnlatchInserted ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>2. Add Unlatch Instruction on STOP Pushbutton</div>
                    <span className="text-[10px] text-slate-500 font-normal">Forces (U) unlatch coil when E-Stop is triggered</span>
                  </div>
                  <span>{b3UnlatchInserted ? 'FIXED' : 'APPLY'}</span>
                </button>
              </div>
            )}

            {/* BOSS 4 FIXES */}
            {currentBoss === 4 && (
              <div className="space-y-3">
                <button
                  onClick={() => setB4ComTerminalRewired(true)}
                  disabled={b4ComTerminalRewired}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b4ComTerminalRewired ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>1. Rewire Digital Input COM to +24VDC Rail</div>
                    <span className="text-[10px] text-slate-500 font-normal">Converts input card from PNP sinking to NPN sourcing</span>
                  </div>
                  <span>{b4ComTerminalRewired ? 'FIXED' : 'APPLY'}</span>
                </button>

                <button
                  onClick={() => setB4PullupResistorAdded(true)}
                  disabled={b4PullupResistorAdded}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b4PullupResistorAdded ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>2. Install 2.2kΩ Pull-Up Resistor on Signal Line</div>
                    <span className="text-[10px] text-slate-500 font-normal">Prevents floating input voltage state</span>
                  </div>
                  <span>{b4PullupResistorAdded ? 'FIXED' : 'APPLY'}</span>
                </button>
              </div>
            )}

            {/* BOSS 5 FIXES */}
            {currentBoss === 5 && (
              <div className="space-y-3">
                <button
                  onClick={() => setB5ReliefForcedOpen(true)}
                  disabled={b5ReliefForcedOpen}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b5ReliefForcedOpen ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>1. Force Open Relief Valve (PLC Force Bit)</div>
                    <span className="text-[10px] text-slate-500 font-normal">Vents reactor pressure from 85 PSI down to 35 PSI</span>
                  </div>
                  <span>{b5ReliefForcedOpen ? 'FIXED' : 'APPLY'}</span>
                </button>

                <button
                  onClick={() => setB5SensorCalibrated(true)}
                  disabled={b5SensorCalibrated}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b5SensorCalibrated ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>2. Recalibrate 4-20mA Pressure Transmitter</div>
                    <span className="text-[10px] text-slate-500 font-normal">Fixes zero-drift offset in analog input scaling</span>
                  </div>
                  <span>{b5SensorCalibrated ? 'FIXED' : 'APPLY'}</span>
                </button>

                <button
                  onClick={() => setB5CoolantDumpEngaged(true)}
                  disabled={b5CoolantDumpEngaged}
                  className={`w-full p-3 rounded-xl border text-xs font-bold text-left flex items-center justify-between cursor-pointer ${
                    b5CoolantDumpEngaged ? 'bg-emerald-950 text-emerald-400 border-emerald-700' : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  <div>
                    <div>3. Trigger Emergency Coolant Jacket Solenoid</div>
                    <span className="text-[10px] text-slate-500 font-normal">Lowers batch temperature from 180°C to safe 65°C</span>
                  </div>
                  <span>{b5CoolantDumpEngaged ? 'FIXED' : 'APPLY'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Advancement Button */}
          {isBossDefeated && (
            <button
              onClick={handleNextBoss}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all animate-pulse"
            >
              <span>{currentBoss < 5 ? `Neutralize Next Boss (${currentBoss + 1}/5)` : 'Claim Ultimate Boss Conqueror Trophy!'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Catastrophic Trip Failure Modal */}
      {isPlantFailed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-rose-500 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center mx-auto text-3xl">
              💥
            </div>
            <h3 className="text-2xl font-black text-white">Catastrophic Plant Shutdown!</h3>
            <p className="text-xs text-rose-300">
              The troubleshooting countdown ran out before the fault was neutralized. Review the wiring diagram and retry!
            </p>
            <button
              onClick={() => resetBossState()}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
            >
              Retry Boss Fight
            </button>
          </div>
        </div>
      )}

      {/* Ultimate Victory Modal */}
      {isVictory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-emerald-500 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto text-3xl">
              ⚔️
            </div>
            <h3 className="text-2xl font-black text-white">All 5 Bosses Neutralized!</h3>
            <p className="text-xs text-slate-300">
              You defeated every industrial failure from chattering sensor noise to reactor meltdowns. You have proven elite PLC troubleshooting mastery!
            </p>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-2 gap-3 text-left">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">Total Score</div>
                <div className="text-base font-black text-amber-400">{score} pts</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">Rewards Earned</div>
                <div className="text-base font-black text-cyan-400">+600 XP • +220 🪙</div>
              </div>
            </div>

            <button
              onClick={onBackToHub}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
            >
              Return to Game Center Hub
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
