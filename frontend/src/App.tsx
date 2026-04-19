
import React, { useEffect, useMemo, useState } from "react";
import TradingViewChart from "./components/TradingViewChart";
import SignalCard from "./components/SignalCard";
import SignalHistory from "./components/SignalHistory";
import { SYMBOLS, SymbolKey } from "./constants";
import { fetchSignal } from "./services/signalService";
import { SignalHistoryItem, SignalResponse } from "./types";

export default function App() {
  const [selected, setSelected] = useState<SymbolKey>("CRUDE");
  const [latest, setLatest] = useState<SignalResponse | null>(null);
  const [history, setHistory] = useState<SignalHistoryItem[]>([]);
  const [status, setStatus] = useState<string>("Idle");
  // FIX: Add state to track viewport width for responsive layout
  const [isLg, setIsLg] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    // FIX: Add event listener to update layout on window resize
    const handleResize = () => {
      setIsLg(window.innerWidth >= 1024);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const current = useMemo(() => SYMBOLS[selected], [selected]);

  async function updateSignal() {
    setStatus("Fetching signal...");
    try {
      const res = await fetchSignal(current.apiSymbol);
      setLatest(res);

      if (res.signal !== "NO TRADE") {
        setHistory((prev) => {
          const item: SignalHistoryItem = { ...res, id: `${Date.now()}-${Math.random()}` };
          const next = [item, ...prev];
          return next.slice(0, 20);
        });
      }
      setStatus("Live ✅");
    } catch (err: any) {
      setStatus(`Error: ${err?.message ?? "unknown"}`);
    }
  }

  useEffect(() => {
    updateSignal();
    const id = setInterval(updateSignal, 60_000); // 60 seconds
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  return (
    <div style={{ minHeight: "100vh", background: "#0b0b0b", color: "white" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: 18 }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>MCX TradingView + AI Signals</div>
            <div style={{ fontSize: 12, color: "#aaa", marginTop: 4 }}>
              Chart: TradingView | Candles: tvDatafeed (backend) | No broker API
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, color: "#aaa" }}>Status</div>
            <div style={{ fontWeight: 800 }}>{status}</div>
            <button
              onClick={updateSignal}
              style={{
                marginTop: 8,
                background: "#1b1b1b",
                border: "1px solid #2a2a2a",
                color: "white",
                padding: "8px 10px",
                borderRadius: 10,
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Refresh Now
            </button>
          </div>
        </div>

        {/* Symbol Selector */}
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          {Object.entries(SYMBOLS).map(([key, s]) => {
            const isActive = key === selected;
            return (
              <button
                key={key}
                onClick={() => setSelected(key as SymbolKey)}
                style={{
                  padding: "10px 14px",
                  borderRadius: 12,
                  border: isActive ? "1px solid #3af" : "1px solid #222",
                  background: isActive ? "#0f1c2a" : "#111",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: 800,
                }}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Main Layout */}
        {/* FIX: Removed invalid 'md' property which caused an error. Responsive logic is handled in child elements. */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 14 }}>
            <div
              style={{
                // FIX: Used state to conditionally apply grid column span for responsive layout, removing invalid 'lg' property.
                gridColumn: isLg ? "span 7" : "span 10",
                background: "#090909",
                border: "1px solid #222",
                borderRadius: 14,
                overflow: "hidden",
              }}
            >
              <TradingViewChart symbol={current.tvSymbol} height={580} />
            </div>
            {/* FIX: Used state to conditionally apply grid column span for responsive layout, removing invalid 'lg' property. */}
            <div style={{ gridColumn: isLg ? "span 3" : "span 10" }}>
              <SignalCard data={latest} />
            </div>
          </div>
        </div>

        {/* History */}
        <div style={{ marginTop: 14 }}>
          <SignalHistory items={history} />
        </div>
      </div>
    </div>
  );
}
