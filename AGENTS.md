# SOLPRINT — Agent Instructions & Product Specification (v2: Solana Hyper-Pop)

This revision supersedes the visual palette and recap direction in the earlier HTML/PDF blueprint. Keep its layout and analytics concepts, not its old colors. CoinGecko remains the primary market and wallet analytics provider; Solana data is essential.

## 1. Mission
Build an original, production-quality, mobile-first Solana wallet intelligence application for the CoinGecko × Superteam Long Tail hackathon. SOLPRINT combines a Spotify Wrapped-inspired recap with repeatable wallet analytics, a deterministic Trading DNA profile and an interactive Long Tail Universe. Build an original interface and visual identity.

**Tagline:** Every wallet has a story.
**Positioning:** Discover the trader behind the wallet.
**Target user:** Active Solana users who want to understand their historical trading behavior and share their on-chain identity without connecting a wallet or signing a transaction.
**Proposed track:** Consumer Apps; confirm current track requirements before submission.
**Deadline from project brief:** December 15, 2026, 23:59 UTC. Verify on official listing.

## 2. Agent operating rules
- Inspect the repository and existing instructions before modifying files. Preserve unrelated user work.
- Start with an implementation plan and a short API feasibility spike. Then implement vertical slices; do not stop after scaffolding or writing a plan.
- Verify current endpoint paths, parameters, response schemas, pagination, time ranges, API plan entitlements and attribution requirements using official docs. Do not invent endpoints or fields.
- Use strict TypeScript, validated external data, modular components, deterministic analytics and tests. Avoid unnecessary infrastructure or dependencies.
- Use real API data in production. Fixtures must be explicitly labeled demo data and must never silently replace failed requests.
- Never commit secrets, expose API keys in the browser, log authorization headers or request seed phrases/private keys. No trading, transaction signing or token issuance is required.
- If a feature cannot be supported by available data, report that limitation and ship a smaller accurate feature instead of fabricating results.
- Run lint, typecheck, tests and production build before claiming completion. Inspect the responsive UI in a browser if browser tooling is available.
- Keep a concise record of implementation decisions, blockers, remaining work and API assumptions in README or docs.

## 3. References
- Visual reference: `SOLPRINT-blueprint.html` (place alongside this file); original SVG concepts, sample data, branding and UI composition.
- Hackathon: https://superteam.fun/earn/hackathon/long-tail
- Builder kit: https://faint-thicket-5vqq.here.now/index.html
- CoinGecko docs: https://docs.coingecko.com/
- Solana docs: https://solana.com/docs
- Helius docs: https://www.helius.dev/docs

The above links and campaign dates originate from the project brief. Verify current availability and requirements. No authenticated API calls have yet been tested in this specification.

## 4. Scope and priorities
### P0 — ship a complete vertical slice
1. Premium landing page, public Solana address input, validation and sample wallet option.
2. Server-side CoinGecko integration and Solana transaction verification.
3. Accurate supported-period recap with 8–12 chapters; omit unsupported metrics.
4. Trading DNA with transparent scoring and a generative fingerprint.
5. Long Tail Universe with interactive token details and documented Long Tail Score.
6. Basic wallet dashboard: holdings, known PnL, activity and at least one evidence-backed behavior insight.
7. Downloadable share card and X sharing; optional masking of wallet and monetary figures.
8. Methodology/data coverage panel, error/loading states, attribution, README, tests and deployment.

### P1 — only after P0 passes
- Monthly/custom recaps if historical data supports them.
- Alternate Timeline for individual closed positions, then SOL/BTC benchmarks if cash flows are modeled correctly.
- Wallet comparison, additional historical behavior insights and optional wallet connection / Sign In With Solana.
- Weekly report and shareable deep links with explicit consent.

### P2 — defer
AI narrative, advanced animations, Solana Actions/Blinks, collectible NFT, advanced portfolio reconstruction. No native cryptocurrency, paid leaderboard, automated trading or unnecessary smart contract.

