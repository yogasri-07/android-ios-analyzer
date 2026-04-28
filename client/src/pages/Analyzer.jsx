import { useState } from 'react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';

export default function Analyzer() {
  const [mode, setMode] = useState('single');
  const [os, setOs] = useState('android');
  const [scenario, setScenario] = useState('low_memory');
  const [ramSize, setRamSize] = useState(4);
  const [results, setResults] = useState(null);
  const [compareResults, setCompareResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    setCompareResults(null);
    
    try {
      if (mode === 'single') {
        const response = await axios.post('http://localhost:5000/simulate', {
          os,
          scenario,
          ramDetails: { sizeGb: ramSize }
        });
        setResults(response.data);
      } else {
        const [resAndroid, resIos] = await Promise.all([
          axios.post('http://localhost:5000/simulate', { os: 'android', scenario, ramDetails: { sizeGb: ramSize } }),
          axios.post('http://localhost:5000/simulate', { os: 'ios', scenario, ramDetails: { sizeGb: ramSize } })
        ]);
        setCompareResults({ android: resAndroid.data, ios: resIos.data });
      }
    } catch (error) {
      console.error('Simulation Failed', error);
      alert("Error connecting to backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-8">
      <div className="flex flex-col xl:flex-row gap-8">
        
        {/* Controls Sidebar */}
        <div className="xl:w-[320px] shrink-0 border border-slate-800 bg-slate-800/20 p-6 rounded-2xl h-fit sticky top-24">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">Settings</h3>
          <form onSubmit={runSimulation} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Display Mode</label>
              <select 
                value={mode} onChange={(e) => setMode(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="single">Single OS View</option>
                <option value="compare">Side-by-Side Comparison</option>
              </select>
            </div>

            {mode === 'single' && (
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Operating System</label>
                <select 
                  value={os} onChange={(e) => setOs(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="android">Android</option>
                  <option value="ios">iOS</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Scenario</label>
              <select 
                value={scenario} onChange={(e) => setScenario(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="low_memory">Low Memory Limit</option>
                <option value="heavy_load">Heavy Multitasking Load</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">RAM Size (GB)</label>
              <input 
                type="number" min="2" max="16" value={ramSize} onChange={(e) => setRamSize(Number(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-3 rounded-lg transition-colors mt-4 flex items-center justify-center gap-2"
            >
              {loading && <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />}
              {loading ? 'Simulating...' : 'Run Simulation'}
            </button>
          </form>
        </div>

        {/* Dashboard Area */}
        <div className="flex-1 min-w-0">
          {results ? (
            <Dashboard data={results} os={os} title={`${os === 'android' ? 'Android' : 'iOS'} Simulation Results`} />
          ) : compareResults ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
               <Dashboard data={compareResults.android} os="android" title="Android Simulator" />
               <Dashboard data={compareResults.ios} os="ios" title="iOS Simulator" />
            </div>
          ) : (
            <div className="h-full min-h-[400px] border border-slate-800 border-dashed rounded-2xl flex items-center justify-center text-slate-500">
              Run a simulation to generate analysis data
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
