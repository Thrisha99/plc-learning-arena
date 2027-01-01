import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, ShieldAlert, Award, AlertTriangle, ChevronRight, Gauge, HeartPulse } from 'lucide-react';

interface CollisionAvoidanceGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

interface DynamicHazard {
  id: string;
  type: 'pedestrian' | 'backing_car' | 'shopping_cart';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

export const CollisionAvoidanceGame: React.FC<CollisionAvoidanceGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'completed' | 'collision'>('ready');
  const [riskScore, setRiskScore] = useState<number>(0); // 0 (safest) to 100
  const [closeCalls, setCloseCalls] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Vehicle
  const carState = useRef({
    x: 80,
    y: 200,
    angle: 0,
    speed: 0,
    steerAngle: 0,
    width: 38,
    length: 68
  });

  const hazardsRef = useRef<DynamicHazard[]>([
    { id: 'ped1', type: 'pedestrian', x: 260, y: 70, vx: 0, vy: 1.1, size: 10 },
    { id: 'cart1', type: 'shopping_cart', x: 420, y: 310, vx: -0.8, vy: -0.6, size: 12 },
    { id: 'car1', type: 'backing_car', x: 500, y: 110, vx: 0, vy: 0.9, size: 24 }
  ]);

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const animFrameRef = useRef<number | null>(null);

  const resetGame = () => {
    carState.current = {
      x: 80,
      y: 200,
      angle: 0,
      speed: 0,
      steerAngle: 0,
      width: 38,
      length: 68
    };
    hazardsRef.current = [
      { id: 'ped1', type: 'pedestrian', x: 260, y: 70, vx: 0, vy: 1.1, size: 10 },
      { id: 'cart1', type: 'shopping_cart', x: 420, y: 310, vx: -0.8, vy: -0.6, size: 12 },
      { id: 'car1', type: 'backing_car', x: 500, y: 110, vx: 0, vy: 0.9, size: 24 }
    ];
    setRiskScore(0);
    setCloseCalls(0);
    setElapsedTime(0);
    setScore(0);
    setStars(0);
    setHasSubmitted(false);
    setGameState('ready');
  };

