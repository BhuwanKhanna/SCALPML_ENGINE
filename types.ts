
export interface TradeData {
  tradeSignal: {
    index: string;
    currentPrice: string;
    direction: "CALL" | "PUT";
    setupType: string;
    tradeQuality: "A" | "B" | "C";
    entryZone: string;
    stopLoss: string;
    target: string;
    strikePrice: string;
    confidenceScore: number;
    optionTrade: {
      ltp: string;
      entry: string;
      stopLoss: string;
      target: string;
    };
  };
  technicalAnalysis: {
    marketStructure: {
      trend: "Bullish" | "Bearish" | "Consolidating";
      breakOfStructure: string; 
      changeOfCharacter: string; 
      keyLiquidityZones: string[]; 
    };
    advancedConcepts: string[]; 
    chartPatterns: string[];
    candlestickPatterns: string[];
    keyLevels: string[];
    emaStrategy: { 
        status: "BULLISH_CROSS" | "BEARISH_CROSS" | "TANGLED" | "UNKNOWN";
        priceRelation: "ABOVE_EMA" | "BELOW_EMA" | "INSIDE_ZONE";
        bigBarDetected: boolean; 
        setupActive: boolean;    
    };
  };
  advancedIndicators: {
    rsi: string; 
    vwapStatus: "ABOVE" | "BELOW" | "TESTING";
    volumeAnalysis: string; 
    bollingerStatus: string; 
    trendStrength: "WEAK" | "MODERATE" | "EXPLOSIVE";
    higherTimeframeTrend: "ALIGNED" | "CONFLICT" | "NEUTRAL"; 
  };
  confluenceFactors: string[]; 
  openInterest: {
    pcr: string;
    callWritingLevel: string;
    putWritingLevel: string;
    sentiment: "BULLISH" | "BEARISH" | "NEUTRAL";
  };
  reasoning: string[];
  riskProfile: string;
  timestamp?: number;
  annotatedImage?: string;
  groundingSources?: { uri: string; title: string }[];
}

export interface ExecutionConfig {
  webhookUrl: string;
  apiKey: string;
  brokerName: string;
  enabled: boolean;
}

export interface ProcessingStep {
  id: number;
  label: string;
  status: 'pending' | 'active' | 'complete';
}

export interface HistoryItem extends TradeData {
  id: string;
  thumbnail?: string;
}

export interface LiveOiData {
  callWritingLevel: number;
  putWritingLevel: number;
  sentiment: "BULLISH" | "BEARISH" | "NEUTRAL";
  timestamp: number;
}
