import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Square, 
  SkipForward, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Zap, 
  Activity, 
  Sliders, 
  AlertTriangle,
  Flame,
  CheckCircle2
} from 'lucide-react';

interface SimulationPreset {
  id: string;
  name: string;
  description: string;
  execute: (inputs: Record<string, boolean>, state: Record<string, any>) => { outputs: Record<string, boolean>; state: Record<string, any> };
}

export const VirtualPlcLab: React.FC = () => {
  // Simulator mode: 'RUN' | 'STOP' | 'STEP'
  const [plcMode, setPlcMode] = useState<'RUN' | 'STOP' | 'STEP'>('RUN');
  const [scanTimeMs, setScanTimeMs] = useState<number>(4.2);
  const [scanCycleCount, setScanCycleCount] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Field Inputs
  const [inputs, setInputs] = useState<Record<string, boolean>>({
    'I:0/0': false, // Start Pushbutton (Momentary)
    'I:0/1': true,  // Stop Pushbutton (NC contact - true by default when unpressed)
    'I:0/2': false, // Limit Switch (Toggle)
    'I:0/3': false, // Proximity Sensor (Toggle)
    'I:0/4': true,  // Emergency Stop (NC contact - true by default, false when depressed)
    'I:0/5': false, // Selector Switch (false: Manual, true: Auto)
  });

  // Physical Outputs
  const [outputs, setOutputs] = useState<Record<string, boolean>>({
    'O:0/0': false, // Conveyor Motor (Run)
    'O:0/1': false, // Green RUN Lamp
    'O:0/2': true,  // Red STOP Lamp
    'O:0/3': false, // Yellow FAULT Lamp
    'O:0/4': false, // Alarm Siren / Horn
    'O:0/5': false, // Pneumatic Piston (Extend)
    'O:0/6': false, // Solenoid Valve
  });

  // Internal Logic Memory / Registers
  const [internalState, setInternalState] = useState<Record<string, any>>({
    motorLatched: false,
    timerAcc: 0,
    timerPreset: 30, // 3 seconds at 100ms
    boxPosition: 15,  // conveyor animation position %
    pistonPosition: 0 // 0 to 100%
  });

  // Selected preset circuit logic
  const [activePresetId, setActivePresetId] = useState<string>('seal_in_starter');

  const presets: SimulationPreset[] = [
    {
      id: 'seal_in_starter',
      name: 'DOL Motor Starter with Seal-In Latch',
      description: 'Press momentary START (I:0/0) to latch Conveyor Motor (O:0/0). Press STOP (I:0/1) or E-STOP (I:0/4) to drop seal-in.',
      execute: (inMap, st) => {
        const estopHealthy = inMap['I:0/4'];
        const stopUnpressed = inMap['I:0/1'];
        const startPressed = inMap['I:0/0'];

        let latched = st.motorLatched;
        if (!estopHealthy || !stopUnpressed) {
          latched = false;
        } else if (startPressed) {
          latched = true;
        }

        const motorOn = latched && estopHealthy;
        const estopFault = !estopHealthy;

        return {
          outputs: {
            'O:0/0': motorOn,
            'O:0/1': motorOn,
            'O:0/2': !motorOn && !estopFault,
            'O:0/3': estopFault,
            'O:0/4': estopFault,
            'O:0/5': false,
            'O:0/6': motorOn
          },
          state: {
            ...st,
            motorLatched: latched
          }
        };
      }
    },
    {
      id: 'jam_conveyor',
      name: 'Conveyor with Photo-Eye Jam Fault Alarm',
      description: 'Motor runs; if Proximity Sensor (I:0/3) stays blocked for over 2.5 seconds while motor is ON, the system trips a Jam Fault Horn.',
      execute: (inMap, st) => {
        const estopHealthy = inMap['I:0/4'];
        const stopUnpressed = inMap['I:0/1'];
        const startPressed = inMap['I:0/0'];
        const proxBlocked = inMap['I:0/3'];

        let latched = st.motorLatched;
        let timer = st.timerAcc || 0;
        let jamFault = st.jamFault || false;

        if (!estopHealthy || !stopUnpressed) {
          latched = false;
          jamFault = false;
          timer = 0;
        } else if (startPressed) {
          latched = true;
          jamFault = false;
          timer = 0;
        }

        if (latched && proxBlocked) {
          timer += 1;
          if (timer >= 25) { // 2.5s
            jamFault = true;
            latched = false; // trip motor
          }
        } else {
          if (!jamFault) timer = 0;
        }

        const motorOn = latched && !jamFault && estopHealthy;

        return {
          outputs: {
            'O:0/0': motorOn,
            'O:0/1': motorOn,
            'O:0/2': !motorOn && !jamFault,
            'O:0/3': jamFault || !estopHealthy,
            'O:0/4': jamFault, // horn sounds on jam!
            'O:0/5': false,
            'O:0/6': motorOn
          },
          state: {
            ...st,
            motorLatched: latched,
            timerAcc: timer,
            jamFault
          }
        };
      }
    },
    {
      id: 'pneumatic_sorter',
      name: 'Limit Switch Pneumatic Sorter Piston',
      description: 'When Limit Switch (I:0/2) or Proximity (I:0/3) detects a package, the Pneumatic Cylinder (O:0/5) fires to push carton.',
      execute: (inMap, st) => {
        const estopHealthy = inMap['I:0/4'];
        const trigger = inMap['I:0/2'] || inMap['I:0/3'];
        const pistonFire = trigger && estopHealthy;

        return {
          outputs: {
            'O:0/0': inMap['I:0/0'] && estopHealthy,
            'O:0/1': !pistonFire && estopHealthy,
            'O:0/2': !estopHealthy,
            'O:0/3': !estopHealthy,
            'O:0/4': false,
            'O:0/5': pistonFire,
            'O:0/6': pistonFire
          },
          state: {
            ...st,
            pistonPosition: pistonFire ? 100 : 0
          }
        };
      }
    }
  ];

  const activePreset = presets.find(p => p.id === activePresetId) || presets[0];

  // Simulation execution loop (ticks every 100ms)
  useEffect(() => {
    if (plcMode !== 'RUN') return;

    const interval = setInterval(() => {
      setScanCycleCount(c => c + 1);
      setScanTimeMs(parseFloat((2.5 + Math.random() * 2.5).toFixed(1)));

      // Execute current preset logic
      const result = activePreset.execute(inputs, internalState);
      setOutputs(result.outputs);

      // Advance conveyor box animation if motor is running
      setInternalState(prev => {
        const nextState = { ...result.state };
        if (result.outputs['O:0/0']) {
          nextState.boxPosition = ((prev.boxPosition || 0) + 3) % 100;
        }
        return nextState;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [plcMode, inputs, activePreset, internalState]);

  // Single step trigger
  const handleSingleStep = () => {
    setScanCycleCount(c => c + 1);
    const result = activePreset.execute(inputs, internalState);
    setOutputs(result.outputs);
    setInternalState(prev => ({
      ...result.state,
      boxPosition: result.outputs['O:0/0'] ? ((prev.boxPosition || 0) + 4) % 100 : prev.boxPosition
    }));
  };

  // Reset simulator
  const handleResetLab = () => {
    setInputs({
      'I:0/0': false,
      'I:0/1': true,
      'I:0/2': false,
      'I:0/3': false,
      'I:0/4': true,
      'I:0/5': false,
    });
    setOutputs({
      'O:0/0': false,
      'O:0/1': false,
      'O:0/2': true,
      'O:0/3': false,
      'O:0/4': false,
      'O:0/5': false,
      'O:0/6': false,
    });
    setInternalState({
      motorLatched: false,
      timerAcc: 0,
      timerPreset: 30,
      boxPosition: 15,
      pistonPosition: 0,
      jamFault: false
    });
    setScanCycleCount(0);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Hardware Emulation Engine
            </span>
            <span className="text-xs text-slate-400">Digital Twin Workbench</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Virtual PLC Hardware Lab
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Interact with industrial switches, pushbuttons, optical sensors, 3-phase conveyor motors, and pneumatic actuators with real-time scan cycle execution.
          </p>
        </div>

        {/* Engine Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setPlcMode('RUN')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                plcMode === 'RUN'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>RUN</span>
            </button>
            <button
              onClick={() => setPlcMode('STOP')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                plcMode === 'STOP'
                  ? 'bg-red-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>STOP</span>
            </button>
            <button
              onClick={() => { setPlcMode('STEP'); handleSingleStep(); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                plcMode === 'STEP'
                  ? 'bg-cyan-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>STEP</span>
            </button>
          </div>

          {/* Reset */}
          <button
            onClick={handleResetLab}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all border border-slate-700 cursor-pointer"
            title="Reset All I/O & Timers"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Sound Mute */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title="Toggle Audio Feedback"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">PLC Status</span>
          <span className={`px-2 py-0.5 text-xs font-bold uppercase rounded-full ${
            plcMode === 'RUN' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-red-500/20 text-red-400 border border-red-500/40'
          }`}>
            {plcMode}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">Scan Cycle</span>
          <span className="text-xs font-mono font-bold text-cyan-300">
            {scanTimeMs} ms
          </span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">Total Scans</span>
          <span className="text-xs font-mono font-bold text-slate-200">
            {scanCycleCount.toLocaleString()}
          </span>
        </div>
        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">Watchdog</span>
          <span className="text-xs font-bold text-emerald-400">HEALTHY</span>
        </div>
      </div>

      {/* Preset Circuit Selector */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
          Loaded Hardware Circuit Logic Preset
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {presets.map(p => (
            <button
              key={p.id}
              onClick={() => {
                setActivePresetId(p.id);
                handleResetLab();
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                activePresetId === p.id
                  ? 'bg-cyan-500/15 border-cyan-500 text-white shadow-sm'
                  : 'bg-slate-950/60 hover:bg-slate-800/80 border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-bold text-xs text-cyan-300">{p.name}</div>
              <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">{p.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* THE LIVE WORKBENCH (Hardware Interactive Rig) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Rig: Physical Operator Panel & Field Sensors (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Operator Station & Field Inputs
              </h3>
              <p className="text-[11px] text-slate-400">Interactive hardware switches & contacts</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
              Rack 0 / Slot 0 (24VDC)
            </span>
          </div>

          {/* Industrial Pushbuttons Panel */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Control Enclosure Pushbuttons
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Start Button (Momentary NO) */}
              <div className="text-center">
                <button
                  onMouseDown={() => setInputs(prev => ({ ...prev, 'I:0/0': true }))}
                  onMouseUp={() => setInputs(prev => ({ ...prev, 'I:0/0': false }))}
                  onTouchStart={() => setInputs(prev => ({ ...prev, 'I:0/0': true }))}
                  onTouchEnd={() => setInputs(prev => ({ ...prev, 'I:0/0': false }))}
                  className={`w-16 h-16 mx-auto rounded-full border-4 shadow-lg transition-transform active:scale-95 flex items-center justify-center cursor-pointer ${
                    inputs['I:0/0']
                      ? 'bg-emerald-400 border-emerald-300 shadow-emerald-500/50 scale-95 ring-4 ring-emerald-500/30'
                      : 'bg-emerald-600 border-emerald-700 hover:bg-emerald-500 shadow-emerald-950'
                  }`}
                >
                  <span className="text-slate-950 font-black text-xs uppercase">START</span>
                </button>
                <div className="text-[11px] font-bold text-emerald-400 mt-2">I:0/0 (START)</div>
                <div className="text-[10px] text-slate-500">Momentary NO (Hold)</div>
              </div>

              {/* Stop Button (Momentary NC) */}
              <div className="text-center">
                <button
                  onMouseDown={() => setInputs(prev => ({ ...prev, 'I:0/1': false }))} // opening contact
                  onMouseUp={() => setInputs(prev => ({ ...prev, 'I:0/1': true }))}
                  onTouchStart={() => setInputs(prev => ({ ...prev, 'I:0/1': false }))}
                  onTouchEnd={() => setInputs(prev => ({ ...prev, 'I:0/1': true }))}
                  className={`w-16 h-16 mx-auto rounded-full border-4 shadow-lg transition-transform active:scale-95 flex items-center justify-center cursor-pointer ${
                    !inputs['I:0/1']
                      ? 'bg-red-400 border-red-300 shadow-red-500/50 scale-95 ring-4 ring-red-500/30'
                      : 'bg-red-600 border-red-700 hover:bg-red-500 shadow-red-950'
                  }`}
                >
                  <span className="text-white font-black text-xs uppercase">STOP</span>
                </button>
                <div className="text-[11px] font-bold text-red-400 mt-2">I:0/1 (STOP)</div>
                <div className="text-[10px] text-slate-500">Momentary NC (Break)</div>
              </div>
            </div>

            {/* Emergency Stop Mushroom Button */}
            <div className="pt-2 border-t border-slate-800 text-center">
              <button
                onClick={() => setInputs(prev => ({ ...prev, 'I:0/4': !prev['I:0/4'] }))}
                className={`w-20 h-20 mx-auto rounded-full border-4 shadow-2xl transition-all cursor-pointer flex flex-col items-center justify-center ${
                  !inputs['I:0/4']
                    ? 'bg-red-700 border-amber-400 ring-8 ring-red-900/60 shadow-red-600/60 scale-95'
                    : 'bg-red-500 border-red-600 hover:bg-red-400 shadow-red-950'
                }`}
              >
                <AlertTriangle className="w-5 h-5 text-white animate-bounce" />
                <span className="text-[10px] font-black text-white tracking-widest mt-0.5">E-STOP</span>
              </button>
              <div className="text-xs font-bold text-red-400 mt-2">
                I:0/4 (EMERGENCY SHUTDOWN)
              </div>
              <div className="text-[10px] text-slate-400">
                {!inputs['I:0/4'] ? 'TRIPPED (Depressed / Open)' : 'HEALTHY (Pulled out / Closed)'}
              </div>
            </div>
          </div>

          {/* Toggle Switches & Proximity Sensor */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 space-y-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Field Sensors & Limit Switches
            </div>

            {/* Limit Switch Toggle */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <div className="text-xs font-bold text-slate-200">I:0/2 - Mechanical Limit Switch</div>
                <div className="text-[10px] text-slate-400">Position Arm Contact</div>
              </div>
              <button
                onClick={() => setInputs(prev => ({ ...prev, 'I:0/2': !prev['I:0/2'] }))}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  inputs['I:0/2']
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {inputs['I:0/2'] ? 'CLOSED (1)' : 'OPEN (0)'}
              </button>
            </div>

            {/* Proximity Optical Eye Toggle */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <div className="text-xs font-bold text-slate-200">I:0/3 - Photoelectric Sensor</div>
                <div className="text-[10px] text-slate-400">Through-Beam Carton Detection</div>
              </div>
              <button
                onClick={() => setInputs(prev => ({ ...prev, 'I:0/3': !prev['I:0/3'] }))}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  inputs['I:0/3']
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {inputs['I:0/3'] ? 'BLOCKED (1)' : 'CLEAR (0)'}
              </button>
            </div>

            {/* Auto / Manual Selector Switch */}
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <div className="text-xs font-bold text-slate-200">I:0/5 - Auto / Manual Key Switch</div>
                <div className="text-[10px] text-slate-400">Operating Mode Permissive</div>
              </div>
              <button
                onClick={() => setInputs(prev => ({ ...prev, 'I:0/5': !prev['I:0/5'] }))}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                  inputs['I:0/5']
                    ? 'bg-purple-500 text-white border-purple-400'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {inputs['I:0/5'] ? 'AUTO (1)' : 'MANUAL (0)'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Rig: Animated Industrial Machine Twin (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Animated Conveyor & Actuator Graphic */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Industrial Actuators & Conveyor Rig
                </h3>
                <p className="text-[11px] text-slate-400">Live dynamic physical representation</p>
              </div>

              {/* Status Indicator Pilot Lamps */}
              <div className="flex items-center gap-3">
                {/* Green Run */}
                <div className="text-center">
                  <div className={`w-6 h-6 rounded-full border-2 transition-all ${
                    outputs['O:0/1']
                      ? 'bg-emerald-400 border-emerald-300 shadow-lg shadow-emerald-500/50 animate-pulse'
                      : 'bg-emerald-950 border-emerald-900 opacity-30'
                  }`}></div>
                  <span className="text-[9px] font-bold text-slate-400">RUN</span>
                </div>
                {/* Red Stop */}
                <div className="text-center">
                  <div className={`w-6 h-6 rounded-full border-2 transition-all ${
                    outputs['O:0/2']
                      ? 'bg-red-500 border-red-300 shadow-lg shadow-red-500/50'
                      : 'bg-red-950 border-red-900 opacity-30'
                  }`}></div>
                  <span className="text-[9px] font-bold text-slate-400">STOP</span>
                </div>
                {/* Yellow Fault */}
                <div className="text-center">
                  <div className={`w-6 h-6 rounded-full border-2 transition-all ${
                    outputs['O:0/3']
                      ? 'bg-amber-400 border-amber-200 shadow-lg shadow-amber-400/60 animate-ping'
                      : 'bg-amber-950 border-amber-900 opacity-30'
                  }`}></div>
                  <span className="text-[9px] font-bold text-slate-400">FAULT</span>
                </div>
              </div>
            </div>

            {/* CONVEYOR BELT CANVAS / GRAPHIC */}
            <div className="relative h-48 bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col justify-between p-4">
              {/* Overhead Sensor Eyes */}
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                  <div className={`w-2.5 h-2.5 rounded-full ${inputs['I:0/2'] ? 'bg-cyan-400 animate-ping' : 'bg-slate-700'}`}></div>
                  <span className="text-slate-300 text-[10px]">Limit Sw I:0/2</span>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                  <div className={`w-2.5 h-2.5 rounded-full ${inputs['I:0/3'] ? 'bg-amber-400 animate-ping' : 'bg-slate-700'}`}></div>
                  <span className="text-slate-300 text-[10px]">Photoeye I:0/3</span>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                  <div className={`w-2.5 h-2.5 rounded-full ${outputs['O:0/4'] ? 'bg-red-500 animate-bounce' : 'bg-slate-700'}`}></div>
                  <span className="text-slate-300 text-[10px]">Siren O:0/4</span>
                </div>
              </div>

              {/* The Moving Belt */}
              <div className="relative h-16 bg-slate-900 rounded-lg border border-slate-700 flex items-center overflow-hidden">
                {/* Rollers on ends */}
                <div className={`absolute left-0 w-8 h-full bg-slate-800 border-r border-slate-700 flex items-center justify-center ${outputs['O:0/0'] ? 'animate-spin' : ''}`}>
                  <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                </div>
                <div className={`absolute right-0 w-8 h-full bg-slate-800 border-l border-slate-700 flex items-center justify-center ${outputs['O:0/0'] ? 'animate-spin' : ''}`}>
                  <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                </div>

                {/* Moving Parcel / Box */}
                <div
                  className="absolute transition-all duration-100 flex items-center justify-center"
                  style={{ left: `${internalState.boxPosition || 10}%` }}
                >
                  <div className="w-12 h-10 rounded bg-gradient-to-tr from-amber-700 to-amber-500 border border-amber-400 flex flex-col items-center justify-center text-[9px] font-black text-slate-950 shadow-md">
                    <span>BOX</span>
                    <span className="text-[7px]">#884</span>
                  </div>
                </div>

                {/* Pneumatic Cylinder Arm */}
                <div 
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-6 bg-cyan-500 transition-all duration-200 rounded-b shadow-lg ${
                    outputs['O:0/5'] ? 'h-14 bg-cyan-400 shadow-cyan-500/50' : 'h-3'
                  }`}
                >
                  <div className="w-full text-center text-[7px] font-bold text-slate-950">CYL</div>
                </div>
              </div>

              {/* Motor Unit Status */}
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${outputs['O:0/0'] ? 'bg-emerald-400 shadow-md shadow-emerald-400 animate-pulse' : 'bg-slate-700'}`}></div>
                  <span className="font-bold text-slate-200">Motor O:0/0: </span>
                  <span className={outputs['O:0/0'] ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {outputs['O:0/0'] ? 'RUNNING (1750 RPM)' : 'STOPPED (0 RPM)'}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400">
                  {internalState.jamFault ? (
                    <span className="text-red-400 font-bold animate-pulse">FAULT: CONVEYOR JAMMED</span>
                  ) : outputs['O:0/5'] ? (
                    <span className="text-cyan-300 font-bold">CYLINDER EXTENDED</span>
                  ) : (
                    <span>System Nominal</span>
                  )}
                </div>
              </div>
            </div>

            {/* Live I/O Image Table (Memory Bit Map) */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Live I/O Image Table Memory Map
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-2.5">Address</th>
                      <th className="p-2.5">Tag Symbol</th>
                      <th className="p-2.5">Type</th>
                      <th className="p-2.5">Logic State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-950/40 font-mono">
                    {/* Inputs */}
                    {Object.entries(inputs).map(([addr, val]) => (
                      <tr key={addr} className="hover:bg-slate-800/30">
                        <td className="p-2 text-cyan-400 font-bold">{addr}</td>
                        <td className="p-2 text-slate-300 font-sans text-[11px]">
                          {addr === 'I:0/0' ? 'PB_START' : addr === 'I:0/1' ? 'PB_STOP' : addr === 'I:0/2' ? 'LS_CARTON' : addr === 'I:0/3' ? 'PE_PROX' : addr === 'I:0/4' ? 'ESTOP' : 'SW_MODE'}
                        </td>
                        <td className="p-2 text-slate-400 font-sans text-[11px]">Digital Input</td>
                        <td className="p-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            val ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-800 text-slate-500'
                          }`}>
                            {val ? '1 (HIGH)' : '0 (LOW)'}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {/* Outputs */}
                    {Object.entries(outputs).map(([addr, val]) => (
                      <tr key={addr} className="hover:bg-slate-800/30">
                        <td className="p-2 text-amber-400 font-bold">{addr}</td>
                        <td className="p-2 text-slate-300 font-sans text-[11px]">
                          {addr === 'O:0/0' ? 'M_CONVEYOR' : addr === 'O:0/1' ? 'LAMP_RUN' : addr === 'O:0/2' ? 'LAMP_STOP' : addr === 'O:0/3' ? 'LAMP_FAULT' : addr === 'O:0/4' ? 'ALM_HORN' : addr === 'O:0/5' ? 'CYL_EXTEND' : 'VALVE_SOL'}
                        </td>
                        <td className="p-2 text-slate-400 font-sans text-[11px]">Digital Output</td>
                        <td className="p-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            val ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-slate-800 text-slate-500'
                          }`}>
                            {val ? '1 (HIGH)' : '0 (LOW)'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
