import type { ParsedCommand } from "@/types/command";

const TICKER_REGEX = /^[A-Z]{1,5}$/;

export function parseCommand(input: string): ParsedCommand {
  const trimmed = input.trim().toUpperCase();
  const raw = input.trim();

  if (TICKER_REGEX.test(trimmed)) {
    return { type: "ticker", value: trimmed, raw };
  }

  return { type: "unknown", value: trimmed, raw };
}
