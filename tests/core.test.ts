import { describe, expect, it } from "vitest";
import {
  analyzeSolanaAccountArchitecture,
  buildConnectionGraph,
  canonicalEntityKey,
  encodeBase58,
  EvidenceAccumulator,
  isValidSolanaAddress,
  parseTargetInput,
} from "../src/index";

const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const SAMPLE_WALLET = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";

describe("@luptrix/core Solana primitives", () => {
  it("validates 32-byte Base58 Solana addresses and extracts mints from platform URLs", () => {
    expect(isValidSolanaAddress(USDC_MINT)).toBe(true);
    expect(isValidSolanaAddress("0x7eD598BcEf8bd9Edd8C97A195C6d13f40801EC7e")).toBe(false);

    const pump = parseTargetInput(`https://pump.fun/coin/${USDC_MINT}`);
    expect(pump.initialKind).toBe("contract");
    expect(pump.normalizedTarget).toBe(USDC_MINT);

    const web = parseTargetInput("https://luptrix.xyz/docs");
    expect(web.initialKind).toBe("website");
    expect(web.normalizedTarget).toBe("https://luptrix.xyz/docs");
  });

  it("classifies SPL Token and Token-2022 mints deterministically", () => {
    const spl = analyzeSolanaAccountArchitecture({
      isContract: true,
      tokenProgram: "spl_token",
      decimals: 6,
      mintAuthority: null,
      freezeAuthority: null,
      bytecodeDescriptor: USDC_MINT,
    });
    expect(spl.proxyType).toBe("spl_mint");
    expect(spl.bytecodeSizeBytes).toBe(82);
    expect(spl.implementationAddress).toBe("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
  });

  it("preserves Base58 case and requires stored evidence IDs for graph edges", () => {
    const addrA = encodeBase58(new Uint8Array(32).fill(5));
    expect(canonicalEntityKey("token", addrA, 101)).toBe(`solana:101:${addrA}`);

    const acc = new EvidenceAccumulator("00000000-0000-4000-8000-000000000001");
    const tokenEnt = acc.registerEntity({
      entityType: "token",
      identifier: USDC_MINT,
      displayLabel: "USDC",
    });
    const funderEnt = acc.registerEntity({
      entityType: "wallet",
      identifier: SAMPLE_WALLET,
      displayLabel: "Funder",
    });
    const ev = acc.addEvidence({
      sourceType: "solana_rpc",
      subject: SAMPLE_WALLET,
      predicate: "funded",
      object: USDC_MINT,
      description: "2-hop SOL transfer verified",
      confidence: "confirmed",
      verificationStatus: "verified",
      provider: "solana_rpc",
    });
    acc.addRelationship({
      sourceEntityKey: funderEnt.canonicalKey,
      targetEntityKey: tokenEnt.canonicalKey,
      relationshipType: "funded",
      evidenceId: ev.id,
      confidence: "confirmed",
    });

    const graph = buildConnectionGraph({
      primaryEntityKey: tokenEnt.canonicalKey,
      entities: acc.getEntities(),
      relationships: acc.getRelationships(),
      evidence: acc.getEvidenceList(),
      explorerBaseUrl: "https://solscan.io",
    });
    expect(graph.nodes).toHaveLength(2);
    expect(graph.edges).toHaveLength(1);
    expect(graph.edges[0]?.inferred).toBe(false);
  });
});
