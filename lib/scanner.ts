import { Connection, PublicKey } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { getUsdPrices } from "./jupiter";
import { DUST_THRESHOLD_USD } from "./config";

export type AccountClass = "empty" | "dust" | "worthless" | "holding";

export interface ScannedAccount {
  /** Token account address */
  address: PublicKey;
  mint: PublicKey;
  programId: PublicKey;
  /** Raw token amount (base units) */
  amount: bigint;
  decimals: number;
  /** Lamports locked as rent in this account, reclaimable on close */
  rentLamports: number;
  /** USD value of the tokens held, if a price was found */
  usdValue: number | null;
  classification: AccountClass;
}

export interface ScanResult {
  accounts: ScannedAccount[];
  /** Total rent (lamports) reclaimable from empty + worthless accounts */
  reclaimableRent: number;
  /** Total USD value of dust positions that can be swept to SOL */
  dustValueUsd: number;
  counts: Record<AccountClass, number>;
}

/**
 * Scan a wallet's token accounts (both token programs) and classify each:
 *  - empty:     zero balance -> close, reclaim rent
 *  - dust:      small balance that still has a price -> sell via Jupiter, then close
 *  - worthless: balance but no price/liquidity -> burn + close (user opt-in)
 *  - holding:   real position, leave alone
 */
export async function scanWallet(
  connection: Connection,
  owner: PublicKey
): Promise<ScanResult> {
  const [legacy, t22] = await Promise.all([
    connection.getParsedTokenAccountsByOwner(owner, {
      programId: TOKEN_PROGRAM_ID,
    }),
    connection.getParsedTokenAccountsByOwner(owner, {
      programId: TOKEN_2022_PROGRAM_ID,
    }),
  ]);

  const raw = [
    ...legacy.value.map((v) => ({ ...v, programId: TOKEN_PROGRAM_ID })),
    ...t22.value.map((v) => ({ ...v, programId: TOKEN_2022_PROGRAM_ID })),
  ];

  const nonEmptyMints = raw
    .filter((a) => BigInt(a.account.data.parsed.info.tokenAmount.amount) > 0n)
    .map((a) => a.account.data.parsed.info.mint as string);

  const prices = await getUsdPrices(nonEmptyMints);

  const accounts: ScannedAccount[] = raw.map((a) => {
    const info = a.account.data.parsed.info;
    const amount = BigInt(info.tokenAmount.amount);
    const decimals = info.tokenAmount.decimals as number;
    const mint = info.mint as string;
    const uiAmount = Number(amount) / 10 ** decimals;
    const price = prices[mint];
    const usdValue = price != null ? uiAmount * price : null;

    let classification: AccountClass;
    if (amount === 0n) classification = "empty";
    else if (usdValue != null && usdValue > 0 && usdValue < DUST_THRESHOLD_USD)
      classification = "dust";
    else if (usdValue == null || usdValue === 0) classification = "worthless";
    else classification = "holding";

    return {
      address: a.pubkey,
      mint: new PublicKey(mint),
      programId: a.programId,
      amount,
      decimals,
      rentLamports: a.account.lamports,
      usdValue,
      classification,
    };
  });

  const counts: Record<AccountClass, number> = {
    empty: 0,
    dust: 0,
    worthless: 0,
    holding: 0,
  };
  let reclaimableRent = 0;
  let dustValueUsd = 0;
  for (const acc of accounts) {
    counts[acc.classification]++;
    if (acc.classification === "empty" || acc.classification === "worthless")
      reclaimableRent += acc.rentLamports;
    if (acc.classification === "dust") {
      reclaimableRent += acc.rentLamports;
      dustValueUsd += acc.usdValue ?? 0;
    }
  }

  return { accounts, reclaimableRent, dustValueUsd, counts };
}
