export interface ParsedCommand {
  type: "ticker" | "unknown";
  value: string;
  raw: string;
}
