/**
 * StatusBar Component
 * ===================
 * Shows backend connection status (health check).
 * Green = all good, Yellow = partial, Red = offline.
 */

import { useState, useEffect } from 'react';
import { Activity, Wifi, WifiOff } from 'lucide-react';
import { checkHealth } from '../api/client';

export default function StatusBar() {
  const [health, setHealth]   = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      const data = await checkHealth();
      setHealth(data);
    } catch {
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  // Check health on mount and every 30 seconds
  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    if (!health) return 'text-red-400';
    if (health.status === 'healthy') return 'text-emerald-400';
    return 'text-yellow-400';
  };

  const getStatusIcon = () => {
    if (!health) return <WifiOff size={11} />;
    return <Wifi size={11} />;
  };

  return (
    <div className="flex items-center gap-3 px-4 py-1.5 border-b border-white/10 bg-black/20 text-xs">
      <div className={`flex items-center gap-1.5 ${getStatusColor()}`}>
        {loading
          ? <Activity size={11} className="animate-pulse" />
          : getStatusIcon()
        }
        <span className="font-medium">
          {loading ? 'Connecting...' : health ? health.status : 'Backend offline'}
        </span>
      </div>

      {health && (
        <>
          <span className="text-slate-600">·</span>
          <span className={`${health.mongodb.startsWith('connected') ? 'text-emerald-400' : 'text-red-400'}`}>
            MongoDB: {health.mongodb.startsWith('connected') ? '✓' : '✗'}
          </span>
          <span className="text-slate-600">·</span>
          <span className={`${health.chromadb.startsWith('connected') ? 'text-emerald-400' : 'text-red-400'}`}>
            ChromaDB: {health.chromadb.startsWith('connected') ? '✓' : '✗'}
          </span>
          <span className="text-slate-600">·</span>
          <span className={`${health.ollama.startsWith('connected') ? 'text-emerald-400' : 'text-yellow-400'}`}>
            Ollama: {health.ollama.startsWith('connected') ? '✓' : '⚠'}
          </span>
        </>
      )}

      <button
        onClick={fetchHealth}
        className="ml-auto text-slate-500 hover:text-slate-300 transition-colors"
        title="Refresh status"
      >
        <Activity size={11} />
      </button>
    </div>
  );
}
