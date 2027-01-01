import React, { useState } from 'react';
import { LadderComponentType, LadderInstruction, Rung } from '../../types';
import { 
  Play, 
  Square, 
  Plus, 
  Trash2, 
  Save, 
  Download, 
  Upload, 
  Edit3, 
  Check, 
  Zap, 
  RotateCcw,
  Clock,
  Layers,
  ChevronDown
} from 'lucide-react';

interface LocalLadderProgram {
  title: string;
  description: string;
  rungs: Rung[];
}

export const LadderLogicEditor: React.FC = () => {
  // Initial demo program: Classic 3-wire motor starter with seal-in latch
  const [program, setProgram] = useState<LocalLadderProgram>({
    title: 'Standard Motor Starter Program',
    description: 'Direct-on-line starter with Start, Stop, and Seal-in auxiliary contact',
    rungs: [
      {
        id: 'rung-0',
        comment: 'Main motor starter seal-in circuit with E-Stop protection',
        mainBranch: [
          { id: 'inst-0', type: 'NO_CONTACT', tag: 'I:0/4', label: 'ESTOP_OK' },
          { id: 'inst-1', type: 'NC_CONTACT', tag: 'I:0/1', label: 'PB_STOP' },
          { id: 'inst-2', type: 'NO_CONTACT', tag: 'I:0/0', label: 'PB_START' },
          { id: 'inst-3', type: 'COIL', tag: 'O:0/0', label: 'MOTOR_COIL' }
        ],
        parallelBranches: [
          [
            { id: 'b-inst-0', type: 'NO_CONTACT', tag: 'O:0/0', label: 'SEAL_IN_AUX' }
          ]
        ]
      },
      {
        id: 'rung-1',
        comment: 'Green run indicator lamp energized whenever motor is active',
        mainBranch: [
          { id: 'inst-4', type: 'NO_CONTACT', tag: 'O:0/0', label: 'MOTOR_COIL' },
          { id: 'inst-5', type: 'COIL', tag: 'O:0/1', label: 'LAMP_RUN' }
        ]
      },
      {
        id: 'rung-2',
        comment: 'Red standby lamp energized when motor is inactive',
        mainBranch: [
          { id: 'inst-6', type: 'NC_CONTACT', tag: 'O:0/0', label: 'MOTOR_COIL' },
          { id: 'inst-7', type: 'COIL', tag: 'O:0/2', label: 'LAMP_STOP' }
        ]
      }
    ]
  });

  // Bit memory simulation map
  const [memoryTable, setMemoryTable] = useState<Record<string, boolean>>({
    'I:0/0': false, // PB_START
    'I:0/1': false, // PB_STOP (Pressed = true)
    'I:0/2': false, // LIMIT_SW
    'I:0/3': false, // PROX_SENSOR
    'I:0/4': true,  // ESTOP_OK (True when healthy)
    'O:0/0': false, // MOTOR_COIL
    'O:0/1': false, // LAMP_RUN
    'O:0/2': true,  // LAMP_STOP
    'B3:0/0': false // Internal bit
  });

  // Selected instruction modal/editor
  const [editingInst, setEditingInst] = useState<{ rungId: string; inst: LadderInstruction } | null>(null);

  // Evaluate ladder rungs and return calculated power flow & updated outputs
  const evaluateProgram = (mem: Record<string, boolean>) => {
    const updatedMem = { ...mem };

    program.rungs.forEach((rung: Rung) => {
      let mainPathTrue = true;
      const contacts = rung.mainBranch.filter((i: LadderInstruction) => i.type === 'NO_CONTACT' || i.type === 'NC_CONTACT');
      const coils = rung.mainBranch.filter((i: LadderInstruction) => i.type === 'COIL' || i.type === 'LATCH_COIL' || i.type === 'UNLATCH_COIL');

      contacts.forEach((c: LadderInstruction) => {
        const bitVal = updatedMem[c.tag] || false;
        if (c.type === 'NO_CONTACT' && !bitVal) mainPathTrue = false;
        if (c.type === 'NC_CONTACT' && bitVal) mainPathTrue = false;
      });

      // Check parallel branch OR logic
      let parallelPathTrue = false;
      if (rung.parallelBranches && rung.parallelBranches.length > 0) {
        rung.parallelBranches.forEach((branchInsts: LadderInstruction[]) => {
          let bTrue = true;
          branchInsts.forEach((bi: LadderInstruction) => {
            const bVal = updatedMem[bi.tag] || false;
            if (bi.type === 'NO_CONTACT' && !bVal) bTrue = false;
            if (bi.type === 'NC_CONTACT' && bVal) bTrue = false;
          });
          if (bTrue) parallelPathTrue = true;
        });
      }

      const rungPower = mainPathTrue || parallelPathTrue;

      coils.forEach((coil: LadderInstruction) => {
        if (coil.type === 'COIL') {
          updatedMem[coil.tag] = rungPower;
        } else if (coil.type === 'LATCH_COIL') {
          if (rungPower) updatedMem[coil.tag] = true;
        } else if (coil.type === 'UNLATCH_COIL') {
          if (rungPower) updatedMem[coil.tag] = false;
        }
      });
    });

    return updatedMem;
  };

  const toggleInputBit = (addr: string) => {
    const nextMem = { ...memoryTable, [addr]: !memoryTable[addr] };
    const resolved = evaluateProgram(nextMem);
    setMemoryTable(resolved);
  };

  const addRung = () => {
    const newRungId = `rung-${Date.now()}`;
    const newRung: Rung = {
      id: newRungId,
      comment: `New logic rung ${program.rungs.length}`,
      mainBranch: [
        { id: `inst-${Date.now()}-1`, type: 'NO_CONTACT', tag: 'I:0/0', label: 'INPUT' },
        { id: `inst-${Date.now()}-2`, type: 'COIL', tag: 'O:0/3', label: 'OUTPUT' }
      ]
    };
    setProgram((prev: LocalLadderProgram) => ({ ...prev, rungs: [...prev.rungs, newRung] }));
  };

  const deleteRung = (rungId: string) => {
    setProgram((prev: LocalLadderProgram) => ({
      ...prev,
      rungs: prev.rungs.filter((r: Rung) => r.id !== rungId)
    }));
  };

  const addInstructionToRung = (rungId: string, type: LadderComponentType) => {
    setProgram((prev: LocalLadderProgram) => {
      const rungs = prev.rungs.map((r: Rung) => {
        if (r.id !== rungId) return r;
        const newInst: LadderInstruction = {
          id: `inst-${Date.now()}`,
          type,
          tag: type.includes('COIL') ? 'O:0/0' : 'I:0/0',
          label: type.includes('COIL') ? 'COIL' : 'CONTACT'
        };
        return { ...r, mainBranch: [...r.mainBranch, newInst] };
      });
      return { ...prev, rungs };
    });
  };

  const saveEditedInstruction = () => {
    if (!editingInst) return;
    setProgram((prev: LocalLadderProgram) => {
      const rungs = prev.rungs.map((r: Rung) => {
        if (r.id !== editingInst.rungId) return r;
        const mainBranch = r.mainBranch.map((i: LadderInstruction) => i.id === editingInst.inst.id ? editingInst.inst : i);
        return { ...r, mainBranch };
      });
      return { ...prev, rungs };
    });
    setEditingInst(null);
  };

  const isInstructionConducting = (inst: LadderInstruction) => {
    const bit = memoryTable[inst.tag] || false;
    if (inst.type === 'NO_CONTACT') return bit;
    if (inst.type === 'NC_CONTACT') return !bit;
    if (inst.type === 'COIL') return bit;
    return bit;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              IEC 61131-3 Ladder Diagram
            </span>
            <span className="text-xs text-slate-400">Visual Relay Schematic Builder</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Ladder Logic Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Construct industrial rungs with NO/NC contacts, coils, timers, counters, and parallel branches. Test live power flow with interactive input toggles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={addRung}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Rung</span>
          </button>

          <button
            onClick={() => {
              const res = evaluateProgram(memoryTable);
              setMemoryTable(res);
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition-all cursor-pointer"
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>Solve Logic</span>
          </button>
        </div>
      </div>

      {/* Interactive Simulation Bit Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Interactive Test Inputs & Bit Memory (Click to Toggle Bit State)
          </span>
          <span className="text-[10px] text-cyan-400">Live Power Flow Simulation</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(memoryTable).map(([addr, state]) => (
            <button
              key={addr}
              onClick={() => toggleInputBit(addr)}
              className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                state
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${state ? 'bg-emerald-400 animate-pulse' : 'bg-slate-700'}`}></span>
              <span>{addr}</span>
              <span className="text-[10px] opacity-75">{state ? '1' : '0'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* THE LADDER DIAGRAM CANVAS */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-x-auto">
        <div className="min-w-[800px] space-y-6">
          {/* Rails Header */}
          <div className="flex justify-between items-center text-xs font-mono font-bold text-slate-500 px-6 border-b border-slate-800 pb-2">
            <span className="text-emerald-400 flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              <span>POWER RAIL L1 (+24VDC)</span>
            </span>
            <span className="text-slate-400">COMMON RETURN L2 (0VDC)</span>
          </div>

          {/* Rungs Container */}
          <div className="relative border-l-4 border-r-4 border-emerald-500/80 px-6 py-4 space-y-8 bg-slate-900/30 rounded-lg">
            {program.rungs.map((rung: Rung, rungIdx: number) => (
              <div key={rung.id} className="relative group p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all">
                {/* Rung header & comment */}
                <div className="flex items-center justify-between text-xs text-slate-400 mb-3 pb-2 border-b border-slate-800/60">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-950 text-cyan-400 font-mono font-bold text-[11px]">
                      RUNG {rungIdx.toString().padStart(2, '0')}
                    </span>
                    <span className="text-slate-300 text-xs italic">{rung.comment}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Add instructions dropdown */}
                    <div className="flex items-center gap-1 bg-slate-950 rounded-lg p-1 border border-slate-800 text-[10px]">
                      <button
                        onClick={() => addInstructionToRung(rung.id, 'NO_CONTACT')}
                        className="px-2 py-0.5 rounded hover:bg-slate-800 text-cyan-300 cursor-pointer"
                        title="Add NO Contact --[ ]--"
                      >
                        + NO
                      </button>
                      <button
                        onClick={() => addInstructionToRung(rung.id, 'NC_CONTACT')}
                        className="px-2 py-0.5 rounded hover:bg-slate-800 text-amber-300 cursor-pointer"
                        title="Add NC Contact --[/]--"
                      >
                        + NC
                      </button>
                      <button
                        onClick={() => addInstructionToRung(rung.id, 'COIL')}
                        className="px-2 py-0.5 rounded hover:bg-slate-800 text-emerald-300 cursor-pointer"
                        title="Add Output Coil --( )--"
                      >
                        + COIL
                      </button>
                    </div>

                    <button
                      onClick={() => deleteRung(rung.id)}
                      className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                      title="Delete Rung"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* The Graphic Wire & Instructions */}
                <div className="relative flex items-center justify-between py-6">
                  {/* Left horizontal bus line */}
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-800 -translate-y-1/2 z-0"></div>

                  {/* Left contacts list */}
                  <div className="relative z-10 flex items-center gap-6 pl-2">
                    {rung.mainBranch.filter((i: LadderInstruction) => i.type === 'NO_CONTACT' || i.type === 'NC_CONTACT').map((inst: LadderInstruction) => {
                      const conducting = isInstructionConducting(inst);
                      return (
                        <div
                          key={inst.id}
                          onClick={() => setEditingInst({ rungId: rung.id, inst })}
                          className={`flex flex-col items-center p-2 rounded-lg border transition-all cursor-pointer ${
                            conducting
                              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/20 ring-2 ring-emerald-500/30'
                              : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-cyan-500'
                          }`}
                        >
                          <span className="text-[10px] font-bold font-mono">{inst.tag}</span>
                          <div className="text-xl font-mono my-0.5 tracking-tighter">
                            {inst.type === 'NO_CONTACT' ? '--[  ]--' : '--[ / ]--'}
                          </div>
                          <span className="text-[9px] text-slate-400 uppercase font-semibold">{inst.label || inst.type}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right side coils list */}
                  <div className="relative z-10 flex items-center gap-6 pr-2">
                    {rung.mainBranch.filter((i: LadderInstruction) => i.type === 'COIL' || i.type === 'LATCH_COIL' || i.type === 'UNLATCH_COIL').map((inst: LadderInstruction) => {
                      const active = memoryTable[inst.tag] || false;
                      return (
                        <div
                          key={inst.id}
                          onClick={() => setEditingInst({ rungId: rung.id, inst })}
                          className={`flex flex-col items-center p-2 rounded-lg border transition-all cursor-pointer ${
                            active
                              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300 shadow-lg shadow-emerald-500/30 ring-2 ring-emerald-500/40'
                              : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-cyan-500'
                          }`}
                        >
                          <span className="text-[10px] font-bold font-mono">{inst.tag}</span>
                          <div className="text-xl font-mono my-0.5 tracking-tighter">
                            {inst.type === 'COIL' ? '--(  )--' : inst.type === 'LATCH_COIL' ? '--( L )--' : '--( U )--'}
                          </div>
                          <span className="text-[9px] text-slate-400 uppercase font-semibold">{inst.label || inst.type}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Parallel Branch (Seal-In) if present */}
                {rung.parallelBranches && rung.parallelBranches.length > 0 && (
                  <div className="relative pl-8 pt-2 pb-1">
                    <div className="absolute left-6 top-0 bottom-4 w-0.5 bg-cyan-600"></div>
                    <div className="inline-flex items-center gap-2 p-2 bg-slate-950/80 rounded-lg border border-cyan-800/50">
                      <span className="text-[9px] text-cyan-400 font-bold uppercase">Parallel Branch:</span>
                      {rung.parallelBranches[0].map((bi: LadderInstruction) => (
                        <span key={bi.id} className="text-xs font-mono text-cyan-300 font-bold">
                          --[ ]-- {bi.tag} ({bi.label})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Instruction Modal */}
      {editingInst && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Edit Ladder Instruction</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Instruction Type</label>
              <select
                value={editingInst.inst.type}
                onChange={(e) => setEditingInst(prev => prev ? { ...prev, inst: { ...prev.inst, type: e.target.value as any } } : null)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white"
              >
                <option value="NO_CONTACT">Normally Open Contact --[ ]--</option>
                <option value="NC_CONTACT">Normally Closed Contact --[/]--</option>
                <option value="COIL">Output Coil --( )--</option>
                <option value="LATCH_COIL">Latch Coil --(L)--</option>
                <option value="UNLATCH_COIL">Unlatch Coil --(U)--</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tag Address</label>
              <input
                type="text"
                value={editingInst.inst.tag}
                onChange={(e) => setEditingInst(prev => prev ? { ...prev, inst: { ...prev.inst, tag: e.target.value } } : null)}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-950 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Descriptor Tag Label</label>
              <input
                type="text"
                value={editingInst.inst.label || ''}
                onChange={(e) => setEditingInst(prev => prev ? { ...prev, inst: { ...prev.inst, label: e.target.value } } : null)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setEditingInst(null)}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={saveEditedInstruction}
                className="flex-1 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
