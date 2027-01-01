import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, AlertOctagon, Flame, Clock, Award, ChevronRight, CheckCircle2 } from 'lucide-react';

interface EmergencyExitGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

export const EmergencyExitGame: React.FC<EmergencyExitGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'completed' | 'timeout' | 'crashed'>('ready');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(35);
  const [score, setScore] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Car Physics
  const carState = useRef({
    x: 80,
    y: 300,
    angle: 0,
    speed: 0,
    steerAngle: 0,
    width: 38,
    length: 68
  });

  // Emergency Obstacle: Blocked Primary Exit at (x: 580, y: 300) with debris
  // Alternate Safe Exit at (x: 580, y: 80)
  const safeExit = { x: 580, y: 80 };

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const animFrameRef = useRef<number | null>(null);

  const resetGame = () => {
    carState.current = {
      x: 80,
      y: 300,
      angle: 0,
      speed: 0,
      steerAngle: 0,
      width: 38,
      length: 68
    };
    setSecondsRemaining(35);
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

  // Evacuation countdown
  useEffect(() => {
    if (gameState === 'playing') {
      const interval = setInterval(() => {
        setSecondsRemaining(s => {
          if (s <= 1) {
            clearInterval(interval);
            setGameState('timeout');
            return 0;
          }
          return s - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  // Main Canvas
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
        const maxSteer = 0.05;
        if (keys['arrowleft'] || keys['a']) car.steerAngle = -maxSteer;
        else if (keys['arrowright'] || keys['d']) car.steerAngle = maxSteer;
        else car.steerAngle = 0;

        const accel = 0.1;
        const friction = 0.94;
        const maxSpeed = 2.6;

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

        // Check if car hits blocked primary exit (x: 520-600, y: 240-340)
        if (car.x > 500 && car.y > 220) {
          setGameState('crashed');
        }

        // Check if reached alternate safe exit (x: 540-620, y: 40-120)
        if (car.x > 540 && car.y < 130) {
          finishGame();
        }

        // Walls
        if (car.x < 30 || car.x > canvas.width - 30 || car.y < 30 || car.y > canvas.height - 30) {
          setGameState('crashed');
        }
      }

      // --- DRAW SCENE ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dark asphalt with alarm red tint
      ctx.fillStyle = '#0f0505';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Flashing Emergency Beacon Light Bar
      ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(0, 0, canvas.width, 30);
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('🚨 CODE RED EVACUATION: SOUTH EXIT BLOCKED - PROCEED TO NORTH GATE 🚨', canvas.width / 2, 20);

      // Blocked South Exit (Hazard Red)
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fillRect(520, 240, 120, 100);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(520, 240, 120, 100);

      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('❌ SOUTH EXIT', 580, 280);
      ctx.fillText('BLOCKED BY SMOKE', 580, 300);

      // Alternate Safe North Exit (Emerald Green)
      ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
      ctx.fillRect(520, 50, 120, 90);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.strokeRect(520, 50, 120, 90);

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('✅ SAFE EXIT GATE', 580, 90);
      ctx.fillText('EVACUATION POINT', 580, 110);

      // Concrete Partition in middle forcing navigation
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(320, 120, 30, 200);

      // Player Vehicle
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(-car.length / 2, -car.width / 2, car.length, car.width, 7);
      ctx.fill();

      ctx.fillStyle = '#451a03';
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
    const elapsed = 35 - secondsRemaining;
    const timeScore = Math.max(0, secondsRemaining * 30);
    const finalScore = 400 + timeScore;
    setScore(finalScore);

    const starsEarned = elapsed <= 18 ? 3 : elapsed <= 26 ? 2 : 1;
    setStars(starsEarned);

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(300 * (starsEarned / 3));
      await recordGameResult({
        gameId: 'emergency-exit',
        gameTitle: 'Emergency Exit Challenge',
        score: finalScore,
        accuracy: 100,
        timeSeconds: elapsed,
        collisions: 0,
        stars: starsEarned,
        xpEarned,
        details: `Evacuated parking facility safely through North Gate with ${secondsRemaining}s to spare.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: 100, stars: starsEarned });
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
              <span>Emergency Exit Challenge</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-400 border border-rose-800">
                LEVEL 10
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              The primary South exit is blocked by dense smoke. Maneuver past central partitions to reach the North emergency gate!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="bg-rose-950/80 px-4 py-2 rounded-xl border border-rose-800 flex items-center gap-2 animate-pulse">
            <Flame className="w-4 h-4 text-rose-400" />
            <span className="text-rose-200">Countdown:</span>
            <span className="font-black text-lg text-white">{secondsRemaining}s</span>
          </div>
        </div>
      </div>

      {/* Viewport */}
      <div className="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={680}
          height={380}
          className="w-full h-auto block select-none"
        />

        {gameState === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-3 text-3xl">
              🔥
            </div>
            <h3 className="text-xl font-black text-white mb-2">Facility Evacuation Protocol</h3>
            <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
              Reach the green North Exit gate before the 35-second timer runs out. Steer clear of the blocked South corridor.
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-rose-500/25 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>COMMENCE RAPID EVACUATION</span>
            </button>
          </div>
        )}

        {gameState === 'timeout' && (
          <div className="absolute inset-0 bg-rose-950/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="text-xl font-black text-white mb-1">Evacuation Window Elapsed!</h3>
            <p className="text-xs text-rose-200 mb-5">Facility seal activated. You must exit within 35 seconds.</p>
            <button
              onClick={startGame}
              className="px-5 py-2.5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
            >
              RETRY EVACUATION
            </button>
          </div>
        )}

        {gameState === 'crashed' && (
          <div className="absolute inset-0 bg-rose-950/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="text-xl font-black text-white mb-1">Corridor Barrier Collision!</h3>
            <p className="text-xs text-rose-200 mb-5">Stay clear of the central concrete dividing wall.</p>
            <button
              onClick={startGame}
              className="px-5 py-2.5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
            >
              RETRY ESCAPE
            </button>
          </div>
        )}

        {gameState === 'completed' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3 text-3xl">
              🏅
            </div>
            <h3 className="text-xl font-black text-white mb-1">Safe Evacuation Confirmed!</h3>
            <p className="text-xs text-slate-300 mb-4">
              Cleared through North Gate with {secondsRemaining} seconds remaining.
            </p>

            <div className="flex gap-2 text-2xl mb-4">
              {[1, 2, 3].map(st => (
                <span key={st} className={st <= stars ? 'text-amber-400 drop-shadow' : 'text-slate-700'}>
                  ★
                </span>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={startGame}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                Replay Run
              </button>
              <button
                onClick={onBack}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs"
              >
                Back to Arena
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
