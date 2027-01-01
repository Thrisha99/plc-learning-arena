import React, { useState, useEffect } from 'react';
import { Camera, Eye, Zap, ShieldCheck, Activity, RefreshCw, Layers, CheckCircle2, AlertTriangle } from 'lucide-react';

interface CamFeed {
  id: string;
  name: string;
  location: string;
  totalSpots: number;
  occupiedSpots: number;
  evSpots: number;
  fps: number;
  status: 'ONLINE' | 'CALIBRATING';
}

export const SmartParkDetectionSimulator: React.FC = () => {
  const [activeCamId, setActiveCamId] = useState<string>('cam-01');
  const [detectionModel, setDetectionModel] = useState<'yolov8' | 'mobilenet_ssd' | 'sensor_fusion'>('yolov8');
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(85);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState<boolean>(true);
  const [showOccupancyHeatmap, setShowOccupancyHeatmap] = useState<boolean>(false);
  const [liveFps, setLiveFps] = useState<number>(59);

  const cameras: CamFeed[] = [
    { id: 'cam-01', name: 'Camera 01: North Surface Lot', location: 'Section A - Rows 1 to 4', totalSpots: 48, occupiedSpots: 34, evSpots: 8, fps: 60, status: 'ONLINE' },
    { id: 'cam-02', name: 'Camera 02: Rooftop Solar Deck', location: 'Level 04 - Skybridge View', totalSpots: 36, occupiedSpots: 18, evSpots: 12, fps: 58, status: 'ONLINE' },
    { id: 'cam-03', name: 'Camera 03: Underground EV Hub', location: 'Basement B1 - Superchargers', totalSpots: 24, occupiedSpots: 21, evSpots: 24, fps: 60, status: 'ONLINE' },
    { id: 'cam-04', name: 'Camera 04: VIP & Valet Terminal', location: 'Terminal Forecourt', totalSpots: 18, occupiedSpots: 9, evSpots: 4, fps: 59, status: 'ONLINE' }
  ];

  const currentCam = cameras.find(c => c.id === activeCamId) || cameras[0];
  const occupancyPercent = Math.round((currentCam.occupiedSpots / currentCam.totalSpots) * 100);

  // Simulated bounding box data for active camera
  const boundingBoxes = [
    { id: 'box-1', x: 12, y: 20, w: 20, h: 28, label: 'Occupied: Tesla Model 3', conf: 96, isFree: false },
    { id: 'box-2', x: 38, y: 20, w: 20, h: 28, label: 'VACANT [P-02]', conf: 98, isFree: true },
    { id: 'box-3', x: 64, y: 20, w: 20, h: 28, label: 'Occupied: Ford F-150', conf: 92, isFree: false },
    { id: 'box-4', x: 12, y: 55, w: 20, h: 28, label: 'VACANT [P-04 - EV]', conf: 99, isFree: true, isEv: true },
    { id: 'box-5', x: 38, y: 55, w: 20, h: 28, label: 'Occupied: Honda Civic', conf: 94, isFree: false },
    { id: 'box-6', x: 64, y: 55, w: 20, h: 28, label: 'VACANT [P-06]', conf: 95, isFree: true }
  ];

  // Slight jitter in FPS for live feel
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveFps(58 + Math.floor(Math.random() * 4));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-5">
      {/* Top Controller Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Eye className="w-5 h-5 text-teal-400" />
            <span>SmartPark AI Computer Vision & Sensor Detection Hub</span>
          </h3>
          <p className="text-xs text-slate-400">
            Real-time optical spot segmentation, vehicle classifier inference, and ultrasonic telemetry stream.
          </p>
        </div>

        {/* Live Status Tag */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-400 font-bold">EDGE-AI ACTIVE</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300">{liveFps} FPS</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Camera Stream & Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Camera Viewport (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl min-h-[380px] flex flex-col justify-between p-4">
            {/* Camera Header Overlay */}
            <div className="flex items-center justify-between z-10 bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800/80">
              <div className="flex items-center gap-2 text-xs font-bold text-white font-mono">
                <Camera className="w-4 h-4 text-teal-400" />
                <span>{currentCam.name.toUpperCase()}</span>
              </div>
              <div className="text-[10px] font-mono text-teal-400 bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                MODEL: {detectionModel.toUpperCase()}
              </div>
            </div>

            {/* Simulated Live Scene Canvas / Grid */}
            <div className={`relative w-full my-auto h-64 rounded-xl border border-slate-800/60 overflow-hidden ${
              showOccupancyHeatmap ? 'bg-gradient-to-br from-rose-950/40 via-amber-950/30 to-emerald-950/40' : 'bg-slate-900/40'
            }`}>
              {/* Perspective grid lines */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:24px_24px]" />

              {/* Bounding Boxes */}
              {showBoundingBoxes && boundingBoxes.map(box => (
                <div
                  key={box.id}
                  className={`absolute rounded transition-all border-2 flex flex-col justify-between p-1 select-none ${
                    box.isFree
                      ? 'border-emerald-400 bg-emerald-500/10 shadow-[0_0_12px_rgba(52,211,153,0.2)]'
                      : 'border-rose-500 bg-rose-500/10 shadow-[0_0_12px_rgba(244,63,94,0.2)]'
                  }`}
                  style={{
                    left: `${box.x}%`,
                    top: `${box.y}%`,
                    width: `${box.w}%`,
                    height: `${box.h}%`
                  }}
                >
                  <div className={`text-[9px] font-black font-mono px-1 py-0.5 rounded w-fit ${
                    box.isFree ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                  }`}>
                    {box.label}
                  </div>
                  <div className="text-[8px] font-mono text-right text-slate-400">
                    {box.conf}% CONF
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Camera Info */}
            <div className="flex items-center justify-between z-10 bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800/80 text-[11px] font-mono text-slate-400">
              <span>LOC: {currentCam.location}</span>
              <span className="text-emerald-400 font-bold">
                VACANT: {currentCam.totalSpots - currentCam.occupiedSpots} / {currentCam.totalSpots} SLOTS
              </span>
            </div>
          </div>

          {/* Camera Selection Switcher Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {cameras.map(cam => (
              <button
                key={cam.id}
                onClick={() => setActiveCamId(cam.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  activeCamId === cam.id
                    ? 'bg-slate-800 border-teal-500 text-white shadow-md'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold truncate">{cam.name.split(':')[0]}</div>
                <div className="text-[10px] text-teal-400 font-mono mt-1">
                  {cam.totalSpots - cam.occupiedSpots} Free
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: AI Controls & Metrics */}
        <div className="space-y-4">
          {/* Occupancy Stats Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <h4 className="text-xs font-bold text-slate-300 mb-3 flex items-center justify-between">
              <span>OCCUPANCY ANALYTICS</span>
              <span className="font-mono text-teal-400">{occupancyPercent}%</span>
            </h4>

            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 mb-3">
              <div
                className={`h-full transition-all duration-500 ${
                  occupancyPercent > 80 ? 'bg-rose-500' : occupancyPercent > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${occupancyPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-500">TOTAL BAYS</div>
                <div className="font-bold text-white text-base">{currentCam.totalSpots}</div>
              </div>
              <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                <div className="text-[10px] text-slate-500">AVAILABLE</div>
                <div className="font-bold text-emerald-400 text-base">
                  {currentCam.totalSpots - currentCam.occupiedSpots}
                </div>
              </div>
            </div>
          </div>

          {/* Model Inference Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-bold text-slate-300">DETECTION INFERENCE ENGINE</h4>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1.5 font-mono">Model Pipeline:</label>
              <select
                value={detectionModel}
                onChange={e => setDetectionModel(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-500 font-mono"
              >
                <option value="yolov8">YOLOv8-Nano Spot Segmentation</option>
                <option value="mobilenet_ssd">MobileNet-SSD Ultra-Light Edge</option>
                <option value="sensor_fusion">Multi-Modal LiDAR + Optical Fusion</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1 font-mono">
                <span>Confidence Threshold:</span>
                <span className="text-teal-400 font-bold">{confidenceThreshold}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="99"
                value={confidenceThreshold}
                onChange={e => setConfidenceThreshold(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
            </div>

            {/* Visual Overlays Toggles */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>Show Bounding Boxes</span>
                <input
                  type="checkbox"
                  checked={showBoundingBoxes}
                  onChange={e => setShowBoundingBoxes(e.target.checked)}
                  className="rounded accent-teal-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>Occupancy Heatmap Overlay</span>
                <input
                  type="checkbox"
                  checked={showOccupancyHeatmap}
                  onChange={e => setShowOccupancyHeatmap(e.target.checked)}
                  className="rounded accent-teal-400 cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