## 5. Experience and routes
| Route | Purpose |
|---|---|
| `/` | Hero, wallet input, demo, feature preview, trust and attribution |
| `/wallet/[address]` | Overview, coverage, holdings, activity and behavior insights |
| `/wrapped/[address]` | Keyboard/swipe-friendly cinematic story |
| `/dna/[address]` | Trading DNA, fingerprint and methodology |
| `/universe/[address]` | Interactive token galaxy and detail panel |
| `/methodology` | Metric definitions, data sources and limitations |
| `/compare`, `/what-if` | P1 routes only |

Reuse a normalized cached analytics snapshot across routes. Include explicit period and as-of timestamp. Use 2026 year-to-date only when actual coverage supports the label; otherwise state the available dates. Demo route must be clearly marked. Avoid requiring authentication for public lookups.

### Recap chapters — viral story flow
Use a supported reporting period and actual snapshot date. Every example below is copy direction, never hardcoded live data. Omit or explain unsupported chapters; never imply partial history is complete.

| Chapter | Data / creative treatment |
|---|---|
| 1. The Hook | Unique wallet-signed transactions if signer evidence exists; otherwise label observed transactions. Kinetic counter. “Your wallet needs a vacation.” |
| 2. Gas Flex | Network fees actually paid by this wallet in SOL and estimated historical USD. Thermal receipt. No invented Ethereum/Honda comparison. |
| 3. Wins & losses receipt | Largest known realized win/loss and longest matched holding interval; printable crinkled receipt. Do not call a token a rug without verified evidence. |
| 4. After Hours | Busiest trading hour, timezone and count; humorous conditional copy. |
| 5. DEX habits | Top verified aggregator/protocol and venue; distinguish routing from execution and unknown labels. |
| 6. Meme coin era | Top traded mints classified as memecoins with source; unknown category remains unknown. |
| 7. Your numbers | Known realized PnL, volume, active days, coverage; no unsupported financial result. |
| 8. Diamond Hands | Longest matched lot holding duration, separately label still-held positions. |
| 9. Long Tail Universe | Interactive galaxy and discovery score; signature CoinGecko insight. |
| 10. Alternate Timeline | Optional individual closed-position what-if; show downside too. |
| 11. Trading DNA | Deterministic profile, evidence and generative fingerprint. |
| 12. Persona card | Collectible holographic card, export and X sharing. |

Persona candidates: Pump.fun Trench Warrior (verified frequent Pump.fun/micro-cap activity), Jito Validator Saint (verified staking or Jito exposure, not proof of validator operation), Exit Liquidity Philanthropist (optional roast mode; sufficient matched trades with documented poor entry/exit performance), NFT Museum Curator (verified NFT holdings including compressed NFTs when coverage supports them). Keep original Pathfinder, Sniper, Diamond Hand and Collector as fallback archetypes. Use minimum evidence thresholds, deterministic precedence and neutral labels by default. Humor is opt-in for negative labels; no inference of mental health, intent, wealth or identity. NFT and staking-specific profiles are P1 if provider coverage exists.

Read-only lookup requires no wallet connection or signature. Optional .sol domain resolution via verified Solana Name Service integration, with resolved address confirmation; P1. Avoid celebrity identity claims based on unverified wallet labels.

### Long Tail Universe
Each distinct non-quote token mint becomes a node. Node size = traded USD volume (bounded or log-scaled); distance = documented long-tail tier; color = mutually exclusive category or explicit unknown. Layout is seeded and stable, not random on rerender. Provide keyboard-accessible list alternative, zoom/filter if useful and a detail drawer with token mint, first observed interaction, volume, known PnL, price, liquidity, earliest known pool and explorer links. Do not equate earliest known pool with definitive launch time. Do not confuse current liquidity with historical liquidity.

### Wallet Intelligence
Show current holdings/value and known realized/unrealized PnL with their respective periods, activity heatmap, token breakdown, concentration and at least one reliable comparison such as median holding duration by winning/losing matched positions. Provide sample sizes. Never imply historical correlations predict future returns. Do not draw a historical portfolio value chart without valid historical holdings, prices and cash flows.

