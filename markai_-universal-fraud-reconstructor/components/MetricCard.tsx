
import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
  trend?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ label, value, icon, color = 'blue', trend }) => {
  const colorMap: Record<string, string> = {
    blue: 'border-blue-500/30 text-blue-400',
    red: 'border-red-500/30 text-red-400',
    emerald: 'border-emerald-500/30 text-emerald-400',
    amber: 'border-amber-500/30 text-amber-400',
  };

  return (
    <div className={`glass-panel p-4 rounded-xl border-l-4 ${colorMap[color]} flex flex-col gap-1 transition-all duration-300 hover:scale-[1.02]`}>
      <div className="flex items-center justify-between text-gray-400">
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
        <div className="opacity-70">{icon}</div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold font-mono">{value}</span>
        {trend && <span className="text-[10px] text-gray-500">{trend}</span>}
      </div>
    </div>
  );
};
