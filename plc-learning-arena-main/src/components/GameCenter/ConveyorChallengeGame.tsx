import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  Play,
  RotateCcw,
  Zap,
  Package,
  Sliders,
  ChevronRight,
  Sparkles,
  AlertOctagon,
  Boxes,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ConveyorChallengeGameProps {
  onBackToHub: () => void;
}

interface ConveyorItem {
  id: string;
  type: 'standard' | 'metal' | 'fragile' | 'defective';
  x: number; // 0 to 520 px along belt
  isMetal: boolean;
  isDefective: boolean;
  weightKg: number;
  divertedTo?: 'binA' | 'binB' | 'rejected' | 'pallet' | null;
}

export const ConveyorChallengeGame: React.FC<ConveyorChallengeGameProps> = ({ onBackToHub }) => {
  const { recordPLCGameResult } = useAuth();

  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isJammed, setIsJammed] = useState<boolean>(false);
  const [stars, setStars] = useState<number>(0);

  // Conveyor VFD & Actuators
  const [beltSpeed, setBeltSpeed] = useState<number>(2.0); // px per frame
  const [diverter1Active, setDiverter1Active] = useState<boolean>(false); // routes to Bin A (metal)
  const [diverter2Active, setDiverter2Active] = useState<boolean>(false); // routes to Bin B (fragile)
  const [rejectCylinderFired, setRejectCylinderFired] = useState<boolean>(false);
  const [roboticArmState, setRoboticArmState] = useState<'idle' | 'picking' | 'placing'>('idle');
  const [palletStackCount, setPalletStackCount] = useState<number>(0);

  // Sensor Trigger Lights
  const [pe1Triggered, setPe1Triggered] = useState<boolean>(false); // x=100
  const [px1Triggered, setPx1Triggered] = useState<boolean>(false); // x=220
  const [bc1Triggered, setBc1Triggered] = useState<boolean>(false); // x=340

  // Scoring and counters
  const [itemsSorted, setItemsSorted] = useState<number>(0);
  const [errorsCount, setErrorsCount] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [items, setItems] = useState<ConveyorItem[]>([]);

  const animFrameRef = useRef<number | null>(null);
  const lastSpawnRef = useRef<number>(Date.now());

  const levelConfigs = [
    {
      level: 1,
      title: 'Batch Accumulator & Presence Sensor',
      desc: 'Count 10 consecutive boxes passing photoelectric sensor PE1. Program the counter rung (CTU) to verify presence without miss-counts.',
      targetItems: 10,
      baseXp: 250,
      baseCoins: 85
    },
    {
      level: 2,
      title: 'Inductive Metal Sorting Gate',
      desc: 'Inductive sensor PX1 detects ferromagnetic metal ingots. Actuate Pneumatic Diverter Gate 1 to steer all metal items into Bin A.',
      targetItems: 14,
      baseXp: 280,
      baseCoins: 100
    },
    {
      level: 3,
      title: 'Robotic Pick-and-Place Palletizer',
      desc: 'Finished units reach the end of the line. Synchronize the robotic vacuum gripper arm to pick up items and stack them onto the shipping pallet.',
      targetItems: 16,
      baseXp: 320,
      baseCoins: 115
    },
    {
      level: 4,
      title: 'High-Speed QC Jam & Defect Rejection',
      desc: 'Production line accelerated to high speed! Barcode scanner BC1 identifies defective parts. Fire the pneumatic air blast reject cylinder within the 250ms window!',
      targetItems: 20,
      baseXp: 400,
      baseCoins: 150
    }
  ];

  const currentConfig = levelConfigs[currentLevel - 1];

  // Spawn Items on Conveyor
  useEffect(() => {
    if (!isPlaying || isGameOver || isJammed) return;

    const spawnInterval = currentLevel === 4 ? 1400 : 2000;
    const interval = setInterval(() => {
      const types: ('standard' | 'metal' | 'fragile' | 'defective')[] =
        currentLevel === 1 ? ['standard']
        : currentLevel === 2 ? ['standard', 'metal', 'metal']
        : currentLevel === 3 ? ['standard', 'fragile', 'metal']
        : ['standard', 'defective', 'metal', 'defective'];

      const type = types[Math.floor(Math.random() * types.length)];
      setItems(prev => [
        ...prev,
        {
          id: `item_${Date.now()}_${Math.random()}`,
          type,
          x: -40,
          isMetal: type === 'metal',
          isDefective: type === 'defective',
          weightKg: type === 'metal' ? 8.5 : type === 'fragile' ? 1.2 : 4.0,
          divertedTo: null
        }
      ]);
    }, spawnInterval);

    return () => clearInterval(interval);
  }, [isPlaying, isGameOver, isJammed, currentLevel]);

  // Main Conveyor Simulation Loop
  useEffect(() => {
    if (!isPlaying || isGameOver || isJammed) return;

    const loop = () => {
      setItems(prev => {
        let sortedInFrame = 0;
        let errorsInFrame = 0;

        let hasPe1 = false;
        let hasPx1 = false;
        let hasBc1 = false;

        const updated = prev.map(item => {
          if (item.divertedTo) return item;

          const nextX = item.x + beltSpeed;

          // Sensor Zones
          if (nextX >= 90 && nextX <= 110) hasPe1 = true;
          if (nextX >= 210 && nextX <= 230 && item.isMetal) hasPx1 = true;
          if (nextX >= 330 && nextX <= 350) hasBc1 = true;

          // Diverter Gate 1 Action (at x=240, routes to Bin A)
          if (nextX >= 235 && nextX <= 255 && diverter1Active) {
            if (item.isMetal) {
              sortedInFrame += 1;
              setScore(s => s + 80);
            } else {
              errorsInFrame += 1;
            }
            return { ...item, x: nextX, divertedTo: 'binA' as const };
          }

          // Reject Cylinder Action (at x=360, rejects defective)
          if (nextX >= 350 && nextX <= 375 && rejectCylinderFired) {
            if (item.isDefective) {
              sortedInFrame += 1;
              setScore(s => s + 100);
            } else {
              errorsInFrame += 1;
            }
            return { ...item, x: nextX, divertedTo: 'rejected' as const };
          }

          // Robotic Arm Pick Zone (at x=460)
          if (nextX >= 455 && nextX <= 475) {
            if (roboticArmState === 'picking' && !item.isDefective) {
              sortedInFrame += 1;
              setPalletStackCount(p => p + 1);
              setScore(s => s + 70);
              return { ...item, x: nextX, divertedTo: 'pallet' as const };
            }
          }

          // Off-end of belt without diversion
          if (nextX > 500) {
            if (item.isDefective) {
              // Missed defective item
              errorsInFrame += 1;
            } else if (currentLevel === 1) {
              sortedInFrame += 1;
              setScore(s => s + 50);
            }
            return { ...item, x: nextX, divertedTo: 'pallet' as const };
          }

          return { ...item, x: nextX };
        }).filter(item => !item.divertedTo || item.x < 520);

        setPe1Triggered(hasPe1);
        setPx1Triggered(hasPx1);
        setBc1Triggered(hasBc1);

        if (sortedInFrame > 0) {
          setItemsSorted(curr => {
            const next = curr + sortedInFrame;
            if (next >= currentConfig.targetItems) {
              handleSuccess();
            }
            return next;
          });
        }

        if (errorsInFrame > 0) {
          setErrorsCount(e => {
            const next = e + errorsInFrame;
            if (next >= 4) {
              setIsJammed(true);
              setIsPlaying(false);
            }
            return next;
          });
        }

        return updated;
      });

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, isGameOver, isJammed, beltSpeed, diverter1Active, rejectCylinderFired, roboticArmState, currentConfig]);

  const handleSuccess = async () => {
    setIsGameOver(true);
    setIsPlaying(false);

    const calcStars = errorsCount === 0 ? 3 : errorsCount <= 2 ? 2 : 1;
    setStars(calcStars);

    const earnedXp = currentConfig.baseXp + calcStars * 40;
    const earnedCoins = currentConfig.baseCoins + calcStars * 20;

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } catch {}

    await recordPLCGameResult({
      gameId: 'conveyor-challenge',
      gameTitle: 'Conveyor Challenge',
      levelNumber: currentLevel,
      score: score + 600,
      maxScore: 2200,
      timeSeconds: 35,
      stars: calcStars,
      xpEarned: earnedXp,
      coinsEarned: earnedCoins,
      details: `Completed Conveyor Level ${currentLevel} with ${calcStars} stars and zero mechanical jams.`
    });
  };

  const resetGame = () => {
    setIsPlaying(false);
    setIsGameOver(false);
    setIsJammed(false);
    setItems([]);
    setItemsSorted(0);
    setErrorsCount(0);
    setScore(0);
    setDiverter1Active(false);
    setDiverter2Active(false);
    setRejectCylinderFired(false);
    setRoboticArmState('idle');
    setPalletStackCount(0);
  };

  const handleNextLevel = () => {
    if (currentLevel < 4) {
      setCurrentLevel(l => l + 1);
      resetGame();
    }
  };

  const triggerRobotPick = () => {
    setRoboticArmState('picking');
    setTimeout(() => {
      setRoboticArmState('placing');
      setTimeout(() => setRoboticArmState('idle'), 600);
    }, 500);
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
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Factory Automation Lab
              </span>
              <span className="text-xs font-mono text-slate-400">
                Level {currentLevel} of 4
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 mt-0.5">
              <span>📦 Conveyor Challenge</span>
              <span className="text-sm font-normal text-slate-400">• {currentConfig.title}</span>
            </h1>
          </div>
        </div>

        {/* Action Header Stats */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">SORTED:</span>
            <strong className="text-emerald-400 font-black">{itemsSorted} / {currentConfig.targetItems}</strong>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">FAULTS:</span>
            <strong className={`${errorsCount > 0 ? 'text-rose-400' : 'text-slate-400'} font-black`}>
              {errorsCount} / 4
            </strong>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">SCORE:</span>
            <strong className="text-amber-400 font-black">{score} pts</strong>
          </div>

          {!isPlaying && !isGameOver && !isJammed ? (
            <button
              onClick={() => setIsPlaying(true)}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start Line</span>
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

      {/* Main Assembly Conveyor Viewport + Ladder Diagnostic Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Conveyor Graphic (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-950 rounded-3xl border border-slate-800 p-6 relative overflow-hidden shadow-2xl flex flex-col items-center justify-center min-h-[520px]">
          {/* Conveyor Main Track */}
          <div className="w-full max-w-xl relative py-12">
            {/* Belt Base */}
            <div className="relative h-28 bg-slate-900 rounded-2xl border-4 border-slate-700 shadow-inner flex items-center overflow-hidden">
              {/* Animated Belt Tread Marks */}
              <div
                className="absolute inset-0 bg-repeat-x opacity-40 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(circle, #334155 2px, transparent 2px)',
                  backgroundSize: '16px 16px',
                  transform: isPlaying ? 'translateX(-8px)' : 'none'
                }}
              />

              {/* Sensor Stations Overlay */}
              {/* Sensor PE1 (x=100) */}
              <div className="absolute left-[100px] -top-3 bottom-0 flex flex-col items-center justify-between pointer-events-none z-10">
                <div className={`w-3.5 h-3.5 rounded-full border border-white/40 ${pe1Triggered ? 'bg-rose-500 shadow-lg shadow-rose-500' : 'bg-slate-700'}`} />
                <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-950 px-1 rounded">PE1</span>
              </div>

              {/* Sensor PX1 Inductive (x=220) */}
              <div className="absolute left-[220px] -top-3 bottom-0 flex flex-col items-center justify-between pointer-events-none z-10">
                <div className={`w-3.5 h-3.5 rounded-full border border-white/40 ${px1Triggered ? 'bg-amber-400 shadow-lg shadow-amber-400' : 'bg-slate-700'}`} />
                <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-950 px-1 rounded">PX1</span>
              </div>

              {/* Sensor BC1 Barcode Scanner (x=340) */}
              <div className="absolute left-[340px] -top-3 bottom-0 flex flex-col items-center justify-between pointer-events-none z-10">
                <div className={`w-3.5 h-3.5 rounded-full border border-white/40 ${bc1Triggered ? 'bg-cyan-400 shadow-lg shadow-cyan-400' : 'bg-slate-700'}`} />
                <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-950 px-1 rounded">BC1</span>
              </div>

              {/* Diverter Gate 1 (at x=240) */}
              <div
                className={`absolute left-[240px] w-2 h-14 bg-amber-400 rounded transition-transform origin-top z-10 ${
                  diverter1Active ? 'rotate-45' : 'rotate-0'
                }`}
              />

              {/* Reject Ejector Piston (at x=360) */}
              <div
                className={`absolute left-[360px] top-2 w-3 h-8 bg-rose-500 rounded transition-all z-10 ${
                  rejectCylinderFired ? 'translate-y-8 bg-rose-400 shadow-lg shadow-rose-500' : ''
                }`}
              />

              {/* Moving Packages */}
              {items.map(item => (
                <div
                  key={item.id}
                  className={`absolute w-9 h-9 rounded-lg border flex items-center justify-center text-xs font-black transition-transform shadow-md ${
                    item.type === 'metal'
                      ? 'bg-slate-400 border-slate-300 text-slate-900'
                      : item.type === 'fragile'
                      ? 'bg-sky-400/80 border-sky-200 text-slate-950'
                      : item.type === 'defective'
                      ? 'bg-rose-600 border-rose-300 text-white animate-pulse'
                      : 'bg-amber-600 border-amber-400 text-amber-950'
                  }`}
                  style={{
                    left: `${item.x}px`,
                    transform: item.divertedTo === 'binA' ? 'translateY(40px)' : item.divertedTo === 'rejected' ? 'translateY(-40px)' : 'none'
                  }}
                >
                  {item.type === 'metal' ? '🔩' : item.type === 'fragile' ? '🍸' : item.type === 'defective' ? '⚠️' : '📦'}
                </div>
              ))}
            </div>

            {/* Sorting Bins & Pallet Area */}
            <div className="flex items-center justify-between mt-4 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <span className="text-slate-400 text-[10px]">BIN A (METAL)</span>
                <div className="font-bold text-amber-400">{diverter1Active ? 'GATE OPEN' : 'CLOSED'}</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <span className="text-slate-400 text-[10px]">REJECT CHUTE</span>
                <div className="font-bold text-rose-400">{rejectCylinderFired ? 'BLAST' : 'READY'}</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                <span className="text-slate-400 text-[10px]">PALLET STACK</span>
                <div className="font-bold text-emerald-400">{palletStackCount} units</div>
              </div>
            </div>
          </div>

          {/* Interactive Actuator Controls */}
          <div className="w-full mt-4 pt-4 border-t border-slate-800 flex items-center justify-between gap-3 flex-wrap">
            {/* Toggle Diverter 1 */}
            <button
              onClick={() => setDiverter1Active(!diverter1Active)}
              disabled={!isPlaying}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                diverter1Active
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500 shadow-md'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <span>Diverter 1 (Metal Gate: {diverter1Active ? 'OPEN' : 'CLOSE'})</span>
            </button>

            {/* Fire Reject Cylinder */}
            {currentLevel >= 4 && (
              <button
                onClick={() => {
                  setRejectCylinderFired(true);
                  setTimeout(() => setRejectCylinderFired(false), 300);
                }}
                disabled={!isPlaying}
                className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold transition-all cursor-pointer active:scale-95"
              >
                <span>Pneumatic Ejector Blast (250ms)</span>
              </button>
            )}

            {/* Robotic Arm Pick */}
            {currentLevel >= 3 && (
              <button
                onClick={triggerRobotPick}
                disabled={!isPlaying || roboticArmState !== 'idle'}
                className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all cursor-pointer"
              >
                <span>Robot Vacuum Pick & Place ({roboticArmState})</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: PLC Ladder Logic Diagnostics (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Belt Speed Control */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2 mb-3">
              <Sliders className="w-4 h-4" />
              <span>VFD Conveyor Inverter (Drive 1)</span>
            </h3>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Belt Velocity (Hz / RPM)</span>
                <span className="font-bold text-emerald-400">{(beltSpeed * 15).toFixed(0)} Hz</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="4.0"
                step="0.5"
                value={beltSpeed}
                onChange={e => setBeltSpeed(parseFloat(e.target.value))}
                disabled={isPlaying}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Live Ladder Rungs */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Ladder Logic Rungs (IEC 61131-3)
            </h4>

            {/* Rung 0: Part Counter */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 000: Photoelectric Batch Up-Counter</div>
              <div className="text-cyan-300 flex items-center gap-1.5 flex-wrap">
                <span className={pe1Triggered ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                  --[ PE1_EYE I:0/0 ]--
                </span>
                <span className="text-amber-400 font-bold">
                  [ CTU C5:0 PRE:{currentConfig.targetItems} ACC:{itemsSorted} ]
                </span>
              </div>
            </div>

            {/* Rung 1: Metal Sorting */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 001: Inductive Prox Solenoid Actuation</div>
              <div className="text-amber-300 flex items-center gap-1.5 flex-wrap">
                <span className={px1Triggered ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                  --[ PX1_PROX I:0/1 ]--
                </span>
                <span className={diverter1Active ? 'text-amber-400 font-bold' : 'text-slate-600'}>
                  --( DIVERTER_1_SOL O:0/3 )--
                </span>
              </div>
            </div>

            {/* Rung 2: High Speed Defect Ejection */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs space-y-1">
              <div className="text-[10px] text-slate-500 font-sans">Rung 002: Barcode Quality Rejection Pulse</div>
              <div className="text-rose-400 flex items-center gap-1.5 flex-wrap">
                <span className={bc1Triggered ? 'text-rose-400 font-bold' : 'text-slate-600'}>
                  --[ BC1_DEFECT I:0/2 ]--
                </span>
                <span className={rejectCylinderFired ? 'text-rose-400 font-bold' : 'text-slate-600'}>
                  --( EJECTOR_PULSE O:0/4 )--
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Production Jam Modal */}
      {isJammed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-rose-500 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center mx-auto text-3xl">
              ⚠️
            </div>
            <h3 className="text-2xl font-black text-white">Production Line Jammed!</h3>
            <p className="text-xs text-rose-300">
              Multiple sorting errors or unsorted defective rejects backed up the conveyor belt. Clear the jam and restart.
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

      {/* Level Complete Modal */}
      {isGameOver && !isJammed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border-2 border-emerald-500 p-6 text-center shadow-2xl space-y-4 animate-scaleUp">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto text-3xl">
              📦
            </div>
            <h3 className="text-2xl font-black text-white">Level {currentLevel} Completed!</h3>
            <p className="text-xs text-slate-300">
              High-speed packaging line target fulfilled with high sorting precision and zero product damage.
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
                <div className="text-base font-black text-cyan-400">+{currentConfig.baseXp + stars * 40} XP</div>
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