## 6. Brand and UI system — Solana Hyper-Pop
The recap is expressive, playful and collectible; the dashboard is restrained, legible and analytical. Do not make another generic corporate crypto UI. Keep SOLPRINT as an independent brand, not an official Solana or CoinGecko product.

| Token | Value |
|---|---|
| Background | #09090B |
| Surface | #18181B |
| Border | #303039 |
| Electric purple | #9945FF |
| Mint green | #14F195 |
| Hot coral | #FF4D6D |
| Acid yellow | #E6FF00 |
| Text | #FAFAFA |
| Muted | #A1A1AA |
| Display | Syne (or licensed Clash Display / Monument Extended) |
| UI | Geist |
| Numbers and addresses | JetBrains Mono |

Use oversized stretched display typography, solid high-contrast chapter backgrounds, editorial grids, thermal receipt textures, original fingerprint/orbital SVGs, subtle halftones and foil trading cards. Reserve Solana-inspired gradients for highlights, not every surface. Use CSS variables and semantic tokens; validate contrast for each foreground/background pairing. Avoid unlicensed fonts, copied Pokémon assets or stock crypto graphics.

### Stories interaction
Full-screen mobile-first story player with segmented progress bar, tap left/right, swipe, previous/next buttons, pause/play and keyboard controls. Default auto-advance around five seconds for simple slides; longer dense slides and receipt/detail screens pause or allow extra time. Pause on interaction, focus, hidden tab, open methodology panel or download. Reduced-motion mode uses static transitions and disables automatic advancement by default. No flashing slot effects. Add kinetic typography and animated counters with stable accessible text; final persona stays until dismissed. Support 320px+, safe areas, >=44px touch targets, visible focus, no horizontal overflow and accessible chart alternatives. Loading stages must correspond to actual work.

### Collectible identity card and export
Use lightweight CSS perspective tilt with pointer input, optional opt-in device orientation if supported, and CSS foil gradients. Static fallback on touch or reduced motion; no mandatory WebGL. Export a separate static composition, not the live transformed DOM. Generate 1080×1920 story, 1200×675 X landscape and optionally 1080×1350 portrait PNG. Test fonts, image CORS, clipping and mobile downloads. Use html-to-image for client export or next/og (@vercel/og) for compatible static layouts. Provide download and prefilled X intent; do not promise that an intent attaches a PNG automatically. Include SOLPRINT mark, period, required CoinGecko attribution, and default privacy controls for amounts and address. Masked exports and links must not contain hidden data or identifiers in metadata. No ownership claims for arbitrary public wallets.

Optional audio: muted by default, explicit play/mute control, licensed or original short ambient synth track, pause on background and no autoplay assumption. P2 only.

## 7. Recommended stack
Next.js App Router + TypeScript, Tailwind CSS, shadcn/ui/Radix as needed, Motion (Framer Motion) for animations, CSS 3D tilt for cards, html-to-image or next/og for exports, SVG for fingerprint/galaxy, Recharts or equivalent for standard charts, Zod for external schemas, Vitest and Playwright, Vercel deployment. Use Next.js server-side routes and services; avoid microservices. Add Redis/KV for shared caching and rate limits only as needed. Supabase is optional if persistent profiles are implemented. Verify compatible current versions and commit lockfile.

Suggested structure (adapt to existing repo):
```
app/
  page.tsx
  wallet/[address]/page.tsx
  wrapped/[address]/page.tsx
  dna/[address]/page.tsx
  universe/[address]/page.tsx
  methodology/page.tsx
  api/wallet/[address]/route.ts
  api/share/route.ts
components/{ui,brand,recap,dna,universe,dashboard,share}/
lib/{coingecko,solana,analytics,cache,schemas,format}/
public/
tests/{unit,fixtures,e2e}/
.env.example
README.md
AGENTS.md
```

