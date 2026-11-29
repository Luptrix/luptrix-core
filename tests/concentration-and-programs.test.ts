import { describe, expect, it } from "vitest";
import {
  computeEffectiveWalletTop10Percent,
  isKnownLiquidityOrBurnOwner,
  isKnownSolanaExchangeWallet,
  SOLANA_CANONICAL_PROGRAMS,
} from "../src/index";

describe("LP exclusion and CEX hot-wallet filters", () => {
  it("excludes bonding curve and Raydium LP accounts from top-10 concentration", () => {
    const pct = computeEffectiveWalletTop10Percent([
      {
        address: "Curve11111111111111111111111111111111111111",
        balanceRaw: "650000000",
        sharePercent: 65,
        classification: "bonding_curve",
        label: "Pump.fun Bonding Curve",
      },
      {
        address: "Wallet1111111111111111111111111111111111111",
        balanceRaw: "42000000",
        sharePercent: 4.2,
        classification: "wallet_or_unknown",
        label: null,
      },
      {
        address: "Wallet2222222222222222222222222222222222222",
        balanceRaw: "33000000",
        sharePercent: 3.3,
        classification: "wallet_or_unknown",
        label: null,
      },
    ]);
    expect(pct).toBe(7.5);
    expect(isKnownLiquidityOrBurnOwner(SOLANA_CANONICAL_PROGRAMS.RAYDIUM_V4)).toBe(true);
    expect(isKnownSolanaExchangeWallet("5tzFkiKscXHK5ZXCGbXZxdw7gTjjD1mBwuoFbhUvuAi9")).toBe(true);
  });
});
