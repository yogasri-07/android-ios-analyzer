import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as LineTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

export default function Dashboard({ data, os, title }) {
  const { score, memoryUsage, processDistribution, events, scoreReason } = data;
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    setCurrentStep(0);
    const maxSteps = Math.max(memoryUsage.length, events.length);
    if (maxSteps === 0) return;
    
    // Animation logic
    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= maxSteps) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 500); // Step delay 500ms
    
    return () => clearInterval(interval);
  }, [data]);

  const visibleEvents = events.slice(0, currentStep);
  const visibleMemoryUsage = memoryUsage.slice(0, currentStep + 1); // Maintain original shape but grow
  const isComplete = currentStep >= events.length;

  const getBadgeStyles = (type) => {
    switch (type) {
      case 'INFO': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'ACTION': return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      case 'WARNING': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'SUCCESS': return 'bg-green-500/20 text-green-400 border-green-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6 bg-slate-900/50 p-6 rounded-2xl border border-slate-800 shadow-xl">
      {title && <h3 className="text-xl font-bold border-b border-slate-800 pb-4 mb-4">{title}</h3>}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-xl border transition-all duration-500 ${isComplete ? 'bg-slate-800/80 border-blue-500/50' : 'bg-slate-800/40 border-slate-700/50'}`}>
          <p className="text-slate-400 text-sm mb-1">Performance Efficiency</p>
          <p className="text-4xl font-bold text-white">
            {isComplete ? `${score}/100` : '...'}
          </p>
        </div>
        <div className="col-span-1 md:col-span-2 bg-slate-800/40 p-6 rounded-xl border border-slate-700/50">
          <p className="text-slate-400 text-sm mb-1">Score Explanation</p>
          <div className="mt-2 text-slate-200 transition-opacity duration-1000" style={{ opacity: isComplete ? 1 : 0.4 }}>
            {isComplete && scoreReason ? (
              <ul className="list-disc list-inside text-sm space-y-1">
                {scoreReason.map((reason, idx) => (
                  <li key={idx} className="text-slate-300">{reason}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm">Simulating system behavior...</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Memory Line Chart */}
        <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50 h-[300px]">
          <h4 className="text-sm font-semibold text-slate-300 mb-4 flex justify-between">
            <span>Memory Usage Trends</span>
            {!isComplete && <span className="text-blue-400 animate-pulse text-xs">Simulating...</span>}
          </h4>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={visibleMemoryUsage}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="step" stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} unit="%" />
              <LineTooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px' }} />
              <Line type="monotone" dataKey="used" stroke="#3b82f6" strokeWidth={3} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Process Allocation Bar Chart */}
        <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50 h-[300px]">
          <h4 className="text-sm font-semibold text-slate-300 mb-4">Process Allocation</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={processDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <LineTooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={isComplete}>
                {processDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || '#3b82f6'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Structured Logs */}
      <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50">
        <h4 className="text-sm font-semibold text-slate-300 mb-4">Simulation Activity Log</h4>
        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 pb-2">
          {visibleEvents.map((event, i) => {
            const isLast = (i === visibleEvents.length - 1 && !isComplete);
            return (
              <div key={i} className={`flex items-start gap-4 p-3 rounded-lg border border-slate-800/50 bg-slate-900/40 transition-all ${isLast ? 'border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.1)]' : ''}`}>
                <span className={`px-2.5 py-1 rounded border text-[10px] font-bold tracking-wider mt-0.5 min-w-[70px] text-center ${getBadgeStyles(event.type)}`}>
                  {event.type}
                </span>
                <p className="text-sm text-slate-300 flex-1 pt-0.5">{event.message}</p>
              </div>
            );
          })}
          {!isComplete && (
            <div className="flex justify-center py-2">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-slate-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-slate-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-slate-600 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
