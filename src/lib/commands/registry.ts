import { usePanelStore } from "@/stores/usePanelStore";
import { useCommandStore } from "@/stores/useCommandStore";
import { useWatchlistStore } from "@/stores/useWatchlistStore";
import { parseCommand } from "./parser";

export function executeCommand(input: string) {
  const cmd = parseCommand(input);
  const { addPanel } = usePanelStore.getState();
  const { addToHistory, close } = useCommandStore.getState();
  const { addTicker } = useWatchlistStore.getState();

  addToHistory(input);

  switch (cmd.type) {
    case "ticker":
      addPanel("quote", cmd.value);
      close();
      break;
    case "chart":
      addPanel("chart", cmd.value);
      close();
      break;
    case "watch":
      if (cmd.value) {
        addTicker(cmd.value);
      }
      addPanel("watchlist");
      close();
      break;
    case "market":
      addPanel("market");
      close();
      break;
    case "movers":
      addPanel("movers");
      close();
      break;
    case "crypto":
      addPanel("quote", cmd.value);
      close();
      break;
    default:
      close();
      break;
  }
}
