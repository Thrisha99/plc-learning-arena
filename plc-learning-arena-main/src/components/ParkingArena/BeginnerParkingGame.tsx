import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Award, CheckCircle2, ChevronRight, Gauge, Clock, ShieldCheck, Zap } from 'lucide-react';

interface BeginnerParkingGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

export const BeginnerParkingGame: React.FC<BeginnerParkingGameProps> = ({ onBack, onGameComplete }) => {
  const { user, recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Vehicle & Simulation State
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'completed' | 'crashed'>('ready');
  const [score, setScore] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [gear, setGear] = useState<'D' | 'R'>('D');
  const [alignmentScore, setAlignmentScore] = useState<number>(0);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Car Physics Refs (mutable for 60fps loop)
  const carState = useRef({
    x: 80,
    y: 280,
    angle: 0, // radians
    speed: 0,
    steerAngle: 0,
    width: 38,
    length: 68
  });

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const timerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Target Slot Specs
  const targetSlot = {
    x: 480,
    y: 110,
    width: 52,
    length: 90,
    angle: 0 // straight vertical slot
  };

  // Static parked cars
  const obstacleCars = [
    { x: 380, y: 110, width: 44, length: 80, color: '#475569' },
    { x: 580, y: 110, width: 44, length: 80, color: '#334155' },
    { x: 260, y: 110, width: 44, length: 80, color: '#64748b' }
  ];

  // Reset Game
  const resetGame = () => {
    carState.current = {
      x: 90,
      y: 300,
      angle: 0,
      speed: 0,
      steerAngle: 0,
      width: 38,
      length: 68
    };
    setGear('D');
    setScore(0);
    setAccuracy(0);
    setElapsedTime(0);
    setStars(0);
    setAlignmentScore(0);
    setHasSubmitted(false);
    setGameState('ready');
  };

  // Start Simulation
  const startGame = () => {
    resetGame();
    setGameState('playing');
  };

  // Keyboard Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
      if (e.key === ' ' || e.key.toLowerCase() === 'r') {
        setGear(prev => (prev === 'D' ? 'R' : 'D'));
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Timer Tick
  useEffect(() => {
    if (gameState === 'playing') {
      const interval = window.setInterval(() => {
        setElapsedTime(t => t + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  // Main Canvas Render & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

    const render = () => {
      if (!running) return;

      const keys = keysPressed.current;
      const car = carState.current;

      if (gameState === 'playing') {
        // Steering
        const maxSteer = 0.045;
        if (keys['arrowleft'] || keys['a']) {
          car.steerAngle = -maxSteer;
        } else if (keys['arrowright'] || keys['d']) {
          car.steerAngle = maxSteer;
        } else {
          car.steerAngle = 0;
        }

        // Throttle & Brake
        const accel = 0.08;
        const friction = 0.94;
        const maxSpeed = 2.4;

        if (keys['arrowup'] || keys['w']) {
          if (gear === 'D') {
            car.speed = Math.min(maxSpeed, car.speed + accel);
          } else {
            car.speed = Math.max(-maxSpeed * 0.7, car.speed - accel);
          }
        } else if (keys['arrowdown'] || keys['s']) {
          // Braking
          if (gear === 'D') {
            car.speed = Math.max(0, car.speed - accel * 1.5);
          } else {
            car.speed = Math.min(0, car.speed + accel * 1.5);
          }
        } else {
          car.speed *= friction;
          if (Math.abs(car.speed) < 0.02) car.speed = 0;
        }

        // Apply movement
        if (Math.abs(car.speed) > 0.01) {
          car.angle += car.steerAngle * (car.speed > 0 ? 1 : -1);
          car.x += Math.cos(car.angle) * car.speed;
          car.y += Math.sin(car.angle) * car.speed;
        }

        // Bound checking
        if (car.x < 30 || car.x > canvas.width - 30 || car.y < 30 || car.y > canvas.height - 30) {
          setGameState('crashed');
        }

        // Check proximity to target bay
        const dx = car.x - targetSlot.x;
        const dy = car.y - targetSlot.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angleDiff = Math.abs((car.angle % (Math.PI * 2)) - targetSlot.angle);

        // Calculate Alignment Score (0 - 100%)
        let curAccuracy = 0;
        if (dist < 80) {
          const posScore = Math.max(0, 100 - (dist * 1.4));
          const angScore = Math.max(0, 100 - (angleDiff * 45));
          curAccuracy = Math.round((posScore * 0.7) + (angScore * 0.3));
        }
        setAlignmentScore(Math.min(100, Math.max(0, curAccuracy)));

        // Parking Condition: Speed is near zero and accuracy > 85% inside bay
        if (dist < 22 && Math.abs(car.speed) < 0.05 && curAccuracy >= 82) {
          // Successfully parked!
          finishGame(curAccuracy);
        }
      }

      // --- DRAW SCENE ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Asphalt Background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid lane markings
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }

      // Driving Lane Guides
      ctx.strokeStyle = '#334155';
      ctx.setLineDash([12, 12]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, 240);
      ctx.lineTo(600, 240);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Parking Bays Striping
      const bays = [
        { x: 160, y: 110 },
        { x: 260, y: 110 },
        { x: 380, y: 110 },
        { x: 480, y: 110, isTarget: true },
        { x: 580, y: 110 }
      ];

      bays.forEach((bay, index) => {
        const isTarget = bay.isTarget;
        ctx.strokeStyle = isTarget ? '#22c55e' : '#475569';
        ctx.lineWidth = isTarget ? 3 : 2;

        if (isTarget) {
          // Target Glow
          ctx.fillStyle = 'rgba(34, 197, 94, 0.12)';
          ctx.fillRect(bay.x - 26, bay.y - 45, 52, 90);
        }

        // Draw U-shape slot
        ctx.beginPath();
        ctx.moveTo(bay.x - 26, bay.y + 45);
        ctx.lineTo(bay.x - 26, bay.y - 45);
        ctx.lineTo(bay.x + 26, bay.y - 45);
        ctx.lineTo(bay.x + 26, bay.y + 45);
        ctx.stroke();

        // Label
        ctx.fillStyle = isTarget ? '#4ade80' : '#64748b';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isTarget ? 'TARGET #P-04' : `BAY #${index + 1}`, bay.x, bay.y - 50);
      });

      // 3. Obstacle Parked Cars
      obstacleCars.forEach(obs => {
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.fillStyle = obs.color;
        ctx.beginPath();
        ctx.roundRect(-obs.width / 2, -obs.length / 2, obs.width, obs.length, 6);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Windshields
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-obs.width / 2 + 4, -obs.length / 2 + 12, obs.width - 8, 14);
        ctx.fillRect(-obs.width / 2 + 4, obs.length / 2 - 20, obs.width - 8, 10);
        ctx.restore();
      });

      // 4. Player Vehicle
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      // Headlight Beams
      if (gear === 'D') {
        const grad = ctx.createLinearGradient(0, 0, 100, 0);
        grad.addColorStop(0, 'rgba(6, 182, 212, 0.35)');
        grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(car.length / 2, -14);
        ctx.lineTo(car.length / 2 + 80, -35);
        ctx.lineTo(car.length / 2 + 80, 35);
        ctx.lineTo(car.length / 2, 14);
        ctx.closePath();
        ctx.fill();
      } else {
        // Reverse white lights
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(-car.length / 2 - 4, -12, 4, 0, Math.PI * 2);
        ctx.arc(-car.length / 2 - 4, 12, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Car Body
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(-car.length / 2, -car.width / 2, car.length, car.width, 7);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Cabin & Windows
      ctx.fillStyle = '#082f49';
      ctx.fillRect(-car.length / 4, -car.width / 2 + 4, car.length / 2, car.width - 8);

      // Wheels
      ctx.fillStyle = '#0f172a';
      const wheelW = 12;
      const wheelH = 5;
      // Front wheels turn with steer angle
      ctx.save();
      ctx.translate(car.length / 3, -car.width / 2);
      ctx.rotate(car.steerAngle * 4);
      ctx.fillRect(-wheelW / 2, -wheelH / 2, wheelW, wheelH);
      ctx.restore();

      ctx.save();
      ctx.translate(car.length / 3, car.width / 2);
      ctx.rotate(car.steerAngle * 4);
      ctx.fillRect(-wheelW / 2, -wheelH / 2, wheelW, wheelH);
      ctx.restore();

      // Rear wheels fixed
      ctx.fillRect(-car.length / 3 - wheelW / 2, -car.width / 2 - wheelH / 2, wheelW, wheelH);
      ctx.fillRect(-car.length / 3 - wheelW / 2, car.width / 2 - wheelH / 2, wheelW, wheelH);

      // Center roof dot
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState, gear]);

  // Finish Game Computation
  const finishGame = async (finalAccuracy: number) => {
    setGameState('completed');
    const timeBonus = Math.max(0, 500 - (elapsedTime * 12));
    const accBonus = finalAccuracy * 5;
    const finalScore = Math.round(timeBonus + accBonus);
    setScore(finalScore);
    setAccuracy(finalAccuracy);

    let earnedStars = 1;
    if (finalAccuracy >= 94 && elapsedTime <= 30) earnedStars = 3;
    else if (finalAccuracy >= 85) earnedStars = 2;
    setStars(earnedStars);

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(120 * (earnedStars / 3));
      await recordGameResult({
        gameId: 'beginner-parking',
        gameTitle: 'Beginner Parking Challenge',
        score: finalScore,
        accuracy: finalAccuracy,
        timeSeconds: elapsedTime,
        collisions: 0,
        stars: earnedStars,
        xpEarned,
        details: `Docked in Slot #P-04 with ${finalAccuracy}% alignment precision in ${elapsedTime}s.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: finalAccuracy, stars: earnedStars });
      }
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Top Banner Navigation */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition-colors"
          >
            ← Back to Arena
          </button>
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <span>Beginner Parking Challenge</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                LEVEL 1
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Steer smoothly, align with the green target bay (P-04), and come to a complete stop.
            </p>
          </div>
        </div>

        {/* Live Status Gauges */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Time:</span>
            <span className="font-bold text-white">{elapsedTime}s</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <Gauge className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Alignment:</span>
            <span className={`font-bold ${alignmentScore >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {alignmentScore}%
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="text-slate-400">Gear:</span>
            <span className={`font-black px-1.5 py-0.5 rounded ${gear === 'D' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-rose-950 text-rose-400 border border-rose-800'}`}>
              {gear}
            </span>
          </div>
        </div>
      </div>

      {/* Main Simulation Viewport */}
      <div className="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={720}
          height={380}
          className="w-full h-auto block select-none"
        />

        {/* Start Overlay */}
        {gameState === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center mb-4 text-3xl">
              🚗
            </div>
            <h3 className="text-xl font-black text-white mb-2">Beginner Slot Docking</h3>
            <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
              Use <strong className="text-cyan-400">W/A/S/D</strong> or <strong className="text-cyan-400">Arrow Keys</strong> to drive. Press <strong className="text-cyan-400">R</strong> or <strong className="text-cyan-400">Spacebar</strong> to shift between Drive (D) and Reverse (R).
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>START CHALLENGE</span>
            </button>
          </div>
        )}

        {/* Crash Overlay */}
        {gameState === 'crashed' && (
          <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-3 text-3xl">
              💥
            </div>
            <h3 className="text-xl font-black text-white mb-1">Out of Bounds!</h3>
            <p className="text-xs text-rose-200 mb-5">
              The vehicle struck the barrier perimeter. Keep inside the designated driving lanes.
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs shadow-lg transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>TRY AGAIN</span>
            </button>
          </div>
        )}

        {/* Completion Modal */}
        {gameState === 'completed' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>
            <h3 className="text-xl font-black text-white mb-1">Flawless Parking!</h3>
            <p className="text-xs text-slate-300 mb-4">
              You docked cleanly inside Target Slot #P-04 with zero scratches.
            </p>

            {/* Stars */}
            <div className="flex gap-2 text-2xl mb-4">
              {[1, 2, 3].map(st => (
                <span key={st} className={st <= stars ? 'text-amber-400 drop-shadow' : 'text-slate-700'}>
                  ★
                </span>
              ))}
            </div>

            {/* Stats Breakdown */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-sm mb-5 text-left">
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Accuracy</div>
                <div className="text-base font-black text-emerald-400">{accuracy}%</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Time Taken</div>
                <div className="text-base font-black text-cyan-400">{elapsedTime}s</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Score / XP</div>
                <div className="text-base font-black text-amber-400">{score} pts</div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={startGame}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
              >
                Replay Challenge
              </button>
              <button
                onClick={onBack}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition-colors"
              >
                <span>Continue in Arena</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* On-Screen Mobile / Tablet Driving Controls */}
      <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">Controls:</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-mono">W / ↑ Accel</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-mono">S / ↓ Brake</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-mono">A/D / ←→ Steer</span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-mono">Space / R Shift Gear</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setGear(g => (g === 'D' ? 'R' : 'D'))}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
              gear === 'D'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-rose-500 text-slate-950 shadow-md shadow-rose-500/20'
            }`}
          >
            TOGGLE GEAR: {gear}
          </button>
          <button
            onClick={resetGame}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Position</span>
          </button>
        </div>
      </div>
    </div>
  );
};
