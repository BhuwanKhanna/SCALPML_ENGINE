
import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { TradeData } from "../types";

export const analyzeChart = async (base64Image: string): Promise<TradeData> => {
  try {
    // Initialize Gemini Client inside the function to pick up any dynamic API_KEY changes
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const modelId = "gemini-3-flash-preview"; 
    
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        {
          parts: [
            { text: `
              TASK: Perform a "QUANTUM SCALPING ANALYSIS" by following these phases STRICTLY.

              INPUT: 1-Minute Execution Timeframe Chart for NIFTY or BANKNIFTY.

              PHASE 1: VISUAL CORTEX (OCR & RAW DATA)
              - **SPOT PRICE**: READ the price from the Y-Axis EXACTLY. This is the "currentPrice".
              - **INDEX**: READ the index name (NIFTY/BANKNIFTY) from the top-left.
              - **9/16 EMA**: Identify the two EMA lines. Note their alignment (Bullish/Bearish cross). If they are intertwined and moving sideways, the status is 'TANGLED'.
              - **BIG BAR**: Scan the last few candles for a large-bodied momentum candle ("Big Bar"), especially one that either breaks away from the EMAs or is rejected at the EMA zone. Set 'bigBarDetected' to true if found.

              PHASE 2: PATTERN MASTERY (GEOMETRIC & CANDLESTICK)
              - **CHART PATTERNS**: Scan for: Head and Shoulders (and Inverse), Triangles (All types), Flags, Pennants, Wedges, Double/Triple Tops/Bottoms, Cup and Handle (and Inverse).
              - **CANDLESTICK PATTERNS**: Scan for: Hammer, Inverted Hammer, Doji, Engulfing patterns, Marubozu, Morning/Evening Star.

              PHASE 3: INDICATOR MATRIX (FUSION ANALYSIS)
              - **RSI**: Estimate the RSI value and its direction (e.g., "55 (Rising)").
              - **VWAP**: Is price Above, Below, or Testing VWAP?
              - **BOLLINGER BANDS**: Are bands Squeezing or Expanding? Is price walking the bands?
              - **VOLUME**: Is there a volume spike confirming a pattern?

              PHASE 4: MACRO CONTEXT (HIGHER TIMEFRAME & OI)
              - **CRITICAL SEARCH 1**: "Live [Index] 5 minute and 15 minute timeframe technical trend analysis" -> This determines the "higherTimeframeTrend".
              - **CRITICAL SEARCH 2**: "Live [Index] Option Chain PCR and OI data today" -> This gives you PCR, and max CALL/PUT writing levels.
              - **CRITICAL SEARCH 3**: "Live Price [Index] [Proposed Strike] [Call/Put] Option" -> To get the live option premium (LTP).

              PHASE 5: QUANTUM SYNTHESIS & TRADE PLAN
              - **CONFLUENCE CHECK**: Review all data. An A-Grade trade requires at least 3-4 confluent factors (e.g., 9/16 EMA signal + Bull Flag breakout + 15m trend alignment + PCR > 1).
              - **DERIVE TRADE**: Based on the highest confluence, formulate the complete trade plan.
              - **PRICE PRECISION**: Your derived Entry, SL, and Target prices MUST correspond to visually verifiable levels on the chart (e.g., wick of a key candle, a clear support/resistance line). Do not estimate; locate the price on the Y-axis.
              - **CALCULATE OPTION TRADE**: Based on the Index SL/Target, calculate the option premium SL/Target (assume ATM option with 0.5 Delta).

              OUTPUT FORMAT: Return STRICT JSON. Populate ALL fields.

              \`\`\`json
              {
                "tradeSignal": {
                  "index": "BANKNIFTY",
                  "currentPrice": "47523.45",
                  "direction": "PUT",
                  "setupType": "Bear Flag Breakdown + 9/16 EMA Rejection",
                  "tradeQuality": "A",
                  "entryZone": "47520",
                  "stopLoss": "47580",
                  "target": "47420",
                  "strikePrice": "47500 PE",
                  "confidenceScore": 95,
                  "optionTrade": {
                     "ltp": "320.50",
                     "entry": "325",
                     "stopLoss": "295",
                     "target": "375"
                  }
                },
                "technicalAnalysis": {
                  "marketStructure": { "trend": "Bearish", "breakOfStructure": "None", "changeOfCharacter": "ChoCH at 47800", "keyLiquidityZones": ["Stops above 47600"] },
                  "advancedConcepts": [],
                  "chartPatterns": ["Bear Flag (1m)", "Lower Highs"],
                  "candlestickPatterns": ["Shooting Star at EMA", "Big Red Bar"],
                  "keyLevels": ["47500 Intraday Resistance"],
                  "emaStrategy": {
                      "status": "BEARISH_CROSS",
                      "priceRelation": "BELOW_EMA",
                      "bigBarDetected": true,
                      "setupActive": true
                  }
                },
                "advancedIndicators": {
                  "rsi": "42 (Falling)",
                  "vwapStatus": "BELOW",
                  "volumeAnalysis": "High Volume on Breakdown Candle",
                  "bollingerStatus": "Expanding Downwards",
                  "trendStrength": "MODERATE",
                  "higherTimeframeTrend": "ALIGNED" 
                },
                "confluenceFactors": [
                   "9/16 EMA Death Cross Rejection",
                   "Bear Flag Pattern Breakdown",
                   "15m Trend is Bearish (Aligned)",
                   "PCR is low at 0.65",
                   "Rejection from 47500 Resistance"
                ],
                "openInterest": {
                  "pcr": "0.65",
                  "callWritingLevel": "47500",
                  "putWritingLevel": "47000",
                  "sentiment": "BEARISH"
                },
                "reasoning": ["A high-probability setup is forming due to a confluence of factors. The primary 9/16 EMA strategy is active and bearish. This is confirmed by a classic Bear Flag chart pattern breaking down with high volume. Critically, the higher timeframe 15m trend is also bearish, ensuring we are trading with the macro flow. Low PCR and heavy Call OI at 47500 add significant weight to a downward move."],
                "riskProfile": "High Probability Scalp with clear invalidation level above the flag."
              }
              \`\`\`
            `},
            {
              inlineData: {
                mimeType: "image/png", 
                data: cleanBase64,
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      },
    });

    if (!response.text) {
      throw new Error("No response from Gemini.");
    }

    const text = response.text;
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
        console.error("Raw Response:", text);
        throw new Error("Failed to parse JSON. Raw output logged.");
    }

    const jsonString = jsonMatch[0].replace(/```json|```/g, '').trim();
    const data = JSON.parse(jsonString) as TradeData;

    // Extract sources
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: { uri: string; title: string }[] = [];
    if (groundingChunks) {
      groundingChunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          sources.push({
            uri: chunk.web.uri,
            title: chunk.web.title || new URL(chunk.web.uri).hostname
          });
        }
      });
    }
    data.groundingSources = sources.filter((v,i,a)=>a.findIndex(t=>(t.uri===v.uri))===i).slice(0, 3);

    return data;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
}

