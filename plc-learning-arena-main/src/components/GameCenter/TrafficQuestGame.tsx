import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Play,
  RotateCcw,
  Zap,
  Award,
  ChevronRight,
  ShieldAlert,
  AlertTriangle,
  Volume2,
  VolumeX,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Car,
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TrafficQuestGameProps {
  onBackToHub: () => void;
}

type LightPhase = 'NS_GREEN' | 'NS_YELLOW' | 'ALL_RED' | 'EW_GREEN' | 'EW_YELLOW' | 'PED_CROSS' | 'EMERGENCY_PREEMPT';

interface Vehicle {
  id: string;
  lane: 'north' | 'south' | 'east' | 'west';
  x: number;
  y: number;
  speed: number;
  isEmergency?: boolean;
  color: string;
}

export const TrafficQuestGame: React.FC<TrafficQuestGameProps> = ({ onBackToHub }) => {
  const { recordPLCGameResult, user } = useAuth();

  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [phase, setPhase] = useState<LightPhase>('NS_GREEN');
  const [timerAcc, setTimerAcc] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [carsProcessed, setCarsProcessed] = useState<number>(0);
  const [nearMisses, setNearMisses] = useState<number>(0);
  const [pedestrianWaiting, setPedestrianWaiting] = useState<boolean>(false);
  const [pedCountdown, setPedCountdown] = useState<number>(0);
  const [emergencyActive, setEmergencyActive] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [stars, setStars] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Ladder timing presets (in seconds)
  const [nsGreenPreset, setNsGreenPreset] = useState<number>(6);
  const [yellowPreset] = useState<number>(2);
  const [ewGreenPreset, setEwGreenPreset] = useState<number>(6);
  const [pedPreset] = useState<number>(5);

  // Vehicles state
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());
  const timerAccRef = useRef<number>(0);

  // Level Descriptions
  const levelData = [
    {
      level: 1,
      title: 'Fixed Timing Scan Cycle',
      desc: 'Coordinate standard Red-Yellow-Green cycles using TON ladder timers. Maintain continuous vehicle throughput without cross-traffic collisions.',
      targetCars: 12,
      baseXp: 180,
      baseCoins: 60
    },
    {
      level: 2,
      title: 'Actuated Loop Detection',
      desc: 'Vehicle inductive loops trigger green phase demand. Avoid wasting green time on empty lanes by terminating green early when no loop is occupied.',
      targetCars: 18,
      baseXp: 220,
      baseCoins: 75
    },
    {
      level: 3,
      title: 'Pedestrian Crosswalk Safety',
      desc: 'Pedestrians push the crosswalk button. Safely transition vehicular lanes to red, enforce the yellow clearance interval, and provide safe crossing.',
      targetCars: 20,
      baseXp: 260,
      baseCoins: 90
    },
    {
      level: 4,
      title: 'Emergency Vehicle Preemption',
      desc: 'High-speed ambulance incoming! Instant ladder interlock override: safely terminate current phase with quick yellow and lock all non-emergency lanes red.',
      targetCars: 25,
      baseXp: 320,
      baseCoins: 120
    }
  ];

  const currentLevelConfig = levelData[currentLevel - 1];

  // Spawn Vehicles
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const interval = setInterval(() => {
      // Spawn new car if lane isn't overloaded
      const lanes: ('north' | 'south' | 'east' | 'west')[] = ['north', 'south', 'east', 'west'];
      const lane = lanes[Math.floor(Math.random() * lanes.length)];
      const colors = ['#06b6d4', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
      const color = colors[Math.floor(Math.random() * colors.length)];

      setVehicles(prev => {
        if (prev.filter(v => v.lane === lane).length >= 4) return prev;
        let startX = 0;
        let startY = 0;
        if (lane === 'north') { startX = 265; startY = -40; }
        if (lane === 'south') { startX = 215; startY = 520; }
        if (lane === 'east') { startX = 520; startY = 265; }
        if (lane === 'west') { startX = -40; startY = 215; }

        return [
          ...prev,
          {
            id: `v_${Date.now()}_${Math.random()}`,
            lane,
            x: startX,
            y: startY,
            speed: 1.8 + Math.random() * 0.8,
            color
          }
        ];
      });
    }, 1800);

    return () => clearInterval(interval);
  }, [isPlaying, isGameOver]);

  // Main Simulation & State Machine Loop
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const loop = () => {
      const now = Date.now();
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      timerAccRef.current += dt;
      setTimerAcc(Math.floor(timerAccRef.current * 10) / 10);

      // Phase State Machine transitions
      setPhase(currentPhase => {
        if (emergencyActive) {
          return 'EMERGENCY_PREEMPT';
        }

        if (currentPhase === 'NS_GREEN' && timerAccRef.current >= nsGreenPreset) {
          timerAccRef.current = 0;
          return 'NS_YELLOW';
        }
        if (currentPhase === 'NS_YELLOW' && timerAccRef.current >= yellowPreset) {
          timerAccRef.current = 0;
          if (pedestrianWaiting) {
            setPedCountdown(pedPreset);
            return 'PED_CROSS';
          }
          return 'ALL_RED';
        }
        if (currentPhase === 'ALL_RED' && timerAccRef.current >= 1.2) {
          timerAccRef.current = 0;
          return 'EW_GREEN';
        }
        if (currentPhase === 'EW_GREEN' && timerAccRef.current >= ewGreenPreset) {
          timerAccRef.current = 0;
          return 'EW_YELLOW';
        }
        if (currentPhase === 'EW_YELLOW' && timerAccRef.current >= yellowPreset) {
          timerAccRef.current = 0;
          if (pedestrianWaiting) {
            setPedCountdown(pedPreset);
            return 'PED_CROSS';
          }
          return 'NS_GREEN';
        }
        if (currentPhase === 'PED_CROSS' && timerAccRef.current >= pedPreset) {
          timerAccRef.current = 0;
          setPedestrianWaiting(false);
          return 'NS_GREEN';
        }
        if (currentPhase === 'EMERGENCY_PREEMPT' && !emergencyActive) {
          timerAccRef.current = 0;
          return 'ALL_RED';
        }
        return currentPhase;
      });

      // Update Vehicle Movements
      setVehicles(prev => {
        let cleared = 0;
        const updated = prev.map(v => {
          let canGo = false;
          const stopLineNorth = 170;
          const stopLineSouth = 310;
          const stopLineWest = 170;
          const stopLineEast = 310;

          if (v.lane === 'north') {
            const atStop = v.y >= stopLineNorth - 20 && v.y <= stopLineNorth;
            const pastStop = v.y > stopLineNorth;
            if (pastStop || emergencyActive || phase === 'NS_GREEN') canGo = true;
            else if (!atStop) canGo = true;

            return canGo ? { ...v, y: v.y + v.speed * 1.5 } : v;
          }

          if (v.lane === 'south') {
            const atStop = v.y <= stopLineSouth + 20 && v.y >= stopLineSouth;
            const pastStop = v.y < stopLineSouth;
            if (pastStop || (emergencyActive && v.isEmergency) || phase === 'NS_GREEN') canGo = true;
            else if (!atStop) canGo = true;

            return canGo ? { ...v, y: v.y - v.speed * 1.5 } : v;
          }

          if (v.lane === 'west') {
            const atStop = v.x >= stopLineWest - 20 && v.x <= stopLineWest;
            const pastStop = v.x > stopLineWest;
            if (pastStop || phase === 'EW_GREEN') canGo = true;
            else if (!atStop) canGo = true;

            return canGo ? { ...v, x: v.x + v.speed * 1.5 } : v;
          }

          if (v.lane === 'east') {
            const atStop = v.x <= stopLineEast + 20 && v.x >= stopLineEast;
            const pastStop = v.x < stopLineEast;
            if (pastStop || phase === 'EW_GREEN') canGo = true;
            else if (!atStop) canGo = true;

            return canGo ? { ...v, x: v.x - v.speed * 1.5 } : v;
          }

          return v;
        }).filter(v => {
          const inBounds = v.x >= -60 && v.x <= 540 && v.y >= -60 && v.y <= 540;
          if (!inBounds) cleared += 1;
          return inBounds;
        });

        if (cleared > 0) {
          setCarsProcessed(c => {
            const next = c + cleared;
            setScore(s => s + cleared * 50);
            if (next >= currentLevelConfig.targetCars) {
              handleLevelComplete(next);
            }
            return next;
          });
        }

        return updated;
      });

      animFrameRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = Date.now();
    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, isGameOver, emergencyActive, pedestrianWaiting, nsGreenPreset, ewGreenPreset, phase]);

  const handleLevelComplete = async (totalCars: number) => {
    setIsGameOver(true);
    setIsPlaying(false);

    const calcStars = nearMisses === 0 ? 3 : nearMisses <= 2 ? 2 : 1;
    setStars(calcStars);

    const finalScore = score + 300 + calcStars * 100;
    const earnedXp = currentLevelConfig.baseXp + calcStars * 30;
    const earnedCoins = currentLevelConfig.baseCoins + calcStars * 15;

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } catch {}

    await recordPLCGameResult({
      gameId: 'traffic-quest',
      gameTitle: 'Traffic Quest',
      levelNumber: currentLevel,
      score: finalScore,
      maxScore: 1500,
      timeSeconds: 45,
      stars: calcStars,
      xpEarned: earnedXp,
      coinsEarned: earnedCoins,
      details: `Processed ${totalCars} cars across Level ${currentLevel} with ${calcStars} stars.`
    });
  };

  const handleNextLevel = () => {
    if (currentLevel < 4) {
      setCurrentLevel(l => l + 1);
      resetLevel();
    }
  };

  const resetLevel = () => {
    setIsPlaying(false);
    setIsGameOver(false);
    setScore(0);
    setCarsProcessed(0);
    setNearMisses(0);
    setVehicles([]);
    setEmergencyActive(false);
    setPedestrianWaiting(false);
    setPhase('NS_GREEN');
    timerAccRef.current = 0;
    setTimerAcc(0);
  };

  const triggerPedestrianCall = () => {
    setPedestrianWaiting(true);
    setScore(s => s + 20);
  };

  const triggerEmergencyVehicle = () => {
    setEmergencyActive(true);
    // Spawn emergency ambulance heading North from South lane
    setVehicles(prev => [
      ...prev,
      {
        id: `amb_${Date.now()}`,
        lane: 'south',
        x: 215,
        y: 520,
        speed: 3.4,
        isEmergency: true,
        color: '#ef4444'
      }
    ]);
    setTimeout(() => {
      setEmergencyActive(false);
    }, 7000);
  };

  const isNSGreen = phase === 'NS_GREEN' || phase === 'EMERGENCY_PREEMPT';
  const isNSYellow = phase === 'NS_YELLOW';
  const isNSRed = phase === 'EW_GREEN' || phase === 'EW_YELLOW' || phase === 'ALL_RED' || phase === 'PED_CROSS';

  const isEWGreen = phase === 'EW_GREEN';
  const isEWYellow = phase === 'EW_YELLOW';
  const isEWRed = phase === 'NS_GREEN' || phase === 'NS_YELLOW' || phase === 'ALL_RED' || phase === 'PED_CROSS' || phase === 'EMERGENCY_PREEMPT';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fadeIn">
      {/* Top Navigation & Status Bar */}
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
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                PLC Training Simulation
              </span>
              <span className="text-xs font-mono text-slate-400">
                Level {currentLevel} of 4
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
              <span>🚦 Traffic Quest</span>
              <span className="text-sm font-normal text-slate-400">• {currentLevelConfig.title}</span>
            </h1>
          </div>
        </div>

        {/* Action Header Stats */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono">CARS:</span>
            <strong className="text-cyan-400 font-black">{carsProcessed} / {currentLevelConfig.targetCars}</strong>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-mono">SCORE:</span>
            <strong className="text-amber-400 font-black">{score} pts</strong>
          </div>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {!isPlaying && !isGameOver ? (
            <button
              onClick={() => setIsPlaying(true)}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Run PLC Scan</span>
            </button>
          ) : (
            <button
              onClick={resetLevel}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Game Layout: Animated Viewport + Ladder Diagnostic Bench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Intersection Animation (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950 rounded-3xl border border-slate-800 p-4 relative overflow-hidden shadow-2xl flex flex-col items-center justify-center min-h-[500px]">
          {/* Emergency Alert Banner */}
          {emergencyActive && (
            <div className="absolute top-4 inset-x-4 z-20 p-2.5 rounded-xl bg-rose-950/90 border border-rose-500/80 text-rose-300 text-xs font-black flex items-center justify-center gap-2 shadow-lg animate-pulse">
              <ShieldAlert className="w-4 h-4 text-rose-400 animate-spin" />
              <span>EMERGENCY PREEMPTION ACTIVE: CORRIDOR FLUSHING</span>
            </div>
          )}

          {/* SVG Intersection Graphic */}
          <div className="relative w-[480px] h-[480px] bg-slate-900 rounded-2xl overflow-hidden shadow-inner border border-slate-800">
            {/* Roads */}
            <div className="absolute top-0 bottom-0 left-[190px] w-[100px] bg-slate-800 border-x-2 border-dashed border-slate-700/80" />
            <div className="absolute left-0 right-0 top-[190px] h-[100px] bg-slate-800 border-y-2 border-dashed border-slate-700/80" />

            {/* Crosswalk Zebra Lines */}
            <div className="absolute top-[165px] left-[190px] w-[100px] h-[15px] border-b-2 border-dashed border-yellow-300/40" />
            <div className="absolute top-[300px] left-[190px] w-[100px] h-[15px] border-t-2 border-dashed border-yellow-300/40" />
            <div className="absolute left-[165px] top-[190px] w-[15px] h-[100px] border-r-2 border-dashed border-yellow-300/40" />
            <div className="absolute left-[300px] top-[190px] w-[15px] h-[100px] border-l-2 border-dashed border-yellow-300/40" />

            {/* Traffic Signal Heads */}
            {/* North Signal (facing south) */}
            <div className="absolute top-[135px] left-[155px] p-1.5 bg-slate-950 rounded-lg border border-slate-700 shadow-md flex gap-1 z-10">
              <div className={`w-3.5 h-3.5 rounded-full ${isNSRed ? 'bg-rose-500 shadow-lg shadow-rose-500' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isNSYellow ? 'bg-amber-400 shadow-lg shadow-amber-400' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isNSGreen ? 'bg-emerald-400 shadow-lg shadow-emerald-400' : 'bg-slate-800'}`} />
            </div>

            {/* South Signal (facing north) */}
            <div className="absolute bottom-[135px] right-[155px] p-1.5 bg-slate-950 rounded-lg border border-slate-700 shadow-md flex gap-1 z-10">
              <div className={`w-3.5 h-3.5 rounded-full ${isNSGreen ? 'bg-emerald-400 shadow-lg shadow-emerald-400' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isNSYellow ? 'bg-amber-400 shadow-lg shadow-amber-400' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isNSRed ? 'bg-rose-500 shadow-lg shadow-rose-500' : 'bg-slate-800'}`} />
            </div>

            {/* West Signal */}
            <div className="absolute top-[135px] right-[155px] p-1.5 bg-slate-950 rounded-lg border border-slate-700 shadow-md flex flex-col gap-1 z-10">
              <div className={`w-3.5 h-3.5 rounded-full ${isEWRed ? 'bg-rose-500 shadow-lg shadow-rose-500' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isEWYellow ? 'bg-amber-400 shadow-lg shadow-amber-400' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isEWGreen ? 'bg-emerald-400 shadow-lg shadow-emerald-400' : 'bg-slate-800'}`} />
            </div>

            {/* East Signal */}
            <div className="absolute bottom-[135px] left-[155px] p-1.5 bg-slate-950 rounded-lg border border-slate-700 shadow-md flex flex-col gap-1 z-10">
              <div className={`w-3.5 h-3.5 rounded-full ${isEWGreen ? 'bg-emerald-400 shadow-lg shadow-emerald-400' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isEWYellow ? 'bg-amber-400 shadow-lg shadow-amber-400' : 'bg-slate-800'}`} />
              <div className={`w-3.5 h-3.5 rounded-full ${isEWRed ? 'bg-rose-500 shadow-lg shadow-rose-500' : 'bg-slate-800'}`} />
            </div>

            {/* Pedestrian Sign */}
            <div className="absolute top-4 left-4 p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2">
              <Users className={`w-4 h-4 ${pedestrianWaiting ? 'text-amber-400 animate-bounce' : 'text-slate-600'}`} />
              <span className="text-[10px] font-mono font-bold text-slate-300">
                {phase === 'PED_CROSS' ? `WALK (${Math.ceil(pedPreset - timerAcc)}s)` : pedestrianWaiting ? 'WAITING' : 'IDLE'}
              </span>
            </div>

            {/* Dynamic Moving Vehicles */}
            {vehicles.map(v => (
              <div
                key={v.id}
                className="absolute w-6 h-10 rounded-md shadow-lg transition-transform flex items-center justify-center text-[10px] font-black font-mono border border-white/20"
                style={{
                  backgroundColor: v.color,
                  left: `${v.x}px`,
                  top: `${v.y}px`,
                  transform: v.lane === 'east' || v.lane === 'west' ? 'rotate(90deg)' : 'none'
                }}
              >
                {v.isEmergency ? '🚨' : ''}
              </div>
            ))}
          </div>

          {/* Bottom Interactive Controls */}
          <div className="w-full mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            <button
              onClick={triggerPedestrianCall}
              disabled={!isPlaying || pedestrianWaiting}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                pedestrianWaiting
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{pedestrianWaiting ? 'Pedestrian Request Stored' : 'Press Crosswalk PB'}</span>
            </button>

            {currentLevel >= 4 && (
              <button
                onClick={triggerEmergencyVehicle}
                disabled={!isPlaying || emergencyActive}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Dispatch Ambulance (Preemption)</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: PLC Ladder Logic Diagnostic Workbench (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* PLC Rack Status Panel */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                <span>PLC CPU Diagnostic Rack (Slot 0)</span>
              </h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                isPlaying ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400'
              }`}>
                {isPlaying ? 'RUNNING (SCAN: 1.2ms)' : 'PROGRAM MODE'}
              </span>
            </div>

            {/* Phase Timer Indicator */}
            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">ACTIVE PHASE:</span>
                <span className="font-bold text-amber-400">{phase}</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400">TIMER ACCUMULATOR (T4:0):</span>
                <span className="font-bold text-cyan-400">{timerAcc.toFixed(1)}s / {isNSGreen ? nsGreenPreset : ewGreenPreset}s</span>
              </div>
            </div>
          </div>

          {/* Ladder Logic Rung Diagram Visualizer */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Live Ladder Logic Rungs (IEC 61131-3)
            </h4>

            {/* Rung 0: Green Timer */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 000: North-South Green Phase Timer</div>
              <div className="text-cyan-300 flex items-center gap-1.5 flex-wrap">
                <span className={isNSGreen ? 'text-emerald-400 font-bold' : 'text-slate-600'}>--[ NS_ACTIVE ]--</span>
                <span className={emergencyActive ? 'text-rose-400 font-bold' : 'text-slate-600'}>--[/ EMERG_STOP ]--</span>
                <span className="text-amber-400 font-bold">[ TON T4:0 PRE:{nsGreenPreset}s ACC:{isNSGreen ? timerAcc.toFixed(1) : '0.0'} ]</span>
              </div>
            </div>

            {/* Rung 1: Yellow Clearance */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 001: Safety Yellow Interlock Coil</div>
              <div className="text-cyan-300 flex items-center gap-1.5 flex-wrap">
                <span className={isNSYellow ? 'text-emerald-400 font-bold' : 'text-slate-600'}>--[ T4:0.DN ]--</span>
                <span className="text-yellow-400 font-bold">--( YELLOW_COIL O:0/1 )--</span>
              </div>
            </div>

            {/* Rung 2: Emergency Preemption */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 002: Siren Optical Receiver Override</div>
              <div className="text-rose-400 flex items-center gap-1.5 flex-wrap">
                <span className={emergencyActive ? 'text-rose-400 font-bold animate-pulse' : 'text-slate-600'}>--[ OPT_SIREN I:1/0 ]--</span>
                <span className="text-rose-400 font-bold">--( PREEMPT_LATCH B3:0 )--</span>
              </div>
            </div>
          </div>

          {/* Interactive Ladder Preset Adjustments */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Timer Presets Configuration (HMI)
            </h4>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>N/S Green Duration (T4:0.PRE)</span>
                  <span className="font-bold text-cyan-400">{nsGreenPreset} seconds</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="12"
                  value={nsGreenPreset}
                  onChange={e => setNsGreenPreset(parseInt(e.target.value, 10))}
                  disabled={isPlaying}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>E/W Green Duration (T4:1.PRE)</span>
                  <span className="font-bold text-teal-400">{ewGreenPreset} seconds</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="12"
                  value={ewGreenPreset}
                  onChange={e => setEwGreenPreset(parseInt(e.target.value, 10))}
                  disabled={isPlaying}
                  className="w-full accent-teal-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Level Completed Celebration Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-emerald-500/50 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto text-3xl">
              🚦
            </div>

            <h3 className="text-2xl font-black text-white">Level {currentLevel} Completed!</h3>
            <p className="text-xs text-slate-300">
              Outstanding signal sequencing. All vehicles cleared safely without collision or queue deadlocks.
            </p>

            {/* Stars */}
            <div className="flex justify-center gap-2 py-1">
              {[1, 2, 3].map(s => (
                <span key={s} className={`text-2xl ${s <= stars ? 'text-amber-400' : 'text-slate-700'}`}>
                  ★
                </span>
              ))}
            </div>

            {/* Rewards Card */}
            <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-slate-950 border border-slate-800 text-left">
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">XP Earned</div>
                <div className="text-base font-black text-cyan-400">+{currentLevelConfig.baseXp + stars * 30} XP</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 uppercase font-bold">Coins Earned</div>
                <div className="text-base font-black text-amber-400">+{currentLevelConfig.baseCoins + stars * 15} 🪙</div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={resetLevel}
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
