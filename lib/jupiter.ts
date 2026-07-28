import { PublicKey, VersionedTransaction } from "@solana/web3.js";

const PRICE_API = "https://lite-api.jup.ag/price/v2";
const QUOTE_API = "https://lite-api.jup.ag/swap/v1/quote";
const SWAP_API = "https://lite-api.jup.ag/swap/v1/swap";

export const WSOL_MINT = "So11111111111111111111111111111111111111112";

/** Fetch USD prices for a set of mints. Missing/unpriced mints are omitted. */
export async function getUsdPrices(
  mints: string[]
): Promise<Record<string, number>> {
  const unique = Array.from(new Set(mints));
  const out: Record<string, number> = {};
  // Price API caps ids per request; batch by 100.
  for (let i = 0; i < unique.length; i += 100) {
    const batch = unique.slice(i, i + 100);
    try {
      const res = await fetch(`${PRICE_API}?ids=${batch.join(",")}`);
      if (!res.ok) continue;
      const json = await res.json();
      const data: Record<string, { price?: string | number } | null> =
        json.data ?? {};
      for (const [mint, entry] of Object.entries(data)) {
        const price = Number(entry?.price);
        if (Number.isFinite(price) && price > 0) out[mint] = price;
      }
    } catch {
      // Price lookup is best-effort; unpriced mints classify as "worthless".
    }
  }
  return out;
}

export interface SwapQuote {
  quoteResponse: unknown;
  outLamports: bigint;
}

/** Quote selling `amount` of `mint` into SOL. Returns null if unroutable. */
export async function quoteToSol(
  mint: string,
  amount: bigint
): Promise<SwapQuote | null> {
  try {
    const params = new URLSearchParams({
      inputMint: mint,
      outputMint: WSOL_MINT,
      amount: amount.toString(),
      slippageBps: "300",
    });
    const res = await fetch(`${QUOTE_API}?${params}`);
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.outAmount) return null;
    return { quoteResponse: json, outLamports: BigInt(json.outAmount) };
  } catch {
    return null;
  }
}

/** Build a signed-ready swap transaction for a quote. */
export async function buildSwapTx(
  quote: SwapQuote,
  userPublicKey: PublicKey
): Promise<VersionedTransaction | null> {
  try {
    const res = await fetch(SWAP_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quoteResponse: quote.quoteResponse,
        userPublicKey: userPublicKey.toBase58(),
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
      }),
    });
    if (!res.ok) return null;
    const { swapTransaction } = await res.json();
    if (!swapTransaction) return null;
    return VersionedTransaction.deserialize(
      Buffer.from(swapTransaction, "base64")
    );
  } catch {
    return null;
  }
}
