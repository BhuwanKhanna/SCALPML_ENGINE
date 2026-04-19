
import React, { useState, useRef, useEffect, useCallback } from 'react';
import TerminalHeader from './components/TerminalHeader';
import MetricsPanel from './components/MetricsPanel';
import TradeDisplay from './components/TradeDisplay';
import HistoryList from './components/HistoryList';
import ExecutionSettings from './components/ExecutionSettings';
import WelcomeScreen from './components/WelcomeScreen';
import { Upload, Camera, Loader2, XCircle, Terminal, Monitor, Play, StopCircle, RefreshCw, AlertTriangle, Settings, CheckCircle2 } from 'lucide-react';
import { analyzeChart, annotateChart } from './services/geminiService';
import { TradeData, ProcessingStep, HistoryItem, LiveOiData, ExecutionConfig } from './types';

const INITIAL_STEPS: ProcessingStep[] = [
  { id: 1, label: 'Initializing vision model...', status: 'pending' },
  { id: 2, label: 'Analyzing 1-Min Execution Structure...', status: 'pending' },
  { id: 3, label: 'Fetching 5m/15m Trend Bias...', status: 'pending' },
  { id: 4, label: 'Generating technical markup...', status: 'pending' },
];

const DEFAULT_EXEC_CONFIG: ExecutionConfig = {
  webhookUrl: '',
  apiKey: '',
  brokerName: '',
  enabled: false
};

