
import React from "react";
import { SignalHistoryItem } from "../types";

export default function SignalHistory({ items }: { items: SignalHistoryItem[] }) {
  return (
    <div
      style={{
        background: "#0e0e0e",
        border: "1px solid #222",
        borderRadius: 14,
        padding: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <div style={{ fontSize: 16, fontWeight: 800 }}>Signal History</div>
        <div style={{ fontSize: 12, color: "#aaa" }}>
          Showing last {items.length} entries
        </div>
      </div>

      <div style={{ marginTop: 12, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#aaa", fontSize: 12 }}>
              <th style={{ padding: "10px 8px" }}>Time</th>
              <th style={{ padding: "10px 8px" }}>Symbol</th>
              <th style={{ padding: "10px 8px" }}>LTP</th>
              <th style={{ padding: "10px 8px" }}>Signal</th>
              <th style={{ padding: "10px 8px" }}>Confidence</th>
              <th style={{ padding: "10px 8px" }}>Reason</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 12, color: "#777" }}>
                  No history yet.
                </td>
              </tr>
            ) : (
              items.map((it) => (
                <tr key={it.id} style={{ borderTop: "1px solid #1c1c1c" }}>
                  <td style={{ padding: "10px 8px", fontSize: 12, color: "#ccc" }}>
                    {new Date(it.timestamp).toLocaleTimeString()}
                  </td>
                  <td style={{ padding: "10px 8px", fontSize: 12, color: "#ccc" }}>
                    {it.symbol}
                  </td>
                  <td style={{ padding: "10px 8px", fontSize: 12, color: "#ccc" }}>
                    {it.ltp.toFixed(2)}
                  </td>
                  <td style={{ padding: "10px 8px", fontSize: 12, fontWeight: 800, color: "#eee" }}>
                    {it.signal}
                  </td>
                  <td style={{ padding: "10px 8px", fontSize: 12, color: "#ccc" }}>
                    {Math.round(it.confidence * 100)}%
                  </td>
                  <td style={{ padding: "10px 8px", fontSize: 12, color: "#bbb" }}>
                    {it.reason}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
