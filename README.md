# SOLPRINT

Every wallet has a story. SOLPRINT is an independent Solana wallet intelligence concept: a cinematic recap, deterministic Trading DNA and a Long Tail Universe for public wallet activity, without a connection or signature. It is not affiliated with CoinGecko or Solana.

## Current implementation

This first slice includes a responsive landing page, public key validation and a four-chapter **fictional demo** with keyboard navigation. It does not fetch or analyze a wallet. Valid live lookups clearly report that the feature is unavailable; failed requests never fall back to demo data. The artwork and demo statistics are illustrative.

## Run locally

Requires Node.js 20.9+.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` for checks.

## API feasibility and next steps

CoinGecko documents `GET /simple/price` with the Pro header `x-cg-pro-api-key`. A server-side smoke test is provided; it has **not been authenticated or run against live data** in this environment. Set `COINGECKO_PLAN` to `pro` or `demo` and `COINGECKO_API_KEY` in your shell or deployment secrets, then run `node --env-file=.env.local scripts/coingecko-smoke.mjs` (or export the variables and run `npm run smoke:coingecko`). Do not paste keys into chat. `.env.example` documents planned configuration; the smoke script reads environment variables and does not load `.env.local` itself.

Wallet endpoint paths, access entitlement, pagination, historical coverage, costs and attribution requirements still need authenticated verification before integration. The official CoinGecko skill requires operator approval before installation; it has not been installed. No live or sanitized wallet fixtures are available yet. Solana RPC and Helius integration, normalized snapshots, analytics, universe, sharing, browser accessibility testing and deployment remain to be implemented. Do not interpret demo values as market data or investment advice.

Implementation order: verify provider access and sanitized schemas; build a validated, provenance-bearing snapshot; add deterministic tested analytics; connect wallet dashboard and recap; then implement universe and privacy-preserving export. The [CoinGecko price documentation](https://docs.coingecko.com/reference/simple-price) and [agent skill instructions](https://docs.coingecko.com/docs/skills) are the starting references. Hackathon eligibility and deadline remain unverified.

## Session verification

The address validation unit test passed. Dependency installation stalled in the restricted environment and was stopped; no lockfile was generated. Consequently lint, typecheck, production build and browser inspection could not run. Install dependencies in a network-enabled environment before continuing. An authenticated smoke test was attempted with a locally configured Demo key, but the request failed in this restricted environment; access and the response remain unverified. The original blueprint is preserved in `docs/blueprint/`.
