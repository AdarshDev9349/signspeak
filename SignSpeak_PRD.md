# SignSpeak — Product Requirements Document

> **Real-Time Sign Language to Speech Conversion System**
> Version 2.0 · Local Prototype · Next.js + Socket.io + SQLite · March 2026

**Team:** Akhila S · Aswathi A · Darshini P S · Nandana S K · Arathy R G  
**Guide:** Mrs. Anupama Sathyan · **Coordinator:** Mrs. Sabeena A S

---

## Global Theme & Design Tokens

> Copy these into your `tailwind.config.ts` and `globals.css` to keep the entire app consistent.

### `tailwind.config.ts`

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ── Brand ──────────────────────────────────────
        brand: {
          DEFAULT: "#1E3A5F",   // deep navy — headers, primary buttons
          light:   "#2E75B6",   // mid blue  — subheadings, borders
          accent:  "#0D6EFD",   // vivid blue — active states, links
        },
        // ── Semantic ───────────────────────────────────
        success: "#198754",     // sign confirmed, message sent
        warning: "#FFC107",     // low confidence, caution
        danger:  "#DC3545",     // errors
        // ── Surface ────────────────────────────────────
        surface: {
          user:  "#0F172A",     // /user page background  (dark)
          admin: "#F8FAFC",     // /admin page background (light)
          card:  "#FFFFFF",     // admin cards & panels
          muted: "#F2F4F7",     // table alternate rows, subtle bg
        },
        // ── Text ───────────────────────────────────────
        ink: {
          light: "#FFFFFF",     // text on dark (user page)
          dark:  "#111827",     // body text on light (admin)
          muted: "#6B7280",     // secondary/helper text
        },
      },
      fontFamily: {
        sans:  ["var(--font-inter)", "ui-sans-serif", "system-ui"],
        mono:  ["var(--font-fira)",  "ui-monospace",  "monospace"],
      },
      fontSize: {
        // Custom scale for accessibility
        "sign":    ["4rem",   { lineHeight: "1" }],      // 64px — detected letter overlay
        "feed":    ["2.25rem",{ lineHeight: "1.2" }],    // 36px — admin live feed
        "heading": ["1.75rem",{ lineHeight: "1.3" }],    // 28px — section headings
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        glow: "0 0 0 3px rgb(13 110 253 / 0.35)",       // focus glow
      },
      animation: {
        "slide-in":  "slideIn 0.3s ease-out",
        "pulse-once":"pulseOnce 0.6s ease-out",
      },
      keyframes: {
        slideIn: {
          "0%":   { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseOnce: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.4" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
```

### `src/app/globals.css`

```css
/* ── Google Fonts ──────────────────────────────────────────────── */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

/* ── CSS Custom Properties (mirrors Tailwind tokens) ───────────── */
:root {
  /* Brand */
  --color-brand:        #1E3A5F;
  --color-brand-light:  #2E75B6;
  --color-brand-accent: #0D6EFD;

  /* Semantic */
  --color-success: #198754;
  --color-warning: #FFC107;
  --color-danger:  #DC3545;

  /* Surface */
  --color-surface-user:  #0F172A;
  --color-surface-admin: #F8FAFC;
  --color-surface-card:  #FFFFFF;
  --color-surface-muted: #F2F4F7;

  /* Text */
  --color-ink-light: #FFFFFF;
  --color-ink-dark:  #111827;
  --color-ink-muted: #6B7280;

  /* Font */
  --font-inter: 'Inter', ui-sans-serif, system-ui;
  --font-fira:  'Fira Code', ui-monospace, monospace;

  /* Spacing */
  --radius-card: 0.75rem;
  --radius-btn:  0.5rem;
}

/* ── Base Reset ─────────────────────────────────────────────────── */
*, *::before, *::after {
  box-sizing: border-box;
}

html {
  font-family: var(--font-inter);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Minimum touch target — accessibility */
button, a, [role="button"] {
  min-height: 44px;
  min-width:  44px;
}

/* Focus ring using accent */
:focus-visible {
  outline: 2px solid var(--color-brand-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

/* ── /user page root ────────────────────────────────────────────── */
.page-user {
  background-color: var(--color-surface-user);
  color:            var(--color-ink-light);
  min-height:       100dvh;
}

/* ── /admin page root ───────────────────────────────────────────── */
.page-admin {
  background-color: var(--color-surface-admin);
  color:            var(--color-ink-dark);
  min-height:       100dvh;
}

/* ── Component tokens ───────────────────────────────────────────── */
@layer components {

  /* Primary button */
  .btn-primary {
    @apply bg-brand text-white font-semibold px-5 py-3
           rounded-[var(--radius-btn)] transition-colors
           hover:bg-brand-light active:scale-95
           focus-visible:ring-2 focus-visible:ring-brand-accent;
  }

  /* Secondary / ghost button */
  .btn-ghost {
    @apply border border-brand text-brand font-medium px-5 py-3
           rounded-[var(--radius-btn)] transition-colors
           hover:bg-brand hover:text-white active:scale-95;
  }

  /* Card */
  .card {
    @apply bg-surface-card rounded-[var(--radius-card)]
           shadow-card p-5 border border-surface-muted;
  }

  /* Detected letter overlay on /user */
  .sign-letter {
    @apply text-sign font-bold leading-none tracking-tight;
  }

  /* Live admin feed text */
  .feed-text {
    @apply text-feed font-bold text-ink-dark leading-snug animate-slide-in;
  }

  /* Confidence badge */
  .badge-high    { @apply text-success text-sm font-semibold; }
  .badge-medium  { @apply text-warning text-sm font-semibold; }

  /* Session log entry */
  .log-entry {
    @apply flex items-start gap-3 py-3 border-b border-surface-muted
           last:border-0 text-sm text-ink-dark;
  }

  /* Shortcut phrase button */
  .btn-shortcut {
    @apply bg-surface-muted text-ink-dark font-medium text-sm
           px-4 py-3 rounded-lg border border-surface-muted
           hover:border-brand-accent hover:text-brand-accent
           transition-all active:scale-95;
  }
}
```

### `src/app/layout.tsx`

```tsx
import type { Metadata } from "next";
import { Inter, Fira_Code } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SignSpeak — Sign Language to Speech",
  description: "Real-time sign language translation for hearing and speech impaired individuals",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${firaCode.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
```

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Goals & Objectives](#2-goals--objectives)
3. [User Personas](#3-user-personas)
4. [System Architecture](#4-system-architecture)
5. [Custom Server (server.js)](#5-custom-nextjs-server-serverjs)
6. [Local Database — SQLite](#6-local-database-sqlite)
7. [API Routes](#7-api-routes)
8. [Socket.io Client Setup](#8-socketio-client-setup)
9. [Environment Variables](#9-environment-variables)
10. [Page & Route Structure](#10-page--route-structure)
11. [Feature Specifications](#11-feature-specifications)
12. [Component Architecture](#12-component-architecture)
13. [ML Pipeline](#13-machine-learning-pipeline)
14. [Complete Setup Guide](#14-complete-setup-guide)
15. [Non-Functional Requirements](#15-non-functional-requirements)
16. [Development Milestones](#16-development-milestones)
17. [Acceptance Criteria](#17-acceptance-criteria-demo-checklist)
18. [Risks & Mitigations](#18-risks--mitigations)
19. [Free Resources](#19-free-resources--references)

---

## 1. Project Overview

**SignSpeak** is a college prototype that converts real-time sign language gestures into text and spoken audio. It targets the communication barrier faced by hearing and speech-impaired individuals in public spaces — starting with supermarkets.

This version uses a **fully local stack** — no cloud services, no internet required during runtime. All data is stored in a local SQLite database file and the two browser interfaces communicate in real time via Socket.io WebSockets running on the same machine.

| Field | Value |
|---|---|
| **Project Name** | SignSpeak |
| **Version** | 2.0 — Local Prototype (No Cloud) |
| **Framework** | Next.js (latest) — App Router |
| **Styling** | Tailwind CSS (latest) + Inter font + Fira Code |
| **Real-Time** | Socket.io 4.x (WebSocket — local server) |
| **Database** | SQLite via `better-sqlite3` (local `.db` file) |
| **Hand Detection** | MediaPipe Hands JS (browser, free) |
| **Gesture AI** | TensorFlow.js + fingerpose (browser, free) |
| **Text-to-Speech** | Web Speech API (native browser, free) |
| **Auth** | bcryptjs password hash in `.env.local` |
| **Hosting** | `localhost` — no deployment needed for demo |
| **Budget** | ₹0 — 100% free, runs offline |

---

## 2. Goals & Objectives

### 2.1 Primary Goals

- Build a **hands-free, real-time** sign language recognition system running entirely in the browser.
- Provide **two distinct interfaces**: a disabled user page (sign input) and an admin page (translation output + audio).
- Use **only free, open-source tools** — no paid APIs, no cloud accounts, no internet required at demo time.
- Store all session and message data locally in a **SQLite database file**.
- Push translated text from the user interface to the admin dashboard instantly via **Socket.io**.

### 2.2 Out of Scope (Prototype)

- Training a custom deep learning model from scratch
- Deploying to the internet / cloud hosting
- Multiple concurrent user sessions
- Mobile native apps (iOS / Android)

---

## 3. User Personas

### Persona 1 — Disabled User (Customer)

| | |
|---|---|
| **Name** | Riya |
| **Age** | 27 |
| **Condition** | Deaf-Mute |
| **Goal** | Communicate at a billing counter without writing or holding a phone |
| **Needs** | Fixed kiosk screen, large UI, no learning curve |

### Persona 2 — Admin / Store Staff

| | |
|---|---|
| **Name** | Arun |
| **Age** | 32 |
| **Role** | Billing Staff |
| **Goal** | Understand what the customer needs without knowing sign language |
| **Needs** | Live text feed, auto audio output, log of past messages |

---

## 4. System Architecture

### 4.1 How It Works — Local Setup

Both the `/user` page and the `/admin` page are served by a **single Next.js server** running on the demo machine. The server also hosts a **Socket.io WebSocket server** (attached via a custom `server.js`). All data is written to a local `signspeak.db` SQLite file. No internet connection is needed during the demo.

```
  LAPTOP / DEMO MACHINE
  ┌──────────────────────────────────────────────────────┐
  │                                                      │
  │  Browser Tab 1: localhost:3000/user                  │
  │    Webcam → MediaPipe Hands → fingerpose             │
  │    → Sentence built → fetch POST /api/sign           │
  │    → API saves to signspeak.db (SQLite)              │
  │    → API emits socket event  'new_message'           │
  │                       │                              │
  │              Socket.io Server                        │
  │           (same Next.js process)                     │
  │                       │                              │
  │  Browser Tab 2: localhost:3000/admin                 │
  │    → Listens for 'new_message' via socket            │
  │    → Displays translated text (animated)             │
  │    → Web Speech API reads text aloud                 │
  │                                                      │
  │  Database: ./signspeak.db  (SQLite, local file)      │
  └──────────────────────────────────────────────────────┘
```

### 4.2 Why Socket.io Over Supabase Realtime

- Runs entirely inside the Next.js process — **no external service**.
- Works on any machine with Node.js — **no accounts, no API keys**.
- Latency is near-zero since both tabs and server are on the **same machine**.
- Standard industry library — good to reference in the project report.

### 4.3 Why SQLite Over Supabase DB

- A **single `.db` file** — no server process, no installation.
- `better-sqlite3` is synchronous, simple, and extremely fast.
- The file can be **copied, submitted, or opened in DB Browser** for viva.
- **Zero configuration** — auto-created on first server start.

### 4.4 Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js (latest, App Router) | Full-stack; custom `server.js` for Socket.io |
| Styling | Tailwind CSS (latest) | Inter + Fira Code; utility-first |
| Real-Time Push | Socket.io 4.x | Co-located with Next.js; no external service |
| Database | SQLite + `better-sqlite3` | Local `.db` file; synchronous; zero config |
| Hand Tracking | MediaPipe Hands JS | Google free; WebAssembly; 21 landmarks |
| Gesture AI | TensorFlow.js + fingerpose | In-browser; pre-built ASL gestures |
| Text-to-Speech | Web Speech API | Native browser; no API key |
| Auth | bcryptjs + HTTP-only cookie | Password hash in `.env.local` |
| Icons | lucide-react | Free, tree-shakeable |

---

## 5. Custom Next.js Server (`server.js`)

Next.js does not natively support Socket.io because it manages its own HTTP server. We override it with a custom `server.js` in the project root.

```js
// server.js  (project root)
const { createServer } = require('http');
const { parse }        = require('url');
const next             = require('next');
const { Server }       = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res, parse(req.url, true));
  });

  const io = new Server(httpServer, {
    cors: { origin: '*' }
  });

  // Make io accessible to all API routes
  global.io = io;

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () =>
      console.log('Client disconnected:', socket.id)
    );
  });

  httpServer.listen(3000, () => {
    console.log('> Ready on http://localhost:3000');
  });
});
```

Update `package.json` scripts:

```json
"scripts": {
  "dev":   "node server.js",
  "build": "next build",
  "start": "NODE_ENV=production node server.js"
}
```

---

## 6. Local Database (SQLite)

### `lib/db.js`

```js
// lib/db.js
const Database = require('better-sqlite3');
const path     = require('path');

