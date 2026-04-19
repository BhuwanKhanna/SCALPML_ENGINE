
import React, { useState } from 'react';
import { X, Globe, Key, ShieldCheck, Link, Save, Info } from 'lucide-react';
import { ExecutionConfig } from '../types';

interface ExecutionSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  config: ExecutionConfig;
  onSave: (config: ExecutionConfig) => void;
}

const ExecutionSettings: React.FC<ExecutionSettingsProps> = ({ isOpen, onClose, config, onSave }) => {
  const [localConfig, setLocalConfig] = useState<ExecutionConfig>(config);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md h-full bg-gray-900 border-l border-gray-700 shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-900/30 rounded border border-blue-800/50 text-blue-400">
                <Link size={20} />
              </div>
              <h2 className="text-xl font-bold text-white font-mono">Execution Bridge</h2>
            </div>
            <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 space-y-6">
            <div className="p-4 bg-blue-900/10 border border-blue-900/30 rounded-lg">
              <div className="flex space-x-3">
                <Info size={18} className="text-blue-400 shrink-0" />
                <p className="text-xs text-blue-300 leading-relaxed">
                  Connect ScalpML to your paper trading app via Webhooks. When a signal is generated, clicking 'Execute' will fire the payload to your broker's server.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                <span className="text-sm text-gray-300 font-mono">Enable Bridge</span>
                <button 
                  onClick={() => setLocalConfig({...localConfig, enabled: !localConfig.enabled})}
                  className={`w-12 h-6 rounded-full transition-colors relative ${localConfig.enabled ? 'bg-green-600' : 'bg-gray-700'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${localConfig.enabled ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-500 uppercase flex items-center">
                  <Globe size={10} className="mr-1" /> Webhook Endpoint URL
                </label>
                <input 
                  type="text"
                  placeholder="https://api.yourbroker.com/webhook"
                  value={localConfig.webhookUrl}
                  onChange={(e) => setLocalConfig({...localConfig, webhookUrl: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded p-3 text-sm text-white font-mono focus:border-blue-500 outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-500 uppercase flex items-center">
                  <Key size={10} className="mr-1" /> API Key / Secret
                </label>
                <input 
                  type="password"
                  placeholder="Bearer xxxx-xxxx"
                  value={localConfig.apiKey}
                  onChange={(e) => setLocalConfig({...localConfig, apiKey: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded p-3 text-sm text-white font-mono focus:border-blue-500 outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-500 uppercase flex items-center">
                  <ShieldCheck size={10} className="mr-1" /> Broker Profile Name
                </label>
                <input 
                  type="text"
                  placeholder="Paper Trading App (India)"
                  value={localConfig.brokerName}
                  onChange={(e) => setLocalConfig({...localConfig, brokerName: e.target.value})}
                  className="w-full bg-gray-800 border border-gray-700 rounded p-3 text-sm text-white font-mono focus:border-blue-500 outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          <button 
            onClick={() => onSave(localConfig)}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all flex items-center justify-center space-x-2 shadow-lg shadow-blue-900/20"
          >
            <Save size={18} />
            <span>SAVE BRIDGE CONFIG</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutionSettings;
