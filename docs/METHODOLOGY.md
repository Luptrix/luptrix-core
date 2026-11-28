# LUPTRIX Methodology & Evidence Standards (v1.0)

LUPTRIX aggregates public onchain and offchain data on **Solana Mainnet-Beta (`Chain ID: 101`)** into structured, provenance-linked evidence records.

---

## 1. Evidence Separation

Every report separates observations into three non-overlapping classes:

1. **Verified Facts (`confirmed` / `verified`)**
   - Onchain SPL Token & Token-2022 mint state (`mintAuthority`, `freezeAuthority`, `supply`, `decimals`), top-20 largest token accounts, confirmed `SystemProgram` `SOL` transfers, slot timestamps, `IANA RDAP` domain registration records, and public GitHub repository `created_at` timestamps.
2. **Derived Relationships (`supported` / `derived`)**
   - Two-hop native `SOL` funding overlap prior to mint initialization and cross-investigation entity matches in persistent memory.
3. **Documented Limitations (`weak_association` / `unverified` / `missing`)**
   - Standard launchpad program reuse, centralized exchange withdrawal hot wallets, or unverified offchain social links.

---

## 2. Mint & Freeze Authorities + LP Vault Exclusions

- **Authority Verification:** LUPTRIX inspects raw SPL Token and Token-2022 mint state directly via Solana JSON-RPC to verify whether `mintAuthority` and `freezeAuthority` are permanently revoked (`null`).
- **Bonding Curve & AMM Exclusions:** When computing top-10 wallet concentration across the 20 largest SPL token accounts, LUPTRIX resolves each token account owner and excludes Pump.fun bonding curves, Raydium / PumpSwap / Meteora AMM liquidity vaults, program-owned accounts, and burn addresses (`1nc1nerator...`).

---

## 3. Two-Hop SOL Funding Trace Boundaries

- Funding traces inspect incoming native `SOL` `SystemProgram` transfers preceding mint deployment up to **2 hops** (`funder -> intermediate -> creator`).
- Known centralized exchange hot wallets (Binance, Coinbase, Kraken, Bybit, OKX) fund thousands of unrelated Solana users and are excluded from shared-team clustering.
- Shared upstream `SOL` funding establishes an **onchain transfer path**, never proof of common personal identity.

---

## 4. Explicit Non-Goals

- No claim of archival indexing across every historical Solana slot since genesis.
- No guaranteed pre-launch token discovery.
- No Anchor/BPF vulnerability auditing or financial safety certification.
- No personal KYC or real-world identity attribution.
