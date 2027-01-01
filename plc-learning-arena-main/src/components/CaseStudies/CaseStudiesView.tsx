import React, { useState } from 'react';
import { INDUSTRIAL_CASE_STUDIES } from '../../data/caseStudiesData';
import { CaseStudy } from '../../types';
import { 
  Briefcase, 
  CheckCircle2, 
  FileText, 
  Layers, 
  Cpu, 
  Zap, 
  ArrowRight,
  Code2,
  Building2
} from 'lucide-react';

export const CaseStudiesView: React.FC = () => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(INDUSTRIAL_CASE_STUDIES[0].id);
  const activeCase = INDUSTRIAL_CASE_STUDIES.find(c => c.id === selectedCaseId) || INDUSTRIAL_CASE_STUDIES[0];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Industrial Case Studies
            </span>
            <span className="text-xs text-slate-400">6 Real-World Automated Plants</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Factory Automation Case Studies
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Examine production-proven blueprints for Municipal Water Treatment, 4-Way Traffic Intersections, High-Speed Bottling, Industrial Goods Elevators, Packaging Palletizers, and Optical Sorting lines.
          </p>
        </div>
      </div>

      {/* Grid: 6 Case Studies Navigator */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {INDUSTRIAL_CASE_STUDIES.map((cs) => {
          const isSelected = cs.id === selectedCaseId;
          return (
            <button
              key={cs.id}
              onClick={() => setSelectedCaseId(cs.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-cyan-500/15 border-cyan-500 text-white shadow-md'
                  : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-400'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 truncate">
                Case #{cs.id.replace('case-', '')}
              </div>
              <div className="text-xs font-bold text-slate-200 mt-0.5 truncate">
                {cs.title.split(' ')[0]} {cs.title.split(' ')[1]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Selected Case Study Detail */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Title & Facility */}
        <div className="pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Building2 className="w-4 h-4 text-cyan-400" />
            <span>Facility: {activeCase.facility}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            {activeCase.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
            {activeCase.summary}
          </p>
        </div>

        {/* Engineering Objective */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1.5 flex items-center gap-1.5">
            <Zap className="w-4 h-4" />
            <span>Process Engineering Objective</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {activeCase.objective}
          </p>
        </div>

        {/* I/O Pin List */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Hardware Instrumentation & I/O Schedule
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-2.5">Type</th>
                  <th className="p-2.5">Address</th>
                  <th className="p-2.5">Symbol Tag</th>
                  <th className="p-2.5">Process Function</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-950/50 font-mono">
                {activeCase.ioList.map((io, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30">
                    <td className="p-2.5 font-sans">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        io.type === 'Input' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {io.type}
                      </span>
                    </td>
                    <td className="p-2.5 text-cyan-300 font-bold">{io.address}</td>
                    <td className="p-2.5 text-slate-200 font-bold">{io.symbol}</td>
                    <td className="p-2.5 text-slate-400 font-sans">{io.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operational Sequence Steps */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Functional Automation Sequence (SFC / Steps)
          </h3>
          <div className="space-y-2">
            {activeCase.steps.map((step, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 text-xs text-slate-300 flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Solution Rung Code */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
            <Code2 className="w-4 h-4" />
            <span>Recommended PLC Ladder Diagram Implementation</span>
          </h3>
          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
            {activeCase.recommendedSolution}
          </pre>
        </div>
      </div>
    </div>
  );
};
