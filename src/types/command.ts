export interface ParsedCommand {
  type: "ticker" | "chart" | "watch" | "market" | "movers" | "crypto" | "unknown";
  value: string;
  raw: string;
}