const db = new Database(path.join(process.cwd(), 'signspeak.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT    NOT NULL DEFAULT (datetime('now')),
    ended_at   TEXT,
    status     TEXT    NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS messages (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id      INTEGER NOT NULL REFERENCES sessions(id),
    created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    translated_text TEXT    NOT NULL,
    raw_signs       TEXT,
    confidence_avg  REAL,
    is_shortcut     INTEGER NOT NULL DEFAULT 0
  );
`);

module.exports = db;
```

### Table: `sessions`

| Column | Type | Constraint | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Auto-incrementing session ID |
| `started_at` | TEXT | DEFAULT `datetime('now')` | ISO timestamp of session start |
| `ended_at` | TEXT | NULLABLE | Set when session closes |
| `status` | TEXT | DEFAULT `'active'` | `active` \| `closed` |

### Table: `messages`

| Column | Type | Constraint | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Auto-incrementing message ID |
| `session_id` | INTEGER | FK → `sessions(id)` | Parent session |
| `created_at` | TEXT | DEFAULT `datetime('now')` | Message timestamp |
| `translated_text` | TEXT | NOT NULL | The full translated sentence |
| `raw_signs` | TEXT | NULLABLE | JSON array of detected sign labels |
| `confidence_avg` | REAL | NULLABLE | Average model confidence (0.0–1.0) |
| `is_shortcut` | INTEGER | DEFAULT `0` | `1` if sent via shortcut button |

---

## 7. API Routes

### `POST /api/sessions/start`

```ts
// app/api/sessions/start/route.ts
import db from '@/lib/db';

export async function POST() {
  const result = db
    .prepare("INSERT INTO sessions (status) VALUES ('active')")
    .run();
  return Response.json({ session_id: result.lastInsertRowid });
}
```

---

### `POST /api/sign`

Saves the translated message to SQLite **and** emits a Socket.io event to the admin dashboard.

```ts
// app/api/sign/route.ts
import db from '@/lib/db';

export async function POST(request: Request) {
  const {
    session_id, translated_text,
    raw_signs, confidence_avg, is_shortcut
  } = await request.json();

  const result = db.prepare(`
    INSERT INTO messages
      (session_id, translated_text, raw_signs, confidence_avg, is_shortcut)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    session_id,
    translated_text,
    JSON.stringify(raw_signs),
    confidence_avg,
    is_shortcut ? 1 : 0
  );

  // Push to admin in real time via Socket.io
  (global as any).io?.emit('new_message', {
    id:              result.lastInsertRowid,
    session_id,
    translated_text,
    is_shortcut,
    created_at:      new Date().toISOString(),
  });

  return Response.json({ success: true, message_id: result.lastInsertRowid });
}
```

---

### `GET /api/sessions`

```ts
// app/api/sessions/route.ts
import db from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page   = parseInt(searchParams.get('page')  || '1');
  const limit  = parseInt(searchParams.get('limit') || '20');
  const offset = (page - 1) * limit;

  const sessions = db
    .prepare('SELECT * FROM sessions ORDER BY started_at DESC LIMIT ? OFFSET ?')
    .all(limit, offset);

  const { total } = db
    .prepare('SELECT COUNT(*) as total FROM sessions')
    .get() as { total: number };

  return Response.json({ sessions, total });
}
```

---

### `GET /api/sessions/[id]/messages`

```ts
// app/api/sessions/[id]/messages/route.ts
import db from '@/lib/db';

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const messages = db
    .prepare('SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC')
    .all(params.id);
  return Response.json({ messages });
}
```

---

### `POST /api/admin/login`

```ts
// app/api/admin/login/route.ts
import bcrypt  from 'bcryptjs';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  const { password } = await request.json();
  const hash = process.env.ADMIN_PASSWORD_HASH!;

  const valid = await bcrypt.compare(password, hash);
  if (!valid)
    return Response.json({ error: 'Invalid password' }, { status: 401 });

  cookies().set('admin_session', 'authenticated', {
    httpOnly: true,
    maxAge:   60 * 60 * 8,   // 8 hours
    path:     '/',
  });
  return Response.json({ success: true });
}
```

---

### `POST /api/admin/logout`

```ts
// app/api/admin/logout/route.ts
import { cookies } from 'next/headers';

