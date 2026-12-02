# Gitwrap — Your Year in Code, Wrapped

An interactive, Spotify Wrapped-style year-in-review for any public GitHub profile. Paste a GitHub profile URL, `@handle`, or username—no OAuth or sign-in required—to get an animated 7-slide story breakdown and a downloadable, shareable Bento summary card.

## Features

- **Zero Sign-In Required:** Powered by a single server-side `GITHUB_TOKEN` querying the GitHub GraphQL API.
- **Flexible Input & Year Selection:** Accepts `https://github.com/torvalds`, `github.com/torvalds/`, `@torvalds`, or `torvalds`, with support for `2026` and `2025`.
- **7-Slide Interactive Story Player:**
  1. **The Opener:** Avatar, bio, spring-animated total contributions, and percentile tier badge.
  2. **The Grind:** Longest streak with date range, busiest day, peak month, favorite weekday, and Mon–Sun cadence chart.
  3. **Contribution Heatmap:** Animated 52-week contribution matrix highlighting peak weeks.
  4. **Language DNA:** Top 5 programming languages weighted across active repositories.
  5. **Top Repositories & Impact:** Top public repositories contributed to, stars earned, and commit counts.
  6. **Collaboration & Persona:** Commits, PRs, reviews, and issues split alongside a deterministic Developer Archetype.
  7. **Shareable Bento Summary Card:** 4 color themes (*Cyber Obsidian*, *Emerald Matrix*, *Solar Sunset*, *Minimal Mono*), `9:16` and `1:1` formats, 3x high-DPI PNG export (`html-to-image`), copy link, and X / LinkedIn share actions.
- **Dynamic OpenGraph Cards:** `next/og` (`ImageResponse`) social preview cards at `/api/og/[username]`.
- **6-Hour Caching:** Uses Upstash Redis when configured, falling back to Next.js `unstable_cache`.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4, `clsx`, `tailwind-merge`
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

- `src/app/page.tsx` — Landing page & GitHub URL/username input
- `src/app/wrap/[username]/page.tsx` — Interactive story experience & dynamic OG metadata
- `src/app/api/wrap/[username]/route.ts` — Cached GitHub GraphQL aggregator
- `src/app/api/avatar/route.ts` — `avatars.githubusercontent.com` CORS-safe proxy
- `src/app/api/og/[username]/route.tsx` — Dynamic `1200x630` OG image generator
- `src/lib/github.ts` — Input parser, Zod schemas, and GitHub GraphQL client
- `src/lib/analytics.ts` — Streak, cadence, language, and archetype engine
- `src/lib/cache.ts` — 6-hour Upstash Redis / Next.js cache layer
- `src/components/StoryPlayer.tsx` — Segmented progress bar, keyboard/touch navigation
- `src/components/slides/*` — Modular story slide components
