# GEOTerminal - Financial Terminal App

## Context

Build a prototype financial terminal web app from scratch in an empty workspace. The app provides a Bloomberg-inspired but clean interface for stocks and crypto data, powered by Massive.com APIs. Key differentiators: keyboard command bar (`/DIS` to open Disney), voice commands ("show me earnings for Disney"), and a dense but modern panel layout. Deploying to Vercel.

---

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 15 (App Router) | Best Vercel integration, API routes as server proxy |
| Language | TypeScript | Type safety for financial data |
| Styling | Tailwind CSS + CSS variables | Dark terminal theme, utility-first |
| Charts | TradingView `lightweight-charts` | 45KB, built for financial data, real-time updates |
| State | Zustand | Works outside React (WebSocket handlers), minimal boilerplate |
| Command bar | `cmdk` | Accessible, filterable, unstyled (we style it) |
| Layout | `react-grid-layout` | Draggable/resizable panels, responsive |
| Data fetching | SWR | Cache + polling, replaced by WebSocket for real-time later |
| Voice | Web Speech API (`react-speech-recognition`) | Browser-native, graceful degradation |
| Data source | Massive.com REST + WebSocket APIs | Stocks, crypto, fundamentals, earnings |

---

## Phase 1: Shell, Command Bar, Basic Quotes

**Goal**: Dark terminal shell + command bar where `/AAPL` opens a quote panel.

### Steps

1. **Scaffold project**
   - `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`
   - Install: `zustand`, `cmdk`, `react-grid-layout`, `swr`, `clsx`, `@types/react-grid-layout`
   - Create `.env.local` with `MASSIVE_API_KEY` (server-only, no `NEXT_PUBLIC_` prefix)

2. **Terminal theme** (`src/app/globals.css`)
   - CSS variables: `--geo-bg-primary: #0a0a0f`, panel bg, border, accent blue, green/red for +/-
   - JetBrains Mono font via `next/font/google`
   - Extend Tailwind config with `geo-*` color tokens

3. **Layout components** (`src/components/layout/`)
   - `TerminalShell.tsx` - Full-screen flex column: Header | PanelGrid | StatusBar + CommandBar overlay
   - `Header.tsx` - "GEO" logo, real-time clock, market open/closed indicator
   - `StatusBar.tsx` - Connection status dot, keyboard shortcut hints ("/ Command")
   - `PanelGrid.tsx` - `react-grid-layout` wrapper, reads panels from Zustand, renders panel components

4. **Zustand stores** (`src/stores/`)
   - `usePanelStore.ts` - panels array, layouts, addPanel/removePanel (persisted to localStorage)
   - `useCommandStore.ts` - isOpen, query, history, open/close/execute
   - `useMarketStore.ts` - quotes and snapshots cache by ticker

5. **Command bar** (`src/components/command/`)
   - `CommandBar.tsx` - cmdk overlay, activated by `/` key or `Cmd+K`
   - `src/lib/commands/parser.ts` - Parse `/TICKER`, `/chart TICKER`, `/watch TICKER`, natural language fallback
   - `src/lib/commands/registry.ts` - Maps parsed commands to store actions (addPanel, etc.)

6. **API proxy routes** (`src/app/api/`)
   - `src/lib/massive/client.ts` - Server-side Massive.com REST client singleton
   - `api/stocks/snapshot/route.ts` - GET ticker snapshot (price, change, OHLC, volume)
   - `api/stocks/search/route.ts` - Ticker search by name/symbol

7. **Quote panel** (`src/components/panels/`)
   - `PanelWrapper.tsx` - Generic panel chrome: title bar with drag handle, close button
   - `QuotePanel.tsx` - Displays price, change, change%, OHLC, volume via SWR (15s refresh)

8. **Types** (`src/types/`)
   - `market.ts` - Quote, Snapshot, Aggregate interfaces
   - `panel.ts` - PanelConfig, PanelLayouts
   - `command.ts` - ParsedCommand types

9. **Utilities** (`src/lib/utils/format.ts`)
   - `formatPrice`, `formatChange`, `formatVolume`, `formatTime`

### Phase 1 Verification
- See dark terminal with header, empty grid, status bar
- Press `/` → command bar opens
- Type `AAPL` + Enter → quote panel appears with live Apple data
- Open multiple panels, drag/resize them, close with X
- Refresh page → panel layout persists

---

## Phase 2: Charts, Watchlists, Market Overview

**Goal**: Candlestick charts, watchlist table, market overview with indices and movers.

### Steps

1. **Chart components** (`src/components/charts/`)
   - Install `lightweight-charts`
   - `LightweightChart.tsx` - Core wrapper (dynamic import, `ssr: false`), dark theme, ResizeObserver
   - Supports candlestick + line modes, volume overlay, crosshair