Official CoinGecko agent skill: inspect https://github.com/coingecko/skills and install with user approval using `npx skills add coingecko/skills -g -y` (global) or an appropriate project-local install. Read the installed skill and current official docs before endpoint implementation. Optional agent tools: official CoinGecko documentation/API MCP, Solana documentation MCP, frontend design guidelines, accessibility and React best-practice skills, browser/Playwright tools. Discover official installation instructions; do not assume they are installed or install untrusted packages automatically. MCP is a development aid, not a runtime dependency unless explicitly designed as one.

## 8. Data integration
CoinGecko is the central market/wallet data provider, not just a SOL price ticker. Claim Analyst access via the hackathon form and verify actual entitlement, credit costs, expiry and limits. Helius or Solana RPC complements it with transaction verification and history where feasible.

Environment example:
```
COINGECKO_API_KEY=
# Configured explicitly for Analyst/Pro; Demo only if deliberately chosen
COINGECKO_PLAN=pro
SOLANA_RPC_URL=
HELIUS_API_KEY=
# Optional distributed caching/rate limiting credentials
```
Use server-only environment variables. Never prefix secrets with NEXT_PUBLIC_. Validate the public key as a 32-byte base58 Solana public key. Do not fetch arbitrary user-supplied URLs.

### First API spike
Run a real server-side request to the documented simple price endpoint, e.g. `https://pro-api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd` with `x-cg-pro-api-key`. Verify the current docs first. Then test wallet trades, balances, PnL, transfers, token metadata, token pools and historical OHLCV for known real Solana wallets. Previous proposal's wallet endpoint paths were not authenticated-tested; resolve exact routes from docs rather than hardcoding guesses.

| Capability to verify | Product use |
|---|---|
| Wallet trades | Recap, DNA, universe, volume, activity |
| Wallet balances | Current holdings and valuation |
| Wallet PnL | Known realized/unrealized performance; period must match |
| Wallet transfers | Cash flow and cost basis reconciliation |
| On-chain token metadata and price | Identity, logos, current values |
| Token pools and liquidity | Long-tail classification and risk exposure |
| Historical OHLCV | Historical comparisons and alternate timeline |
| SOL/BTC historical market chart | Optional benchmarks |
| Solana RPC / Helius | Transaction signatures, verification, supplemental history |

Check earliest available records, pagination completeness, maximum page sizes, coverage of closed positions, quote currencies and valuation timestamps. Record sample response shapes as sanitized fixtures. Implement bounded concurrency, timeouts, retry with jitter for transient errors, respect Retry-After and rate limits, cache token metadata and snapshots, and coalesce duplicate requests. Cap expensive scans; return partial coverage transparently. Do not cache provider data beyond permitted terms. Add explicit handling for 401/403, 429, timeout, malformed data and empty wallets. Do not expose raw secrets in responses.

### CoinGecko API skill integration and request conventions
Use https://docs.coingecko.com/ and https://docs.coingecko.com/docs/skills as current authority. The hackathon Analyst entitlement is expected, not authenticated-confirmed. Ask the operator to configure the key locally in `.env.local` or deployment secrets; never ask them to paste it into chat or commit it. Choose one explicit plan/base/header per deployment, fail fast on mismatch; do not infer tier from CG- prefix or silently downgrade.

| Config | Base URL | Header |
|---|---|---|
| Analyst / Pro | https://pro-api.coingecko.com/api/v3 | x-cg-pro-api-key |
| Demo (explicit fallback only) | https://api.coingecko.com/api/v3 | x-cg-demo-api-key |

Use header authentication only. Check actual rate/credit limits and expiry in the developer dashboard; do not hardcode advertised rates. GeckoTerminal on-chain routes append `/onchain` to the selected base and use the same configured key. Use aggregated CoinGecko data for established assets, on-chain data for mint-address token and pool analytics. Resolve coin IDs via search/list and verify platform/mint mapping, never trust ticker alone. Use network `solana` only after verifying provider network identifier. Current endpoint paths and entitlement must be checked before coding; the following are candidate families, not a tested contract.

