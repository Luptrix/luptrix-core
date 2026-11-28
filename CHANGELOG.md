# Changelog

All notable changes to `@luptrix/core` and LUPTRIX Solana methodology are documented in this file.

## [0.1.0] - 2026-11-28

### Added
- Initial release of `@luptrix/core` v0.1.0 deterministic forensic primitives for Solana Mainnet-Beta (`Chain ID: 101`).
- Pure 32-byte Base58 public key & SPL mint encoder/decoder and platform URL target parser (`pump.fun`, `solscan.io`, `dexscreener.com/solana`).
- SPL Token (`TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA`), Token-2022 (`TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb`), and upgradeable BPF account architecture analyzer.
- Case-preserving `solana:101:<Base58>` entity canonicalization and `EvidenceAccumulator` deduplication.
- Evidence-backed `buildConnectionGraph` topology builder with explicit `inferred` edge classification.
- `docs/METHODOLOGY.md` v1.0 specification covering Mint/Freeze authority audits, LP/bonding-curve exclusions, and two-hop `SOL` funding boundaries.
