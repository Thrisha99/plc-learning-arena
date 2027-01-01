import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Cpu, CheckCircle2, ChevronRight, Activity, Gauge, Sparkles } from 'lucide-react';

interface ValetModeSimulationGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

type AlgorithmType = 'pure_pursuit' | 'hybrid_astar' | 'deep_rl';

export const ValetModeSimulationGame: React.FC<ValetModeSimulationGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmType>('hybrid_astar');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationProgress, setSimulationProgress] = useState<number>(0);
  const [steerSmoothness, setSteerSmoothness] = useState<number>(94);
  const [planningLatencyMs, setPlanningLatencyMs] = useState<number>(4.2);
  const [trajectoryEfficiency, setTrajectoryEfficiency] = useState<number>(92);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Algorithms Spec
  const algoSpecs = {
    pure_pursuit: {
      name: 'Pure Pursuit Geometric',
      description: 'Look-ahead circular arc geometric tracking controller. Fast calculation, moderate smoothness.',
      latency: 1.8,
      smoothness: 82,
      efficiency: 85,
      pathPoints: [
        { x: 80, y: 300 },
        { x: 180, y: 280 },
        { x: 300, y: 220 },
        { x: 420, y: 150 },
        { x: 480, y: 110 }
      ]
    },
    hybrid_astar: {
      name: 'Hybrid A* Kinematic Planner',
      description: 'Non-holonomic path planning with Reed-Shepp curves and obstacle distance transform. Optimal accuracy.',
      latency: 5.4,
      smoothness: 96,
      efficiency: 95,
      pathPoints: [
        { x: 80, y: 300 },
        { x: 160, y: 290 },
        { x: 260, y: 270 },
        { x: 370, y: 210 },
        { x: 440, y: 140 },
        { x: 480, y: 110 }
      ]
    },
    deep_rl: {
      name: 'Deep Q-Learning Neural Policy',
      description: 'Multi-agent deep reinforcement learning policy trained on 50,000 parking scenarios. Adaptive avoidance.',
      latency: 3.1,
      smoothness: 90,
      efficiency: 91,
      pathPoints: [
        { x: 80, y: 300 },
        { x: 170, y: 275 },
        { x: 290, y: 245 },
        { x: 410, y: 170 },
        { x: 480, y: 110 }
      ]
    }
  };

  const currentSpec = algoSpecs[selectedAlgo];

  // Car animation position
  const [carPos, setCarPos] = useState({ x: 80, y: 300, angle: 0 });

  const startAutonomousValet = () => {
    setIsSimulating(true);
    setSimulationProgress(0);
    setIsCompleted(false);
    setHasSubmitted(false);

    const waypoints = currentSpec.pathPoints;
    let step = 0;
    const totalSteps = 100;

    const interval = setInterval(() => {
      step++;
      const t = step / totalSteps;
      setSimulationProgress(Math.round(t * 100));

      // Interpolate along waypoints
      const numSegments = waypoints.length - 1;
      const segIndex = Math.min(numSegments - 1, Math.floor(t * numSegments));
      const segT = (t * numSegments) - segIndex;

      const p0 = waypoints[segIndex];
      const p1 = waypoints[segIndex + 1];

      const curX = p0.x + (p1.x - p0.x) * segT;
      const curY = p0.y + (p1.y - p0.y) * segT;
      const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);

      setCarPos({ x: curX, y: curY, angle });

      if (step >= totalSteps) {
        clearInterval(interval);
        setIsSimulating(false);
        setIsCompleted(true);
      }
    }, 40);
  };

  // Canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dark backdrop
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw planned path spline
    ctx.strokeStyle = selectedAlgo === 'hybrid_astar' ? '#10b981' : selectedAlgo === 'deep_rl' ? '#8b5cf6' : '#0ea5e9';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    currentSpec.pathPoints.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Target Slot
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(34, 197, 94, 0.15)';
    ctx.fillRect(455, 65, 50, 90);
    ctx.strokeRect(455, 65, 50, 90);

    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('VALET DEST', 480, 55);

    // Autonomous Car
    ctx.save();
    ctx.translate(carPos.x, carPos.y);
    ctx.rotate(carPos.angle);

    // AI Radar Sensors
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 45, -Math.PI / 4, Math.PI / 4);
    ctx.stroke();

    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.roundRect(-34, -19, 68, 38, 7);
    ctx.fill();

    ctx.fillStyle = '#082f49';
    ctx.fillRect(-17, -15, 34, 30);

    ctx.restore();
  }, [carPos, selectedAlgo]);

  // Submission
  useEffect(() => {
    if (isCompleted && !hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = 250;
      recordGameResult({
        gameId: 'valet-mode-simulation',
        gameTitle: 'Valet Mode Simulation',
        score: currentSpec.efficiency * 12,
        accuracy: currentSpec.efficiency,
        timeSeconds: 15,
        collisions: 0,
        stars: 3,
        xpEarned,
        details: `Simulated autonomous docking with ${currentSpec.name} (${currentSpec.smoothness}% smoothness, ${currentSpec.latency}ms latency).`
      });
      if (onGameComplete) {
        onGameComplete({ score: currentSpec.efficiency * 12, accuracy: currentSpec.efficiency, stars: 3 });
      }
    }
  }, [isCompleted]);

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
              <span>Valet Mode Simulation</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                LEVEL 9
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Benchmark automated self-parking algorithms. Inspect kinematic curves, latency, and steering smoothness.
            </p>
          </div>
        </div>
      </div>

      {/* Algorithm Selector Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {(['pure_pursuit', 'hybrid_astar', 'deep_rl'] as AlgorithmType[]).map(key => {
          const spec = algoSpecs[key];
          const isSelected = selectedAlgo === key;
          return (
            <button
              key={key}
              onClick={() => {
                if (isSimulating) return;
                setSelectedAlgo(key);
                setCarPos({ x: 80, y: 300, angle: 0 });
                setIsCompleted(false);
              }}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-800/90 border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black text-white">{spec.name}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
                  {spec.latency}ms
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-3">{spec.description}</p>
              <div className="flex gap-4 text-[10px] font-mono text-slate-300">
                <span>Smoothness: <strong className="text-emerald-400">{spec.smoothness}%</strong></span>
                <span>Efficiency: <strong className="text-cyan-400">{spec.efficiency}%</strong></span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Simulation Viewport */}
      <div className="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl p-2">
        <canvas
          ref={canvasRef}
          width={680}
          height={380}
          className="w-full h-auto block select-none"
        />

        {/* Live Controller HUD */}
        <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-800 text-xs font-mono space-y-1">
          <div className="text-[10px] text-slate-400">ACTIVE AUTONOMOUS STACK</div>
          <div className="font-bold text-white flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>{currentSpec.name}</span>
          </div>
          <div className="text-[11px] text-slate-400 pt-1">
            Trajectory Progress: <strong className="text-emerald-400">{simulationProgress}%</strong>
          </div>
        </div>

        {/* Control Button Bar */}
        <div className="absolute bottom-4 right-4 flex gap-3">
          <button
            onClick={startAutonomousValet}
            disabled={isSimulating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-xs cursor-pointer shadow-lg shadow-emerald-500/25"
          >
            <Play className="w-4 h-4 fill-slate-950" />
            <span>RUN VALET AUTOPILOT</span>
          </button>
        </div>
      </div>
    </div>
  );
};
