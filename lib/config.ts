// Central configuration. Fee model: we keep a cut of value RECOVERED for the
// user (rent + dust proceeds), so the user always nets positive.

export const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL ?? "https://api.mainnet-beta.solana.com";

// Wallet that receives platform fees. Replace before deploying.
export const FEE_WALLET =
  process.env.NEXT_PUBLIC_FEE_WALLET ??
  "11111111111111111111111111111111";

// Fee in basis points taken from recovered value (500 = 5%).
export const FEE_BPS = Number(process.env.NEXT_PUBLIC_FEE_BPS ?? 500);

// Below this USD value a token position is "dust" we offer to sweep.
export const DUST_THRESHOLD_USD = Number(
  process.env.NEXT_PUBLIC_DUST_THRESHOLD_USD ?? 5
);

// Max instructions we pack per cleanup transaction.
export const CLOSE_IXS_PER_TX = 20;
