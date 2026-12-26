# Bangladesh Startup Ecosystem Dashboard

An interactive dashboard that tracks venture funding in Bangladesh's startup ecosystem: every disclosed deal, by year, sector, funding round and investor type.

**Live:** [lightcastlepartners.com/bangladesh-startup-ecosystem-dashboard](https://lightcastlepartners.com/bangladesh-startup-ecosystem-dashboard/)

Built at LightCastle Partners, with data contributions from Startup Bangladesh Limited, Anchorless Bangladesh and ExitStack. As of December 2026 it covers more than $1.28B in funding across 248+ deals and 172+ startups.

## What it shows

| Section | What it answers |
|---|---|
| Headline KPIs | Total funding, number of deals, number of startups funded |
| Funding over time | Funding and deal count by year and quarter, cumulative funding, average deal size |
| Sectors | Which sectors attract the most capital (treemap), and how sector mix changes over time |
| Rounds and stages | How funding splits across pre-seed, seed, Series A and later rounds |
| Investors | Local vs. foreign capital, investor types, and how money flows from investors to sectors |
| Portfolio analysis | Who the most active investors are and what they back |
| Company profiles | One page per startup: funding history, rounds and investors |

Every chart responds to the same filters (year, quarter, sector, round, investment source, investor type), so any view can be cut down to a single slice of the market.

## How it works

The deal database lives in a Google Sheet maintained by the research team. The dashboard reads it live on each visit, so the team updates the sheet and the site refreshes on its own, with no code change or redeploy.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts, TanStack Query and SheetJS.

## Run locally

```bash
npm install
npm run dev
```

## Author

Zuhayr Rahman Chowdhury
