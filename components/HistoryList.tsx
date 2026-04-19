
import React from 'react';
import { HistoryItem } from '../types';
import { Clock, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, onSelect, onClear }) => {
  if (history.length === 0) return null;

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 p-4 mt-6">
      <div className="flex items-center justify-between mb-4 border-b border-gray-700 pb-2">
        <h3 className="text-xs font-mono text-gray-400 uppercase tracking-wider flex items-center">
          <Clock size={12} className="mr-2" />
          Recent Scans
        </h3>
        <button 
          onClick={onClear}
          className="text-[10px] text-red-400 hover:text-red-300 font-mono flex items-center"
        >
          <Trash2 size={10} className="mr-1" /> CLEAR
        </button>
      </div>

      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
        {history.map((item) => (
          <div 
            key={item.id}
            onClick={() => onSelect(item)}
            className="bg-gray-900/50 p-3 rounded border border-gray-700/50 hover:border-blue-500/50 hover:bg-gray-800 cursor-pointer transition-colors group"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-bold ${item.tradeSignal.direction === 'CALL' ? 'text-green-400' : 'text-red-400'}`}>
                    {item.tradeSignal.direction}
                  </span>
                  <span className="text-[10px] font-mono text-gray-500 border border-gray-700 px-1 rounded">
                    {item.tradeSignal.index}
                  </span>
                </div>
                <div className="text-[10px] text-gray-400 mt-1 truncate max-w-[150px]">
                  {item.tradeSignal.setupType}
                </div>
              </div>
              
              <div className="flex flex-col items-end">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  item.tradeSignal.tradeQuality === 'A' ? 'bg-green-900/30 text-green-400' : 
                  item.tradeSignal.tradeQuality === 'B' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-red-900/30 text-red-400'
                }`}>
                  {item.tradeSignal.tradeQuality}
                </span>
                <span className="text-[9px] text-gray-600 mt-1 font-mono">
                  {new Date(item.timestamp || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
            
            {/* Show detected patterns in history preview if any */}
            {(item.technicalAnalysis?.chartPatterns?.length > 0 || item.technicalAnalysis?.candlestickPatterns?.length > 0) && (
                <div className="mt-2 pt-2 border-t border-gray-800 flex flex-wrap gap-1">
                   {item.technicalAnalysis.chartPatterns.slice(0,1).map((p, i) => (
                       <span key={`cp-${i}`} className="text-[9px] bg-blue-900/20 text-blue-400 px-1 rounded">{p}</span>
                   ))}
                    {item.technicalAnalysis.candlestickPatterns.slice(0,1).map((p, i) => (
                       <span key={`cs-${i}`} className="text-[9px] bg-purple-900/20 text-purple-400 px-1 rounded">{p}</span>
                   ))}
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default HistoryList;
