
import React from "react";
import { SignalResponse } from "../types";

function badgeStyle(signal: string): React.CSSProperties {
  const base: React.CSSProperties = {
    padding: "6px 10px",
    borderRadius: 999,
    fontWeight: 700,
    fontSize: 12,
    display: "inline-block",
  };
  if (signal === "BUY CALL") return { ...base, background: "#0a3", color: "white" };
  if (signal === "BUY PUT") return { ...base, background: "#c22", color: "white" };
  return { ...base, background: "#444", color: "white" };
}

export default function SignalCard({ data }: { data: SignalResponse | null }) {
  return (
    <div
      style={{
        background: "#111",
        border: "1px solid #222",
        borderRadius: 14,
        padding: 16,
        minHeight: 260,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <div>
          <div style={{ fontSize: 14, color: "#aaa" }}>Live Signal</div>
          <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>
            {data ? data.symbol : "—"}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 12, color: "#aaa" }}>LTP</div>
          <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>
            {data ? data.ltp.toFixed(2) : "—"}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <div style={badgeStyle(data?.signal ?? "NO TRADE")}>
          {data?.signal ?? "NO TRADE"}
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 12, color: "#aaa" }}>Confidence</div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
          <div
            style={{
              flex: 1,
              height: 10,
              borderRadius: 999,
              background: "#222",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${data ? Math.round(data.confidence * 100) : 0}%`,
                height: "100%",
                background: "#3af",
              }}
            />
          </div>
          <div style={{ width: 44, textAlign: "right", fontWeight: 700 }}>
            {data ? `${Math.round(data.confidence * 100)}%` : "—"}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 12, color: "#aaa" }}>Reason</div>
        <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.45, color: "#ddd" }}>
          {data?.reason ?? "Waiting for first signal..."}
        </div>
      </div>

      <div style={{ marginTop: 14, fontSize: 12, color: "#aaa" }}>
        Last update:{" "}
        <span style={{ color: "#ddd" }}>
          {data ? new Date(data.timestamp).toLocaleString() : "—"}
        </span>
      </div>
    </div>
  );
}
