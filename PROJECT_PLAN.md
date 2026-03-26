# AuraPop — AI-Powered Social Media Intelligence with Synthetic Focus Groups

## Hackathon: OpenClaw Skills Build Sprint | March 25, 2026

---

## The Idea

**AuraPop** scrapes real social media conversations about a product, then runs the data through a panel of 10 AI persona agents — each with a distinct personality, background, and perspective. Each agent evaluates the product independently, giving you a **synthetic focus group verdict** that predicts real-world product reception.

This is what social media monitoring companies charge millions for. AuraPop does it as a free, local OpenClaw skill.

---

## How It Works

```
                         ┌─────────────────────┐
                         │   1. SCRAPE          │
                         │   Apify → X + TikTok │
                         │   Real social posts   │
                         └──────────┬────────────┘
                                    │
                         ┌──────────▼────────────┐
                         │   2. ANALYZE           │
                         │   Friendli AI          │
                         │   Sentiment + Themes   │
                         └──────────┬────────────┘
                                    │
              ┌─────────────────────▼─────────────────────┐
              │            3. FOCUS GROUP                   │
              │                                            │
              │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐     │
              │  │ Gen Z│ │ CTO  │ │ Mom  │ │ Indie│ ... │
              │  │Critic│ │ at   │ │ of 3 │ │Hacker│     │
              │  │      │ │Scale │ │      │ │      │     │
              │  │ 👎   │ │ 👍  │ │ 😐  │ │ 👍  │     │
              │  └──────┘ └──────┘ └──────┘ └──────┘     │
              │                                            │
              │          OVERALL: 70% FAVORABLE            │
              └────────────────────┬───────────────────────┘
                                   │
                        ┌──────────▼────────────┐
                        │   4. DASHBOARD          │
                        │   Live Data · Insights  │
                        │   Posts · Focus Group   │
                        └─────────────────────────┘
```

---

## The 10 Persona Agents

Each agent has a name, background, personality traits, and evaluation style. They all see the same scraped data but react differently.

| # | Persona | Background | Lens |
|---|---------|-----------|------|
| 1 | **Zara** | Gen Z content creator, 22 | Vibes, aesthetics, social proof |
| 2 | **Marcus** | CTO at a Series B startup, 38 | Scalability, DX, technical debt |
| 3 | **Linda** | Suburban mom of 3, 45 | Ease of use, value for money, trust |
| 4 | **Raj** | Indie hacker / solopreneur, 29 | Cost, speed to ship, community |
| 5 | **Elena** | Enterprise procurement lead, 52 | Compliance, vendor stability, ROI |
| 6 | **Tyler** | College CS student, 20 | Learning curve, cool factor, free tier |
| 7 | **Keiko** | UX designer at a FAANG, 33 | Design quality, accessibility, polish |
| 8 | **Omar** | DevRel engineer, 30 | Documentation, ecosystem, community health |
| 9 | **Priya** | Data scientist / ML engineer, 35 | Performance, data handling, integrations |
| 10 | **James** | Tech journalist / reviewer, 41 | Narrative, market position, controversies |

Each agent returns:
- **verdict**: 👍 favorable / 👎 unfavorable / 😐 neutral
- **confidence**: 0-100%
- **reasoning**: 2-3 sentence explanation from their perspective
- **concerns**: what worries them
- **excitement**: what excites them

**Overall Favorability** = percentage of agents who gave 👍

---

## Architecture

```
aurapop/
├── SKILL.md                            # OpenClaw skill definition
├── package.json
├── .env.example
├── .gitignore
│
├── packages/
│   ├── core/                           # Shared business logic
│   │   └── src/
│   │       ├── scrapers/
│   │       │   ├── twitter.ts          # Apify X/Twitter scraper
│   │       │   └── tiktok.ts           # Apify TikTok scraper
│   │       ├── analysis/
│   │       │   ├── sentiment.ts        # Friendli batch sentiment
│   │       │   └── report.ts           # Report generation
│   │       ├── agents/
│   │       │   ├── personas.ts         # 10 persona definitions
│   │       │   └── focus-group.ts      # Run all 10 agents in parallel
│   │       ├── types.ts
│   │       ├── index.ts
│   │       └── cli.ts
│   │
│   └── dashboard/                      # Next.js 14 dark-mode UI
│       └── src/
│           ├── app/
│           │   ├── layout.tsx
│           │   ├── page.tsx            # Main dashboard
│           │   └── api/
│           │       ├── scrape/route.ts
│           │       ├── posts/route.ts
│           │       ├── reports/route.ts
│           │       └── focus-group/route.ts   # NEW: trigger focus group
│           ├── components/
│           │   ├── TopNav.tsx
│           │   ├── Sidebar.tsx
│           │   ├── PostCard.tsx
│           │   ├── PostsGrid.tsx
│           │   ├── LiveDataView.tsx
│           │   ├── ReportDetail.tsx
│           │   ├── SentimentChart.tsx
│           │   ├── FocusGroupPanel.tsx  # NEW: the agent verdict grid
│           │   └── AgentCard.tsx        # NEW: individual agent verdict
│           └── lib/
│               ├── store.ts
│               ├── types.ts
│               └── utils.ts
│
└── data/
    ├── posts/                          # Scraped posts (JSON)
    ├── reports/                        # Generated reports (JSON)
    └── focus-groups/                   # Focus group results (JSON)
```

