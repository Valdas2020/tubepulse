# TubePulse

YouTube Competitor Analytics MVP — paste a channel URL, instantly see which videos are performing best.

## Features

- **Channel analysis** — works with `@handle`, `/channel/UC...`, and bare channel IDs
- **Quick Insights** — auto-generated 1–2 sentences from computed stats (no AI calls):
  - Top video vs channel average views/day
  - Viral/trending video count
  - Recent vs older content performance ratio
- **Top Performers** — highlighted top 3 videos by views with gold/silver/bronze ranking, glassmorphism cards, and #1 gold glow
- **Trending logic** — computed from views/day vs channel average:
  - `> 1.5x average` → 🔥 Trending
  - `> 2.5x average` → 🚀 Viral (purple badge)
- **Sort** — by views / likes / comments / date
- **Filter** — last 7 / 30 / 90 days (insights + top performers react live)
- **Bar chart** — top 5 videos by views (Recharts)
- **Grid & table view** toggle
- **CSV export**
- **Loading skeletons** — full placeholders for every section + "Analyzing channel performance..." spinner
- **Live timer** — "Updated Xs ago" auto-refreshes without re-fetching
- **Mobile-first** responsive design

## Setup

### 1. Clone and install

```bash
git clone https://github.com/Valdas2020/tubepulse/
cd tubepulse
npm install
```

### 2. Get a YouTube Data API v3 key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Enable **YouTube Data API v3** from the API Library
4. Create credentials → **API Key**
5. (Optional) Restrict the key to YouTube Data API v3 and your domain

### 3. Configure environment

```bash
cp .env.local.example .env.local
# Edit .env.local and paste your API key
```

### 4. Run locally

```bash
npm run dev
# Open http://localhost:3000
```

## Architecture

```
/app
  /page.tsx              — Home: channel URL input + example links
  /results/page.tsx      — Dashboard: insights, top performers, chart, cards, controls
  /api/youtube/route.ts  — Server-side YouTube API proxy (key never exposed to client)
/components
  /ChannelInput.tsx      — URL input form with client-side validation
  /QuickInsights.tsx     — Pill-style computed insight banners
  /TopPerformers.tsx     — Top 3 cards with glassmorphism + rank glow
  /VideoCard.tsx         — Grid card: thumbnail, stats, trending badge, hover scale
  /VideoTable.tsx        — Tabular view with trending badges
  /StatsChart.tsx        — Recharts bar chart (top 5 by views)
  /ExportButton.tsx      — CSV download
/lib
  /youtube.ts            — URL parsing, trending logic, insights, sorting, formatting, CSV
```

**API flow:** Browser → `/api/youtube` (Next.js Route Handler) → YouTube Data API v3. The API key lives only on the server.

**Trending logic:**
```
avg_vpd = mean(viewsPerDay) across all videos in current filter
video.trendingLevel =
  viewsPerDay > avg_vpd * 2.5 → "viral"
  viewsPerDay > avg_vpd * 1.5 → "trending"
  else                         → "none"
```

**Quota notes:** YouTube Data API v3 free tier = 10,000 units/day. One channel analysis costs ~103 units (3–4 API calls for 50 videos). Quota errors return a friendly message.

## Deployment (Vercel)

```bash
npx vercel --prod
# Set YOUTUBE_API_KEY in Vercel dashboard → Project → Settings → Environment Variables
```

## AI-Native Development Workflow

This project was built using an AI-first development approach:

- **Claude Code (CLI)** — primary development environment for architecture, 
  component generation, and iterative debugging
- **Abacus ChatLLM / RouteLLM** — product strategy, feature prioritization, 
  and code review layer
- **Approach:** Rapid prompt → build → test → iterate cycles. 
  Full MVP shipped in under 6 hours from brief to deployed product.
- **What AI accelerated:** boilerplate elimination, API integration, 
  responsive UI, trending algorithm design
- **What remained human:** product decisions, UX judgment, feature prioritization, 
  and knowing when to stop adding features

Stack: Next.js 14 App Router · Tailwind CSS · Recharts · YouTube Data API v3
