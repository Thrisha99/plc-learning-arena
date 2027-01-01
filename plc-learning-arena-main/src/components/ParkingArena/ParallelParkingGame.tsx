import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Clock, Award, ChevronRight, Gauge, AlertCircle } from 'lucide-react';

interface ParallelParkingGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

export const ParallelParkingGame: React.FC<ParallelParkingGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'completed' | 'failed'>('ready');
  const [score, setScore] = useState<number>(0);
  const [curbDistanceCm, setCurbDistanceCm] = useState<number>(180);
  const [steeringAccuracy, setSteeringAccuracy] = useState<number>(0);
  const [maneuversCount, setManeuversCount] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [activeHazard, setActiveHazard] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Car Physics
  const carState = useRef({
    x: 460,
    y: 190,
    angle: 0, // facing right
    speed: 0,
    steerAngle: 0,
    width: 38,
    length: 68
  });

  // Dynamic Obstacle 1: Moving Cyclist
  const cyclistRef = useRef({
    x: -40,
    y: 185,
    speed: 1.4,
    active: true
  });

  // Dynamic Obstacle 2: Car Door Opening on front parked car
  const doorOpenRef = useRef({
    isOpen: false,
    openAmount: 0
  });

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const lastDirectionRef = useRef<'fwd' | 'rev' | 'stop'>('stop');
  const animFrameRef = useRef<number | null>(null);

  // Parallel Slot (between two cars parked by sidewalk at y=285)
  const slotBounds = {
    startX: 200,
    endX: 340,
    curbY: 300,
    width: 140,
    depth: 54
  };

  const resetGame = () => {
    carState.current = {
      x: 480,
      y: 190,
      angle: 0,
      speed: 0,
      steerAngle: 0,
      width: 38,
      length: 68
    };
    cyclistRef.current = {
      x: -40,
      y: 185,
      speed: 1.4,
      active: true
    };
    doorOpenRef.current = {
      isOpen: false,
      openAmount: 0
    };
    setScore(0);
    setCurbDistanceCm(180);
    setSteeringAccuracy(0);
    setManeuversCount(0);
    setElapsedTime(0);
    setStars(0);
    setActiveHazard(null);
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
        // Randomly trigger cyclist or car door open
        if (Math.random() > 0.65 && !doorOpenRef.current.isOpen) {
          doorOpenRef.current.isOpen = true;
          setActiveHazard('⚠️ WARNING: Parked car door opened on sidewalk!');
          setTimeout(() => {
            doorOpenRef.current.isOpen = false;
            setActiveHazard(null);
          }, 3500);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  // Main Canvas & Physics Loop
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
      const cyclist = cyclistRef.current;
      const door = doorOpenRef.current;

      if (gameState === 'playing') {
        // Steering
        const maxSteer = 0.052;
        if (keys['arrowleft'] || keys['a']) {
          car.steerAngle = -maxSteer;
        } else if (keys['arrowright'] || keys['d']) {
          car.steerAngle = maxSteer;
        } else {
          car.steerAngle = 0;
        }

        // Throttle (Down/S is reverse)
        const accel = 0.07;
        const friction = 0.94;
        const maxSpeed = 2.0;

        let curDir: 'fwd' | 'rev' | 'stop' = 'stop';
        if (keys['arrowup'] || keys['w']) {
          car.speed = Math.min(maxSpeed, car.speed + accel);
          curDir = 'fwd';
        } else if (keys['arrowdown'] || keys['s']) {
          car.speed = Math.max(-maxSpeed * 0.75, car.speed - accel);
          curDir = 'rev';
        } else {
          car.speed *= friction;
          if (Math.abs(car.speed) < 0.02) car.speed = 0;
        }

        // Track shift maneuvers
        if (curDir !== 'stop' && curDir !== lastDirectionRef.current) {
          if (lastDirectionRef.current !== 'stop') {
            setManeuversCount(m => m + 1);
          }
          lastDirectionRef.current = curDir;
        }

        // Move car
        if (Math.abs(car.speed) > 0.01) {
          car.angle += car.steerAngle * (car.speed > 0 ? 1 : -1);
          car.x += Math.cos(car.angle) * car.speed;
          car.y += Math.sin(car.angle) * car.speed;
        }

        // Move dynamic cyclist
        cyclist.x += cyclist.speed;
        if (cyclist.x > canvas.width + 40) {
          cyclist.x = -40;
        }

        // Cyclist Collision Detection
        const distToCyclist = Math.hypot(car.x - cyclist.x, car.y - cyclist.y);
        if (distToCyclist < 32) {
          setGameState('failed');
        }

        // Front parked car collision (x: 410, y: 280)
        if (car.x > 360 && car.y > 240) {
          setGameState('failed');
        }
        // Rear parked car collision (x: 130, y: 280)
        if (car.x < 170 && car.y > 240) {
          setGameState('failed');
        }

        // Door open collision
        if (door.isOpen && car.x > 350 && car.x < 420 && car.y > 210) {
          setGameState('failed');
        }

        // Curb Distance
        const distCurb = Math.max(0, Math.round((slotBounds.curbY - (car.y + car.width / 2)) * 1.5));
        setCurbDistanceCm(Math.min(200, distCurb));

        // Evaluate Parallel Park Position
        const inSlotX = car.x > slotBounds.startX && car.x < slotBounds.endX;
        const inSlotY = car.y > 245 && car.y < 285;
        const normAngle = Math.abs(car.angle % (Math.PI * 2));
        const isParallel = normAngle < 0.18 || Math.abs(normAngle - Math.PI * 2) < 0.18;

        if (inSlotX && inSlotY) {
          const acc = Math.round(100 - (distCurb * 0.4) - (normAngle * 60));
          setSteeringAccuracy(Math.min(100, Math.max(0, acc)));

          if (Math.abs(car.speed) < 0.04 && isParallel && distCurb < 40) {
            finishGame(acc);
          }
        }
      }

      // --- DRAW SCENE ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Street Asphalt
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Sidewalk at bottom (y >= 300)
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 300, canvas.width, 80);

      // Curb stone strip
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 296, canvas.width, 4);

      // Road dividing yellow center lines
      ctx.strokeStyle = '#eab308';
      ctx.setLineDash([16, 16]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 100);
      ctx.lineTo(canvas.width, 100);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Parallel Parking Target Box
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(34, 197, 94, 0.1)';
      ctx.fillRect(slotBounds.startX, 245, slotBounds.width, 50);

      ctx.beginPath();
      ctx.moveTo(slotBounds.startX, 245);
      ctx.lineTo(slotBounds.startX + slotBounds.width, 245);
      ctx.stroke();

      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TARGET PARALLEL BAY', slotBounds.startX + slotBounds.width / 2, 275);

      // 3. Front Parked Car (x: 410, y: 270)
      ctx.save();
      ctx.translate(415, 270);
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(-34, -18, 68, 36, 6);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -15, 24, 30);
      // If door open, draw open driver door
      if (door.isOpen) {
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(-8, -36);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Rear Parked Car (x: 130, y: 270)
      ctx.save();
      ctx.translate(130, 270);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-34, -18, 68, 36, 6);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -15, 24, 30);
      ctx.restore();

      // 5. Dynamic Cyclist (x, y: 185)
      ctx.save();
      ctx.translate(cyclist.x, cyclist.y);
      // Bicycle frame
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      // Wheels
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-10, 0, 3, 0, Math.PI * 2);
      ctx.arc(10, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      // Rider helmet
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -6, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6. Player Vehicle
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      // Body
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.roundRect(-car.length / 2, -car.width / 2, car.length, car.width, 7);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Cabin
      ctx.fillStyle = '#082f49';
      ctx.fillRect(-car.length / 4, -car.width / 2 + 4, car.length / 2, car.width - 8);

      // Tail and headlights
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(-car.length / 2 - 1, -car.width / 2 + 3, 2, 6);
      ctx.fillRect(-car.length / 2 - 1, car.width / 2 - 9, 2, 6);

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(car.length / 2 - 1, -car.width / 2 + 3, 2, 6);
      ctx.fillRect(car.length / 2 - 1, car.width / 2 - 9, 2, 6);

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState]);

  // Finish Game
  const finishGame = async (acc: number) => {
    setGameState('completed');
    const timeScore = Math.max(0, 600 - (elapsedTime * 12));
    const maneuverPenalty = maneuversCount * 40;
    const finalScore = Math.max(100, Math.round(timeScore + (acc * 9) - maneuverPenalty));
    setScore(finalScore);

    let earnedStars = 1;
    if (acc >= 90 && maneuversCount <= 3) earnedStars = 3;
    else if (acc >= 80) earnedStars = 2;
    setStars(earnedStars);

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(200 * (earnedStars / 3));
      await recordGameResult({
        gameId: 'parallel-parking',
        gameTitle: 'Parallel Parking Simulator',
        score: finalScore,
        accuracy: acc,
        timeSeconds: elapsedTime,
        collisions: 0,
        stars: earnedStars,
        xpEarned,
        details: `Parallel parked curbside with ${acc}% accuracy in ${maneuversCount} maneuvers.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: acc, stars: earnedStars });
      }
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
          >
            ← Back to Arena
          </button>
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <span>Parallel Parking Simulator</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-400 border border-amber-800">
                LEVEL 3
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Back in at a 45° angle, counter-steer towards the curb, and watch out for passing bicycles and opening doors.
            </p>
          </div>
        </div>

        {/* Live Gauges */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
            <span className="text-slate-400">Curb Dist:</span>
            <span className={`font-bold ${curbDistanceCm < 35 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {curbDistanceCm} cm
            </span>
          </div>
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
            <span className="text-slate-400">Maneuvers:</span>
            <span className="font-bold text-cyan-400">{maneuversCount}</span>
          </div>
        </div>
      </div>

      {/* Hazard Banner */}
      {activeHazard && (
        <div className="bg-amber-950/70 border border-amber-700 px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold text-amber-300 animate-pulse">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          <span>{activeHazard}</span>
        </div>
      )}

      {/* Canvas Viewport */}
      <div className="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <canvas
          ref={canvasRef}
          width={680}
          height={380}
          className="w-full h-auto block select-none"
        />

        {gameState === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mb-3 text-3xl">
              🅿️
            </div>
            <h3 className="text-xl font-black text-white mb-2">Street Parallel Parking</h3>
            <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
              Pull forward past the spot, reverse back at a 45-degree angle, then straighten out alongside the curb.
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-amber-500/25 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>START PARALLEL TEST</span>
            </button>
          </div>
        )}

        {gameState === 'failed' && (
          <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-3 text-3xl">
              💥
            </div>
            <h3 className="text-xl font-black text-white mb-1">Collision Hazard Incurred!</h3>
            <p className="text-xs text-rose-200 mb-5">
              You collided with a parked car, cyclist, or opening door.
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>TRY AGAIN</span>
            </button>
          </div>
        )}

        {gameState === 'completed' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3 text-3xl">
              🌟
            </div>
            <h3 className="text-xl font-black text-white mb-1">Textbook Parallel Park!</h3>
            <p className="text-xs text-slate-300 mb-4">
              Vehicle aligned within curb safety margins under {elapsedTime} seconds.
            </p>

            <div className="flex gap-2 text-2xl mb-4">
              {[1, 2, 3].map(st => (
                <span key={st} className={st <= stars ? 'text-amber-400 drop-shadow' : 'text-slate-700'}>
                  ★
                </span>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 w-full max-w-sm mb-5 text-left">
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Accuracy</div>
                <div className="text-base font-black text-emerald-400">{steeringAccuracy}%</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Curb Gap</div>
                <div className="text-base font-black text-cyan-400">{curbDistanceCm}cm</div>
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
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs"
              >
                <span>Back to Arena</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