  const startGame = () => {
    resetGame();
    setGameState('playing');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current[e.key.toLowerCase()] = true;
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

  useEffect(() => {
    if (gameState === 'playing') {
      const interval = setInterval(() => {
        setElapsedTime(t => t + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  // Main Canvas Loop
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
      const hazards = hazardsRef.current;

      if (gameState === 'playing') {
        const maxSteer = 0.048;
        if (keys['arrowleft'] || keys['a']) car.steerAngle = -maxSteer;
        else if (keys['arrowright'] || keys['d']) car.steerAngle = maxSteer;
        else car.steerAngle = 0;

        const accel = 0.09;
        const friction = 0.94;
        const maxSpeed = 2.4;

        if (keys['arrowup'] || keys['w']) car.speed = Math.min(maxSpeed, car.speed + accel);
        else if (keys['arrowdown'] || keys['s']) car.speed = Math.max(-maxSpeed * 0.7, car.speed - accel);
        else {
          car.speed *= friction;
          if (Math.abs(car.speed) < 0.02) car.speed = 0;
        }

        if (Math.abs(car.speed) > 0.01) {
          car.angle += car.steerAngle * (car.speed > 0 ? 1 : -1);
          car.x += Math.cos(car.angle) * car.speed;
          car.y += Math.sin(car.angle) * car.speed;
        }

        // Update hazards
        hazards.forEach(h => {
          h.x += h.vx;
          h.y += h.vy;

          // Bounce or reset
          if (h.type === 'pedestrian' && (h.y > 330 || h.y < 50)) h.vy = -h.vy;
          if (h.type === 'shopping_cart' && (h.x < 100 || h.x > 600 || h.y < 50 || h.y > 330)) {
            h.vx = -h.vx;
            h.vy = -h.vy;
          }
          if (h.type === 'backing_car' && (h.y > 240 || h.y < 90)) h.vy = -h.vy;

          // Proximity & Collision Check
          const dist = Math.hypot(car.x - h.x, car.y - h.y);
          if (dist < 28) {
            // Direct collision!
            setGameState('collision');
          } else if (dist < 55) {
            // Near miss / Close call
            setRiskScore(r => Math.min(100, r + 1));
            setCloseCalls(c => c + 1);
          }
        });

        // Destination safe zone reached (x > 620, y: 150-250)
        if (car.x > 610 && car.y > 140 && car.y < 260) {
          finishGame();
        }
      }

      // --- RENDER SCENE ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Asphalt
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Zebra Crosswalk (at x=260)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      for (let y = 60; y < 320; y += 22) {
        ctx.fillRect(245, y, 32, 12);
      }

      // Safe Arrival Zone (Green Target)
      ctx.fillStyle = 'rgba(34, 197, 94, 0.18)';
      ctx.fillRect(600, 140, 70, 100);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.strokeRect(600, 140, 70, 100);

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SAFE EXIT', 635, 195);

      // Render Hazards
      hazards.forEach(h => {
        if (h.type === 'pedestrian') {
          // Pedestrian: yellow circle + walking direction
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(h.x, h.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ca8a04';
          ctx.lineWidth = 2;
          ctx.stroke();
          // Warning pulse
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)';
          ctx.beginPath();
          ctx.arc(h.x, h.y, 18, 0, Math.PI * 2);
          ctx.stroke();
        } else if (h.type === 'shopping_cart') {
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(h.x - 8, h.y - 6, 16, 12);
          ctx.strokeStyle = '#f87171';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(h.x - 8, h.y - 6, 16, 12);
        } else if (h.type === 'backing_car') {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.roundRect(h.x - 18, h.y - 32, 36, 64, 5);
          ctx.fill();
          // Hazard blinkers
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(h.x - 14, h.y + 28, 3, 0, Math.PI * 2);
          ctx.arc(h.x + 14, h.y + 28, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Player Vehicle
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      // Body
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(-car.length / 2, -car.width / 2, car.length, car.width, 7);
      ctx.fill();

      // Cabin
      ctx.fillStyle = '#082f49';
      ctx.fillRect(-car.length / 4, -car.width / 2 + 4, car.length / 2, car.width - 8);

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState]);

  const finishGame = async () => {
    setGameState('completed');
    const safetyScore = Math.max(50, 100 - (riskScore * 0.5));
    const timeScore = Math.max(0, 600 - (elapsedTime * 15));
    const finalScore = Math.round(timeScore + (safetyScore * 10));
    setScore(finalScore);

    const starsEarned = safetyScore >= 90 && closeCalls <= 2 ? 3 : safetyScore >= 75 ? 2 : 1;
    setStars(starsEarned);

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(240 * (starsEarned / 3));
      await recordGameResult({
        gameId: 'collision-avoidance',
        gameTitle: 'Collision Avoidance Challenge',
        score: finalScore,
        accuracy: safetyScore,
        timeSeconds: elapsedTime,
        collisions: 0,
        stars: starsEarned,
        xpEarned,
        details: `Safely navigated past active pedestrians and reversing vehicles with 0 damage in ${elapsedTime}s.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: safetyScore, stars: starsEarned });
      }
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-2xl flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
          >
            ← Back to Arena
          </button>
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <span>Collision Avoidance Challenge</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-400 border border-rose-800">
                LEVEL 6
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Steer and brake around pedestrians on zebra crosswalks, runaway carts, and backing SUVs.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
            <HeartPulse className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-slate-400">Risk Meter:</span>
            <span className={`font-bold ${riskScore < 30 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {riskScore}%
            </span>
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={680}
          height={380}
          className="w-full h-auto block select-none"
        />

        {gameState === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-3 text-3xl">
              🛡️
            </div>
            <h3 className="text-xl font-black text-white mb-2">Zero-Collision Transit Challenge</h3>
            <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
              Navigate from left to right. Maintain safe following distances. Stop or steer clear whenever a hazard crosses your lane.
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-rose-500/25 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>COMMENCE TRANSIT</span>
            </button>
          </div>
        )}

        {gameState === 'collision' && (
          <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-3 text-3xl">
              ⚠️
            </div>
            <h3 className="text-xl font-black text-white mb-1">Impact Hazard Triggered!</h3>
            <p className="text-xs text-rose-200 mb-5">
              Contact made with a pedestrian, runaway cart, or reversing vehicle.
            </p>
            <button
              onClick={startGame}
              className="px-5 py-2.5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
            >
              RETRY DEFENSIVE RUN
            </button>
          </div>
        )}

        {gameState === 'completed' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3 text-3xl">
              🛡️
            </div>
            <h3 className="text-xl font-black text-white mb-1">Flawless Defensive Driving!</h3>
            <p className="text-xs text-slate-300 mb-4">Reached the safe exit with zero collisions recorded.</p>

            <div className="flex gap-2 text-2xl mb-4">
              {[1, 2, 3].map(st => (
                <span key={st} className={st <= stars ? 'text-amber-400 drop-shadow' : 'text-slate-700'}>
                  ★
                </span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 w-full max-w-sm mb-5 text-left">
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Risk Rating</div>
                <div className="text-base font-black text-emerald-400">{100 - riskScore}% Safe</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Time</div>
                <div className="text-base font-black text-cyan-400">{elapsedTime}s</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Score</div>
                <div className="text-base font-black text-amber-400">{score} pts</div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={startGame}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                Replay
              </button>
              <button
                onClick={onBack}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-xs"
              >
                <span>Continue</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
