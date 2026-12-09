# SOLPRINT product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Active Solana users exploring their own or public wallet behavior without connecting a wallet.

## Product Purpose

Turn public Solana wallet records into a shareable, understandable recap and repeatable wallet insights. Users enter a public address, inspect current balances and supported dated trade observations, and explore a story about the observed activity.

## Positioning

An independent, read-only Solana wallet intelligence app that pairs CoinGecko indexed wallet and market data with Solana RPC evidence. It treats source coverage and unknowns as part of the experience instead of claiming complete history from a partial feed.

## Operating Context

The app is a Next.js web experience with a public address lookup, a compact wallet page, and a keyboard/touch navigable recap. Users do not sign transactions or prove ownership. CoinGecko Pro credentials and an HTTPS Solana RPC URL are configured server-side. The 2026 hackathon brief and implementation record live in `AGENTS.md` and `README.md`.

## Capabilities and Constraints

- Current product: native SOL balance, up to five highest-valued priced SPL holdings strictly over $1 among checked mints, and weekly/monthly/year-to-date observed trade recaps.
- Recap rankings, USD figures, and calendar are based on indexed pool-trade records with explicit pagination and provider coverage limitations.
- CoinGecko coin links and Meme/RWA labels require an exact Solana mint match; unknown classifications are not negative evidence.
- Profit/loss, complete historical transaction coverage, app identity, wallet ownership, and unsupported personas must not be invented.
- Keep secrets server-side; no wallet connection, trading, or transaction signing.

## Brand Commitments

SOLPRINT is independent, not an official CoinGecko or Solana product. Preserve the supplied SOLPRINT logo and brand assets in `public/brand/` and clear CoinGecko attribution.

## Evidence on Hand

Live authenticated local CoinGecko Pro and Solana RPC lookups have been recorded in `README.md`. Current on-chain and trade data may be incomplete; no verified realized/unrealized profit or loss series is available.

## Product Principles

- Make each number interpretable and traceable to its evidence and time period.
- Give expressive recap moments their own space without hiding essential caveats.
- Be honest when a metric cannot be derived from the data.
- Preserve read-only access and accessible keyboard, touch, and reduced-motion interaction.

## Accessibility & Inclusion

Support mobile widths from 320px, visible keyboard focus, at least 44px touch targets, accessible chart alternatives, and reduced-motion preferences as specified in `AGENTS.md`.
