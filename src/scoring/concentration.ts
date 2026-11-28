import type { HolderEntry } from "../types/luptrix";

export function computeEffectiveWalletTop10Percent(holders: HolderEntry[]): number | null {
  if (holders.length === 0) return null;
  const wallets = holders.filter((h) => h.classification === "wallet_or_unknown").slice(0, 10);
  const shares = wallets
    .map((h) => h.sharePercent)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (shares.length === 0) return null;
  const total = shares.reduce((sum, s) => sum + s, 0);
  return Number(Math.max(0, Math.min(100, total)).toFixed(2));
}
