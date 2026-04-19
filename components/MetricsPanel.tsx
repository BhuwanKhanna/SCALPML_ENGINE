
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, LineChart, Line } from 'recharts';
import { HistoryItem, LiveOiData } from '../types';
import { Activity, TrendingUp, ArrowDownCircle, ArrowUpCircle, Gauge } from 'lucide-react';

interface MetricsPanelProps {
  loading?: boolean;
  history?: HistoryItem[];
  liveOiData?: LiveOiData | null;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ loading, history = [], liveOiData }) => {
  // Process history data for charts
  const chartData = history.slice().reverse().map((item, index) => {
    const pcr = parseFloat(item.openInterest.pcr || '0');
    const spot = parseFloat(item.tradeSignal.currentPrice?.replace(/,/g, '') || '0');
    const callStrike = parseFloat(item.openInterest.callWritingLevel?.replace(/,/g, '') || '0');
    const putStrike = parseFloat(item.openInterest.putWritingLevel?.replace(/,/g, '') || '0');
    
    return {
      id: index,
      time: new Date(item.timestamp || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pcr,
      spot,
      callStrike: callStrike || spot * 1.01,
      putStrike: putStrike || spot * 0.99,
      sentiment: item.openInterest.sentiment
    };
  });

  const allPrices = chartData.flatMap(d => [d.spot, d.callStrike, d.putStrike]).filter(n => n > 0);
  const minPrice = allPrices.length ? Math.min(...allPrices) * 0.998 : 0;
  const maxPrice = allPrices.length ? Math.max(...allPrices) * 1.002 : 0;

  const sentimentColor = 
    liveOiData?.sentiment === 'BULLISH' ? 'text-green-400' :
    liveOiData?.sentiment === 'BEARISH' ? 'text-red-400' : 'text-yellow-400';
    
  const sentimentBg = 
    liveOiData?.sentiment === 'BULLISH' ? 'bg-green-900/30' :
    liveOiData?.sentiment === 'BEARISH' ? 'bg-red-900/30' : 'bg-yellow-900/30';

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 p-4 h-full flex flex-col space-y-4">
      
      {/* NEW: Live OI Stream Display */}
      <div className="flex-initial">
        <div className="flex justify-between items-center mb-2">
            <h3 className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center">
                <Gauge size={10} className="mr-1 text-purple-400" /> Live OI Sentiment
            </h3>
            <span className="flex items-center text-[9px] text-green-400 font-mono animate-pulse">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1.5"></div>
                LIVE
            </span>
        </div>
        <div className="grid grid-cols-3 gap-2 bg-gray-900/50 p-2 rounded border border-gray-700/50">
            <div className="bg-red-900/20 p-2 rounded text-center border border-red-800/50">
                <span className="text-[9px] text-red-400/80 font-mono">RESISTANCE</span>
                <p className="text-sm font-bold text-white">{liveOiData?.callWritingLevel || '...'}</p>
            </div>
            <div className={`p-2 rounded text-center border ${
              liveOiData?.sentiment === 'BULLISH' ? 'border-green-800/50 bg-green-900/20' :
              liveOiData?.sentiment === 'BEARISH' ? 'border-red-800/50 bg-red-900/20' : 'border-yellow-800/50 bg-yellow-900/20'
            }`}>
                <span className="text-[9px] text-gray-400 font-mono">SENTIMENT</span>
                <p className={`text-sm font-bold ${sentimentColor}`}>{liveOiData?.sentiment || '...'}</p>
            </div>
            <div className="bg-green-900/20 p-2 rounded text-center border border-green-800/50">
                <span className="text-[9px] text-green-400/80 font-mono">SUPPORT</span>
                <p className="text-sm font-bold text-white">{liveOiData?.putWritingLevel || '...'}</p>
            </div>
        </div>
      </div>

      <div className="w-full border-t border-gray-700/50"></div>

      {/* CHART 1: PCR DYNAMICS */}
      <div className="flex-1 min-h-[100px] relative flex flex-col">
         <div className="flex justify-between items-center mb-2">
            <h3 className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center">
                <TrendingUp size={10} className="mr-1 text-blue-500" /> PCR Trend (From Scans)
            </h3>
            {chartData.length > 0 && (
                <span className={`text-[10px] font-bold font-mono ${chartData[chartData.length-1].pcr > 1 ? 'text-green-400' : 'text-red-400'}`}>
                    LAST: {chartData[chartData.length-1].pcr}
                </span>
            )}
         </div>
         <div className="flex-1 relative bg-gray-900/50 rounded border border-gray-700/50 overflow-hidden">
             {loading && (
                 <div className="absolute inset-0 bg-gray-900/60 z-10 flex items-center justify-center">
                     <Activity size={16} className="text-blue-500 animate-bounce" />
                 </div>
             )}
             {chartData.length === 0 ? (
                 <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-600 font-mono text-center px-4">
                     WAITING FOR SCAN DATA...
                 </div>
             ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorPcr" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                        <XAxis dataKey="time" hide />
                        <YAxis domain={['auto', 'auto']} hide />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', fontSize: '10px' }} itemStyle={{ padding: 0 }} />
                        <ReferenceLine y={1} stroke="#6b7280" strokeDasharray="3 3" />
                        <Area type="monotone" dataKey="pcr" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPcr)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
             )}
         </div>
      </div>

      {/* CHART 2: OI LEVELS TRAP */}
      <div className="flex-1 min-h-[100px] relative flex flex-col">
         <div className="flex justify-between items-center mb-2">
            <h3 className="text-[10px] font-mono text-gray-400 uppercase tracking-wider flex items-center">
                <Activity size={10} className="mr-1 text-orange-500" /> OI Trap Levels (From Scans)
            </h3>
            <span className="text-[9px] text-gray-600 font-mono">SPOT vs OI BOUNDS</span>
         </div>
         <div className="flex-1 relative bg-gray-900/50 rounded border border-gray-700/50 overflow-hidden">
             {chartData.length === 0 ? (
                 <div className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-600 font-mono text-center px-4">
                     DATA PENDING...
                 </div>
             ) : (
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                        <XAxis dataKey="time" hide />
                        <YAxis domain={[minPrice, maxPrice]} hide />
                        <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', fontSize: '10px' }} />
                        <Line type="step" dataKey="callStrike" stroke="#ef4444" strokeDasharray="2 2" strokeWidth={1} dot={false} name="Resistance" />
                        <Line type="step" dataKey="putStrike" stroke="#10b981" strokeDasharray="2 2" strokeWidth={1} dot={false} name="Support" />
                        <Line type="monotone" dataKey="spot" stroke="#fbbf24" strokeWidth={2} dot={{r: 2, fill: '#fbbf24'}} name="Spot" />
                    </LineChart>
                </ResponsiveContainer>
             )}
         </div>
      </div>
    </div>
  );
}

export default MetricsPanel;