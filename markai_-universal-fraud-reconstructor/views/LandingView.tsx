import React from 'react';
import { ShieldCheck, ChevronRight, Activity, Database, Zap } from 'lucide-react';

interface LandingViewProps {
  onStart: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onStart }) => {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden p-6">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 blur-[120px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 max-w-5xl w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
          <Zap size={14} className="animate-pulse" /> Next-Gen Anomaly Detection
        </div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500">
          MARKAI <br /> RECONSTRUCTOR
        </h1>

        <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-400 leading-relaxed font-light">
          An agnostic, high-performance engine designed to reconstruct truth from raw transactional data. Detect threats, outliers, and anomalies in real-time.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
          <button 
            onClick={onStart}
            className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all duration-300 shadow-2xl shadow-blue-600/20 hover:scale-105 active:scale-95 flex items-center gap-2 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            Initialize Core <ChevronRight size={20} />
          </button>
          <a 
            href="https://github.com" 
            target="_blank" 
            className="px-8 py-4 bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-300 font-bold rounded-2xl transition-all"
          >
            Documentation
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 pt-20 border-t border-gray-800/50">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 text-blue-400">
              <Database size={24} />
            </div>
            <h3 className="font-bold text-gray-200 uppercase tracking-wide text-sm">Agnostic Ingestion</h3>
            <p className="text-xs text-gray-500">Works with any CSV-based transactional data regardless of industry or schema.</p>
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 text-emerald-400">
              <Activity size={24} />
            </div>
            <h3 className="font-bold text-gray-200 uppercase tracking-wide text-sm">Statistical Core</h3>
            <p className="text-xs text-gray-500">Leverages Z-Score deviation analysis to identify "Reconstruction Errors" in real-time.</p>
          </div>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="p-3 rounded-xl bg-gray-900 border border-gray-800 text-red-400">
              <ShieldCheck size={24} />
            </div>
            <h3 className="font-bold text-gray-200 uppercase tracking-wide text-sm">Threat Neutralization</h3>
            <p className="text-xs text-gray-500">Instant flagging of critical anomalies with exported incident reporting.</p>
          </div>
        </div>
      </div>
    </div>
  );
};