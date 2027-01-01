import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Clock, Compass, ChevronRight, CheckCircle2, Milestone } from 'lucide-react';

interface ParkingLotNavigationGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

export const ParkingLotNavigationGame: React.FC<ParkingLotNavigationGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'completed' | 'crashed'>('ready');
  const [turnsCount, setTurnsCount] = useState<number>(0);
  const [optimalTurns] = useState<number>(4); // benchmark
  const [distanceTraveled, setDistanceTraveled] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Track turns by steering angle changes
  const prevHeadingRef = useRef<number>(0);

  // Car Physics
  const carState = useRef({
    x: 60,
    y: 320,
    angle: 0,
    speed: 0,
    steerAngle: 0,
    width: 38,
    length: 68
  });

  // Destination slot
  const destination = { x: 580, y: 70 };

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const animFrameRef = useRef<number | null>(null);

  const resetGame = () => {
    carState.current = {
      x: 60,
      y: 320,
      angle: 0,
      speed: 0,
      steerAngle: 0,
      width: 38,
      length: 68
    };
    prevHeadingRef.current = 0;
    setTurnsCount(0);
    setDistanceTraveled(0);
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

  // Main Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;

    // Obstacle blocks creating aisles/maze
    const islands = [
      { x: 140, y: 120, w: 90, h: 160 },
      { x: 300, y: 80, w: 90, h: 160 },
      { x: 460, y: 140, w: 90, h: 160 }
    ];

    const render = () => {
      if (!running) return;

      const keys = keysPressed.current;
      const car = carState.current;

      if (gameState === 'playing') {
        const maxSteer = 0.048;
        if (keys['arrowleft'] || keys['a']) car.steerAngle = -maxSteer;
        else if (keys['arrowright'] || keys['d']) car.steerAngle = maxSteer;
        else car.steerAngle = 0;

        const accel = 0.08;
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
          const dx = Math.cos(car.angle) * car.speed;
          const dy = Math.sin(car.angle) * car.speed;
          car.x += dx;
          car.y += dy;
          setDistanceTraveled(d => d + Math.hypot(dx, dy));

          // Check if substantial turn made (> 45 deg)
          const angleDiff = Math.abs(car.angle - prevHeadingRef.current);
          if (angleDiff > Math.PI / 3) {
            setTurnsCount(t => t + 1);
            prevHeadingRef.current = car.angle;
          }
        }

        // Island Collision
        islands.forEach(isl => {
          if (
            car.x > isl.x - 20 &&
            car.x < isl.x + isl.w + 20 &&
            car.y > isl.y - 20 &&
            car.y < isl.y + isl.h + 20
          ) {
            setGameState('crashed');
          }
        });

        // Destination Check
        const distToDest = Math.hypot(car.x - destination.x, car.y - destination.y);
        if (distToDest < 30 && Math.abs(car.speed) < 0.05) {
          finishGame();
        }

        // Wall collision
        if (car.x < 25 || car.x > canvas.width - 25 || car.y < 25 || car.y > canvas.height - 25) {
          setGameState('crashed');
        }
      }

      // --- DRAW SCENE ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Parking Lot Concrete Islands
      islands.forEach(isl => {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(isl.x, isl.y, isl.w, isl.h);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(isl.x, isl.y, isl.w, isl.h);

        // Parking bays striped inside island
        ctx.strokeStyle = '#475569';
        ctx.setLineDash([4, 4]);
        for (let y = isl.y + 20; y < isl.y + isl.h; y += 35) {
          ctx.beginPath();
          ctx.moveTo(isl.x, y);
          ctx.lineTo(isl.x + isl.w, y);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      });

      // Target Spot
      ctx.fillStyle = 'rgba(34, 197, 94, 0.2)';
      ctx.fillRect(destination.x - 25, destination.y - 35, 50, 70);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.strokeRect(destination.x - 25, destination.y - 35, 50, 70);

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TARGET BAY', destination.x, destination.y - 42);

      // Player Vehicle
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.roundRect(-car.length / 2, -car.width / 2, car.length, car.width, 7);
      ctx.fill();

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
    const turnEfficiency = Math.max(50, Math.min(100, Math.round((optimalTurns / Math.max(optimalTurns, turnsCount)) * 100)));
    const timeScore = Math.max(0, 600 - (elapsedTime * 12));
    const finalScore = Math.round(timeScore + (turnEfficiency * 10));
    setScore(finalScore);

    const starsEarned = turnEfficiency >= 85 && elapsedTime <= 35 ? 3 : turnEfficiency >= 70 ? 2 : 1;
    setStars(starsEarned);

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(200 * (starsEarned / 3));
      await recordGameResult({
        gameId: 'parking-lot-navigation',
        gameTitle: 'Parking Lot Navigation Game',
        score: finalScore,
        accuracy: turnEfficiency,
        timeSeconds: elapsedTime,
        collisions: 0,
        stars: starsEarned,
        xpEarned,
        details: `Reached target in ${turnsCount} turns (${turnEfficiency}% path efficiency).`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: turnEfficiency, stars: starsEarned });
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
              <span>Parking Lot Navigation Game</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-400 border border-blue-800">
                LEVEL 7
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Navigate through the parking lot aisles to reach the target bay. Minimize steering turns and select the shortest corridor.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
            <span className="text-slate-400">Turns Count:</span>
            <span className="font-bold text-cyan-400">{turnsCount} (Goal: ≤ 4)</span>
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
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center mb-3 text-3xl">
              🧭
            </div>
            <h3 className="text-xl font-black text-white mb-2">Shortest Path Challenge</h3>
            <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
              Find the most direct aisle corridor to the upper right target slot without circling unnecessary blocks.
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-blue-500/25 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>START CORRIDOR RUN</span>
            </button>
          </div>
        )}

        {gameState === 'crashed' && (
          <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="text-xl font-black text-white mb-1">Curb Island Impact!</h3>
            <button
              onClick={startGame}
              className="px-5 py-2.5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
            >
              RETRY NAVIGATION
            </button>
          </div>
        )}

        {gameState === 'completed' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="text-xl font-black text-white mb-1">Destination Reached!</h3>
            <p className="text-xs text-slate-300 mb-4">
              Successfully navigated to the bay in {turnsCount} turns.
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
                Replay
              </button>
              <button
                onClick={onBack}
                className="px-5 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-black text-xs"
              >
                Continue
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