2. **Chart panel** (`src/components/panels/ChartPanel.tsx`)
   - Timeframe selector: 1D, 1W, 1M, 3M, 1Y
   - Fetches OHLCV from `/api/stocks/aggregates`
   - Transforms to lightweight-charts format

3. **Aggregates API route** (`src/app/api/stocks/aggregates/route.ts`)
   - Proxy to Massive.com aggregates endpoint (ticker, multiplier, timespan, from, to)

4. **Watchlist**
   - `src/stores/useWatchlistStore.ts` - Persisted watchlists with default tickers
   - `WatchlistPanel.tsx` - Dense table: Ticker | Last | Change | Change% | Volume
   - Click row → opens quote panel. Command: `/watch AAPL` adds to list

5. **Market overview**
   - `MarketOverviewPanel.tsx` - Index tiles (S&P, DJIA, NASDAQ) + gainers/losers
   - `TopMoversPanel.tsx` - Tabbed gainers/losers table
   - API routes: `api/market/indices/route.ts`, `api/market/movers/route.ts`

6. **Earnings panel** (`src/components/panels/EarningsPanel.tsx`)
   - Quarterly EPS table: Est vs Actual, beat/miss color-coded
   - API route: `api/stocks/earnings/route.ts`
   - Supports the "did they beat or miss" voice query

7. **Crypto support**
   - `api/crypto/quote/route.ts`, `api/crypto/aggregates/route.ts`
   - Command parser recognizes BTC, ETH, etc.

8. **Extended command parser**
   - `/chart TICKER`, `/earnings TICKER`, `/movers`, `/market`, `/crypto TICKER`

### Phase 2 Verification
- `/chart AAPL` → candlestick chart with volume, switch timeframes
- Watchlist panel shows 5 default tickers with live prices
- `/market` → indices + top movers view
- `/earnings DIS` → Disney earnings with beat/miss indicators

---

## Phase 3: Real-Time Streaming, Voice, Polish

**Goal**: WebSocket price updates, voice commands, production polish.

### Steps

1. **WebSocket manager** (`src/lib/massive/websocket.ts`)
   - Singleton class: connects to Massive.com stocks + crypto WS feeds
   - Dispatches messages directly to Zustand store (outside React)
   - Subscription/unsubscription API, reconnection with exponential backoff
   - Auth token via `api/ws/token/route.ts`

2. **Real-time hooks** (`src/lib/hooks/`)
   - `useWebSocket.ts` - Initialize WS on app mount, subscribe/unsubscribe per ticker
   - Quote panels and chart candles update in real-time

3. **Voice input**
   - Install `react-speech-recognition`
   - `src/lib/hooks/useVoiceInput.ts` - Start/stop listening, pipe transcript to command parser
   - `src/components/voice/VoiceButton.tsx` - MIC toggle in header, live transcript display
   - Voice transcripts go through the same parser as typed commands

4. **Enhanced NL parser** - Regex patterns for voice phrases:
   - "show me chart of X", "price of X", "earnings for X", "add X to watchlist"

5. **Polish**
   - Error boundaries around each panel
   - Skeleton loading states matching terminal aesthetic
   - Panel open/close transitions
   - Market status indicator (open/closed/pre-market/after-hours)
   - Toast notifications for actions ("Added AAPL to watchlist")

6. **Vercel deployment**
   - Set `MASSIVE_API_KEY` in Vercel environment variables
   - Init git repo, push to GitHub, connect to Vercel

### Phase 3 Verification
- Prices tick in real-time on quote panels and charts
- Click MIC → say "show me a chart of Tesla" → TSLA chart opens
- Panel layout persists across reloads
- Deploy to Vercel and access from URL

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx, page.tsx, globals.css
│   └── api/
│       ├── stocks/   (snapshot, search, aggregates, earnings)
│       ├── crypto/   (quote, aggregates)
│       ├── market/   (indices, movers)
│       └── ws/       (token)
├── components/
│   ├── layout/       (TerminalShell, Header, StatusBar, PanelGrid)
│   ├── command/      (CommandBar)
│   ├── panels/       (PanelWrapper, QuotePanel, ChartPanel, WatchlistPanel, etc.)
│   ├── charts/       (LightweightChart)
│   ├── voice/        (VoiceButton)
│   └── ui/           (Spinner, Badge)
├── stores/           (usePanelStore, useCommandStore, useMarketStore, useWatchlistStore)
├── lib/
│   ├── massive/      (client.ts, websocket.ts)
│   ├── commands/     (parser.ts, registry.ts)
│   ├── hooks/        (useWebSocket, useVoiceInput)
│   └── utils/        (format.ts)
└── types/            (market.ts, panel.ts, command.ts)
```

---

## Implementation Order

We build Phase 1 first, verify it works end-to-end, then iterate with Phase 2 and 3. Each phase produces a working app — no big-bang delivery.

**Note**: The exact Massive.com JS client package name and API endpoint patterns will be verified during implementation by checking their npm registry and docs.
