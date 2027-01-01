import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ALL_BADGES } from '../../data/badgesData';
import { 
  Award, 
  Download, 
  Printer, 
  CheckCircle2, 
  Lock, 
  ShieldCheck, 
  QrCode, 
  Sparkles,
  ExternalLink,
  Flame
} from 'lucide-react';

interface CertificateTrack {
  id: string;
  title: string;
  subtitle: string;
  minLevel: number;
  minLessons: number;
  minChallenges: number;
  minGames?: number;
  badgeRequired?: string;
}

export const CertificateView: React.FC = () => {
  const { user, earnCertificate } = useAuth();
  const certRef = useRef<HTMLDivElement>(null);

  const tracks: CertificateTrack[] = [
    {
      id: 'cert-plc-fundamentals',
      title: 'Certified PLC Fundamentals Associate',
      subtitle: 'Issued for demonstrated competency in IEC 61131-3, Digital I/O Topologies & Scan Cycle Execution',
      minLevel: 3,
      minLessons: 5,
      minChallenges: 5
    },
    {
      id: 'cert-ladder-specialist',
      title: 'Certified Ladder Logic Specialist',
      subtitle: 'Issued for proficiency in Timers, High-Speed Counters, Interlocking & Actuator Sequencing',
      minLevel: 10,
      minLessons: 9,
      minChallenges: 15
    },
    {
      id: 'cert-industrial-automation-engineer',
      title: 'Certified Industrial Automation Engineer',
      subtitle: 'The highest professional credential: Full Plant SCADA, Safety PLCs & Industry 4.0 Integration',
      minLevel: 20,
      minLessons: 13,
      minChallenges: 30
    },
    {
      id: 'cert-smartpark-master',
      title: 'SmartPark Autonomous & Precision Parking Master',
      subtitle: 'Awarded for exceptional mastery of Computer Vision spot detection, multi-deck trajectory navigation & zero-collision control',
      minLevel: 5,
      minLessons: 0,
      minChallenges: 0,
      minGames: 3
    }
  ];

  const [activeCertTrack, setActiveCertTrack] = useState<CertificateTrack>(tracks[0]);

  // Check if user is eligible for a cert
  const isEligible = (track: CertificateTrack) => {
    if (!user) return false;
    const passesLevel = user.level >= track.minLevel;
    const passesLessons = user.completedLessons.length >= track.minLessons;
    const passesChallenges = user.completedChallenges.length >= track.minChallenges;
    const passesGames = track.minGames ? (user.gameHistory?.length || 0) >= track.minGames : true;
    return passesLevel && passesLessons && passesChallenges && passesGames;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleClaim = (trackId: string) => {
    earnCertificate(trackId);
  };

  const certNumber = `PLC-ARENA-2026-${(user?.id.charCodeAt(user?.id.length - 1) || 42) * 123}-VERIFIED`;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Verified Credentials
            </span>
            <span className="text-xs text-slate-400">ReportLab / Printable Certificates</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Certificates & Professional Honors
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Earn globally verifiable automation certificates upon mastering modules and passing challenge benchmarks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Official Certificate</span>
          </button>
        </div>
      </div>

      {/* Tracks Selection Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tracks.map((track) => {
          const eligible = isEligible(track);
          const claimed = user?.earnedCertificates.includes(track.id);
          const isSelected = activeCertTrack.id === track.id;

          return (
            <div
              key={track.id}
              onClick={() => setActiveCertTrack(track)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-cyan-500/15 border-cyan-500 text-white shadow-lg ring-1 ring-cyan-500/40'
                  : 'bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-2xl">🎓</span>
                  {claimed ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Claimed</span>
                    </span>
                  ) : eligible ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-700">
                      Eligible to Claim
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>Locked</span>
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white line-clamp-1">{track.title}</h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{track.subtitle}</p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Required Level:</span>
                  <span className={user && user.level >= track.minLevel ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                    L{track.minLevel} ({user?.level || 1})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Required Modules:</span>
                  <span className={user && user.completedLessons.length >= track.minLessons ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                    {track.minLessons} ({user?.completedLessons.length || 0})
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* OFFICIAL CERTIFICATE PREVIEW CANVAS */}
      <div className="p-4 sm:p-8 bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl flex justify-center">
        <div
          ref={certRef}
          className="w-full max-w-4xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border-8 border-amber-500/40 rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl print:border-black print:text-black print:bg-white"
        >
          {/* Inner ornamental border */}
          <div className="border-2 border-dashed border-amber-500/20 p-6 sm:p-8 rounded-xl relative">
            {/* Header branding */}
            <div className="flex items-center justify-between pb-6 border-b border-slate-800">
              <div className="text-left">
                <div className="text-xs font-mono font-bold text-amber-400 tracking-widest uppercase">
                  PLC LEARNING ARENA
                </div>
                <div className="text-[10px] text-slate-400">
                  Global Industrial Automation & IEC 61131 Council
                </div>
              </div>

              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-slate-950 font-black text-lg shadow-lg">
                ⚡
              </div>
            </div>

            {/* Certificate Title */}
            <div className="my-8 space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Official Certificate of Industrial Mastery
              </div>
              <h2 className="text-2xl sm:text-4xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200">
                {activeCertTrack.title}
              </h2>
              <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed mt-2">
                This credential certifies that the undersigned automation engineer has successfully demonstrated rigorous hands-on proficiency in ladder logic programming, deterministic scan cycle architectures, and industrial safety compliance.
              </p>
            </div>

            {/* Recipient Name */}
            <div className="my-6">
              <div className="text-xs text-slate-500 uppercase font-semibold">Awarded To</div>
              <div className="text-2xl sm:text-3xl font-black text-white underline decoration-amber-500/50 underline-offset-8 mt-1">
                {user?.fullName || 'Alex Vance'}
              </div>
              <div className="text-xs text-cyan-400 mt-2 font-medium">
                {user?.college || 'National Engineering Institute'} • {user?.branch || 'Mechatronics Engineering'}
              </div>
            </div>

            {/* Signatures & Seal */}
            <div className="mt-12 pt-6 border-t border-slate-800 grid grid-cols-3 gap-4 items-end text-xs">
              <div className="text-left">
                <div className="font-serif italic text-slate-300 text-sm">Dr. Robert Sterling</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Dean of Automation Engineering</div>
                <div className="text-[9px] text-slate-600 font-mono">ID: FAC-884-PLC</div>
              </div>

              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full border-2 border-amber-400/60 p-1 flex flex-col items-center justify-center text-amber-300 bg-amber-950/30 shadow-inner">
                  <ShieldCheck className="w-6 h-6" />
                  <span className="text-[7px] font-black uppercase tracking-wider mt-0.5">VERIFIED</span>
                </div>
                <div className="text-[9px] font-mono text-slate-500 mt-1">{certNumber}</div>
              </div>

              <div className="text-right">
                <div className="font-serif italic text-slate-300 text-sm">Elena Rostova</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Director, Industrial Controls</div>
                <div className="text-[9px] text-slate-600 font-mono">Date: {new Date().toLocaleDateString()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
