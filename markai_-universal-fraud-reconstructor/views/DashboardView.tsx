import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  Upload, 
  Play, 
  Pause, 
  RefreshCcw, 
  Download,
  Table as TableIcon,
  TrendingUp,
  Search,
  Info,
  ArrowLeft
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  ReferenceLine
} from 'recharts';
import { TransactionRow, ProcessedEntry, EngineConfig, Stats } from '../types';
import { calculateStats, getReconError } from '../services/anomalyEngine';
import { MetricCard } from '../components/MetricCard';

interface DashboardViewProps {
  onBack: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onBack }) => {
  // --- State ---
  const [data, setData] = useState<TransactionRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [processedData, setProcessedData] = useState<ProcessedEntry[]>([]);
  const [errorHistory, setErrorHistory] = useState<number[]>([]);
  const [isSimulationActive, setIsSimulationActive] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [config, setConfig] = useState<EngineConfig>({
    idCol: '',
    valueCol: '',
    threshold: 3.0,
    speed: 100
  });
  const [stats, setStats] = useState<Stats>({
    scanned: 0,
    anomalies: 0,
    avgError: 0,
    lastAnomalyId: null
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- Pre-calculated stats ---
  const globalStats = useMemo(() => {
    if (data.length === 0 || !config.valueCol) return { mean: 0, stdDev: 0 };
    return calculateStats(data, config.valueCol);
  }, [data, config.valueCol]);

  // --- Histogram Binning Logic ---
  const histogramData = useMemo(() => {
    if (errorHistory.length === 0) return [];
    const maxErr = Math.max(...errorHistory, config.threshold + 2);
    const binSize = 0.5;
    const bins: Record<string, number> = {};
    for (let i = 0; i <= Math.ceil(maxErr / binSize); i++) {
      const label = (i * binSize).toFixed(1);
      bins[label] = 0;
    }
    errorHistory.forEach(err => {
      const binKey = (Math.floor(err / binSize) * binSize).toFixed(1);
      if (bins[binKey] !== undefined) bins[binKey]++;
    });
    return Object.entries(bins).map(([name, count]) => ({
      name: parseFloat(name),
      count
    })).sort((a, b) => a.name - b.name);
  }, [errorHistory, config.threshold]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n');
      const headers = rows[0].split(',').map(h => h.trim());
      const parsedData = rows.slice(1).filter(r => r.trim()).map(row => {
        const values = row.split(',');
        return headers.reduce((acc, header, i) => {
          acc[header] = values[i]?.trim();
          return acc;
        }, {} as TransactionRow);
      });
      setColumns(headers);
      setData(parsedData);
      const numericCol = headers.find(h => !isNaN(parseFloat(parsedData[0][h]))) || headers[1] || headers[0];
      setConfig(prev => ({ ...prev, idCol: headers[0], valueCol: numericCol }));
      resetEngine();
    };
    reader.readAsText(file);
  };

  const processNextBatch = useCallback(() => {
    if (currentIndex >= data.length) {
      setIsSimulationActive(false);
      return;
    }
    const { mean, stdDev } = globalStats;
    const row = data[currentIndex];
    const val = parseFloat(row[config.valueCol]);
    const reconError = getReconError(val, mean, stdDev);
    let status: 'safe' | 'warning' | 'critical' = 'safe';
    if (reconError > config.threshold) status = 'critical';
    else if (reconError > config.threshold * 0.6) status = 'warning';
    const newEntry: ProcessedEntry = {
      ...row,
      reconError: Number(reconError.toFixed(2)),
      status,
      timestamp: new Date().toLocaleTimeString()
    };
    setProcessedData(prev => [newEntry, ...prev].slice(0, 100));
    setErrorHistory(prev => [...prev, reconError]);
    setStats(prev => ({
      scanned: prev.scanned + 1,
      anomalies: status === 'critical' ? prev.anomalies + 1 : prev.anomalies,
      avgError: Number(((prev.avgError * prev.scanned + reconError) / (prev.scanned + 1)).toFixed(2)),
      lastAnomalyId: status === 'critical' ? row[config.idCol] : prev.lastAnomalyId
    }));
    setCurrentIndex(prev => prev + 1);
  }, [currentIndex, data, config, globalStats]);

  useEffect(() => {
    if (isSimulationActive) {
      timerRef.current = setInterval(processNextBatch, config.speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSimulationActive, processNextBatch, config.speed]);

  const toggleSimulation = () => {
    if (data.length === 0) return alert("Please upload a CSV first.");
    setIsSimulationActive(!isSimulationActive);
  };

  const resetEngine = () => {
    setIsSimulationActive(false);
    setProcessedData([]);
    setErrorHistory([]);
    setCurrentIndex(0);
    setStats({ scanned: 0, anomalies: 0, avgError: 0, lastAnomalyId: null });
  };

  const exportReport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Timestamp", ...columns, "ReconError", "Status"].join(",") + "\n"
      + processedData.map(e => [
          e.timestamp,
          ...columns.map(c => e[c]),
          e.reconError,
          e.status
        ].join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `markai_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const lineChartData = processedData.slice().reverse().map((d, i) => ({
    name: i,
    error: d.reconError,
    threshold: config.threshold
  }));

  return (
    <div className="min-h-screen flex flex-col md:flex-row animate-in fade-in slide-in-from-right-8 duration-700">
      {/* Sidebar Configuration */}
      <aside className="w-full md:w-80 glass-panel border-r border-gray-800 p-6 flex flex-col gap-6 z-10 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600/20 p-2 rounded-lg border border-blue-500/30">
              <ShieldCheck className="text-blue-500" size={20} />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">MarkAI</h1>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-semibold">Engine UI</p>
            </div>
          </div>
          <button onClick={onBack} className="p-2 text-gray-600 hover:text-gray-400">
            <ArrowLeft size={16} />
          </button>
        </div>

        <section className="space-y-4">
          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">1. Ingest Data</span>
            <div className="relative group cursor-pointer">
              <input type="file" accept=".csv" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
              <div className="border-2 border-dashed border-gray-700 group-hover:border-blue-500/50 rounded-xl p-4 transition-all flex flex-col items-center justify-center gap-2 bg-gray-900/50">
                <Upload size={20} className="text-gray-500 group-hover:text-blue-400" />
                <span className="text-xs text-gray-400 group-hover:text-gray-300">
                  {data.length > 0 ? `${data.length} records ready` : 'Upload Transactional CSV'}
                </span>
              </div>
            </div>
          </label>

          {data.length > 0 && (
            <>
              <div className="space-y-4 pt-4 border-t border-gray-800">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">2. Configure Engine</span>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">ID Column</label>
                  <select value={config.idCol} onChange={(e) => setConfig({...config, idCol: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-gray-300 outline-none focus:border-blue-500 transition-colors">
                    {columns.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">Value Column</label>
                  <select value={config.valueCol} onChange={(e) => setConfig({...config, valueCol: e.target.value})} className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-gray-300 outline-none focus:border-blue-500 transition-colors">
                    {columns.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="bg-blue-500/5 border border-blue-500/10 p-3 rounded-lg flex gap-3">
                  <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-gray-400 leading-relaxed italic">
                    <span className="text-blue-400 font-bold not-italic">Threshold Hint:</span> 1-2 is sensitive, 3 is standard, 5+ is for extreme outliers.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">Threshold (Z-Score)</label>
                    <span className="text-xs font-mono text-blue-400 font-bold">{config.threshold}σ</span>
                  </div>
                  <input type="range" min="0.5" max="10" step="0.5" value={config.threshold} onChange={(e) => setConfig({...config, threshold: parseFloat(e.target.value)})} className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] text-gray-500 uppercase font-bold tracking-tight">Processing Lag</label>
                    <span className="text-xs font-mono text-blue-400 font-bold">{config.speed}ms</span>
                  </div>
                  <input type="range" min="10" max="1000" step="10" value={config.speed} onChange={(e) => setConfig({...config, speed: parseInt(e.target.value)})} className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                </div>
              </div>
              <div className="pt-4 flex flex-col gap-2">
                <button onClick={toggleSimulation} className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${isSimulationActive ? 'bg-amber-600/20 text-amber-500 border border-amber-600/30 hover:bg-amber-600/30' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-900/20'}`}>
                  {isSimulationActive ? <><Pause size={18} /> Stop Stream</> : <><Play size={18} /> Launch Core</>}
                </button>
                <button onClick={resetEngine} className="w-full flex items-center justify-center gap-2 py-2 rounded-xl font-bold text-xs bg-transparent text-gray-500 border border-gray-800 hover:border-gray-700 hover:text-gray-300 transition-all">
                  <RefreshCcw size={14} /> Reset Engine
                </button>
              </div>
            </>
          )}
        </section>
      </aside>

      {/* Main Content Dashboard */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        {/* Header Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Total Scanned" value={stats.scanned.toLocaleString()} icon={<Activity size={18} />} color="blue" trend={isSimulationActive ? "STREAMING" : "IDLE"} />
          <MetricCard label="Anomalies Found" value={stats.anomalies} icon={<AlertTriangle size={18} />} color="red" trend={`${((stats.anomalies / (stats.scanned || 1)) * 100).toFixed(1)}% Detected`} />
          <MetricCard label="Mean Error" value={`${stats.avgError}σ`} icon={<TrendingUp size={18} />} color="amber" />
          <MetricCard label="Last Flagged UID" value={stats.lastAnomalyId || "---"} icon={<Search size={18} />} color="emerald" />
        </div>

        {/* Live Stream, Anomalies, etc as requested */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 glass-panel rounded-2xl p-6 h-[400px] flex flex-col shadow-inner">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xs font-bold flex items-center gap-2 uppercase tracking-widest text-gray-400">
                <div className={`w-1.5 h-1.5 rounded-full ${isSimulationActive ? 'bg-blue-500 animate-pulse' : 'bg-gray-700'}`} />
                Live Stream Analysis
              </h2>
            </div>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lineChartData}>
                  <defs>
                    <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis hide dataKey="name" />
                  <YAxis stroke="#4b5563" fontSize={10} tickFormatter={(v) => `${v}σ`} />
                  <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px', fontSize: '10px' }} />
                  <Area type="monotone" dataKey="error" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorError)" isAnimationActive={false} />
                  <ReferenceLine y={config.threshold} stroke="#ef4444" strokeDasharray="5 5" strokeWidth={1.5} label={{ position: 'right', value: 'ALERT', fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 h-[400px] flex flex-col">
            <h2 className="text-xs font-bold flex items-center gap-2 uppercase tracking-widest text-gray-400 mb-6">
              <TrendingUp size={16} className="text-amber-500" />
              Error Distribution
            </h2>
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis dataKey="name" stroke="#4b5563" fontSize={9} />
                  <YAxis stroke="#4b5563" fontSize={9} />
                  <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', fontSize: '10px' }} />
                  <Bar dataKey="count" isAnimationActive={false}>
                    {histogramData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name >= config.threshold ? '#ef4444' : '#3b82f6'} fillOpacity={0.6} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-5 border-b border-gray-800 flex justify-between items-center bg-gray-900/40">
            <h2 className="text-xs font-bold flex items-center gap-2 uppercase tracking-widest text-gray-400">
              <TableIcon size={16} className="text-blue-400" />
              Event Stream Log
            </h2>
            {processedData.length > 0 && (
              <button onClick={exportReport} className="flex items-center gap-2 text-[10px] text-blue-400 font-black hover:text-blue-300 transition-colors uppercase tracking-widest">
                <Download size={14} /> Export Report
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-900/60 text-gray-500 uppercase tracking-widest font-black text-[9px]">
                <tr>
                  <th className="px-6 py-4">Time</th>
                  <th className="px-6 py-4">{config.idCol || 'ID'}</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Error</th>
                  <th className="px-6 py-4 text-center">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 font-mono">
                {processedData.slice(0, 15).map((row, idx) => (
                  <tr key={idx} className={`group transition-colors ${row.status === 'critical' ? 'bg-red-500/5 hover:bg-red-500/10' : 'hover:bg-gray-800/30'}`}>
                    <td className="px-6 py-3 text-gray-600 text-[10px]">{row.timestamp}</td>
                    <td className="px-6 py-3 font-bold text-gray-400">{row[config.idCol]}</td>
                    <td className="px-6 py-3 text-gray-500 italic">{row[config.valueCol]}</td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <span className={`font-bold tabular-nums ${row.status === 'critical' ? 'text-red-400' : 'text-gray-600'}`}>{row.reconError}σ</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter ${
                        row.status === 'critical' ? 'bg-red-500/20 text-red-500' : 
                        row.status === 'warning' ? 'bg-amber-500/20 text-amber-500' : 
                        'bg-blue-500/10 text-blue-400'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {processedData.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-24 text-center text-gray-600 italic">No stream data. Upload and launch engine to begin.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};