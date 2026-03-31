# MAYC_STATS — Mutant Ape Yacht Club Analytics Dashboard

A real-time NFT statistics site for the Mutant Ape Yacht Club collection, built with **Astro v5**, **Bun**, and the **OpenSea API v2**.

## Features

- **Floor Price & Volume** — 24h / 7d / 30d stats with % change
- **Recent Sales Feed** — Live sales with NFT thumbnails, prices, buyer/seller addresses, and Etherscan links
- **Trait Rarity Explorer** — Browse all trait categories and see rarity % per value
- **Top Holders Leaderboard** — Whale watch with concentration bars and supply breakdown

## Setup

### 1. Prerequisites

Install [Bun](https://bun.sh):
```bash
curl -fsSL https://bun.sh/install | bash
```

### 2. Clone & install

```bash
git clone <your-repo>
cd mayc-stats
bun install
```

### 3. Add your OpenSea API key

```bash
cp .env.example .env
```

Edit `.env` and replace the placeholder:
```
OPENSEA_API_KEY=your_actual_key_here
```

Get a free API key at: https://docs.opensea.io/reference/api-keys

### 4. Run

```bash
# Development
bun run dev

# Production build
bun run build
bun run preview
```

The site runs at **http://localhost:4321**

## Architecture

```
src/
├── lib/
│   └── opensea.ts        # OpenSea API v2 client (typed)
├── components/
│   ├── Header.astro       # Sticky nav with status indicator
│   ├── StatsHero.astro    # Floor price, volume, market cap grid
│   ├── SalesFeed.astro    # Recent sales table
│   ├── TraitExplorer.astro # Trait rarity explorer with tabs
│   └── HoldersLeaderboard.astro # Top 20 wallets
├── layouts/
│   └── Base.astro         # HTML shell, footer
├── pages/
│   └── index.astro        # SSR entry — parallel data fetching
└── styles/
    └── global.css         # Design system (cyber/grunge dark theme)
```

## Collection Info

- **Contract:** `0x60E4d786628Fea6478F785A6d7e704777c86a7c6`
- **Chain:** Ethereum
- **Supply:** 19,427
- **OpenSea slug:** `mutant-ape-yacht-club`

## Notes

- All data is fetched server-side on each request (SSR mode)
- Without an API key, OpenSea rate-limits aggressively — sections will show errors
- The site gracefully degrades: each section handles its own errors independently