| Candidate route/family | Use in SOLPRINT |
|---|---|
| /simple/price | SOL reference price and smoke test |
| /coins/markets | Market rank, market cap, benchmarks |
| /coins/{id} and /search | Asset metadata and ID resolution |
| /coins/{id}/market_chart/range | Historical USD fees and benchmark series |
| /coins/{id}/ohlc | Established asset charts |
| /coins/categories | Category reference; verify membership separately |
| /onchain/simple/networks/{network}/token_price/{address} | Long-tail current mint prices, batch where documented |
| /onchain/networks/{network}/tokens/{address}/info | Mint metadata and supported category/security fields |
| /onchain/networks/{network}/pools/{address} | Pool liquidity, volume and age |
| On-chain token/pool OHLCV | Historical alternate timeline and entry-price context |
| On-chain wallet trades, balances, transfers, PnL | Core analytics and data coverage; verify exact paths and limits |
| /onchain/networks/new_pools, /onchain/networks/trending_pools, /onchain/pools/megafilter | Optional discovery context only; not required for MVP |
| /search/trending, /coins/top_gainers_losers, /coins/list/new | Optional market context, defer if not useful |
| /nfts/{id}, /nfts/markets | Optional supported NFT market metadata, not proof of wallet ownership |
| /ping, /key | Health and account usage if supported |

Check date parameters individually: historical range endpoints may accept ISO dates or Unix seconds depending on route/version; coin history commonly uses DD-MM-YYYY; on-chain before_timestamp uses Unix seconds where documented. Normalize response timestamps explicitly (seconds vs milliseconds). Handle 401/403 and provider codes 10005 (entitlement), 10010/10011 (key/base mismatch), 429 (rate limiting), 5xx and malformed payloads. Do not retry auth or entitlement failures. Read docs for current meanings. Use server-side cache, bounded retries, request budget and metrics. Inspect sanitized live fixtures before finalizing types. Usage dashboard: https://www.coingecko.com/en/developers/dashboard; pricing: https://www.coingecko.com/en/api/pricing.

