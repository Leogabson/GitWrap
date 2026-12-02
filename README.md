# Gitwrap — Your Year in Code, Wrapped

An interactive, dev-native year-in-review for any public GitHub profile. Paste a GitHub profile URL, `@handle`, or username—no OAuth or sign-in required—to get an IDE-styled 7-slide story breakdown, a head-to-head `git diff` comparison, and an exportable Bento / `neofetch` / `git diff` summary card.

## Features

- **Zero Sign-In Required:** Powered by a single server-side `GITHUB_TOKEN` querying the GitHub GraphQL API.
- **Flexible Input & Year Selection:** Accepts `https://github.com/torvalds`, `github.com/torvalds/`, `@torvalds`, or `torvalds`, with support for `2026` and `2025`.
- **Pre-Reveal Sanity Check (`PreRevealQuiz`):** Guess your #1 language or longest streak before the story starts to unlock the `SELF-AWARE` dev stamp.
- **`--hype` vs `--roast` Mode Toggle:** Switch instantaneously between founder-style hype and deadpan senior-engineer roast commentary across every slide and share card.
- **7-Slide Interactive IDE Story Player:**
  1. **The Opener:** Avatar, bio, spring-animated total contributions, and percentile tier badge.
  2. **The Grind:** Longest streak with date range, busiest day, peak month, favorite weekday, and Mon–Sun cadence chart.
  3. **Contribution Waveform & Heatmap:** 52-week oscilloscope waveform + animated contribution matrix.
  4. **Language DNA:** Top 5 programming languages weighted across active repositories.
  5. **Top Repositories & Impact:** Top public repositories contributed to, stars earned, and commit counts.
  6. **Collaboration & Persona:** Commits, PRs, reviews, and issues split alongside a deterministic Developer Archetype.
  7. **Artifact Summary Card & Customizer:**
     - **3 Artifact Layouts:** `IDE`, `neofetch`, and `git diff`
     - **4 Syntax Themes:** `Obsidian`, `Tokyo Night`, `Matrix`, `Monochrome`
     - **2 Formats:** `9:16` and `1:1`
     - **Interactive Heatmap & Customizer:** Hover/tap heatmap tooltips, toggleable card sections, and angled dev stamps (`SHIPPED TO PROD`, `LGTM`, `WORKS ON MY MACHINE`, `NO SLEEP`, `SELF-AWARE`).
- **Head-to-Head `git diff` Mode (`/diff/[userA]/[userB]`):** Compare two developers side-by-side across 6 core metrics with `+`/`-` deltas, top language badges, and an overlaid 52-week dual activity waveform.
- **CLI Command Bar (`/` or `Ctrl+K`):** Jump to layouts, switch `--hype`/`--roast`, copy links, or run `compare @username`.
- **Smart Share & Export Bar:** Copy 3x high-DPI PNG to clipboard, download PNG, copy share link, copy GitHub `README.md` Markdown embed, and share directly to **X** and **WhatsApp** (with native mobile file sharing or desktop clipboard auto-copy).
- **Dynamic OpenGraph Cards:** `next/og` (`ImageResponse`) social preview cards at `/api/og/[username]`.
- **6-Hour Caching:** Uses Upstash Redis when configured, falling back to Next.js `unstable_cache`.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4, `clsx`, `tailwind-merge`
- **Typography:** `JetBrains Mono` & `Geist`
- **Animations & Icons:** Framer Motion, Lucide React
- **Validation:** Zod
- **Image Export & OG:** `html-to-image`, `next/og`, CORS-safe `/api/avatar` proxy

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` and set your GitHub Personal Access Token (`read:user` and `public_repo` scopes):

   ```bash
   cp .env.example .env.local
   ```

   ```env
   GITHUB_TOKEN=ghp_your_token_here
   UPSTASH_REDIS_REST_URL=
   UPSTASH_REDIS_REST_TOKEN=
   NEXT_PUBLIC_APP_URL=http://localhost:3003
   ```

3. **Run the development server (port 3003):**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3003](http://localhost:3003) in your browser.

## Scripts & Verification

```bash
npm run dev       # Start Next.js dev server on http://localhost:3003
npm run build     # Production build
npm run lint      # ESLint
npx tsc --noEmit  # TypeScript type check
node --test src/lib/__tests__/gitwrap.test.ts  # Unit tests
```

## Project Structure

- `src/app/page.tsx` — Landing page with `git wrap` & `git diff` tabs
- `src/app/wrap/[username]/page.tsx` — Interactive story experience & dynamic OG metadata
- `src/app/diff/[userA]/[userB]/page.tsx` — Side-by-side developer `git diff` view
- `src/app/icon.svg` — Commit Grid `G` vector favicon
- `src/app/api/wrap/[username]/route.ts` — Cached GitHub GraphQL aggregator
- `src/app/api/diff/[userA]/[userB]/route.ts` — Parallel cached diff API
- `src/app/api/avatar/route.ts` — `avatars.githubusercontent.com` CORS-safe proxy
- `src/app/api/og/[username]/route.tsx` — Dynamic `1200x630` OG image generator
- `src/lib/github.ts` — Input parser, Zod schemas, and GitHub GraphQL client
- `src/lib/analytics.ts` — Streak, cadence, language, archetype, and `--hype`/`--roast` engine
- `src/lib/cache.ts` — 6-hour Upstash Redis / Next.js cache layer
- `src/lib/export-card.ts` — 3x PNG blob export & clipboard helpers
- `src/components/StoryPlayer.tsx` — IDE frame, gutter lines, `--hype`/`--roast`, and keyboard/touch controls
- `src/components/PreRevealQuiz.tsx` — Pre-reveal sanity check quiz
- `src/components/CommandPalette.tsx` — `/` & `Ctrl+K` CLI command bar
- `src/components/ShareBar.tsx` — Copy image, download PNG, copy link, X, and WhatsApp share bar
- `src/components/DiffComparisonView.tsx` — Head-to-head diff table & dual waveform
- `src/components/slides/*` — Modular story slide components