export async function POST() {
  cookies().delete('admin_session');
  return Response.json({ success: true });
}
```

---

## 8. Socket.io Client Setup

Install the client package:

```bash
npm install socket.io socket.io-client bcryptjs
npm install --save-dev @types/bcryptjs
```

### `hooks/useRealtimeFeed.ts`

```ts
import { useEffect, useState } from 'react';
import { io }                  from 'socket.io-client';

interface Message {
  id:              number;
  session_id:      number;
  translated_text: string;
  is_shortcut:     boolean;
  created_at:      string;
}

export function useRealtimeFeed() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [latest,   setLatest]   = useState<Message | null>(null);

  useEffect(() => {
    const socket = io('http://localhost:3000');

    socket.on('new_message', (msg: Message) => {
      setMessages(prev => [msg, ...prev]);
      setLatest(msg);
    });

    return () => { socket.disconnect(); };
  }, []);

  return { messages, latest };
}
```

---

## 9. Environment Variables

Generate the admin password hash once in your terminal:

```bash
node -e "console.log(require('bcryptjs').hashSync('your_password_here', 10))"
```

Then create `.env.local` in the project root:

```env
ADMIN_PASSWORD_HASH=$2b$10$<paste_your_generated_hash_here>
NODE_ENV=development
```

> **Note:** Never commit `.env.local` to Git. Add it to `.gitignore`.

---

## 10. Page & Route Structure

| Route | Page | Description |
|---|---|---|
| `/` | Landing | Project intro · two CTAs: *Start Signing* and *Admin Login* |
| `/user` | **Disabled User Interface** | Webcam + MediaPipe + sentence builder + shortcuts |
| `/admin/login` | Admin Login | Password form — local bcrypt check, sets cookie |
| `/admin` | **Admin Dashboard** | Socket.io realtime feed + TTS + session log |
| `/admin/history` | Session History | All past sessions from SQLite — filterable, CSV export |
| `/admin/settings` | Settings | TTS voice, speed, chime, confidence threshold |
| `/api/sessions/start` | API POST | Create new SQLite session record |
| `/api/sign` | API POST | Save message to SQLite + emit Socket.io event |
| `/api/sessions` | API GET | Paginated session list from SQLite |
| `/api/sessions/[id]/messages` | API GET | All messages for a session |
| `/api/admin/login` | API POST | bcrypt check + set HTTP-only cookie |
| `/api/admin/logout` | API POST | Clear admin cookie |

---

## 11. Feature Specifications

### 11.1 Disabled User Interface — `/user`

> Intended for a kiosk screen or tablet at the billing counter.

#### 11.1.1 Live Camera Feed with Hand Skeleton

- Full-screen webcam view showing the user's own hands.
- Canvas overlay draws MediaPipe's 21 hand landmarks as a skeleton in real time.
- Camera permission prompt with friendly, illustrated instructions before activation.
- **Start / Stop** toggle button — large (min 60px height), clearly labelled.
- Loading progress bar while MediaPipe and TensorFlow.js models initialise.

#### 11.1.2 Real-Time Sign Detection

- MediaPipe Hands runs in-browser via WebAssembly at 15–30 FPS.
- `fingerpose` classifies 21 landmarks against pre-built ASL gesture rules.
- Detected letter displayed in large text (64px) with colour-coded confidence:
  - 🟢 **Green** `text-success` — confidence > 80%
  - 🟡 **Amber** `text-warning` — confidence 60–80%
  - ⚪ **Hidden** — below 60%

#### 11.1.3 Sentence Builder

- Same letter held for **1 second** is accepted and appended to the word.
- A **1.5-second pause** between gestures inserts a space (new word).
- Current sentence shown in panel below camera (28px+, `text-ink-light`).
- **Send Message** — POST to `/api/sign`, triggers Socket.io emit to admin.
- **Clear** — resets the sentence. **Backspace** — removes last character.
- Green flash confirmation when message is successfully sent.

#### 11.1.4 Pre-defined Phrase Shortcuts

Large `btn-shortcut` buttons for common phrases — no signing needed:

| Button | Phrase |
|---|---|
| 1 | "I need help" |
| 2 | "How much does this cost?" |
| 3 | "Where is [item]?" |
| 4 | "Please call the manager" |
| 5 | "Thank you" |
| 6 | "Bill please" |

Shortcuts send immediately on tap, stored with `is_shortcut = 1` in the database.

#### 11.1.5 Accessibility

- Dark background `surface-user` (#0F172A) for maximum camera contrast.
- All interactive elements: min 44×44px touch target.
- `animate-pulse-once` on detected letter when a sign is accepted.
- `aria-label` on all buttons for screen reader compatibility.

---

### 11.2 Admin Interface — `/admin`

> Staff-facing dashboard, open in a browser tab on the billing screen.

#### 11.2.1 Admin Login (`/admin/login`)

- Single password field, verified against bcrypt hash in `.env.local`.
- On success: HTTP-only `admin_session` cookie set (8-hour expiry).
- `middleware.ts` redirects all `/admin/*` requests if cookie is absent.
- Logout button in header — calls `/api/admin/logout`, clears cookie.

#### 11.2.2 Live Real-Time Translation Feed

- Central `card` showing the latest incoming message, updated via Socket.io.
- Text: `feed-text` class (36px bold, `animate-slide-in`).
- Full-width banner flash (`bg-brand-accent`) on new message arrival.
- Powered by `useRealtimeFeed()` hook — no polling, pure WebSocket.

#### 11.2.3 Automatic Audio (Text-to-Speech)

- On `new_message` socket event → Web Speech API reads text aloud automatically.
- Short notification chime plays 0.5s before TTS starts.
- Visual waveform animation during speech (`animate-pulse`).
- **Replay** button to repeat last message.
- Voice selector and speech rate slider (0.5× to 2×) in Settings.

#### 11.2.4 Current Session Log

- Scrollable panel of all messages received this session (from socket events).
- Each `log-entry`: timestamp · text · source tag (`Signed` / `Shortcut`).
- **Clear Session** button wipes the visual log (DB records are preserved).

#### 11.2.5 Session History — `/admin/history`

- Paginated table of all sessions from SQLite, most recent first.
- Expand a session row to view all its messages.
- Date-range filter using `?from=` and `?to=` query params.
- **Export CSV** — client-side generation from API JSON response.

#### 11.2.6 Settings — `/admin/settings`

- Toggle auto-TTS on/off
- Speech rate slider (0.5× – 2×)
- Voice selector (populated from `speechSynthesis.getVoices()`)
- Notification chime toggle
- Confidence threshold slider (60–95%, default 80%)

> All settings persist via `localStorage` — no DB write needed.

---

## 12. Component Architecture

| Component / Hook | Location | Responsibility |
|---|---|---|
| `<CameraFeed />` | `components/user/` | Webcam access, canvas overlay for skeleton |
| `<HandDetector />` | `components/user/` | MediaPipe Hands init + landmark extraction |
| `<SignClassifier />` | `components/user/` | fingerpose classification, confidence gating |
| `<SentenceBuilder />` | `components/user/` | Letter → word → sentence state logic |
| `<ShortcutPanel />` | `components/user/` | Phrase shortcut buttons, instant send |
| `<TranslationFeed />` | `components/admin/` | Socket.io message display with animation |
| `<TTSController />` | `components/admin/` | Web Speech API, auto-play, voice & rate |
| `<SessionLog />` | `components/admin/` | Live session messages from socket events |
| `<AdminNav />` | `components/admin/` | Nav bar with auth state, logout |
| `useSignDetection()` | `hooks/` | Combines HandDetector + SignClassifier |
| `useRealtimeFeed()` | `hooks/` | Socket.io subscription + message queue |
| `useSpeech()` | `hooks/` | Web Speech API wrapper — rate, voice, play |
| `useAdminAuth()` | `hooks/` | Cookie-based auth state, redirect helper |

---

## 13. Machine Learning Pipeline

### 13.1 MediaPipe Hands

- **Package:** `@mediapipe/hands` (free, Google-maintained)
- Returns **21 3D landmarks** (x, y, z) per detected hand per frame
- Runs via **WebAssembly in-browser** — no GPU server, no Python, no cloud
- Target frame rate: **15–30 FPS**

### 13.2 fingerpose for ASL Classification

- **Package:** `fingerpose` (free npm library by [@andypotato](https://github.com/andypotato/fingerpose))
- Provides pre-built `GestureDescription` objects for all **26 ASL letters**
- `GestureEstimator` takes MediaPipe landmarks → returns matched gesture + confidence
- **No model training required** — pure rule-based finger curl and direction analysis

### 13.3 Prototype Vocabulary Scope

| Category | Count | Method |
|---|---|---|
| ASL Letters A–Z | 26 | fingerpose gesture rules |
| Common Phrases | 6 | Shortcut buttons (no signing) |
| Numbers 1–10 | 10 | Stretch goal — custom gesture rules |

### 13.4 Install ML Packages

```bash
npm install @mediapipe/hands @tensorflow/tfjs fingerpose
```

---

## 14. Complete Setup Guide

### Step 1 — Create the project

```bash
npx create-next-app@latest signspeak \
  --typescript --tailwind --eslint --app --src-dir
cd signspeak
```

### Step 2 — Install all dependencies

```bash
# Core
npm install socket.io socket.io-client
npm install better-sqlite3
npm install bcryptjs

# ML
npm install @mediapipe/hands @tensorflow/tfjs fingerpose

# UI Utilities
npm install clsx tailwind-merge lucide-react

# Type definitions
npm install --save-dev @types/better-sqlite3 @types/bcryptjs
```

### Step 3 — Create `server.js`

Create `server.js` in the project root as shown in [Section 5](#5-custom-nextjs-server-serverjs).

### Step 4 — Create `lib/db.js`

Create the SQLite initialisation file as shown in [Section 6](#6-local-database-sqlite). The `signspeak.db` file auto-creates on first server start.

### Step 5 — Configure `.env.local`

```bash
# Generate your bcrypt hash (run once):
node -e "console.log(require('bcryptjs').hashSync('admin123', 10))"

# Create .env.local:
ADMIN_PASSWORD_HASH=$2b$10$<your_generated_hash>
NODE_ENV=development
```

### Step 6 — Update `package.json`

```json
"scripts": {
  "dev":   "node server.js",
  "build": "next build",
  "start": "NODE_ENV=production node server.js"
}
```

### Step 7 — Apply global theme

Copy the `tailwind.config.ts`, `globals.css`, and `layout.tsx` from the [Global Theme section](#global-theme--design-tokens) at the top of this document.

### Step 8 — Run

```bash
npm run dev
```

Open two browser tabs on the same machine:

| Tab | URL | Who uses it |
|---|---|---|
| Tab 1 | `http://localhost:3000/user` | Customer (signs) |
| Tab 2 | `http://localhost:3000/admin` | Staff (reads + hears) |

---

## 15. Non-Functional Requirements

| Requirement | Target | Notes |
|---|---|---|
| Detection Latency | < 500ms per gesture | MediaPipe WebAssembly is fast in Chrome |
| Socket.io Update | < 100ms on localhost | Both tabs on same machine — near instant |
| Classification Accuracy | > 80% in good lighting | Acceptable for controlled demo |
| Browser Support | Chrome 90+ / Edge 90+ | Best MediaPipe + Web Speech support |
| Page Load (first visit) | < 5 seconds | ML model download; show progress bar |
| Database Size | < 10 MB | SQLite trivially small for prototype |
| Setup Time | < 5 minutes | `npm install` + `npm run dev`, rest auto-creates |

---

## 16. Development Milestones

| Week | Milestone | Deliverable | Assigned To |
|---|---|---|---|
| 1 | Project setup + DB + server.js | Next.js running, Socket.io attached, SQLite auto-created | All |
| 2 | User page shell + webcam | `/user` with live camera + canvas overlay | Akhila, Aswathi |
| 3 | MediaPipe integration | Hand skeleton drawn live over camera | Darshini |
| 4 | Sign classification | fingerpose classifying A–Z with confidence display | Nandana |
| 5 | Sentence builder + API | Sentence assembled, POST saves to SQLite | Arathy |
| 6 | Admin auth + dashboard | `/admin/login` + protected dashboard layout | Akhila, Nandana |
| 7 | Socket.io realtime feed | New message appears in admin tab instantly | Darshini, Arathy |
| 8 | TTS + notifications | Auto speech + chime before TTS | Aswathi |
| 9 | History + shortcuts + settings | CSV export, phrase buttons, settings panel | All |
| 10 | UI polish + demo rehearsal | Final pass, demo rehearsed, documentation done | All |

---

## 17. Acceptance Criteria (Demo Checklist)

- [ ] `npm run dev` starts; `signspeak.db` auto-created in project root
- [ ] `/user` — camera activates, hand skeleton overlay appears
- [ ] Sign H · E · L · L · O — each letter shown with confidence colour
- [ ] Click **Send Message** — sentence `HELLO` saved in SQLite
- [ ] Admin tab receives `HELLO` via Socket.io **within 1 second**
- [ ] Admin page reads `HELLO` aloud via TTS automatically
- [ ] Message appears in session log with timestamp
- [ ] `/admin/history` — past session with message is visible
- [ ] **Export CSV** downloads file with session and message data
- [ ] Tap shortcut *"I need help"* — appears instantly in admin dashboard
- [ ] Admin logs out and logs back in successfully

---

## 18. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| MediaPipe accuracy drops in poor lighting | High | Show lighting tip on `/user`; hold demo in well-lit area |
| Web Speech API unavailable (Firefox) | Medium | Use Chrome for demo; show text fallback if API absent |
| ML model load slows first visit | Medium | Loading progress bar; lazy-load when camera starts |
| Camera permission denied | High | Illustrated permission guide before activation |
| `better-sqlite3` native build fails | Medium | `npm rebuild`; ensure Python + build tools installed |
| Socket.io brief disconnect | Low | Auto-reconnect built into `socket.io-client` by default |
| fingerpose confuses similar letters (M/N) | Medium | Increase hold time to 1.5s; show top-2 predictions |

---

## 19. Free Resources & References

| Resource | URL |
|---|---|
| Socket.io Docs | socket.io/docs/v4 |
| better-sqlite3 | github.com/WiseLibs/better-sqlite3 |
| MediaPipe Hands JS | developers.google.com/mediapipe/solutions/vision/hand_landmarker |
| fingerpose | github.com/andypotato/fingerpose |
| TensorFlow.js | tensorflow.org/js |
| Web Speech API | developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API |
| Next.js App Router | nextjs.org/docs/app |
| Tailwind CSS | tailwindcss.com/docs |
| Inter Font | fonts.google.com/specimen/Inter |
| Fira Code Font | fonts.google.com/specimen/Fira+Code |
| lucide-react Icons | lucide.dev |
| bcryptjs | npmjs.com/package/bcryptjs |
| ASL Dataset (Kaggle) | kaggle.com/grassknoted/asl-alphabet |

---

> *SignSpeak PRD v2.0 · Next.js + Socket.io + SQLite · 100% Free & Offline · March 2026*
