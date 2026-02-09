import React from 'react';
import { ArrowLeft, ArrowRight, Layers, Cpu, BarChart3, Binary } from 'lucide-react';

interface AboutViewProps {
  onContinue: () => void;
  onBack: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onContinue, onBack }) => {
  return (
    <div className="min-h-screen p-6 md:p-12 max-w-6xl mx-auto flex flex-col animate-in fade-in duration-700">
      <header className="flex items-center justify-between mb-16">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors">
          <ArrowLeft size={20} /> Back to Intro
        </button>
        <div className="h-px flex-1 bg-gray-800 mx-8 hidden md:block" />
        <span className="text-xs font-mono text-gray-600 uppercase tracking-widest">Protocol 01: Methodology</span>
      </header>

      <main className="flex-1 space-y-20">
        <section className="space-y-6">
          <h2 className="text-4xl md:text-5xl font-black text-gray-100 tracking-tight">
            How the <span className="text-blue-500">Universal Reconstructor</span> Works
          </h2>
          <p className="text-xl text-gray-400 leading-relaxed max-w-3xl">
            MarkAI doesn't just look for fraud. It understands the underlying 
            statistical geometry of your data and identifies anything that breaks it.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="glass-panel p-8 rounded-3xl space-y-4 hover:border-blue-500/30 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
              <Binary size={24} />
            </div>
            <h3 className="text-xl font-bold">Z-Score Reconstruction</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Our engine calculates the mean and standard deviation of your target value column (Amount, Weight, Latency, etc.). Every record is then "reconstructed" against this baseline to calculate its <b>Deviance (σ)</b>.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-3xl space-y-4 hover:border-emerald-500/30 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
              <Layers size={24} />
            </div>
            <h3 className="text-xl font-bold">Agnostic Pattern Recognition</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Whether it's logistics, health records, or financial transactions, the logic remains the same: identify outliers that exist in the "long tail" of the distribution.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-3xl space-y-4 hover:border-amber-500/30 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform">
              <Cpu size={24} />
            </div>
            <h3 className="text-xl font-bold">Real-time Stream Engine</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Once configured, the engine iterates through rows at high speeds, simulating a live data firehose. This allows for immediate response to threat patterns as they emerge.
            </p>
          </div>

          <div className="glass-panel p-8 rounded-3xl space-y-4 hover:border-red-500/30 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
              <BarChart3 size={24} />
            </div>
            <h3 className="text-xl font-bold">Dynamic Thresholding</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Users can adjust the sensitivity of the reconstructor on the fly. A threshold of 3σ is industry standard, while 5σ+ focuses only on the most extreme statistical impossibilities.
            </p>
          </div>
        </div>

        <div className="flex justify-center pt-8">
          <button 
            onClick={onContinue}
            className="flex items-center gap-3 px-10 py-5 bg-white text-black font-black rounded-2xl hover:bg-gray-200 transition-all shadow-xl shadow-white/5 uppercase tracking-widest text-sm"
          >
            Launch MarkAI Engine <ArrowRight size={20} />
          </button>
        </div>
      </main>

      <footer className="mt-20 py-10 border-t border-gray-900 text-center text-[10px] text-gray-700 font-mono tracking-widest">
        INTERNAL PROTOCOL SECURED // MARKAI CORE READY
      </footer>
    </div>
  );
};