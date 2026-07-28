# Aether

**Sweep dust into SOL. Reclaim rent from dead bags.**

Aether is a wallet cleanup tool for Solana meme/token traders. Every SPL token
you've ever held leaves behind a token account that locks ~0.002 SOL of rent.
After a few hundred trades that's real money sitting in dead accounts. Aether:

1. **Scans** your wallet and classifies every token account:
   - **Empty** — zero balance, pure rent reclaim
   - **Dust** — small balance that still has a price → *sold to SOL via Jupiter*, then closed
   - **Worthless** — rugs and dead mints with no liquidity → optionally burned, then closed
   - **Holding** — real positions, never touched
2. **Sweeps** in one flow: Jupiter swaps first, then batched burn/close
   transactions that return all rent to your wallet.
3. **Monetizes** by keeping a small cut (default 5%) of the SOL recovered —
   the user always nets positive.

The differentiator vs. burn-only tools: dust that still has liquidity gets
**sold**, not torched, so users recover token value *and* rent.

## Stack

- Next.js 14 (App Router, TypeScript, Tailwind)
- `@solana/web3.js` + `@solana/spl-token` (scan, burn, close)
- Solana Wallet Adapter (Phantom/Solflare/Backpack via wallet-standard)
- Jupiter lite API (prices, quotes, swap transactions)

Core logic lives in `lib/` (`scanner.ts`, `cleanup.ts`, `jupiter.ts`) with no
UI dependencies, so it can be reused by a Telegram bot or CLI later.

## Setup

```bash
npm install
cp .env.example .env.local   # set your fee wallet + RPC
npm run dev
```

## Configuration (`.env.local`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_RPC_URL` | public mainnet RPC | Use a paid RPC (Helius/Triton) in production |
| `NEXT_PUBLIC_FEE_WALLET` | system program (placeholder) | **Set this** — wallet that receives fees |
| `NEXT_PUBLIC_FEE_BPS` | `500` (5%) | Fee on recovered rent |
| `NEXT_PUBLIC_DUST_THRESHOLD_USD` | `5` | Positions under this USD value count as dust |

## Roadmap

- [ ] Per-account selection UI (uncheck individual mints)
- [ ] Fee share on dust swap proceeds (currently fee applies to rent only)
- [ ] Telegram bot reusing `lib/` core
- [ ] Referral links (share a % of the fee with referrers)
