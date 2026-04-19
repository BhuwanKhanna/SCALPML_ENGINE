
import React from 'react';
import { Terminal, Activity, Zap, Link, Settings } from 'lucide-react';

interface TerminalHeaderProps {
  latency: number | null;
  bridgeEnabled: boolean;
  onOpenSettings: () => void;
}

const TerminalHeader: React.FC<TerminalHeaderProps> = ({ latency, bridgeEnabled, onOpenSettings }) => {
  return (
    <header className="border-b border-gray-700 bg-gray-900 p-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-gray-800 p-2 rounded-lg border border-gray-700 text-blue-500">
            <Terminal size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-mono">
              SCALP<span className="text-blue-500">ML</span>_ENGINE
            </h1>
            <p className="text-xs text-gray-500 font-mono uppercase tracking-wider">
              Intraday Classification Model v2.5
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="hidden sm:flex items-center space-x-4 mr-4 border-r border-gray-800 pr-4">
            <div className="flex items-center space-x-2">
              <Link size={14} className={bridgeEnabled ? "text-green-500" : "text-gray-600"} />
              <span className={`text-[10px] font-mono ${bridgeEnabled ? "text-green-500" : "text-gray-600"}`}>
                BRIDGE: {bridgeEnabled ? 'LINKED' : 'OFFLINE'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap size={14} className="text-yellow-500" />
              <span className="text-[10px] font-mono text-gray-400">{latency !== null ? `${latency}ms` : '--ms'}</span>
            </div>
          </div>

          <button 
            onClick={onOpenSettings}
            className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 transition-colors border border-transparent hover:border-gray-700"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default TerminalHeader;
