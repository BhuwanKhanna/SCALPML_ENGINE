
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from tvDatafeed import TvDatafeed, Interval
import pandas as pd
import numpy as np
import ta
import os
import joblib
from datetime import datetime, timezone

app = FastAPI(title="MCX Signal Backend", version="1.0.0")

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

tv = TvDatafeed()

MODEL_PATH = os.path.join("model", "model.pkl")

def load_model():
    if os.path.exists(MODEL_PATH):
        try:
            print("Attempting to load model...")
            m = joblib.load(MODEL_PATH)
            print("Model loaded successfully.")
            return m
        except Exception as e:
            print(f"Error loading model: {e}")
            return None
    print("Model file not found.")
    return None

model = load_model()

def tv_symbol_from_api_symbol(symbol: str) -> str:
    s = symbol.upper()
    if s == "CRUDEOIL":
        return "MCX:CRUDEOIL1!"
    if s == "NATURALGAS":
        return "MCX:NATURALGAS1!"
    return "MCX:CRUDEOIL1!"

def fetch_candles(api_symbol: str) -> pd.DataFrame:
    try:
        df = tv.get_hist( symbol=api_symbol.upper(), exchange="MCX", interval=Interval.in_1_minute, n_bars=200 )
        if df is None or len(df) < 60:
            raise ValueError("Not enough candle data from tvDatafeed")
        df = df.reset_index()
        # Ensure standard column names
        df.rename(columns={'open': 'Open', 'high': 'High', 'low': 'Low', 'close': 'Close', 'volume': 'Volume'}, inplace=True, errors='ignore')
        df.columns = df.columns.str.lower()
        return df
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch candle data: {e}")


def add_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    for col in ["open", "high", "low", "close", "volume"]:
        if col not in df.columns:
            raise ValueError(f"Missing column {col} in data")

    df["returns"] = df["close"].pct_change()
    df["rsi"] = ta.momentum.RSIIndicator(df["close"], window=14).rsi()
    df["ema20"] = ta.trend.EMAIndicator(df["close"], window=20).ema_indicator()
    df["ema50"] = ta.trend.EMAIndicator(df["close"], window=50).ema_indicator()
    df["atr"] = ta.volatility.AverageTrueRange(df["high"], df["low"], df["close"], window=14).average_true_range()

    df = df.dropna().reset_index(drop=True)
    return df

def fallback_signal(latest: pd.Series):
    rsi = float(latest["rsi"])
    ema20 = float(latest["ema20"])
    ema50 = float(latest["ema50"])

    if ema20 > ema50 and 45 <= rsi <= 70:
        conf = min(0.75, 0.55 + (abs(ema20 - ema50) / max(1.0, float(latest["close"])))*50)
        return "BUY CALL", float(conf), "Rule-based: EMA20>EMA50 with RSI in bullish zone"
    if ema20 < ema50 and 30 <= rsi <= 55:
        conf = min(0.75, 0.55 + (abs(ema20 - ema50) / max(1.0, float(latest["close"])))*50)
        return "BUY PUT", float(conf), "Rule-based: EMA20<EMA50 with RSI in bearish zone"
    return "NO TRADE", 0.50, "Rule-based: no clean setup"

def model_signal(latest: pd.Series):
    try:
        features_for_model = [ "returns", "rsi", "ema20", "ema50", "atr", "volume" ]
        X = latest[features_for_model].values.reshape(1, -1)

        probs = model.predict_proba(X)[0]
        prob_down, prob_up = float(probs[0]), float(probs[1])

        if prob_up >= 0.60:
            return "BUY CALL", prob_up, "ML: High UP probability"
        if prob_down >= 0.60:
            return "BUY PUT", prob_down, "ML: High DOWN probability"
        return "NO TRADE", max(prob_up, prob_down), "ML: Low confidence / sideways"
    except Exception as e:
        print(f"Error during model prediction, using fallback. Error: {e}")
        return fallback_signal(latest)

@app.get("/health")
def health():
    return {"ok": True, "model_loaded": bool(model)}

@app.get("/signal")
def signal(symbol: str = "CRUDEOIL"):
    api_symbol = symbol.upper()
    if api_symbol not in ["CRUDEOIL", "NATURALGAS"]:
        api_symbol = "CRUDEOIL"

    df = fetch_candles(api_symbol)
    df = add_features(df)
    
    if df.empty:
        raise HTTPException(status_code=500, detail="Could not generate features from data.")

    latest = df.iloc[-1]
    ltp = float(latest["close"])

    if model is not None:
        sig, conf, reason = model_signal(latest)
    else:
        sig, conf, reason = fallback_signal(latest)

    now = datetime.now(timezone.utc).isoformat()

    features = {
        "returns": float(latest.get("returns", 0)),
        "rsi": float(latest.get("rsi", 0)),
        "ema20": float(latest.get("ema20", 0)),
        "ema50": float(latest.get("ema50", 0)),
        "atr": float(latest.get("atr", 0)),
        "volume": float(latest.get("volume", 0)),
    }

    return {
        "symbol": api_symbol,
        "tvSymbol": tv_symbol_from_api_symbol(api_symbol),
        "ltp": ltp,
        "signal": sig,
        "confidence": round(float(conf), 3),
        "reason": reason,
        "timestamp": now,
        "features": features,
    }