export const annotateChart = async (base64Image: string, analysis: TradeData): Promise<string | null> => {
  try {
    // Initialize Gemini Client inside the function
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const modelId = "gemini-2.5-flash-image"; 
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, "");

    const patterns = analysis.technicalAnalysis.chartPatterns.join(', ');
    const concepts = analysis.technicalAnalysis.advancedConcepts?.join(', ');

    const prompt = `
      INPUT: Financial Chart (1-Minute Scalping View).
      TASK: Advanced Quant Overlay.
      
      DRAWING INSTRUCTIONS:
      1. **PATTERNS (CRITICAL)**: If these patterns are present: [${patterns}], DRAW their geometric boundaries (e.g., Trendlines for Flags/Wedges) in BRIGHT MAGENTA. LABEL the pattern.
      2. **ADVANCED CONCEPTS**: If these concepts are present: [${concepts}], draw BOXES to represent them. Use CYAN for Order Blocks and YELLOW for Fair Value Gaps (FVG). LABEL them clearly.
      3. **ENTRY/TARGET/SL**:
         - Draw a GREEN dashed line for CALL entry or RED for PUT entry at ${analysis.tradeSignal.entryZone}.
         - Draw a RED solid line for Stop Loss at ${analysis.tradeSignal.stopLoss}.
         - Draw a GREEN solid box for the Target zone at ${analysis.tradeSignal.target}.
      4. **SETUP TEXT**: Write "${analysis.tradeSignal.setupType}" prominently near the price action.
      
      STYLE:
      - Use professional, thin, high-contrast lines and legible text.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/png",
                data: cleanBase64,
              },
            },
          ],
        },
      ],
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    return null;
  } catch (error) {
    console.error("Gemini Annotation Error:", error);
    return null;
  }
}
