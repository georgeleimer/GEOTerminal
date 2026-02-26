import type { ParsedCommand } from "@/types/command";
import { isCryptoTicker } from "@/lib/utils/crypto";

const TICKER_REGEX = /^[A-Z]{1,5}$/;
const CHART_REGEX = /^CHART\s+([A-Z]{1,10})$/;
const WATCH_REGEX = /^WATCH\s+([A-Z]{1,5})$/;
const CRYPTO_REGEX = /^CRYPTO\s+([A-Z]{1,10})$/;

// Voice alias map: spoken word → ticker symbol
const VOICE_ALIASES: Record<string, string> = {
  APPLE: "AAPL",
  MICROSOFT: "MSFT",
  GOOGLE: "GOOGL",
  ALPHABET: "GOOGL",
  TESLA: "TSLA",
  AMAZON: "AMZN",
  NVIDIA: "NVDA",
  META: "META",
  FACEBOOK: "META",
  NETFLIX: "NFLX",
  DISNEY: "DIS",
  INTEL: "INTC",
  AMD: "AMD",
  COINBASE: "COIN",
  BITCOIN: "BTC",
  ETHEREUM: "ETH",
  SOLANA: "SOL",
  DOGECOIN: "DOGE",
  RIPPLE: "XRP",
  CARDANO: "ADA",
};

/** Pre-process voice input, replacing spoken names with tickers */
function preprocessVoice(input: string): string {
  let processed = input.toUpperCase().trim();

  // Replace known voice aliases
  for (const [word, ticker] of Object.entries(VOICE_ALIASES)) {
    processed = processed.replace(new RegExp(`\\b${word}\\b`, "g"), ticker);
  }

  return processed;
}

export function parseCommand(input: string): ParsedCommand {
  const preprocessed = preprocessVoice(input);
  const trimmed = preprocessed.trim();
  const raw = input.trim();

  if (trimmed === "MARKET" || trimmed === "MARKET OVERVIEW") {
    return { type: "market", value: "", raw };
  }

  if (trimmed === "MOVERS" || trimmed === "MARKET MOVERS") {
    return { type: "movers", value: "", raw };
  }

  if (trimmed === "WATCHLIST" || trimmed === "WATCH") {
    return { type: "watch", value: "", raw };
  }

  const chartMatch = trimmed.match(CHART_REGEX);
  if (chartMatch) {
    return { type: "chart", value: chartMatch[1], raw };
  }

  const watchMatch = trimmed.match(WATCH_REGEX);
  if (watchMatch) {
    return { type: "watch", value: watchMatch[1], raw };
  }

  const cryptoMatch = trimmed.match(CRYPTO_REGEX);
  if (cryptoMatch) {
    return { type: "crypto", value: cryptoMatch[1], raw };
  }

  if (TICKER_REGEX.test(trimmed)) {
    if (isCryptoTicker(trimmed)) {
      return { type: "crypto", value: trimmed, raw };
    }
    return { type: "ticker", value: trimmed, raw };
  }

  return { type: "unknown", value: trimmed, raw };
}
