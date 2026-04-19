
import { BACKEND_BASE_URL } from "../constants";
import { SignalResponse } from "../types";

export async function fetchSignal(apiSymbol: string): Promise<SignalResponse> {
  const url = `${BACKEND_BASE_URL}/signal?symbol=${encodeURIComponent(apiSymbol)}`;
  const res = await fetch(url);
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Signal API error: ${res.status} ${txt}`);
  }
  return res.json();
}
