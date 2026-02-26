import { usePanelStore } from "@/stores/usePanelStore";
import { useCommandStore } from "@/stores/useCommandStore";
import { parseCommand } from "./parser";

export function executeCommand(input: string) {
  const cmd = parseCommand(input);
  const { addPanel } = usePanelStore.getState();
  const { addToHistory, close } = useCommandStore.getState();

  addToHistory(input);

  switch (cmd.type) {
    case "ticker":
      addPanel("quote", cmd.value);
      close();
      break;
    default:
      close();
      break;
  }
}