// Interval for Auto-Pilot in Milliseconds (e.g., 45000 = 45 seconds)
const AUTO_PILOT_INTERVAL = 45000; 

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TradeData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<ProcessingStep[]>(INITIAL_STEPS);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [latency, setLatency] = useState<number | null>(null);
  
  // Bridge State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [execConfig, setExecConfig] = useState<ExecutionConfig>(DEFAULT_EXEC_CONFIG);

  // Live Capture State
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [isAutoPilot, setIsAutoPilot] = useState(false);
  const [nextScanTime, setNextScanTime] = useState<number>(0);

  // Live OI Data Stream State
  const [liveOiData, setLiveOiData] = useState<LiveOiData | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const autoPilotTimerRef = useRef<number | null>(null);

  // Load history & config from localStorage
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('scalpml_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));

      const savedConfig = localStorage.getItem('scalpml_bridge_config');
      if (savedConfig) setExecConfig(JSON.parse(savedConfig));
    } catch (e) {
      console.error("Failed to load local storage", e);
    }
  }, []);

  useEffect(() => {
    if (result && result.openInterest) {
      const { callWritingLevel, putWritingLevel, sentiment } = result.openInterest;
      setLiveOiData({
        callWritingLevel: parseInt(callWritingLevel, 10) || 0,
        putWritingLevel: parseInt(putWritingLevel, 10) || 0,
        sentiment: sentiment,
        timestamp: result.timestamp || Date.now(),
      });
    }
  }, [result]);

  const saveToHistory = (data: TradeData) => {
    const newItem: HistoryItem = {
      ...data,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      annotatedImage: undefined, 
    };
    const updatedHistory = [newItem, ...history].slice(0, 10); 
    setHistory(updatedHistory);
    try {
      localStorage.setItem('scalpml_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.warn("LocalStorage quota exceeded");
    }
  };

  const handleSaveBridgeConfig = (config: ExecutionConfig) => {
    setExecConfig(config);
    localStorage.setItem('scalpml_bridge_config', JSON.stringify(config));
    setIsSettingsOpen(false);
  };

  const handleExecuteTrade = async (data: TradeData): Promise<boolean> => {
    if (!execConfig.enabled || !execConfig.webhookUrl) return false;

    try {
      // Professional JSON Payload for Broker Bridge
      const payload = {
        timestamp: Date.now(),
        instrument: data.tradeSignal.index,
        strike: data.tradeSignal.strikePrice,
        direction: data.tradeSignal.direction,
        optionPrice: data.tradeSignal.optionTrade.entry,
        sl: data.tradeSignal.optionTrade.stopLoss,
        target: data.tradeSignal.optionTrade.target,
        confidence: data.tradeSignal.confidenceScore,
        source: "SCALP-ML-ENGINE"
      };

      const response = await fetch(execConfig.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': execConfig.apiKey ? `Bearer ${execConfig.apiKey}` : ''
        },
        body: JSON.stringify(payload)
      });

      return response.ok;
    } catch (err) {
      console.error("Execution Bridge Error:", err);
      return false;
    }
  };

  const performAnalysis = async (imgData: string) => {
    const startTime = Date.now();
    setLoading(true);
    setError(null);
    setResult(null);
    setSteps(INITIAL_STEPS);

    let currentStep = 0;
    const stepInterval = setInterval(() => {
      setSteps(prev => prev.map((step, idx) => {
        if (idx === currentStep) return { ...step, status: 'active' };
        if (idx < currentStep) return { ...step, status: 'complete' };
        return step;
      }));
      if (currentStep < 2) currentStep++;
    }, 800);

    try {
      const tradeData = await analyzeChart(imgData);
      setResult(tradeData);
      
      clearInterval(stepInterval);
      setSteps(prev => prev.map((s, i) => 
        i <= 2 ? { ...s, status: 'complete' } : 
        i === 3 ? { ...s, status: 'active' } : s
      ));

      const annotatedImg = await annotateChart(imgData, tradeData);
      const finalData = { 
        ...tradeData, 
        annotatedImage: annotatedImg || undefined,
        timestamp: Date.now() 
      };

      setResult(finalData);
      saveToHistory(finalData);
      setSteps(prev => prev.map(s => ({ ...s, status: 'complete' })));

    } catch (err: any) {
      clearInterval(stepInterval);
      let errorMessage = "Analysis Failed. Check API Key.";
      const errString = JSON.stringify(err);
      if (errString.includes("429") || errString.includes("quota")) errorMessage = "QUOTA_EXCEEDED";
      setError(errorMessage);
      setSteps(prev => prev.map(s => ({ ...s, status: 'pending' })));
    } finally {
      const endTime = Date.now();
      setLatency(endTime - startTime);
      setLoading(false);
    }
  };

  const startLiveSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always", width: { ideal: 1920 }, height: { ideal: 1080 } } as any,
        audio: false
      });
      setScreenStream(stream);
      stream.getVideoTracks()[0].onended = () => stopLiveSession();
    } catch (err: any) {
      setError("Screen sharing denied or failed.");
    }
  };

  const stopLiveSession = () => {
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }
    setIsAutoPilot(false);
  };

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !screenStream) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video.videoWidth === 0) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      performAnalysis(canvas.toDataURL('image/png'));
    }
  }, [screenStream]);

  const toggleAutoPilot = () => {
    const newState = !isAutoPilot;
    setIsAutoPilot(newState);
    if (newState) {
      captureFrame();
      autoPilotTimerRef.current = window.setInterval(() => {
        if (!loading) {
          captureFrame();
          setNextScanTime(Date.now() + AUTO_PILOT_INTERVAL);
        }
      }, AUTO_PILOT_INTERVAL);
      setNextScanTime(Date.now() + AUTO_PILOT_INTERVAL);
    } else {
      if (autoPilotTimerRef.current !== null) {
        clearInterval(autoPilotTimerRef.current);
        autoPilotTimerRef.current = null;
      }
      setNextScanTime(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-300 font-sans selection:bg-blue-500/30">
      {showWelcome && <WelcomeScreen onInitialize={() => setShowWelcome(false)} />}
      <TerminalHeader 
        latency={latency} 
        bridgeEnabled={execConfig.enabled}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <ExecutionSettings 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        config={execConfig}
        onSave={handleSaveBridgeConfig}
      />

      <main className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gray-800 rounded-xl border border-gray-700 p-1 overflow-hidden">
            <div className="bg-[#0d1117] rounded-lg p-6 border border-gray-800/50 min-h-[300px] flex flex-col items-center justify-center relative">
              <div className="relative w-full h-full flex items-center justify-center">
                  <video ref={videoRef} autoPlay muted playsInline className={`w-full h-auto max-h-[500px] object-contain rounded border border-blue-500/30 ${screenStream ? 'block' : 'hidden absolute'}`} />
                  <canvas ref={canvasRef} className="hidden" />
                  {image && !screenStream && (
                    <div className="relative w-full h-full">
                      <img src={image} className="w-full h-auto rounded border border-gray-700 max-h-[400px]" />
                      {loading && <div className="scan-line"></div>}
                      <button onClick={() => setImage(null)} className="absolute top-2 right-2 bg-black/60 p-2 rounded-full"><XCircle size={18} /></button>
                    </div>
                  )}
                  {screenStream && (
                        <><div className="absolute top-2 left-2 z-10 flex space-x-2">
                           <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">LIVE</span>
                           {isAutoPilot && <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">AUTO</span>}
                        </div>{loading && <div className="scan-line z-10"></div>}</>
                  )}
              </div>
              {!image && !screenStream && (
                <div className="w-full h-full flex flex-col items-center justify-center space-y-6 py-8">
                    <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center cursor-pointer group">
                        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4 border border-gray-700 group-hover:border-blue-500/50 transition-all"><Upload size={24} /></div>
                        <h3 className="text-white font-medium">Upload Static</h3>
                    </div>
                    <div className="w-full border-t border-gray-800 my-4" />
                    <button onClick={startLiveSession} className="flex flex-col items-center group w-full">
                        <div className="w-16 h-16 bg-blue-900/10 rounded-full flex items-center justify-center mb-4 border border-blue-900/50 group-hover:border-blue-500 transition-all"><Monitor size={24} className="text-blue-400" /></div>
                        <h3 className="text-blue-400 font-medium">Connect Live</h3>
                    </button>
                </div>
              )}
              {isAutoPilot && screenStream && (
                    <div className="absolute bottom-4 left-6 right-6 z-20">
                         <div className="w-full bg-gray-900 p-2 rounded border border-gray-700 shadow-lg">
                             <div className="flex justify-between text-[10px] font-mono text-gray-400"><span>NEXT SCAN</span><span>{Math.max(0, Math.ceil((nextScanTime - Date.now()) / 1000))}s</span></div>
                         </div>
                    </div>
              )}
              <input type="file" ref={fileInputRef} onChange={(e) => {
                const f = e.target.files?.[0];
                if(f){const r = new FileReader(); r.onloadend = () => setImage(r.result as string); r.readAsDataURL(f);}
              }} accept="image/*" className="hidden" />
            </div>
          </div>

          {!screenStream ? (
            <button onClick={() => image && performAnalysis(image)} disabled={!image || loading} className="w-full py-4 bg-blue-600 rounded-lg font-mono font-bold tracking-wider text-sm uppercase transition-all flex items-center justify-center space-x-2">
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Camera size={18} />}
                <span>{loading ? 'Processing...' : 'Run Single Scan'}</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-3">
                 <button onClick={captureFrame} disabled={loading} className="bg-gray-800 border border-gray-700 py-4 rounded-lg font-mono font-bold text-sm uppercase flex flex-col items-center"><Camera size={20} className="mb-1" /><span>Scan Now</span></button>
                 <button onClick={toggleAutoPilot} className={`py-4 rounded-lg font-mono font-bold text-sm uppercase flex flex-col items-center ${isAutoPilot ? 'bg-red-900/20 text-red-400' : 'bg-blue-600 text-white'}`}>{isAutoPilot ? <><StopCircle size={20} className="mb-1" /><span>Stop</span></> : <><Play size={20} className="mb-1" /><span>Auto</span></>}</button>
                 <button onClick={stopLiveSession} className="col-span-2 bg-gray-900 border border-gray-800 py-2 rounded-lg font-mono text-xs uppercase text-gray-500">Disconnect</button>
            </div>
          )}

          <MetricsPanel loading={loading} history={history} liveOiData={liveOiData} />
          <HistoryList history={history} onSelect={setResult} onClear={() => setHistory([])} />
        </div>

        <div className="lg:col-span-8">
          {error && <div className="p-4 bg-red-900/20 border border-red-800 text-red-400 rounded-lg mb-6 flex items-center space-x-3"><AlertTriangle size={20} /><span>{error}</span></div>}
          {!result && !loading && <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-50 border-2 border-dashed border-gray-800 rounded-xl"><Terminal size={32} className="mb-4" /><h3 className="text-xl font-mono">ENGINE STANDBY</h3></div>}
          {loading && !result && (
             <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-8 space-y-4">
                {steps.map(s => <div key={s.id} className="flex items-center space-x-4"><div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] border ${s.status === 'complete' ? 'bg-green-500/20 border-green-500 text-green-500' : s.status === 'active' ? 'bg-blue-500/20 border-blue-500 text-blue-500' : 'bg-gray-800 border-gray-700 text-gray-600'}`}>{s.status === 'complete' ? '✓' : s.id}</div><span className="font-mono text-sm">{s.label}</span></div>)}
             </div>
          )}
          {result && <TradeDisplay data={result} executionConfig={execConfig} onExecute={handleExecuteTrade} />}
        </div>
      </main>
    </div>
  );
}
