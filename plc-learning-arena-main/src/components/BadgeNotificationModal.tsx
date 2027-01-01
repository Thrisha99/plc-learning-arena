import React from 'react';
import { Badge } from '../types';

interface BadgeNotificationModalProps {
  badge: Badge | null;
  onClose: () => void;
}

export const BadgeNotificationModal: React.FC<BadgeNotificationModalProps> = ({ badge, onClose }) => {
  if (!badge) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 border-2 border-amber-500/50 rounded-2xl p-6 text-center shadow-2xl shadow-amber-500/20 transform animate-scaleUp">
        {/* Glow effect */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-amber-500/30 rounded-full blur-2xl pointer-events-none"></div>

        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-amber-400/30 to-yellow-500/20 border border-amber-400/50 flex items-center justify-center text-4xl shadow-inner">
          {badge.icon}
        </div>

        <div className="inline-block px-3 py-1 mb-2 text-xs font-bold tracking-wider text-amber-400 uppercase bg-amber-950/60 border border-amber-500/40 rounded-full">
          Achievement Unlocked!
        </div>

        <h3 className="text-2xl font-black text-white tracking-wide mb-2">
          {badge.title}
        </h3>

        <p className="text-sm text-slate-300 mb-6 leading-relaxed">
          {badge.description}
        </p>

        <div className="bg-slate-950/60 border border-slate-700/50 rounded-xl p-3 mb-6 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Condition: </span>
          {badge.condition}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 px-6 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-lg shadow-amber-500/25 transition-all transform active:scale-95 cursor-pointer"
        >
          Awesome! Continue Training
        </button>
      </div>
    </div>
  );
};
