import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Clock, Navigation, CheckCircle2, ChevronRight, Layers, Compass } from 'lucide-react';

interface MultiLevelParkingGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

export const MultiLevelParkingGame: React.FC<MultiLevelParkingGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [currentFloor, setCurrentFloor] = useState<number>(1);
  const [gameState, setGameState] = useState<'ready' | 'playing' | 'transitioning' | 'completed' | 'crashed'>('ready');
  const [distanceTraveled, setDistanceTraveled] = useState<number>(0);
  const [assignedSlot] = useState<{ floor: number; code: string; x: number; y: number }>({
    floor: 3,
    code: 'ROOF-R08',
    x: 480,
    y: 110
  });

  const [score, setScore] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [rampSpeedWarning, setRampSpeedWarning] = useState<boolean>(false);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Car Physics
  const carState = useRef({
    x: 80,
    y: 280,
    angle: 0,
    speed: 0,
    steerAngle: 0,
    width: 38,
    length: 68
  });

  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const animFrameRef = useRef<number | null>(null);

  const resetGame = () => {
    carState.current = {
      x: 80,
      y: 280,
      angle: 0,
      speed: 0,
      steerAngle: 0,
      width: 38,
      length: 68
    };
    setCurrentFloor(1);
    setDistanceTraveled(0);
    setScore(0);
    setElapsedTime(0);
    setStars(0);
    setRampSpeedWarning(false);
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

  // Canvas loop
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
        const maxSteer = 0.045;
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
          const stepX = Math.cos(car.angle) * car.speed;
          const stepY = Math.sin(car.angle) * car.speed;
          car.x += stepX;
          car.y += stepY;
          setDistanceTraveled(d => d + Math.hypot(stepX, stepY));
        }

        // Ramp trigger zone (Floor 1 -> Ramp at x: 550, y: 240-340)
        if (currentFloor === 1 && car.x > 540 && car.y > 220) {
          // Transition to Floor 2
          setCurrentFloor(2);
          car.x = 90;
          car.y = 280;
          car.angle = 0;
          if (car.speed > 1.8) setRampSpeedWarning(true);
        } else if (currentFloor === 2 && car.x > 540 && car.y > 220) {
          // Transition to Floor 3 (Rooftop Deck)
          setCurrentFloor(3);
          car.x = 90;
          car.y = 280;
          car.angle = 0;
          if (car.speed > 1.8) setRampSpeedWarning(true);
        }

        // Check if parked on Floor 3 at assigned slot
        if (currentFloor === 3) {
          const dx = Math.abs(car.x - assignedSlot.x);
          const dy = Math.abs(car.y - assignedSlot.y);
          if (dx < 25 && dy < 25 && Math.abs(car.speed) < 0.05) {
            finishGame();
          }
        }

        // Wall bounds
        if (car.x < 30 || car.x > canvas.width - 30 || car.y < 30 || car.y > canvas.height - 30) {
          setGameState('crashed');
        }
      }

      // --- DRAW SCENE ---
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Floor theme colors
      const floorBg = currentFloor === 3 ? '#0f172a' : currentFloor === 2 ? '#0b1329' : '#080d1a';
      ctx.fillStyle = floorBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Floor label watermark
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.font = '900 80px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(currentFloor === 3 ? 'ROOFTOP' : `LEVEL 0${currentFloor}`, canvas.width / 2, 220);

      // Driving lane markings
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

      // Ramp zone indicator on Level 1 & 2
      if (currentFloor < 3) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
        ctx.fillRect(520, 210, 120, 110);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(520, 210, 120, 110);
        ctx.setLineDash([]);

        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`SPIRAL RAMP UP ↗ (TO LEVEL ${currentFloor + 1})`, 580, 265);
      }

      // If Floor 3, show assigned VIP slot
      if (currentFloor === 3) {
        ctx.fillStyle = 'rgba(34, 197, 94, 0.2)';
        ctx.fillRect(assignedSlot.x - 26, assignedSlot.y - 45, 52, 90);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        ctx.strokeRect(assignedSlot.x - 26, assignedSlot.y - 45, 52, 90);

        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ASSIGNED BAY', assignedSlot.x, assignedSlot.y - 52);
        ctx.fillText(assignedSlot.code, assignedSlot.x, assignedSlot.y);
      }

      // Player Vehicle
      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);

      ctx.fillStyle = '#38bdf8';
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
  }, [gameState, currentFloor]);

  const finishGame = async () => {
    setGameState('completed');
    const idealDistance = 1200;
    const efficiency = Math.max(50, Math.min(100, Math.round((idealDistance / Math.max(idealDistance, distanceTraveled)) * 100)));
    const timeScore = Math.max(0, 900 - (elapsedTime * 10));
    const finalScore = Math.round(timeScore + (efficiency * 10) - (rampSpeedWarning ? 100 : 0));
    setScore(finalScore);

    let earnedStars = 1;
    if (efficiency >= 85 && elapsedTime <= 45 && !rampSpeedWarning) earnedStars = 3;
    else if (efficiency >= 70) earnedStars = 2;
    setStars(earnedStars);

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(220 * (earnedStars / 3));
      await recordGameResult({
        gameId: 'multi-level',
        gameTitle: 'Multi-Level Parking Challenge',
        score: finalScore,
        accuracy: efficiency,
        timeSeconds: elapsedTime,
        collisions: 0,
        stars: earnedStars,
        xpEarned,
        details: `Navigated ramps to Level 3 ${assignedSlot.code} with ${efficiency}% route efficiency.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: efficiency, stars: earnedStars });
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
              <span>Multi-Level Parking Challenge</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-950 text-indigo-400 border border-indigo-800">
                LEVEL 4
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Climb the spiral ramps from Ground Floor to the Rooftop Deck and locate your assigned slot: <strong className="text-indigo-400">{assignedSlot.code}</strong>.
            </p>
          </div>
        </div>

        {/* Floor Indicator Tracker */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(floor => (
            <div
              key={floor}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                currentFloor === floor
                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-600/30'
                  : currentFloor > floor
                  ? 'bg-slate-950 text-emerald-400 border-emerald-800'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              Floor {floor} {floor === 3 ? '(Rooftop)' : ''}
            </div>
          ))}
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
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center mb-3 text-3xl">
              🏢
            </div>
            <h3 className="text-xl font-black text-white mb-2">Ascend Multi-Deck Garage</h3>
            <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
              Drive through the marked spiral ramps on each level. Respect the 15 km/h ramp speed limit to avoid handling penalties.
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-indigo-500/25 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>COMMENCE MULTI-LEVEL ASCENT</span>
            </button>
          </div>
        )}

        {gameState === 'crashed' && (
          <div className="absolute inset-0 bg-rose-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="text-xl font-black text-white mb-1">Ramp Guardrail Impact!</h3>
            <p className="text-xs text-rose-200 mb-5">Keep vehicle centered inside turning lanes.</p>
            <button
              onClick={startGame}
              className="px-5 py-2.5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs shadow-lg cursor-pointer"
            >
              RETRY ASCENT
            </button>
          </div>
        )}

        {gameState === 'completed' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-3 text-3xl">
              🏆
            </div>
            <h3 className="text-xl font-black text-white mb-1">Assigned VIP Slot Reached!</h3>
            <p className="text-xs text-slate-300 mb-4">
              Successfully docked in {assignedSlot.code} on Rooftop Deck.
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
                <div className="text-[10px] text-slate-400 uppercase font-mono">Distance</div>
                <div className="text-base font-black text-emerald-400">{Math.round(distanceTraveled)}m</div>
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
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-black text-xs"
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
