import { useNavigate } from 'react-router-dom';
import { Smartphone, Apple } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <h2 className="text-5xl font-extrabold mb-6 tracking-tight">
        Android vs iOS
        <br />
        <span className="text-blue-500">Resource Management</span>
      </h2>
      <p className="text-slate-400 max-w-2xl mx-auto mb-10 text-lg">
        Compare how Android and iOS handle memory limitations, heavy loads, and background processes in this interactive simulation.
      </p>
      <button 
        onClick={() => navigate('/analyzer')}
        className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-full font-semibold transition-all shadow-lg hover:shadow-blue-500/25 flex items-center gap-2 mx-auto"
      >
        Start Simulation
      </button>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-20">
        <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700/50">
          <Smartphone className="w-12 h-12 text-green-500 mb-4" />
          <h3 className="text-xl font-bold mb-2">Android LMK</h3>
          <p className="text-slate-400 text-sm">Uses Low Memory Killer daemon, actively terminating lowest priority background applications.</p>
        </div>
        <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700/50">
          <Apple className="w-12 h-12 text-slate-300 mb-4" />
          <h3 className="text-xl font-bold mb-2">iOS Jetsam</h3>
          <p className="text-slate-400 text-sm">Compresses memory heavily before resorting to the Jetsam memory killer for aggressive management.</p>
        </div>
      </div>
    </div>
  );
}
