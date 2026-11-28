# luptrix-core

**Every project leaves a trace. Follow the evidence on Solana.**

`@luptrix/core` contains the deterministic forensic primitives and domain schemas used by **LUPTRIX** on **Solana Mainnet-Beta**.

- **Platform:** [https://luptrix.xyz](https://luptrix.xyz)
- **X:** [@Luptrix](https://x.com/Luptrix)

---

## Scope

- **`src/blockchain/solana-program.ts`** · Classifies Solana account and mint architectures across canonical `SPL Token` (`Tokenkeg...`), `Token-2022` (`TokenzQd...`), and upgradeable BPF programs, computing deterministic program/authority fingerprints.
- **`src/evidence/builder.ts`** · Canonicalizes case-preserving entity keys (`solana:101:<Base58>`, `github:...`, `web:...`), computes content-addressed evidence hashes, and deduplicates subject, predicate, and object observations within an investigation.
- **`src/graph/builder.ts`** · Constructs bounded `ConnectionGraphPayload` topologies where every edge is strictly backed by a stored `EvidenceRecord` ID and tagged with explicit inference and confidence metadata.
- **`src/validation/inputs.ts`** · Validates 32-byte Base58 Solana public keys and mints, extracts canonical mints from `pump.fun`, `dexscreener.com/solana`, and `solscan.io` URLs, and enforces Zod input schemas.
- **`src/types/luptrix.ts`** · TypeScript definitions for `InvestigationReport`, `EvidenceRecord`, `ContractInspectionResult`, `DeveloperDnaSignal`, `TimelineEvent`, and `IndexedLaunchRecord`.
- **`docs/METHODOLOGY.md`** · Evidence standards, Mint & Freeze authority rules, LP/bonding-curve concentration exclusions, two-hop `SOL` funding trace boundaries, and explicit coverage limitations.

---

## Development

```bash
pnpm install
pnpm typecheck
pnpm test
```

---

## License

MIT · see [`LICENSE`](./LICENSE).