### Solana supplemental data for story features
Use Solana RPC transaction metadata/signers/fee payer and Helius supported history/parsed event APIs to verify transaction counts, fees, swaps, DEX programs and staking evidence. Check current Helius Parsed Events Scan vs legacy Enhanced Transactions support and pricing before selecting an endpoint (https://www.helius.dev/docs). DAS may support NFT inventory including compressed NFTs; distinguish snapshot ownership from historical events. Birdeye/Shyft are optional fallback adapters only if necessary and licensed; avoid redundant provider subscriptions. CoinGecko remains the core wallet/market analytics provider and powers USD valuations, historical pricing, liquidity, token discovery and long-tail intelligence.

Gas fee methodology: deduplicate transactions by signature; count fees only if analyzed wallet is fee payer, convert lamports to SOL, include charged failed transactions when available, and estimate USD using closest appropriate historical CoinGecko SOL price with timestamp/granularity disclosed. Separate Jito tips, rent and other transfers from network fees. Do not compare to Ethereum unless a fair documented equivalent workload and historical data exist. Do not infer DEX from ticker; use verified program/route evidence and show unknown when unclassified. Never label price collapse as fraud without independent reliable evidence.

## 9. Normalized data contract
Define and validate internal types independent of provider responses. Example shape (refine after spike):
```ts
type Coverage = {
  requestedStart: string; requestedEnd: string;
  observedStart: string | null; observedEnd: string | null;
  completeness: 'complete' | 'partial' | 'unknown';
  reasons: string[]; asOf: string;
};
type Metric<T> = {
  value: T | null; status: 'available' | 'estimated' | 'unavailable';
  period: {start: string; end: string} | null;
  source: string[]; method: string; sampleSize?: number;
  limitations: string[];
};
```
Create normalized Swap, Transfer, Holding, TokenMetadata, PositionLot and WalletSnapshot types. Preserve mint addresses, signature, timestamp, amounts, decimals and valuation provenance. Use precise decimal/integer representations for token quantities, not unsafe JS numbers. Distinguish null/unknown from zero. Include schema/methodology version in cache keys and shared snapshot identifiers.

## 10. Analytics methodology
- Deduplicate swap events by signature plus event/instruction identity; avoid counting multi-hop intermediary legs as independent user trades. Exclude failed transactions. Define a trade consistently.
- Distinct tokens: count mint addresses from normalized swaps, excluding documented quote assets. Do not merge tokens by ticker.
- Volume: count one side of each economic swap in USD, not both; report coverage of priced swaps.
- Active days and busiest hour: use explicit timezone (UTC default), valid timestamps and selected period.
- PnL: use provider metrics only if their definition and date range match the label. Otherwise compute matched lots using a documented method such as FIFO with pre-period basis where available. Treat incoming transfers and airdrops as unknown basis unless evidence supports a basis. Do not treat transfers as sales. Separate realized, unrealized, fees and unknown amounts; do not double-count fees. Report partial results and coverage.
- Holding duration: derive from matched lots; median weighted or unweighted definition must be stated. Win rate: define denominator (e.g. matched closed positions with known basis), exclude unknown outcomes and report sample count.
- Alternate Timeline: quantity × comparison-date price minus observed sale proceeds, using historical price with timestamp and liquidity limitations. Both positive and negative outcomes. Exclude unsupported historical prices; no look-ahead claims or recommendations. Portfolio benchmarks require matched external cash flows and a common valuation date.
- Behavior insights: deterministic, descriptive comparisons with minimum sample sizes (proposed >=5 per compared group; label small samples). Avoid moral/psychological claims and causal interpretations.

### Trading DNA v1 (proposed, not validated financial scores)
Use six observable dimensions: early discovery, low-liquidity exposure, trading speed, holding duration, position-size consistency and asset diversity. Publish thresholds, weights and available sample count; missing inputs are null rather than zero. Avoid labeling consistency as proven discipline or low liquidity as a complete risk assessment.

Suggested initial normalization: early discovery = percent of eligible mints interacted with within 7 days of earliest known pool; speed = percent of matched lots held <24 hours; holding duration = percent held >=7 days; diversity = normalized Shannon entropy of priced traded volume across mints (define single-token case); consistency = 100/(1+coefficient of variation of priced trade sizes); low-liquidity exposure = percent of eligible traded volume in low-liquidity assets using available snapshots, explicitly labeled current if historical unavailable. Freeze thresholds after examining fixtures; include method version. If essential evidence is missing or sample too small, show “Not enough data” instead of assigning an archetype. Archetypes such as Pathfinder, Sniper, Diamond Hand, Collector and Strategist must be rule-based with stable tie-breaking. Fingerprint should be generated deterministically from the metrics and a stable seed; avoid embedding address in exported visuals unless opted in.

### Long Tail Score v1 (proposed)
LTS = 0.40D + 0.25E + 0.20V + 0.15L, where D = share of eligible distinct mints classified long-tail, E = early interaction score, V = diversity, L = low-liquidity exposure. All 0–100. Choose and document a measurable initial tier rule after API spike (e.g. market-cap threshold when reliable; unknown if unavailable). Clearly distinguish current classifications from historical entry-time classifications. Do not equate FDV with circulating market cap. Keep asset category separate from size tier. Show component coverage; suppress composite if essential inputs are missing rather than silently substituting values. High score means exploratory behavior, not better performance.

## 11. Data transparency and safety
Every major metric has a methodology popover with provider/endpoint family, calculation, reporting period, update time, sample count, known omissions and relevant explorer links. Add a sanitized “Show the API” judge mode; expose only permitted non-secret fields, not full upstream responses by default. CoinGecko attribution must appear in relevant UI and exports according to official requirements. Add a concise historical analytics/not investment advice notice. Never promise returns or generate buy/sell instructions. Validate image URLs and handle unknown logos. Restrict request costs, protect rate limits, sanitize inputs, and avoid storing unnecessary wallet/user metadata.

## 12. Build sequence and gates
1. API feasibility + repo setup: real authenticated calls, documented coverage, schema fixtures, environment validation.
2. Data layer: normalized snapshots, caching, Solana validation, provenance and error handling.
3. Analytics: tests first for trade counting, coverage, cost basis, DNA and Long Tail; verify fixture outputs manually.
4. Vertical slice: landing -> real wallet lookup -> dashboard -> recap -> share PNG. Deploy preview.
5. Signature visuals: token universe, deterministic fingerprint, mobile polish, methodology.
6. P1 features only if end-to-end tests pass and schedule permits.
7. Release: verify live real-wallet demo, README, clean checkout, production build, attribution and submission checklist.

Suggested dates (adjust to actual time remaining): Dec 5–6 feasibility/design, Dec 7–8 data/analytics, Dec 9–10 recap/DNA/universe, Dec 11–12 sharing/dashboard, Dec 13–14 QA/demo, Dec 15 submission buffer. Do not trade correctness for breadth.

## 13. Acceptance tests / definition of done
- [ ] Fresh clone can install, configure `.env.example`, run dev server and build using README commands.
- [ ] Valid real Solana address produces live analytics without wallet connection; invalid address yields helpful error.
- [ ] Empty wallet, missing prices, unknown cost basis, partial pagination, failed swaps and rate limits are correctly represented.
- [ ] Same snapshot yields same metrics, archetype and fingerprint.
- [ ] Trade/volume/holding/PnL calculations pass unit tests for transfers, multi-hop swaps, duplicates, pre-period holdings and partial sales.
- [ ] No unsupported historical figure appears as zero or a fabricated result.
- [ ] Galaxy nodes map to actual mints, detail drawer works, unknown metadata has fallback; accessible list alternative works.
- [ ] Recap supports keyboard/touch, pause/auto-advance, reduced motion, skip/navigation and explicit period labels; progress stops while interacting.
- [ ] Fee receipt reconciles actual fee-payer transactions and historical price coverage; DEX labels and persona claims have evidence.
- [ ] Holographic card has static fallback and exports clean PNGs in story and X aspect ratios; no audio autoplay.
- [ ] Share PNG renders correctly on mobile/desktop and respects privacy settings.
- [ ] API attribution, methodology, explorer links and sanitized judge view visible.
- [ ] Responsive layout tested at 320, 390, 768 and desktop widths; no overflow or major accessibility issues.
- [ ] No secrets in source, Git history, browser bundles, logs or screenshots; rate limits and timeouts active.
- [ ] Lint, typecheck, unit tests, relevant e2e and production build pass; document any unavailable checks.
- [ ] Live deployment and a real-data demo work; demo fixtures unmistakably labeled.

## 14. Judging and submission
Usefulness: ongoing wallet behavior insights, not just seasonal novelty. CoinGecko: wallet history + market/token data drives original analytics. Execution: clean reproducible setup and working end-to-end experience. Solana: mint/signature-based analytics and verifiable on-chain activity. Design: distinct brand, mobile-first storytelling and shareable identity. Track lens: original, accurate, shareable insights.

README: problem, target user, originality vs existing projects, features, architecture, setup commands, env vars, API use and Solana verification, methodology/limitations, screenshots, deployed URL, demo video and attribution. Verify current submission rules. Demo under three minutes: problem (20s), real wallet (20s), recap (30s), DNA (25s), universe (25s), behavior insight (20s), data provenance (20s), share card (20s). Record only actual working features.


## 15. First instruction to the coding agent
Read this file and the companion HTML; this v2 file overrides the older visual palette and recap direction. Inspect the existing repo and official API docs. Identify the smallest testable end-to-end slice, establish the data contract and implementation plan, and begin implementing it. If credentials are missing, create a clearly labeled fixture mode and an authenticated smoke-test script; do not claim live integration until credentials are supplied and tests run. Prioritize correct real data, distinctive UX and a working demo over stretch features. Update README and report tested results and blockers at the end of each implementation session.
