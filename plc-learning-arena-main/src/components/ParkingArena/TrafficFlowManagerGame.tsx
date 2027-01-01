import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Clock, ShieldCheck, Activity, Award, CheckCircle2, ChevronRight, Zap } from 'lucide-react';

interface TrafficFlowManagerGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

interface QueuedVehicle {
  id: string;
  lane: number; // 0, 1, 2, 3
  type: 'EV' | 'SUV' | 'Compact' | 'Valet';
  color: string;
  waitTimeSeconds: number;
}

export const TrafficFlowManagerGame: React.FC<TrafficFlowManagerGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'completed'>('ready');
  const [barrierStates, setBarrierStates] = useState<boolean[]>([false, false, false, false]); // true = open, false = closed
  const [vehiclesProcessed, setVehiclesProcessed] = useState<number>(0);
  const [congestionIndex, setCongestionIndex] = useState<number>(15); // 0 to 100%
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60); // 60s shift
  const [vehicles, setVehicles] = useState<QueuedVehicle[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Lanes meta
  const lanes = [
    { id: 0, title: 'Lane 1 (EV Fast-Track)', badge: '⚡ EV Only', color: 'border-teal-500' },
    { id: 1, title: 'Lane 2 (General Entry)', badge: '🚙 Standard', color: 'border-blue-500' },
    { id: 2, title: 'Lane 3 (Reserved / VIP)', badge: '⭐ Priority', color: 'border-amber-500' },
    { id: 3, title: 'Lane 4 (Commercial / Van)', badge: '🚐 Oversized', color: 'border-purple-500' }
  ];

  // Spawn incoming vehicle
  const spawnVehicle = () => {
    const types: ('EV' | 'SUV' | 'Compact' | 'Valet')[] = ['EV', 'SUV', 'Compact', 'Valet'];
    const selectedType = types[Math.floor(Math.random() * types.length)];
    const laneIndex = selectedType === 'EV' ? 0 : Math.floor(Math.random() * 3) + 1;

    const colors = ['#38bdf8', '#34d399', '#f87171', '#fbbf24', '#a855f7'];
    const newCar: QueuedVehicle = {
      id: `v_${Date.now()}_${Math.random()}`,
      lane: laneIndex,
      type: selectedType,
      color: colors[Math.floor(Math.random() * colors.length)],
      waitTimeSeconds: 0
    };

    setVehicles(prev => [...prev.slice(-18), newCar]);
  };

  const startGame = () => {
    setGameState('playing');
    setBarrierStates([false, false, false, false]);
    setVehiclesProcessed(0);
    setCongestionIndex(15);
    setScore(0);
    setTimeLeft(60);
    setVehicles([]);
    setHasSubmitted(false);
  };

  // Toggle barrier
  const toggleBarrier = (laneIndex: number) => {
    if (gameState !== 'playing') return;
    setBarrierStates(prev => {
      const copy = [...prev];
      copy[laneIndex] = !copy[laneIndex];

      // If opening, let cars through on that lane
      if (copy[laneIndex]) {
        setTimeout(() => {
          setVehicles(vList => {
            const laneVehicles = vList.filter(v => v.lane === laneIndex);
            if (laneVehicles.length > 0) {
              setVehiclesProcessed(p => p + 1);
              setScore(s => s + 60);
              // auto close barrier after car passes
              setBarrierStates(b => {
                const bCopy = [...b];
                bCopy[laneIndex] = false;
                return bCopy;
              });
              return vList.filter(v => v.id !== laneVehicles[0].id);
            }
            return vList;
          });
        }, 600);
      }

      return copy;
    });
  };

  // Game clock & spawner
  useEffect(() => {
    if (gameState === 'playing') {
      const spawnTimer = setInterval(() => {
        spawnVehicle();
      }, 1600);

      const clockTimer = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(spawnTimer);
            clearInterval(clockTimer);
            setGameState('completed');
            return 0;
          }
          return t - 1;
        });

        // Congestion index increases if vehicles queue up
        setVehicles(list => {
          const count = list.length;
          setCongestionIndex(Math.min(100, Math.round(count * 6)));
          return list;
        });
      }, 1000);

      return () => {
        clearInterval(spawnTimer);
        clearInterval(clockTimer);
      };
    }
  }, [gameState]);

  // Completion
  useEffect(() => {
    if (gameState === 'completed' && !hasSubmitted) {
      setHasSubmitted(true);
      const efficiency = Math.max(50, 100 - congestionIndex);
      const finalScore = score + (vehiclesProcessed * 35);
      const starsEarned = efficiency >= 80 && vehiclesProcessed >= 15 ? 3 : efficiency >= 65 ? 2 : 1;
      const xpEarned = Math.round(260 * (starsEarned / 3));

      recordGameResult({
        gameId: 'traffic-flow-manager',
        gameTitle: 'Traffic Flow Manager',
        score: finalScore,
        accuracy: efficiency,
        timeSeconds: 60,
        collisions: 0,
        stars: starsEarned,
        xpEarned,
        details: `Processed ${vehiclesProcessed} vehicles with peak congestion held at ${congestionIndex}%.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: efficiency, stars: starsEarned });
      }
    }
  }, [gameState]);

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
              <span>Traffic Flow Manager</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-950 text-purple-400 border border-purple-800">
                LEVEL 8
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Operate automated entrance boom gates, prevent bottle-neck queues, and clear lanes quickly.
            </p>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Shift Clock:</span>
            <span className="font-bold text-white">{timeLeft}s</span>
          </div>

          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-slate-400">Congestion:</span>
            <span className={`font-bold ${congestionIndex < 40 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {congestionIndex}%
            </span>
          </div>

          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
            <span className="text-slate-400">Throughput:</span>
            <span className="font-bold text-amber-400">{vehiclesProcessed} cars</span>
          </div>
        </div>
      </div>

      {/* Main Toll & Entrance Gate Board */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl relative min-h-[420px]">
        {gameState === 'ready' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center mb-3 text-3xl">
              🚦
            </div>
            <h3 className="text-xl font-black text-white mb-2">Smart Gate Controller Shift</h3>
            <p className="text-xs text-slate-300 max-w-md mb-6 leading-relaxed">
              Click the boom gate buttons to raise barriers and admit vehicles into the facility. Keep queue lengths short to prevent traffic jams!
            </p>
            <button
              onClick={startGame}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-purple-500/25 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>START 60-SECOND SHIFT</span>
            </button>
          </div>
        )}

        {/* 4 Entrance Gate Lanes */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {lanes.map(lane => {
            const laneVehicles = vehicles.filter(v => v.lane === lane.id);
            const isOpen = barrierStates[lane.id];

            return (
              <div
                key={lane.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between min-h-[340px]"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-white">{lane.title}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {lane.badge}
                    </span>
                  </div>

                  {/* Barrier Signal Graphic */}
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between my-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-3.5 h-3.5 rounded-full ${isOpen ? 'bg-emerald-500 shadow-md shadow-emerald-500/50' : 'bg-rose-500'}`} />
                      <span className="text-xs font-mono font-bold text-slate-300">
                        {isOpen ? 'BARRIER OPEN' : 'BARRIER DOWN'}
                      </span>
                    </div>

                    <div className="h-2 w-12 rounded bg-slate-800 overflow-hidden">
                      <div className={`h-full ${isOpen ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    </div>
                  </div>

                  {/* Queued Cars inside this lane */}
                  <div className="space-y-2 mt-4 min-h-[140px]">
                    <div className="text-[10px] text-slate-400 font-mono">
                      Queue Depth: {laneVehicles.length} cars
                    </div>

                    {laneVehicles.map((car, idx) => (
                      <div
                        key={car.id}
                        className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs animate-in slide-in-from-top-2"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: car.color }}
                          />
                          <span className="font-bold text-white">{car.type}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">Pos #{idx + 1}</span>
                      </div>
                    ))}

                    {laneVehicles.length === 0 && (
                      <div className="text-center py-6 text-xs text-slate-600 font-mono">
                        Lane Clear
                      </div>
                    )}
                  </div>
                </div>

                {/* Gate Trigger Button */}
                <button
                  onClick={() => toggleBarrier(lane.id)}
                  disabled={isOpen || laneVehicles.length === 0}
                  className={`w-full py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer ${
                    isOpen
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : laneVehicles.length > 0
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {isOpen ? 'RAISING BARRIER...' : 'DISPATCH FIRST CAR'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Completion Modal */}
        {gameState === 'completed' && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20">
            <h3 className="text-xl font-black text-white mb-1">Shift Completed!</h3>
            <p className="text-xs text-slate-300 mb-4">
              Successfully processed incoming traffic with minimal congestion.
            </p>

            <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-5 text-left">
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Total Admitted</div>
                <div className="text-base font-black text-emerald-400">{vehiclesProcessed} cars</div>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                <div className="text-[10px] text-slate-400 uppercase font-mono">Final Score</div>
                <div className="text-base font-black text-amber-400">{score} pts</div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={startGame}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
              >
                Replay Shift
              </button>
              <button
                onClick={onBack}
                className="px-5 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-black text-xs"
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
