const KNOWN_CRYPTO = new Set([
  "BTC", "ETH", "SOL", "DOGE", "ADA", "XRP", "DOT", "AVAX",
  "MATIC", "LINK", "UNI", "ATOM", "LTC", "BCH", "ALGO",
  "FIL", "NEAR", "APT", "ARB", "OP",
]);

export function isCryptoTicker(ticker: string): boolean {
  return KNOWN_CRYPTO.has(ticker.toUpperCase());
}

export function toApiTicker(ticker: string): string {
  return `X:${ticker.toUpperCase()}USD`;
}

export function fromDisplayTicker(apiTicker: string): string {
  return apiTicker.replace("X:", "").replace("USD", "");
}
