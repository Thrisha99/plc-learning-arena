import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Clock, ShieldAlert, Award, ChevronRight, Gauge, Camera, AlertTriangle } from 'lucide-react';

interface ReverseParkingGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

type Difficulty = 'novice' | 'pro' | 'master';

export const ReverseParkingGame: React.FC<ReverseParkingGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [difficulty, setDifficulty] = useState<Difficulty>('novice');
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'completed' | 'wrecked'>('ready');
  const [damagePercent, setDamagePercent] = useState<number>(0);
  const [collisionsCount, setCollisionsCount] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [rearDistanceCm, setRearDistanceCm] = useState<number>(240);
  const [score, setScore] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Difficulty configurations (slot width, obstacle positions)
  const diffConfigs = {
    novice: { slotWidth: 68, penaltyPerHit: 25, reqAccuracy: 80, timeBonusBase: 600, label: 'Novice (Wide Bay)' },
    pro: { slotWidth: 54, penaltyPerHit: 35, reqAccuracy: 86, timeBonusBase: 800, label: 'Pro (Standard Bay)' },
    master: { slotWidth: 46, penaltyPerHit: 50, reqAccuracy: 92, timeBonusBase: 1100, label: 'Master (Tight Squeeze)' }
  };

  const currentCfg = diffConfigs[difficulty];

  // Car Physics State
  const carState = useRef({
    x: 480,
    y: 300,
    angle: Math.PI, // Facing left
    speed: 0,
    steerAngle: 0,
    width: 38,
    length: 68
  });

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const animFrameRef = useRef<number | null>(null);

  // Target Reverse Slot Center
  const targetSlot = {
    x: 360,
    y: 110,
    width: currentCfg.slotWidth,
    length: 86
  };

  // Obstacle Cars flanking the target reverse bay
  const getObstacles = (slotW: number) => [
    { x: 360 - slotW / 2 - 25, y: 110, width: 42, length: 82, color: '#dc2626' }, // Red SUV left
    { x: 360 + slotW / 2 + 25, y: 110, width: 42, length: 82, color: '#2563eb' }  // Blue Sedan right
  ];

  const resetGame = () => {
    carState.current = {
      x: 520,
      y: 280,
      angle: Math.PI,
      speed: 0,
      steerAngle: 0,
      width: 38,
      length: 68
    };
    setDamagePercent(0);
    setCollisionsCount(0);
    setElapsedTime(0);
    setRearDistanceCm(240);
    setScore(0);
    setStars(0);
    setHasSubmitted(false);
    setGameState('ready');
  };

  const startGame = () => {
    resetGame();
    setGameState('playing');
  };

  // Keyboard control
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

  // Timer
  useEffect(() => {
    if (gameState === 'playing') {
      const interval = setInterval(() => {
        setElapsedTime(t => t + 1);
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
    const obstacles = getObstacles(currentCfg.slotWidth);

    const render = () => {
      if (!running) return;

      const keys = keysPressed.current;
      const car = carState.current;

      if (gameState === 'playing') {
        // Steering
        const maxSteer = 0.048;
        if (keys['arrowleft'] || keys['a']) {
          car.steerAngle = -maxSteer;
        } else if (keys['arrowright'] || keys['d']) {
          car.steerAngle = maxSteer;
        } else {
          car.steerAngle = 0;
        }

        // Throttle (Down/S is Reverse Throttle)
        const accel = 0.07;
        const friction = 0.94;
        const maxSpeed = 2.2;

        if (keys['arrowdown'] || keys['s']) {
          // Reversing
          car.speed = Math.max(-maxSpeed * 0.8, car.speed - accel);
        } else if (keys['arrowup'] || keys['w']) {
          // Forward
          car.speed = Math.min(maxSpeed * 0.9, car.speed + accel);
        } else {
          car.speed *= friction;
          if (Math.abs(car.speed) < 0.02) car.speed = 0;
        }

        // Move car
        if (Math.abs(car.speed) > 0.01) {
          car.angle += car.steerAngle * (car.speed > 0 ? 1 : -1);
          car.x += Math.cos(car.angle) * car.speed;
          car.y += Math.sin(car.angle) * car.speed;
        }

        // Ultrasonic Rear Sensor Distance (distance from rear bumper to curb at y=65)
        const rearX = car.x - Math.cos(car.angle) * (car.length / 2);
        const rearY = car.y - Math.sin(car.angle) * (car.length / 2);
        const distToCurb = Math.max(0, Math.round((rearY - 65) * 2.5));
        setRearDistanceCm(Math.min(300, distToCurb));

        // Check Collisions with flanking cars
        obstacles.forEach(obs => {
          const dx = Math.abs(car.x - obs.x);
          const dy = Math.abs(car.y - obs.y);
          if (dx < (car.width + obs.width) / 2.2 && dy < (car.length + obs.length) / 2.2) {
            // Collision occurred!
            car.speed = -car.speed * 0.5; // bounce
            setCollisionsCount(c => c + 1);
            setDamagePercent(d => {
              const newD = d + currentCfg.penaltyPerHit;
              if (newD >= 100) {
                setGameState('wrecked');
              }
              return Math.min(100, newD);
            });
          }
        });

        // Boundary hits
        if (rearY <= 66 || car.y > canvas.height - 25 || car.x < 25 || car.x > canvas.width - 25) {
          if (rearY <= 66 && Math.abs(car.x - targetSlot.x) < currentCfg.slotWidth / 2) {
            // Reached the curb inside target bay!
            const angleDeg = Math.abs((car.angle * 180 / Math.PI) - 90) % 180;
            const isStraight = angleDeg < 15 || angleDeg > 165;
            if (isStraight && Math.abs(car.speed) < 0.05) {
              finishGame(isStraight);
            }
          } else {
            // Wall impact
            setDamagePercent(d => {
              const newD = d + 20;
              if (newD >= 100) setGameState('wrecked');
              return Math.min(100, newD);
            });
          }
        }
      }

      // --- RENDER SCENE ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Asphalt Background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Curb top barrier
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 50, canvas.width, 16);
      ctx.fillStyle = '#475569';
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.fillRect(x, 50, 15, 16);
      }

      // 2. Target Bay Marking
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(34, 197, 94, 0.1)';
      ctx.fillRect(targetSlot.x - currentCfg.slotWidth / 2, 66, currentCfg.slotWidth, targetSlot.length);

      ctx.beginPath();
      ctx.moveTo(targetSlot.x - currentCfg.slotWidth / 2, 66 + targetSlot.length);
      ctx.lineTo(targetSlot.x - currentCfg.slotWidth / 2, 66);
      ctx.lineTo(targetSlot.x + currentCfg.slotWidth / 2, 66);
      ctx.lineTo(targetSlot.x + currentCfg.slotWidth / 2, 66 + targetSlot.length);
      ctx.stroke();

      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('REVERSE IN HERE [P-02]', targetSlot.x, 66 + targetSlot.length + 18);

      // 3. Flanking Obstacle Cars
      obstacles.forEach(obs => {
        ctx.save();
        ctx.translate(obs.x, obs.y);
        ctx.fillStyle = obs.color;
        ctx.beginPath();
        ctx.roundRect(-obs.width / 2, -obs.length / 2, obs.width, obs.length, 6);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Windshields
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-obs.width / 2 + 4, -obs.length / 2 + 10, obs.width - 8, 14);
        ctx.fillRect(-obs.width / 2 + 4, obs.length / 2 - 18, obs.width - 8, 10);
        ctx.restore();
      });

      // 4. Player Vehicle
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      // Backup Camera Projection Grid
      const rearBumperX = -car.length / 2;
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(rearBumperX, -car.width / 2);
      ctx.lineTo(rearBumperX - 60, -car.width / 2 - 10);
      ctx.moveTo(rearBumperX, car.width / 2);
      ctx.lineTo(rearBumperX - 60, car.width / 2 + 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Car Body
      ctx.fillStyle = damagePercent > 50 ? '#f97316' : '#10b981';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.roundRect(-car.length / 2, -car.width / 2, car.length, car.width, 7);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Cabin
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(-car.length / 4, -car.width / 2 + 4, car.length / 2, car.width - 8);

      // Reversing White Lights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-car.length / 2 - 2, -12, 3.5, 0, Math.PI * 2);
      ctx.arc(-car.length / 2 - 2, 12, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Front Headlights
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(car.length / 2 + 2, -12, 3, 0, Math.PI * 2);
      ctx.arc(car.length / 2 + 2, 12, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState, difficulty]);

  // Finish Game
  const finishGame = async (isStraight: boolean) => {
    setGameState('completed');
    const finalAccuracy = Math.max(50, 100 - (damagePercent * 0.5) - (collisionsCount * 10));
    const timeScore = Math.max(0, currentCfg.timeBonusBase - (elapsedTime * 15));
    const finalScore = Math.max(100, Math.round(timeScore + (finalAccuracy * 8) - (collisionsCount * 120)));
    setScore(finalScore);

    let earnedStars = 1;
    if (collisionsCount === 0 && damagePercent === 0 && finalAccuracy >= currentCfg.reqAccuracy) earnedStars = 3;
    else if (collisionsCount <= 1 && damagePercent < 40) earnedStars = 2;
    setStars(earnedStars);

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(160 * (earnedStars / 3));
      await recordGameResult({
        gameId: 'reverse-parking',
        gameTitle: 'Reverse Parking Master',
        score: finalScore,
        accuracy: Math.round(finalAccuracy),
        timeSeconds: elapsedTime,
        collisions: collisionsCount,
        stars: earnedStars,
        xpEarned,
        details: `Reverse parked on ${difficulty.toUpperCase()} with ${collisionsCount} bumps and ${damagePercent}% body damage.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: finalAccuracy, stars: earnedStars });
      }
    }
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Header and Difficulty Selector */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-2xl flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition-colors"
          >
            ← Back to Arena
          </button>
          <div>
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <span>Reverse Parking Master</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                LEVEL 2
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Shift into reverse (S / Down Arrow) and back into the narrow bay without striking parked vehicles.
            </p>
          </div>
        </div>

        {/* Difficulty Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {(['novice', 'pro', 'master'] as Difficulty[]).map(diff => (
            <button
              key={diff}
              onClick={() => {
                setDifficulty(diff);
                resetGame();
              }}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                difficulty === diff
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {diff.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Main Viewport & Rear Camera Dual Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Main 2D Simulation */}
        <div className="lg:col-span-3 relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
          <canvas
            ref={canvasRef}
            width={680}
            height={380}
            className="w-full h-auto block select-none"
          />

          {/* Overlays */}
          {gameState === 'ready' && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3 text-3xl">
                🔙
              </div>
              <h3 className="text-xl font-black text-white mb-2">Reverse Docking Challenge</h3>
              <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
                Selected Mode: <strong className="text-emerald-400">{currentCfg.label}</strong>.
                Press <strong className="text-emerald-400">S / Down Arrow</strong> to reverse. Monitor your Rear Ultrasonic Radar in the side panel.
              </p>
              <button
                onClick={startGame}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>START REVERSE MANEUVER</span>
              </button>
            </div>
          )}

          {gameState === 'wrecked' && (
            <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-3 text-3xl">
                💥
              </div>
              <h3 className="text-xl font-black text-white mb-1">Vehicle Totaled!</h3>
              <p className="text-xs text-rose-200 mb-5">
                Body damage reached 100%. Avoid making contact with neighboring SUVs.
              </p>
              <button
                onClick={startGame}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>RETRY ATTEMPT</span>
              </button>
            </div>
          )}

          {gameState === 'completed' && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3 text-3xl">
                🏆
              </div>
              <h3 className="text-xl font-black text-white mb-1">Reverse Docking Accomplished!</h3>
              <p className="text-xs text-slate-300 mb-4">
                Parked cleanly between vehicles on {difficulty.toUpperCase()} mode.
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
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Collisions</div>
                  <div className={`text-base font-black ${collisionsCount === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {collisionsCount} hits
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Damage</div>
                  <div className={`text-base font-black ${damagePercent === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {damagePercent}%
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Score</div>
                  <div className="text-base font-black text-cyan-400">{score} pts</div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={startGame}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
                >
                  Play Again
                </button>
                <button
                  onClick={onBack}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors"
                >
                  <span>Continue</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: Rear Camera HUD & Ultrasonic Sensor */}
        <div className="space-y-4">
          {/* Backup Camera Display */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                <Camera className="w-4 h-4 text-emerald-400" />
                <span>REAR-VIEW RADAR</span>
              </div>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                LIVE 60FPS
              </span>
            </div>

            {/* Simulated Rear Screen */}
            <div className="relative h-32 bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center justify-center overflow-hidden">
              {/* Dynamic trajectory guidelines */}
              <div className="absolute inset-x-4 bottom-2 top-4 flex flex-col justify-between items-center pointer-events-none">
                <div className={`w-3/4 h-1 rounded ${rearDistanceCm < 50 ? 'bg-rose-500 animate-pulse' : 'bg-rose-500/50'}`} />
                <div className={`w-4/5 h-1 rounded ${rearDistanceCm < 120 ? 'bg-amber-500' : 'bg-amber-500/50'}`} />
                <div className="w-full h-1 bg-emerald-500 rounded" />
              </div>

              {/* Distance readout */}
              <div className="z-10 text-center">
                <div className="text-2xl font-black tracking-tight text-white font-mono">
                  {rearDistanceCm} <span className="text-xs text-slate-400">CM</span>
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                  {rearDistanceCm < 40 ? '🔴 STOP IMMINENT' : rearDistanceCm < 100 ? '🟡 PROXIMITY WARN' : '🟢 CLEARANCE OK'}
                </div>
              </div>
            </div>
          </div>

          {/* Damage & Health Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-200 mb-2">
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                <span>BODY INTEGRITY</span>
              </span>
              <span className={damagePercent > 50 ? 'text-rose-400 font-mono' : 'text-emerald-400 font-mono'}>
                {100 - damagePercent}%
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-300 ${
                  damagePercent > 60 ? 'bg-rose-500' : damagePercent > 30 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${100 - damagePercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800 font-mono">
              <span>Collision Hits:</span>
              <span className="font-bold text-white">{collisionsCount}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 font-mono">
              <span>Time Elapsed:</span>
              <span className="font-bold text-white">{elapsedTime}s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
