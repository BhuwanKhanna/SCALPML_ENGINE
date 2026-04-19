
export const BACKEND_BASE_URL = "http://localhost:8000";

export const SYMBOLS = {
  CRUDE: {
    label: "Crude Oil",
    apiSymbol: "CRUDEOIL",
    tvSymbol: "MCX:CRUDEOIL1!",
  },
  GAS: {
    label: "Natural Gas",
    apiSymbol: "NATURALGAS",
    tvSymbol: "MCX:NATURALGAS1!",
  },
} as const;

export type SymbolKey = keyof typeof SYMBOLS;
