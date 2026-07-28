"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { scanWallet, ScanResult } from "@/lib/scanner";
import { buildCleanupPlan } from "@/lib/cleanup";
import { FEE_BPS } from "@/lib/config";

const WalletMultiButton = dynamic(
  () =>
    import("@solana/wallet-adapter-react-ui").then(
      (m) => m.WalletMultiButton
    ),
  { ssr: false }
);

const SOL = (lamports: number) => (lamports / 1e9).toFixed(4);

export default function Home() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  const [scan, setScan] = useState<ScanResult | null>(null);
  const [includeWorthless, setIncludeWorthless] = useState(false);
  const [busy, setBusy] = useState<"scan" | "sweep" | null>(null);
  const [status, setStatus] = useState<string>("");

  const runScan = useCallback(async () => {
    if (!publicKey) return;
    setBusy("scan");
    setStatus("Scanning token accounts…");
    try {
      const result = await scanWallet(connection, publicKey);
      setScan(result);
      setStatus("");
    } catch (e) {
      setStatus(`Scan failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  }, [connection, publicKey]);

  const runSweep = useCallback(async () => {
    if (!publicKey || !scan) return;
    setBusy("sweep");
    try {
      setStatus("Building cleanup plan…");
      const plan = await buildCleanupPlan(connection, publicKey, scan.accounts, {
        includeWorthless,
      });

      let i = 0;
      for (const tx of plan.swapTransactions) {
        i++;
        setStatus(`Swapping dust ${i}/${plan.swapTransactions.length}…`);
        const sig = await sendTransaction(tx, connection);
        await connection.confirmTransaction(sig, "confirmed");
      }

      let j = 0;
      for (const tx of plan.transactions) {
        j++;
        setStatus(`Closing accounts ${j}/${plan.transactions.length}…`);
        const sig = await sendTransaction(tx, connection);
        await connection.confirmTransaction(sig, "confirmed");
      }

      const net = plan.rentRecovered - plan.feeLamports;
      setStatus(
        `Done. Recovered ~${SOL(net)} SOL (after ${FEE_BPS / 100}% fee).`
      );
      await runScan();
    } catch (e) {
      setStatus(`Sweep failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(null);
    }
  }, [connection, publicKey, scan, includeWorthless, sendTransaction, runScan]);

  const cleanable = scan
    ? scan.counts.empty +
      scan.counts.dust +
      (includeWorthless ? scan.counts.worthless : 0)
    : 0;

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-6 py-16">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Aether</h1>
          <p className="text-sm text-neutral-500">
            Sweep dust into SOL. Reclaim rent from dead bags.
          </p>
        </div>
        <WalletMultiButton />
      </header>

      {!publicKey ? (
        <p className="rounded-lg border border-neutral-800 p-6 text-neutral-400">
          Connect a wallet to scan for reclaimable SOL. Every token you have
          ever held left behind an account locking ~0.002 SOL of rent — Aether
          finds them, sells any dust that still has value, and returns the SOL
          to you. We keep {FEE_BPS / 100}% of what we recover; you keep the
          rest.
        </p>
      ) : (
        <>
          <button
            onClick={runScan}
            disabled={busy !== null}
            className="rounded-lg bg-violet-600 px-4 py-3 font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            {busy === "scan" ? "Scanning…" : "Scan wallet"}
          </button>

          {scan && (
            <section className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="Empty accounts" value={scan.counts.empty} />
                <Stat label="Dust positions" value={scan.counts.dust} />
                <Stat label="Worthless" value={scan.counts.worthless} />
                <Stat label="Real holdings" value={scan.counts.holding} />
              </div>

              <div className="rounded-lg border border-neutral-800 p-4">
                <p className="text-lg">
                  Reclaimable rent:{" "}
                  <span className="font-bold text-violet-400">
                    {SOL(scan.reclaimableRent)} SOL
                  </span>
                </p>
                {scan.dustValueUsd > 0 && (
                  <p className="text-lg">
                    Dust value:{" "}
                    <span className="font-bold text-violet-400">
                      ~${scan.dustValueUsd.toFixed(2)}
                    </span>{" "}
                    <span className="text-sm text-neutral-500">
                      (swapped to SOL via Jupiter)
                    </span>
                  </p>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm text-neutral-400">
                <input
                  type="checkbox"
                  checked={includeWorthless}
                  onChange={(e) => setIncludeWorthless(e.target.checked)}
                />
                Also burn {scan.counts.worthless} worthless token
                {scan.counts.worthless === 1 ? "" : "s"} (rugs, dead mints) to
                reclaim their rent — irreversible
              </label>

              <button
                onClick={runSweep}
                disabled={busy !== null || cleanable === 0}
                className="rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {busy === "sweep"
                  ? "Sweeping…"
                  : `Sweep ${cleanable} account${cleanable === 1 ? "" : "s"}`}
              </button>
            </section>
          )}
        </>
      )}

      {status && <p className="text-sm text-neutral-400">{status}</p>}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-neutral-800 p-3 text-center">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs text-neutral-500">{label}</div>
    </div>
  );
}