---

## Dashboard Tabs

| Tab | What It Shows |
|-----|--------------|
| **Live Data Sourcing Agent** | Real-time feed of posts being scraped from X and TikTok |
| **Insights and Reporting** | AI-generated reports with sidebar + detail view |
| **Posts** | Masonry grid of all posts, filterable by platform/sentiment |
| **Focus Group** | 🆕 The 10 persona agents' verdicts, overall favorability %, reasoning |

---

## Focus Group Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  FOCUS GROUP — "vercel"                                          │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │         OVERALL FAVORABILITY: 70%  ███████░░░             │  │
│  │         7 of 10 agents recommend this product             │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │ 😐 Zara  │ │ 👍 Marcus│ │ 👎 Linda │ │ 👍 Raj   │          │
│  │ Gen Z    │ │ CTO      │ │ Mom      │ │ Indie    │          │
│  │ 65%      │ │ 92%      │ │ 40%      │ │ 88%      │          │
│  │ "The     │ │ "Rock    │ │ "Too     │ │ "Ship    │          │
│  │  vibes   │ │  solid   │ │  techy   │ │  fast    │          │
│  │  are     │ │  DX..."  │ │  for     │ │  with    │          │
│  │  mid..." │ │          │ │  me..."  │ │  this."  │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│                                                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │ 👍 Elena │ │ 👍 Tyler │ │ 👍 Keiko │ │ 😐 Omar  │          │
│  │ Enter-   │ │ Student  │ │ UX       │ │ DevRel   │          │
│  │ prise    │ │          │ │ Designer │ │          │          │
│  │ 78%      │ │ 85%      │ │ 71%      │ │ 55%      │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│                                                                  │
│  ┌──────────┐ ┌──────────┐                                     │
│  │ 👍 Priya │ │ 👍 James │                                     │
│  │ ML Eng   │ │ Journo   │                                     │
│  │ 80%      │ │ 75%      │                                     │
│  └──────────┘ └──────────┘                                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## Hackathon Timeline

| Time | What to Build |
|------|--------------|
| **10:00-10:30** | Set up repo, install deps, .env with tokens |
| **10:30-11:30** | Build scrapers (Twitter + TikTok via Apify) |
| **11:30-12:30** | Build sentiment analysis + report generation (Friendli) |
| **12:30-1:00** | Lunch + test pipeline end-to-end via CLI |
| **1:00-2:00** | Build the 10 persona agents + focus group runner |
| **2:00-3:00** | Build Next.js dashboard — layout, sidebar, nav, dark theme |
| **3:00-3:30** | Build Posts + Live Data views |
| **3:30-4:15** | Build Focus Group page — the star feature |
| **4:15-4:30** | Build Report Detail + Charts |
| **4:30-4:45** | Write SKILL.md, test `clawhub publish`, polish |
| **4:45-5:00** | Demo prep — best brand query, data loaded, agents running |

---

## Demo Script (3 minutes)

1. **"AuraPop replaces $3K/month social monitoring tools"** (10s)
2. **Show scrape** — "Let's check what people think about Vercel" → Apify runs (20s)
3. **Live data tab** — posts flowing in from X and TikTok (20s)
4. **Posts tab** — filtered by sentiment, show a negative post (15s)
5. **Insights tab** — generated report with findings and risk level (20s)
6. **Focus Group tab** — THE MOMENT — 10 agents evaluate Vercel (40s)
   - Show overall favorability bar
   - Click into Marcus (CTO) — he loves the DX
   - Click into Linda (Mom) — she's confused by the pricing
   - "7 out of 10 agents recommend this product"
7. **"This is an OpenClaw skill. Anyone can install it."** (15s)

---

## Environment Variables

```bash
APIFY_TOKEN=your_apify_token
FRIENDLI_TOKEN=your_friendli_token
OPENAI_API_KEY=your_openai_key
AURAPOP_BRAND=vercel
```
