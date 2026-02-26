import { useMarketStore } from "@/stores/useMarketStore";

type ConnectionStatus = "connected" | "reconnecting" | "disconnected";
type MessageHandler = (data: PolygonAMMessage) => void;

interface PolygonAMMessage {
  ev: "AM";
  sym: string;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
  vw: number;
  s: number; // start timestamp
  e: number; // end timestamp
}

interface PolygonMessage {
  ev: string;
  status?: string;
  message?: string;
  sym?: string;
  [key: string]: unknown;
}

class PolygonWebSocket {
  private ws: WebSocket | null = null;
  private apiKey: string | null = null;
  private subscriptions = new Set<string>();
  private reconnectAttempts = 0;
  private maxReconnectDelay = 30000;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private status: ConnectionStatus = "disconnected";
  private handlers: MessageHandler[] = [];
  private connecting = false;

  async connect() {
    if (this.ws?.readyState === WebSocket.OPEN || this.connecting) return;
    this.connecting = true;

    try {
      if (!this.apiKey) {
        const res = await fetch("/api/ws/auth");
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        this.apiKey = data.key;
      }

      this.ws = new WebSocket("wss://socket.polygon.io/stocks");

      this.ws.onopen = () => {
        this.ws!.send(JSON.stringify({ action: "auth", params: this.apiKey }));
      };

      this.ws.onmessage = (event) => {
        const messages: PolygonMessage[] = JSON.parse(event.data);
        for (const msg of messages) {
          if (msg.ev === "status") {
            if (msg.status === "auth_success") {
              this.setStatus("connected");
              this.reconnectAttempts = 0;
              this.connecting = false;
              // Resubscribe after reconnect
              if (this.subscriptions.size > 0) {
                this.sendSubscribe([...this.subscriptions]);
              }
            } else if (msg.status === "auth_failed") {
              console.error("[WS] Auth failed:", msg.message);
              this.apiKey = null;
              this.connecting = false;
            }
          } else if (msg.ev === "AM") {
            this.handleAggregate(msg as unknown as PolygonAMMessage);
          }
        }
      };

      this.ws.onclose = () => {
        this.connecting = false;
        if (this.status === "connected") {
          this.setStatus("reconnecting");
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = () => {
        this.connecting = false;
        this.setStatus("reconnecting");
      };
    } catch (err) {
      console.error("[WS] Connection error:", err);
      this.connecting = false;
      this.setStatus("reconnecting");
      this.scheduleReconnect();
    }
  }

  private handleAggregate(msg: PolygonAMMessage) {
    const store = useMarketStore.getState();
    const existing = store.quotes[msg.sym];

    store.setQuote(msg.sym, {
      ticker: msg.sym,
      name: existing?.name || msg.sym,
      price: msg.c,
      change: existing ? msg.c - (existing.open || msg.o) : 0,
      changePercent: existing?.open
        ? ((msg.c - existing.open) / existing.open) * 100
        : 0,
      open: msg.o,
      high: msg.h,
      low: msg.l,
      close: msg.c,
      volume: msg.v,
      timestamp: msg.e,
    });

    store.setLastUpdated(msg.sym, Date.now());

    for (const handler of this.handlers) {
      handler(msg);
    }
  }

  private setStatus(status: ConnectionStatus) {
    this.status = status;
    useMarketStore.getState().setConnectionStatus(status);
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    const delay = Math.min(
      1000 * Math.pow(2, this.reconnectAttempts),
      this.maxReconnectDelay
    );
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => this.connect(), delay);
  }

  private sendSubscribe(tickers: string[]) {
    if (this.ws?.readyState !== WebSocket.OPEN) return;
    const params = tickers.map((t) => `AM.${t}`).join(",");
    this.ws.send(JSON.stringify({ action: "subscribe", params }));
  }

  private sendUnsubscribe(tickers: string[]) {
    if (this.ws?.readyState !== WebSocket.OPEN) return;
    const params = tickers.map((t) => `AM.${t}`).join(",");
    this.ws.send(JSON.stringify({ action: "unsubscribe", params }));
  }

  subscribe(tickers: string[]) {
    const newTickers = tickers.filter((t) => !this.subscriptions.has(t));
    if (newTickers.length === 0) return;
    for (const t of newTickers) this.subscriptions.add(t);
    this.sendSubscribe(newTickers);
  }

  unsubscribe(tickers: string[]) {
    const existing = tickers.filter((t) => this.subscriptions.has(t));
    if (existing.length === 0) return;
    for (const t of existing) this.subscriptions.delete(t);
    this.sendUnsubscribe(existing);
  }

  onMessage(handler: MessageHandler) {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.subscriptions.clear();
    this.setStatus("disconnected");
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
  }

  getStatus(): ConnectionStatus {
    return this.status;
  }

  getSubscriptions(): string[] {
    return [...this.subscriptions];
  }
}

let instance: PolygonWebSocket | null = null;

export function getPolygonWs(): PolygonWebSocket {
  if (!instance) {
    instance = new PolygonWebSocket();
  }
  return instance;
}
