import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Cpu, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  ShieldCheck, 
  RefreshCw 
} from 'lucide-react';

interface EmailVerificationPageProps {
  email: string;
  sampleCode?: string;
  onVerificationComplete: () => void;
  onSkip: () => void;
}

export const EmailVerificationPage: React.FC<EmailVerificationPageProps> = ({
  email,
  sampleCode,
  onVerificationComplete,
  onSkip
}) => {
  const { verifyEmail } = useAuth();
  const [code, setCode] = useState(sampleCode || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!code.trim()) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await verifyEmail(email, code.trim());
      if (res.success) {
        setSuccessMessage('Email verified successfully! Loading your arena...');
        setTimeout(() => {
          onVerificationComplete();
        }, 1200);
      } else {
        setErrorMessage(res.error || 'Invalid verification code. Try again or skip.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Verification error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-400 p-[1.5px] mx-auto shadow-lg shadow-cyan-500/20 mb-4">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Mail className="w-7 h-7 text-cyan-400" />
          </div>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Verify Your Academic Email
        </h2>
        <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
          We sent a 6-digit confirmation code to <strong className="text-cyan-300">{email || 'your email'}</strong>.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-slate-900/90 border border-slate-800 backdrop-blur-xl py-8 px-6 shadow-2xl rounded-2xl sm:px-10 space-y-6">
          {errorMessage && (
            <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-center">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full text-center tracking-[0.5em] text-2xl font-mono font-bold py-3 bg-slate-950 border border-slate-700/80 rounded-xl text-cyan-300 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {sampleCode && (
              <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/40 text-[11px] text-cyan-300 text-center">
                <span>Code for your session: <strong className="font-mono text-white text-xs">{sampleCode}</strong></span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || code.length < 4}
              className="w-full py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Validating Code...' : 'Verify & Enter Arena'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={onSkip}
              className="text-slate-400 hover:text-slate-200 cursor-pointer font-medium"
            >
              Skip Verification for Now
            </button>
            <button
              type="button"
              onClick={() => {
                if (sampleCode) setCode(sampleCode);
              }}
              className="text-cyan-400 hover:text-cyan-300 cursor-pointer font-semibold flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Use Code</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
