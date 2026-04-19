
import React, { useEffect, useRef } from "react";

type Props = {
  symbol: string;   // TradingView symbol e.g. MCX:CRUDEOIL1!
  height?: number;
};

export default function TradingViewChart({ symbol, height = 560 }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = "";

    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;

    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: "5",
      timezone: "Asia/Kolkata",
      theme: "dark",
      style: "1",
      locale: "in",
      enable_publishing: false,
      allow_symbol_change: true,
      withdateranges: true,
      hide_side_toolbar: false,
      details: true,
      hotlist: false,
      calendar: false,
      studies: ["RSI@tv-basicstudies", "Volume@tv-basicstudies"],
      support_host: "https://www.tradingview.com",
    });

    ref.current.appendChild(script);

    return () => {
      if (ref.current) ref.current.innerHTML = "";
    };
  }, [symbol]);

  return (
    <div style={{ width: "100%", height }}>
      <div className="tradingview-widget-container" style={{ width: "100%", height: "100%" }}>
        <div ref={ref} style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
}
