# SAMXIAO — Dynamic Multi-UI Portfolio

Portfolio web application for **Syed Mohammad Sameer (`SAMXIAO`)** — Final-year B.Tech CSE (AI & ML) student building AI/Computer Vision pipelines and full-stack web apps.

Live domains: [samxiao.in](https://samxiao.in) / [samxiao.fun](https://www.samxiao.fun)

---

## Features

### 1. 3-in-1 Dynamic UI Engine (`Minimal` · `Neo-Brutalist` · `Clean Dark ASCII TUI`)
Visitors can choose their interface on first visit or switch live anytime via a **single toggle button** in the navbar (`UI: Minimal` → `UI: Brutal` → `UI: ASCII`), from the `⌘K` Command Palette, paired with Light/Dark theme support:

- **Minimal (Default):** Clean `Inter` typography, rounded surfaces, balanced spacing, status cards, capabilities overview, and interactive project showcase.
- **Neo-Brutalist:** Sharp `0px` edges, `Space Grotesk` headings, chunky borders, ink offset shadows, marquee tech ticker, and bold accent cards (with both high-contrast Light and balanced Slate Dark themes).
- **Clean Dark ASCII TUI:** Obsidian `#07090d` CRT palette, `JetBrains Mono`, interactive mini shell (`whoami`, `ls projects`, `email`, `help`), and the lazy-loaded procedural ASCII Art Studio.
- **First-Visit Persona Prompt (`UiWelcomePrompt`):** Lighthearted 3-card chooser shown on `/` only on first visit (persisted in `localStorage`, bypasses deep links like `/resume` or `/projects`, skippable with `Esc`).

### 2. Procedural Colored ASCII Art Studio (`src/components/AsciiLakesideCanvas.tsx`)
Code-split lazy module (`AsciiLakesideCanvas`) loaded only when **ASCII** UI is active, rendering 5 real-time procedural scenes with zero external images:
- **`space.py`** — Domain-warped FBM nebula, ringed gas giant, parallax starfield, optical/IR/X-Ray spectra, click/drag comet launcher
- **`trekking.py`** — Layered alpine ridges, expedition tent, wind-driven weather, radial campfire & stoking
- **`forest.py`** — Multi-plane woodland trunks, volumetric god rays, creek shimmer & wind gusts
- **`home.py`** — Procedural architectural rooms (`living`, `bedroom`, `kitchen`, `study`) & dynamic window lighting
- **`lakeside.py`** — Overhanging hero tree, damped pendulum swing, dappled meadow & shimmering lake

Performance controls built directly into the Studio bar:
- **Resolution presets (`RES`):** `Auto` (device/viewport adaptive), `8b` (`96×54`, lighter mobile grid), and `16b` (`136×76`, full desktop detail)
- **Frame rate cap (`FPS`):** `30` (default) / `60` / `120` FPS
- **Auto-pause:** Pauses animation automatically when off-screen (`IntersectionObserver`) or hidden (`visibilitychange`), plus `prefers-reduced-motion` support
- **Precomputed LUTs (`src/lib/asciiNoise.ts`):** Cached FBM noise textures & 256-entry `GAMMA_LUT` + glyph atlas blitter

### 3. CMS, Search, SEO & Hidden Treasure Hunt
- **Firestore CMS + Google Auth (Treasure-Unlocked):** Live editing for Profile, Projects, and Resume data stored in Cloud Firestore, strictly gated behind the 5-step Treasure Hunt and owner Google Auth.
- **GitHub Media Storage API (`api/github-upload.ts`):** Vercel serverless endpoint verifying Firebase ID tokens before committing uploaded assets directly to GitHub.
- **Projects Directory (`/projects`):** Search (`grep`), category filters (`All`, `AI & ML`, `Full-Stack`, `Web`), and interactive `ProjectDetailModal`.
- **Command Palette (`⌘K`):** Fast keyboard navigation across pages, projects, UI modes, theme toggle, and email copy.
- **5-Step Easter Egg Hunt (`TreasureHuntContext`):** Interactive hidden terminal puzzle unlocking an ephemeral session-only Owner Vault route (zero hardcoded URLs or plaintext PINs).
- **Mobile & SEO Ready:** Responsive root font scaling (`< 640px`), print-ready `/resume`, OpenGraph/Twitter meta tags, and JSON-LD `Person` / `WebSite` schema in `index.html`.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite (`@vitejs/plugin-react-swc`), React Router DOM v6
- **Styling & UI:** Tailwind CSS, shadcn/ui + Radix Primitives, Lucide Icons, `cmdk`
- **Data & Auth:** Firebase (`firebase/auth`, `firebase/firestore`), TanStack React Query
- **Deployment / API:** Vercel + Node serverless handler (`api/github-upload.ts`)

---

## Repository Branches

| Branch | Description |
| :--- | :--- |
| `main` | Original clean minimal portfolio baseline |
| `samxiao-in-v2` | Neo-Brutalist redesign, SEO, Firestore/GitHub CMS & 5-step Treasure Hunt |
| `ascii` | Clean Dark TUI redesign + procedural 5-scenario ASCII Art Studio |
| `dynamic` | Unified portfolio combining Minimal, Neo-Brutalist & ASCII UIs with single toggle, first-visit chooser & mobile optimization |

---

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and fill in your Firebase project config:

```env
# Client-side Firebase config (protected via Firestore Security Rules)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=

# Server-only secrets (configured in Vercel Environment Variables for /api/github-upload)
FIREBASE_WEB_API_KEY=
GITHUB_TOKEN=
GITHUB_STORAGE_REPO=samxiao0/samxaio.fun
GITHUB_STORAGE_BRANCH=main
```

### 3. Run locally & build
```bash
# Start Vite dev server (http://localhost:8080)
npm run dev

# Type-check & build for production
npx tsc --noEmit
npm run build

# Lint codebase
npm run lint
```

---

## Project Structure

```text
src/
├── components/
│   ├── AsciiLakesideCanvas.tsx   # Lazy-loaded 5-scene procedural ASCII studio
│   ├── UiStyleProvider.tsx       # 3-UI state + first-visit persistence
│   ├── UiWelcomePrompt.tsx       # First-visit humorous persona picker modal
│   ├── ThemeProvider.tsx         # Light / Dark mode provider
│   ├── CommandPalette.tsx        # Ctrl/Cmd+K quick switcher
│   ├── TreasureHuntContext.tsx   # 5-step interactive Easter egg state
│   ├── Nav.tsx / Footer.tsx      # Adaptive multi-UI chrome & triggers
│   ├── ProjectCard.tsx           # Minimal / Brutal / ASCII project card variants
│   ├── cms/                      # Firestore Profile, Projects & Resume editors
│   └── ui/                       # shadcn/ui primitives
├── data/                         # Default profile, projects, and resume seed data
├── hooks/                        # usePortfolioData (Firestore live sync + fallback)
├── lib/                          # asciiNoise.ts (FBM LUTs & render tiers), firebase.ts
└── pages/                        # Index, Projects, About, Resume, Admin, NotFound
api/
└── github-upload.ts              # Authenticated asset upload endpoint for Vercel
```

---

## License

All rights reserved © Syed Mohammad Sameer (`SAMXIAO`).
