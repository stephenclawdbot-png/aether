import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  VersionedTransaction,
} from "@solana/web3.js";
import {
  createBurnInstruction,
  createCloseAccountInstruction,
} from "@solana/spl-token";
import { ScannedAccount } from "./scanner";
import { buildSwapTx, quoteToSol } from "./jupiter";
import { CLOSE_IXS_PER_TX, FEE_BPS, FEE_WALLET } from "./config";

export interface CleanupPlan {
  /** Legacy transactions: burns, closes, and the fee transfer */
  transactions: Transaction[];
  /** Versioned Jupiter swap transactions for dust positions (sign first) */
  swapTransactions: VersionedTransaction[];
  /** Lamports the user recovers from rent (before fee) */
  rentRecovered: number;
  /** Fee in lamports charged on recovered rent */
  feeLamports: number;
}

/**
 * Build the full cleanup plan:
 *  1. Jupiter swaps for dust positions (tokens -> SOL)
 *  2. Burns for worthless positions (if includeWorthless)
 *  3. closeAccount for every emptied account -> rent back to user
 *  4. One fee transfer: FEE_BPS of recovered rent to the platform wallet
 *
 * Swaps must land before the closes are sent, since closing requires a zero
 * balance. The UI sends swapTransactions first, then transactions.
 */
export async function buildCleanupPlan(
  connection: Connection,
  owner: PublicKey,
  accounts: ScannedAccount[],
  opts: { includeWorthless: boolean }
): Promise<CleanupPlan> {
  const empty = accounts.filter((a) => a.classification === "empty");
  const dust = accounts.filter((a) => a.classification === "dust");
  const worthless = opts.includeWorthless
    ? accounts.filter((a) => a.classification === "worthless")
    : [];

  const swapTransactions: VersionedTransaction[] = [];
  const swappedDust: ScannedAccount[] = [];
  for (const acc of dust) {
    const quote = await quoteToSol(acc.mint.toBase58(), acc.amount);
    if (!quote) continue; // unroutable after all -> leave it alone
    const tx = await buildSwapTx(quote, owner);
    if (!tx) continue;
    swapTransactions.push(tx);
    swappedDust.push(acc);
  }

  // Everything that ends up empty gets closed; rent flows back to the owner.
  const toClose = [...empty, ...worthless, ...swappedDust];
  const rentRecovered = toClose.reduce((s, a) => s + a.rentLamports, 0);
  const feeLamports = Math.floor((rentRecovered * FEE_BPS) / 10_000);

  const transactions: Transaction[] = [];
  let current = new Transaction();
  let ixCount = 0;

  const push = (ix: Parameters<Transaction["add"]>[0]) => {
    current.add(ix);
    ixCount++;
    if (ixCount >= CLOSE_IXS_PER_TX) {
      transactions.push(current);
      current = new Transaction();
      ixCount = 0;
    }
  };

  for (const acc of worthless) {
    if (acc.amount > 0n) {
      push(
        createBurnInstruction(
          acc.address,
          acc.mint,
          owner,
          acc.amount,
          [],
          acc.programId
        )
      );
    }
  }

  for (const acc of toClose) {
    push(
      createCloseAccountInstruction(
        acc.address,
        owner,
        owner,
        [],
        acc.programId
      )
    );
  }

  if (feeLamports > 0) {
    push(
      SystemProgram.transfer({
        fromPubkey: owner,
        toPubkey: new PublicKey(FEE_WALLET),
        lamports: feeLamports,
      })
    );
  }

  if (ixCount > 0) transactions.push(current);

  const { blockhash } = await connection.getLatestBlockhash();
  for (const tx of transactions) {
    tx.recentBlockhash = blockhash;
    tx.feePayer = owner;
  }

  return { transactions, swapTransactions, rentRecovered, feeLamports };
}
