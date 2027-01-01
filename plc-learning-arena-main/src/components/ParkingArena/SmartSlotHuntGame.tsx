import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Play, RotateCcw, Brain, CheckCircle2, ChevronRight, Zap, Footprints, ShieldCheck, Sparkles } from 'lucide-react';

interface SmartSlotHuntGameProps {
  onBack: () => void;
  onGameComplete?: (result: any) => void;
}

interface ParkingSpace {
  id: string;
  row: number;
  col: number;
  isOccupied: boolean;
  isEvCharger: boolean;
  isShaded: boolean;
  walkDistanceMeters: number;
  aiScore: number;
}

export const SmartSlotHuntGame: React.FC<SmartSlotHuntGameProps> = ({ onBack, onGameComplete }) => {
  const { recordGameResult } = useAuth();

  const [spaces, setSpaces] = useState<ParkingSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<ParkingSpace | null>(null);
  const [aiOptimalSpace, setAiOptimalSpace] = useState<ParkingSpace | null>(null);
  const [revealAiChoice, setRevealAiChoice] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [efficiencyRating, setEfficiencyRating] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [gameState, setGameState] = useState<'hunting' | 'evaluated'>('hunting');
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Generate 60 parking spaces with realistic attributes
  const generateLot = () => {
    const list: ParkingSpace[] = [];
    let idCounter = 1;

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 12; c++) {
        // Distance to entrance at (r: 0, c: 0)
        const walkDist = Math.round(15 + Math.hypot(r * 18, c * 14));
        const isOccupied = Math.random() < 0.68; // 68% occupied
        const isEvCharger = (r === 0 && c < 4) || (r === 1 && c === 2);
        const isShaded = r >= 3;

        // Compute AI Score: Higher is better
        // Formula: Shorter walk + EV bonus + Shade bonus
        let score = Math.max(10, 100 - (walkDist * 0.7));
        if (isEvCharger) score += 20;
        if (isShaded) score += 10;

        list.push({
          id: `BAY-${idCounter++ < 10 ? '0' : ''}${idCounter - 1}`,
          row: r,
          col: c,
          isOccupied,
          isEvCharger,
          isShaded,
          walkDistanceMeters: walkDist,
          aiScore: isOccupied ? 0 : Math.round(score)
        });
      }
    }

    // Find the single best vacant space according to AI
    const vacantSpaces = list.filter(s => !s.isOccupied);
    vacantSpaces.sort((a, b) => b.aiScore - a.aiScore);
    const best = vacantSpaces[0] || list[0];

    setSpaces(list);
    setAiOptimalSpace(best);
    setSelectedSpace(null);
    setRevealAiChoice(false);
    setElapsedSeconds(0);
    setGameState('hunting');
    setHasSubmitted(false);
  };

  useEffect(() => {
    generateLot();
  }, []);

  useEffect(() => {
    if (gameState === 'hunting') {
      const timer = setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  const handleSelectSpace = (space: ParkingSpace) => {
    if (space.isOccupied || gameState === 'evaluated') return;
    setSelectedSpace(space);
  };

  const handleConfirmChoice = async () => {
    if (!selectedSpace || !aiOptimalSpace) return;
    setRevealAiChoice(true);
    setGameState('evaluated');

    // Efficiency: (User Score / AI Optimal Score) * 100
    const eff = Math.min(100, Math.round((selectedSpace.aiScore / aiOptimalSpace.aiScore) * 100));
    setEfficiencyRating(eff);

    const timePenalty = Math.min(200, elapsedSeconds * 8);
    const finalScore = Math.max(100, Math.round((eff * 18) - timePenalty));
    setScore(finalScore);

    const stars = eff >= 95 ? 3 : eff >= 80 ? 2 : 1;

    if (!hasSubmitted) {
      setHasSubmitted(true);
      const xpEarned = Math.round(250 * (stars / 3));
      await recordGameResult({
        gameId: 'smart-slot-hunt',
        gameTitle: 'Smart Slot Hunt',
        score: finalScore,
        accuracy: eff,
        timeSeconds: elapsedSeconds,
        collisions: 0,
        stars,
        xpEarned,
        details: `Selected ${selectedSpace.id} (${selectedSpace.walkDistanceMeters}m walk) with ${eff}% AI efficiency.`
      });
      if (onGameComplete) {
        onGameComplete({ score: finalScore, accuracy: eff, stars });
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
              <span>Smart Slot Hunt</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-950 text-teal-400 border border-teal-800">
                LEVEL 5
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Pick the most efficient vacant spot closest to the mall entrance with shade/EV perks. Compare against SmartPark AI!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="text-slate-400">Time:</span>
            <span className="font-bold text-cyan-400">{elapsedSeconds}s</span>
          </div>
          <button
            onClick={generateLot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reshuffle Lot</span>
          </button>
        </div>
      </div>

      {/* Main Lot Grid */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800 text-xs">
          <div className="flex items-center gap-4 text-slate-300">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Vacant Spot
            </span>
            <span className="flex items-center gap-1.5 font-bold">
              <span className="w-3 h-3 rounded bg-slate-800 inline-block border border-slate-700" /> Occupied
            </span>
            <span className="flex items-center gap-1.5 font-bold text-teal-400">
              ⚡ EV Charging
            </span>
            <span className="flex items-center gap-1.5 font-bold text-indigo-400">
              ☂️ Shaded Canopy
            </span>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-xl border border-slate-800 text-slate-300 font-mono text-[11px]">
            <span>Mall Entrance: 📍 Top Left</span>
          </div>
        </div>

        {/* 5 Rows x 12 Cols Parking Grid */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 max-w-4xl mx-auto my-3">
          {spaces.map(space => {
            const isSelected = selectedSpace?.id === space.id;
            const isAiBest = revealAiChoice && aiOptimalSpace?.id === space.id;

            return (
              <button
                key={space.id}
                onClick={() => handleSelectSpace(space)}
                disabled={space.isOccupied || gameState === 'evaluated'}
                className={`relative h-20 rounded-xl border transition-all flex flex-col items-center justify-between p-1.5 cursor-pointer ${
                  space.isOccupied
                    ? 'bg-slate-900/60 border-slate-800 text-slate-600 opacity-60 cursor-not-allowed'
                    : isAiBest
                    ? 'bg-purple-950/80 border-purple-400 ring-2 ring-purple-400 text-purple-200 animate-pulse'
                    : isSelected
                    ? 'bg-emerald-950/80 border-emerald-400 ring-2 ring-emerald-400 text-emerald-200'
                    : 'bg-slate-900/90 border-slate-700 hover:border-emerald-500 hover:bg-emerald-950/20 text-slate-300'
                }`}
              >
                {/* Badges */}
                <div className="w-full flex justify-between items-center text-[9px] font-mono">
                  <span>{space.id.replace('BAY-', '')}</span>
                  <div className="flex gap-0.5">
                    {space.isEvCharger && <span>⚡</span>}
                    {space.isShaded && <span>☂️</span>}
                  </div>
                </div>

                {/* Car Silhouette if occupied */}
                {space.isOccupied ? (
                  <div className="w-5 h-8 bg-slate-800 rounded-sm border border-slate-700 my-auto" />
                ) : (
                  <div className="my-auto text-[10px] font-mono text-emerald-400 font-bold">
                    {space.walkDistanceMeters}m
                  </div>
                )}

                <div className="text-[9px] font-bold">
                  {space.isOccupied ? 'BUSY' : isSelected ? 'CHOSEN' : 'FREE'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selection Confirmation Bar */}
        {selectedSpace && gameState === 'hunting' && (
          <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-mono font-black text-emerald-400">
                {selectedSpace.id}
              </div>
              <div>
                <div className="text-xs font-bold text-white">Your Selected Spot: {selectedSpace.id}</div>
                <div className="text-[11px] text-slate-400">
                  Walking Distance: <strong className="text-emerald-400">{selectedSpace.walkDistanceMeters} meters</strong> •
                  {selectedSpace.isEvCharger ? ' EV Charger Included • ' : ''}
                  {selectedSpace.isShaded ? ' Shaded Canopy' : ' Open Daylight'}
                </div>
              </div>
            </div>

            <button
              onClick={handleConfirmChoice}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors cursor-pointer"
            >
              <Brain className="w-4 h-4" />
              <span>COMPARE AGAINST SMARTPARK AI</span>
            </button>
          </div>
        )}

        {/* Evaluation Comparison Report */}
        {gameState === 'evaluated' && selectedSpace && aiOptimalSpace && (
          <div className="mt-5 p-5 rounded-2xl bg-slate-900/90 border border-slate-800 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-teal-400" />
                <h3 className="text-sm font-black text-white">AI Efficiency Comparison Report</h3>
              </div>
              <div className="text-sm font-mono font-black text-teal-400">
                Efficiency: {efficiencyRating}%
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* User Pick */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-xs font-bold text-emerald-400 mb-2">👤 Your Choice: {selectedSpace.id}</div>
                <div className="text-xs text-slate-300 space-y-1">
                  <div>Walk to Entrance: <strong>{selectedSpace.walkDistanceMeters} meters</strong></div>
                  <div>EV Supercharger: <strong>{selectedSpace.isEvCharger ? 'Yes (+20pts)' : 'No'}</strong></div>
                  <div>Weather Shade: <strong>{selectedSpace.isShaded ? 'Yes (+10pts)' : 'No'}</strong></div>
                  <div>Slot Efficiency Score: <strong className="text-emerald-400">{selectedSpace.aiScore} pts</strong></div>
                </div>
              </div>

              {/* AI Recommendation */}
              <div className="p-3 rounded-xl bg-slate-950 border border-purple-900/50">
                <div className="text-xs font-bold text-purple-400 mb-2">🤖 SmartPark AI Optimal: {aiOptimalSpace.id}</div>
                <div className="text-xs text-slate-300 space-y-1">
                  <div>Walk to Entrance: <strong>{aiOptimalSpace.walkDistanceMeters} meters</strong></div>
                  <div>EV Supercharger: <strong>{aiOptimalSpace.isEvCharger ? 'Yes (+20pts)' : 'No'}</strong></div>
                  <div>Weather Shade: <strong>{aiOptimalSpace.isShaded ? 'Yes (+10pts)' : 'No'}</strong></div>
                  <div>Slot Efficiency Score: <strong className="text-purple-400">{aiOptimalSpace.aiScore} pts</strong></div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <div className="text-xs text-slate-400">
                Total Score Awarded: <strong className="text-amber-400 font-mono text-sm">{score} PTS</strong>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={generateLot}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
                >
                  Play Another Round
                </button>
                <button
                  onClick={onBack}
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs"
                >
                  Back to Arena
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
