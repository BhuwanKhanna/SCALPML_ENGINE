
import React from 'react';
import { Terminal, Cpu, PlayCircle, Link, BarChart } from 'lucide-react';

interface WelcomeScreenProps {
  onInitialize: () => void;
}

const FeatureItem = ({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) => (
  <div className="flex items-start space-x-4">
    <div className="mt-1 p-2 bg-blue-900/30 rounded border border-blue-800/50 text-blue-400">
      <Icon size={20} />
    </div>
    <div>
      <h4 className="font-bold text-white font-mono">{title}</h4>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  </div>
);

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onInitialize }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-500">
      <div className="w-full max-w-2xl bg-gray-900 border border-gray-700 rounded-xl shadow-2xl shadow-blue-900/10 p-8 m-4">
        <div className="text-center mb-8">
          <div className="inline-block bg-gray-800 p-3 rounded-lg border border-gray-700 text-blue-500 mb-4">
            <Terminal size={32} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-mono">
            SCALP<span className="text-blue-500">ML</span>_ENGINE
          </h1>
          <p className="text-md text-gray-400 font-mono mt-2">
            ML-DRIVEN INTRADAY SCALPING CLASSIFICATION MODEL
          </p>
        </div>

        <div className="space-y-6 mb-10">
          <FeatureItem 
            icon={Cpu}
            title="Live Screen Capture Analysis"
            description="Analyzes your live trading chart in real-time using Gemini Vision to detect high-probability setups."
          />
          <FeatureItem 
            icon={PlayCircle}
            title="Auto-Pilot Mode"
            description="Enable continuous, automated scanning of your chart at set intervals for hands-free opportunity detection."
          />
          <FeatureItem 
            icon={Link}
            title="Execution Bridge"
            description="Connect to any paper trading app via webhooks for seamless, one-click order execution directly from the UI."
          />
           <FeatureItem 
            icon={BarChart}
            title="Real-time OI Sentiment"
            description="Fuses live Open Interest data with technical analysis to gauge market sentiment and identify key support/resistance walls."
          />
        </div>

        <button 
          onClick={onInitialize}
          className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all text-lg font-mono tracking-wider shadow-lg shadow-blue-900/30"
        >
          INITIALIZE ENGINE
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
