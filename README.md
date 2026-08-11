<h1 align="center">
  <br />
  Collaborative Classroom Board
  <br />
</h1>

<p align="center">
  A real-time, anonymous, ephemeral shared whiteboard — like a school blackboard on the internet.
  <br />
  No accounts. No history. Just draw, write, and collaborate.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Cloudflare_Workers-orange?style=for-the-badge&logo=cloudflare&logoColor=white" />
  <img src="https://img.shields.io/badge/WebSockets-live-brightgreen?style=for-the-badge&logo=socket.io&logoColor=white" />
  <img src="https://img.shields.io/badge/Durable_Objects-F48120?style=for-the-badge&logo=cloudflare&logoColor=white" />
</p>

---

## What is this?

**Collaborative Classroom Board** is a browser-based collaborative whiteboard where multiple people can draw, write, and interact together in real time — no login, no signup required.

- Pick a nickname and avatar -> create or join a room -> start drawing
- Rooms are public or private (7-digit code protected)
- Rooms **self-destruct 20 seconds** after the last person leaves — truly ephemeral
- See everyone's live cursors with their avatars
- A full MS Paint-style toolset built on an infinite canvas

---

## Features

| Feature | Description |
|---|---|
| **Anonymous Identity** | Pick a nickname + one of 12 avatar choices — no account needed |
| **Host a Room** | Set name, visibility (Open/Private), capacity (2–30), tags, and board colour |
| **Join a Room** | Enter a 7-digit private code or browse public rooms |
| **Infinite Canvas** | Dynamically expanding board — pan and zoom freely |
| **Drawing Tools** | Pencil, Marker, Highlighter, Brush — full colour picker + 1–30px slider |
| **Shape Tools** | Line, Arrow, Rectangle, Circle, Triangle |
| **Text Tool** | Click anywhere to type text notes |
| **Eraser** | Authentic Windows XP MS Paint-style eraser |
| **Paint Bucket** | Click any element to instantly recolour it |
| **Box Selection** | Drag to select multiple elements for bulk Recolour or Delete |
| **Live Cursors** | See each participant's cursor with their real avatar image |
| **Participant Avatars** | Ribbon shows every connected user's avatar + count |
| **Undo / Redo** | Per-user undo/redo stack (last 50 actions) |
| **Zoom Controls** | + / − / Fit buttons in the board corner |
| **Clear Board** | Safety-confirmed clear all from the toolbar |
| **3s Hover Tooltips** | Hover any tool for 3 seconds to see what it does |
| **Real-time Sync** | WebSocket-powered — changes appear instantly for all participants |
| **Auto-expiry** | Room + all board data deleted 20 s after last person leaves |

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| ![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=white) | UI framework (v19) |
| ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) | Type-safe JavaScript |
| ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white) | Build tool & dev server |
| ![React Router](https://img.shields.io/badge/React_Router-CA4245?logo=reactrouter&logoColor=white) | Client-side routing (v7) |
| **HTML Canvas 2D API** | All drawing rendered natively on a `<canvas>` element |
| **Vanilla CSS** | Windows XP–inspired design system — no CSS framework |

### Backend
| Technology | Purpose |
|---|---|
| ![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F48120?logo=cloudflare&logoColor=white) | Serverless edge runtime — REST API + WS routing |
| **Durable Objects** | One stateful `RoomDurableObject` per room — holds elements & participants |
| **WebSocket Hibernation API** | Zero-cost idle connections; rooms sleep between messages |
| **Cloudflare Transient Storage** | In-DO storage for board elements (auto-deleted on expiry) |

### Tooling & Testing
| Technology | Purpose |
|---|---|
| ![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white) | Unit + Worker integration tests |
| **@cloudflare/vitest-pool-workers** | Runs Durable Object tests in a real `workerd` runtime |
| **Wrangler** | Cloudflare CLI — local dev simulation and deployment |
| **localtunnel** | Instant public HTTPS URL for sharing local dev builds |

---

## Project Structure

```
app/
├── src/
│   ├── components/
│   │   ├── AvatarPicker.tsx      # 12-avatar picker grid
│   │   ├── BoardCanvas.tsx       # Infinite drawing canvas (2D canvas + DOM overlays)
│   │   ├── ConfirmDialog.tsx     # Reusable confirmation modal
│   │   ├── TagPicker.tsx         # Room tag selector (up to 3 tags)
│   │   ├── ToolButton.tsx        # Tool button with 3-second hover tooltip
│   │   └── ToolIcons.tsx         # All SVG tool icons (including XP Eraser)
│   │
│   ├── context/
│   │   ├── IdentityContext.tsx   # Session identity (nickname + avatar) — per tab
│   │   └── RoomContext.tsx       # Active room state (create / join / leave)
│   │
│   ├── lib/
│   │   ├── avatars.ts            # 12 avatar definitions + SVG data-URI generator
│   │   ├── board.ts              # Core types (BoardElement, Tool, Bounds) + geometry utils
│   │   ├── board.test.ts         # Unit tests for geometry helpers
│   │   └── tags.ts               # 16 room tag definitions
│   │
│   ├── screens/
│   │   ├── IdentityScreen.tsx    # First screen — pick nickname + avatar
│   │   ├── HomeScreen.tsx        # Host or Join landing page
│   │   ├── HostRoomScreen.tsx    # Room creation form
│   │   ├── JoinRoomScreen.tsx    # Join by code or browse public rooms
│   │   └── BoardRoom.tsx         # Main board experience + WebSocket client
│   │
│   ├── types/
│   │   ├── identity.ts           # Identity type definition
│   │   └── room.ts               # RoomConfig, Participant, WS message union types
│   │
│   ├── App.tsx                   # React Router setup
│   ├── main.tsx                  # React entry point
│   └── styles.css                # Full design system (XP-inspired, ~1200 lines)
│
├── worker/
│   ├── index.ts                  # Cloudflare Worker — REST API + WS proxy routing
│   ├── RoomDurableObject.ts      # Per-room stateful DO (WS, board sync, expiry alarm)
│   └── room_do.test.ts           # Integration tests for the Durable Object
│
├── index.html                    # HTML entry shell
├── package.json                  # Dependencies and npm scripts
├── vite.config.ts                # Vite + Cloudflare plugin config
├── vitest.config.ts              # Vitest worker pool config
├── wrangler.jsonc                # Cloudflare deployment config (DO bindings, migrations)
├── tsconfig.json                 # Root TypeScript config
├── tsconfig.app.json             # TypeScript config for the React frontend
└── tsconfig.worker.json          # TypeScript config for the Cloudflare Worker
```

---

## Getting Started (Fresh System)

### Prerequisites

Make sure these are installed before you begin:

| Tool | Minimum Version | Download |
|---|---|---|
| **Node.js** | v22.0.0+ | [nodejs.org](https://nodejs.org) |
| **npm** | v10+ | Comes with Node.js |
| **Git** | Any | [git-scm.com](https://git-scm.com) |

Verify your versions:
```bash
node --version   # e.g. v22.x.x
npm --version    # e.g. 10.x.x
git --version
```

### Step 1 — Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/collaborative-classroom-board.git
cd collaborative-classroom-board
```

### Step 2 — Install dependencies

All packages live inside `app/`:

```bash
cd app
npm install
```

### Step 3 — Start the dev server

```bash
npm run dev -- --host
```

### Step 4 — Run the tests

```bash
npm run test
```

All tests should pass (board geometry unit tests + Durable Object integration tests).

---

## Available Scripts

Run from inside the `app/` directory:

| Script | Command | Description |
|---|---|---|
| **Dev server** | `npm run dev` | Start local Vite dev server |
| **Build** | `npm run build` | TypeScript check + production bundle |
| **Test (once)** | `npm run test` | Run all tests once and exit |
| **Test (watch)** | `npm run test:watch` | Re-run on file save |
| **Preview build** | `npm run preview` | Locally preview the production build |

---

## Deploying to Cloudflare Workers

### One-time Cloudflare setup

1. **Create a free account** at [dash.cloudflare.com](https://dash.cloudflare.com)

2. **Upgrade to Workers Paid** ($5/month) — required for Durable Objects:
   - Dashboard -> Workers & Pages -> Plans -> Upgrade

3. **Authenticate Wrangler:**
   ```bash
   npx wrangler login
   ```

### Deploy

```bash
# From inside app/
npm run build
npx wrangler deploy
```

> **Free plan note:** The entire local dev flow (`npm run dev`) works **without** a Cloudflare account. You only need an account + paid plan to deploy to Cloudflare's edge network.

---

## WebSocket Message Reference

All messages are JSON. The client connects to `wss://HOST/api/rooms/:roomId/ws`.

### Client -> Server

| `type` | Extra fields | When sent |
|---|---|---|
| `join` | `identity: { id, nickname, avatarIndex }` | Immediately after WS opens |
| `element_add` | `element: BoardElement` | User commits a new drawing/shape/text |
| `element_replace` | `element: BoardElement` | User moves, recolours, or edits an element |
| `element_remove` | `id: string` | User deletes an element |
| `cursor` | `x: number, y: number` | Throttled cursor position (every ~50 ms) |
| `board_clear` | — | User confirms "Clear Board" |

### Server -> Client

| `type` | Extra fields | Trigger |
|---|---|---|
| `init_state` | `room, elements, participants` | Sent to a new joiner with full state |
| `element_add` | `element` | Broadcast when any participant adds |
| `element_replace` | `element` | Broadcast on edit |
| `element_remove` | `id` | Broadcast on delete |
| `cursor` | `participantId, x, y` | Broadcast from Durable Object |
| `presence_join` | `participant` | Broadcast when someone joins |
| `presence_leave` | `participantId` | Broadcast when someone disconnects |
| `room_expired` | — | Sent before the DO wipes all room data |

---

## Configuration Files

| File | Purpose |
|---|---|
| `vite.config.ts` | Vite build config — Cloudflare + React plugins, allowed hosts |
| `wrangler.jsonc` | Cloudflare Worker name, DO bindings, migrations, asset routing |
| `vitest.config.ts` | Test runner config using `@cloudflare/vitest-pool-workers` |
| `tsconfig.app.json` | TypeScript config for the React frontend |
| `tsconfig.worker.json` | TypeScript config for the Cloudflare Worker |

---

## Testing

Tests live alongside the code they test:

| File | What it tests |
|---|---|
| `src/lib/board.test.ts` | Geometry helpers — `boundsForElement`, `contentBounds`, `findTopmostAtPoint`, etc. |
| `worker/room_do.test.ts` | Durable Object — join flow, element sync, participant list, expiry alarm |

Run with:
```bash
npm run test
```

---

## Privacy & Data Policy

- **No accounts, no login, no persistent user data** of any kind
- Nickname and avatar are stored only in browser memory — gone when the tab closes
- Board elements live only in the Durable Object's transient storage while the room is active
- **20 seconds after the last participant disconnects**, a Durable Object alarm fires and calls `ctx.storage.deleteAll()` — every element, participant, and room config is permanently and irrecoverably erased
- No analytics, no telemetry, no content logging

---

## Roadmap

- [ ] **Voting system** — kick participant / unanimous clear-board vote (15-second window)
- [ ] **Public room directory** — browse open rooms with blurred live preview thumbnails
- [ ] **500-word text rate limit** with 10-second cooldown per participant
- [ ] **Mobile-responsive layout**
- [ ] **Custom avatar upload** — raster (JPEG/PNG/WebP up to 2MB) or SVG
- [ ] **Pan & zoom keyboard shortcuts** (`Space` to pan, scroll to zoom)
- [ ] **Room search** by name in the public directory

---

## License

This project is open source. See [LICENSE](LICENSE) for details.

---

<p align="center">Made with ❤️ — draw something fun!</p>
