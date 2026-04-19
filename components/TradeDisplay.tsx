
import React, { useState } from 'react';
import { TradeData, ExecutionConfig } from '../types';
import { Target, AlertTriangle, ArrowRight, Shield, Crosshair, ImageIcon, Zap, Globe, BarChart3, ExternalLink, DollarSign, Activity, Layers, TrendingUp, TrendingDown, Wind, MoveDiagonal, Magnet, GitCommit, GitPullRequest, Send, Loader2, CheckCircle2 } from 'lucide-react';

interface TradeDisplayProps {
  data: TradeData;
  executionConfig: ExecutionConfig;
  onExecute: (data: TradeData) => Promise<boolean>;
}

const InfoCard = ({ icon: Icon, title, value, colorClass = 'text-gray-300' }: { icon: React.ElementType, title: string, value: string | undefined, colorClass?: string }) => (
    <div className="bg-gray-800 p-3 rounded-lg border border-gray-700/50">
        <div className="flex items-center space-x-2 text-gray-500 mb-1">
            <Icon size={12} />
            <span className="text-[10px] font-mono uppercase">{title}</span>
        </div>
        <p className={`text-sm font-mono font-bold truncate ${colorClass}`}>{value || 'N/A'}</p>
    </div>
);

const TradeDisplay: React.FC<TradeDisplayProps> = ({ data, executionConfig, onExecute }) => {
  const [executing, setExecuting] = useState(false);
  const [execStatus, setExecStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const isCall = data.tradeSignal.direction === 'CALL';
  const qualityColor = 
    data.tradeSignal.tradeQuality === 'A' ? 'text-green-400' : 
    data.tradeSignal.tradeQuality === 'B' ? 'text-yellow-400' : 'text-red-400';
  
  const qualityBg = 
    data.tradeSignal.tradeQuality === 'A' ? 'bg-green-900/30 border-green-800' : 
    data.tradeSignal.tradeQuality === 'B' ? 'bg-yellow-900/30 border-yellow-800' : 'bg-red-900/30 border-red-800';

  const structure = data.technicalAnalysis.marketStructure;
  const indicators = data.advancedIndicators;

  const handleExecute = async () => {
    setExecuting(true);
    setExecStatus('idle');
    const success = await onExecute(data);
    setExecuting(false);
    setExecStatus(success ? 'success' : 'error');
    if (success) {
      setTimeout(() => setExecStatus('idle'), 3000);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
      
      {/* Primary Signal Card */}
      <div className={`rounded-xl border ${isCall ? 'border-green-800 bg-green-900/10' : 'border-red-800 bg-red-900/10'} p-6 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            {isCall ? <TrendingUp className="transform w-32 h-32" /> : <TrendingDown className="transform w-32 h-32" />}
        </div>

        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center space-x-2 mb-2 flex-wrap gap-y-2">
                <span className="px-2 py-1 bg-gray-800 text-gray-300 text-xs font-mono rounded border border-gray-700">
                  {data.tradeSignal.index}
                </span>
                <span className="px-2 py-1 bg-gray-800 text-yellow-500 text-xs font-mono rounded border border-gray-700 flex items-center">
                   <span className="text-gray-500 mr-1">SPOT:</span> {data.tradeSignal.currentPrice}
                </span>
                <span className="px-2 py-1 bg-blue-900/40 text-blue-300 text-xs font-mono rounded border border-blue-800/50">
                  {data.tradeSignal.setupType}
                </span>
              </div>
              <h2 className={`text-4xl font-black tracking-tight ${isCall ? 'text-green-500' : 'text-red-500'}`}>
                {data.tradeSignal.direction} SIGNAL
              </h2>
            </div>
            
            <div className={`flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 ${qualityBg} ${qualityColor}`}>
              <span className="text-3xl font-bold">{data.tradeSignal.tradeQuality}</span>
              <span className="text-[10px] uppercase font-mono mt-1">Quality</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-900/80 p-3 rounded-lg border border-gray-700">
              <div className="flex items-center space-x-2 text-gray-400 mb-1">
                <Crosshair size={14} />
                <span className="text-xs font-mono uppercase">Index Entry</span>
              </div>
              <div className="text-lg font-mono font-bold text-white">{data.tradeSignal.entryZone}</div>
            </div>
            <div className="bg-gray-900/80 p-3 rounded-lg border border-gray-700">
              <div className="flex items-center space-x-2 text-red-400 mb-1">
                <Shield size={14} />
                <span className="text-xs font-mono uppercase">Index SL</span>
              </div>
              <div className="text-lg font-mono font-bold text-white">{data.tradeSignal.stopLoss}</div>
            </div>
            <div className="bg-gray-900/80 p-3 rounded-lg border border-gray-700">
              <div className="flex items-center space-x-2 text-green-400 mb-1">
                <Target size={14} />
                <span className="text-xs font-mono uppercase">Index Target</span>
              </div>
              <div className="text-lg font-mono font-bold text-white">{data.tradeSignal.target}</div>
            </div>
          </div>

           {/* Execution Control Section */}
           <div className="mb-6 border-t border-gray-700 pt-6">
              <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-mono text-gray-500 uppercase flex items-center">
                    <Send size={12} className="mr-2" /> Execution Bridge Control
                  </h4>
                  {executionConfig.enabled && (
                    <span className="text-[10px] text-green-500 font-mono flex items-center bg-green-900/20 px-2 py-0.5 rounded border border-green-800/50">
                       <CheckCircle2 size={10} className="mr-1" /> LINKED TO {executionConfig.brokerName || 'BROKER'}
                    </span>
                  )}
              </div>
              
              <button
                disabled={!executionConfig.enabled || executing || execStatus === 'success'}
                onClick={handleExecute}
                className={`w-full py-5 rounded-xl font-mono font-black text-xl tracking-tighter transition-all flex items-center justify-center space-x-3
                  ${!executionConfig.enabled 
                    ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700' 
                    : execStatus === 'success'
                    ? 'bg-green-600 text-white border border-green-400'
                    : isCall
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.01]'
                    : 'bg-rose-600 hover:bg-rose-500 text-white border border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.3)] hover:scale-[1.01]'
                  }
                `}
              >
                {executing ? (
                   <Loader2 size={24} className="animate-spin" />
                ) : execStatus === 'success' ? (
                   <>
                    <CheckCircle2 size={24} />
                    <span>SIGNAL TRANSMITTED</span>
                   </>
                ) : (
                  <>
                    <Send size={24} />
                    <span>{isCall ? 'BUY CALL OPTION' : 'BUY PUT OPTION'} @ {data.tradeSignal.optionTrade.entry}</span>
                  </>
                )}
              </button>
              
              {!executionConfig.enabled && (
                <p className="text-[10px] text-gray-600 font-mono mt-2 text-center italic">
                  * Enable Bridge in Settings to unlock automated execution.
                </p>
              )}
           </div>

           {/* Option Trade Details */}
          <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/50">
            <h4 className="text-xs font-mono uppercase text-gray-400 mb-3 flex items-center"><DollarSign size={12} className="mr-2"/> Option Trade Plan ({data.tradeSignal.strikePrice})</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <InfoCard icon={Activity} title="LTP" value={data.tradeSignal.optionTrade.ltp} colorClass="text-yellow-400" />
              <InfoCard icon={Crosshair} title="Entry" value={data.tradeSignal.optionTrade.entry} colorClass="text-blue-400" />
              <InfoCard icon={Shield} title="StopLoss" value={data.tradeSignal.optionTrade.stopLoss} colorClass="text-red-400" />
              <InfoCard icon={Target} title="Target" value={data.tradeSignal.optionTrade.target} colorClass="text-green-400" />
            </div>
          </div>
        </div>
      </div>

       {/* Annotated Chart */}
      <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
        <h3 className="text-sm font-mono text-gray-300 mb-4 flex items-center">
            <ImageIcon size={14} className="mr-2 text-purple-400"/> Annotated Execution Chart
        </h3>
        {data.annotatedImage ? (
          <img src={data.annotatedImage} alt="Annotated Chart" className="w-full h-auto rounded-lg border border-gray-700"/>
        ) : (
          <div className="h-48 flex items-center justify-center bg-gray-800 rounded-lg border border-dashed border-gray-700 text-gray-600 font-mono text-sm">
            Annotation data not available...
          </div>
        )}
      </div>

      {/* Reasoning and Confluence */}
      <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6">
        <h3 className="text-sm font-mono text-gray-300 mb-4 flex items-center">
          <Zap size={14} className="mr-2 text-yellow-400"/> Quantum Synthesis: Reasoning & Confluence
        </h3>
        <p className="text-sm text-gray-400 mb-6 leading-relaxed bg-gray-800 p-4 rounded border border-gray-700/50">{data.reasoning.join(' ')}</p>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {data.confluenceFactors.map((factor, index) => (
            <div key={index} className="bg-blue-900/20 text-blue-300 text-xs font-mono p-2 rounded border border-blue-800/50 flex items-start">
              <span className="text-blue-500 mr-2 mt-0.5">&#10148;</span>
              <span>{factor}</span>
            </div>
          ))}
        </div>
         <p className="text-xs text-gray-600 font-mono mt-6 border-t border-gray-800 pt-4"><span className="font-bold text-gray-500">Risk Profile:</span> {data.riskProfile}</p>
      </div>

       {/* Technical Deep-Dive */}
       <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6">
         <h3 className="text-sm font-mono text-gray-300 mb-4 flex items-center">
           <BarChart3 size={14} className="mr-2 text-blue-400" /> Technical Deep-Dive
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {/* Left Column */}
           <div className="space-y-4">
             <InfoCard icon={GitCommit} title="Market Trend" value={structure.trend} />
             <InfoCard icon={GitPullRequest} title="Change of Character" value={structure.changeOfCharacter} />
             <InfoCard icon={Layers} title="Chart Patterns" value={data.technicalAnalysis.chartPatterns.join(', ')} />
             <InfoCard icon={TrendingUp} title="EMA Status" value={`${data.technicalAnalysis.emaStrategy.status} (${data.technicalAnalysis.emaStrategy.priceRelation})`} />
           </div>
           {/* Right Column */}
           <div className="space-y-4">
              <InfoCard icon={MoveDiagonal} title="RSI" value={indicators.rsi} />
              <InfoCard icon={Magnet} title="VWAP" value={indicators.vwapStatus} />
              <InfoCard icon={Wind} title="Bollinger Bands" value={indicators.bollingerStatus} />
              <InfoCard icon={TrendingUp} title="Higher TF Alignment" value={indicators.higherTimeframeTrend} />
           </div>
         </div>
       </div>

      {/* Grounding Sources */}
      {data.groundingSources && data.groundingSources.length > 0 && (
        <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
          <h3 className="text-xs font-mono text-gray-500 mb-3 flex items-center uppercase">
            <Globe size={12} className="mr-2"/> Live Data Sources
          </h3>
          <div className="space-y-2">
            {data.groundingSources.map((source, index) => (
              <a 
                href={source.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                key={index}
                className="flex items-center space-x-2 text-xs text-blue-400 hover:text-blue-300 hover:underline font-mono"
              >
                <ExternalLink size={12} />
                <span>{source.title}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default TradeDisplay;
