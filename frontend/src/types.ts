
export type TradeSignal = "BUY CALL" | "BUY PUT" | "NO TRADE";

export type SignalResponse = {
  symbol: string;      // API symbol
  tvSymbol: string;    // TradingView symbol
  ltp: number;
  signal: TradeSignal;
  confidence: number;  // 0 to 1
  reason: string;
  timestamp: string;   // ISO string
  features?: Record<string, number | string>;
};

export type SignalHistoryItem = SignalResponse & {
  id: string;
};
