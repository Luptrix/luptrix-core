export interface ProgramLayoutAnalysis {
  isContract: boolean;
  bytecodeSizeBytes: number;
  bytecodeHash: string | null;
  normalizedRuntimeHash: string | null;
  proxyType: "none" | "spl_mint" | "token_2022_mint" | "bpf_upgradeable" | "unknown";
  implementationAddress: string | null;
}

function fnvHashHex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193);
    h2 = Math.imul(h2 ^ (code + i), 0x85ebca6b);
  }
  return `sol_${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

export function analyzeSolanaAccountArchitecture(params: {
  isContract: boolean;
  tokenProgram: "spl_token" | "token_2022" | "bpf_program" | "system_account";
  decimals: number | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  bytecodeDescriptor: string;
}): ProgramLayoutAnalysis {
  if (!params.isContract) {
    return {
      isContract: false,
      bytecodeSizeBytes: 0,
      bytecodeHash: null,
      normalizedRuntimeHash: null,
      proxyType: "none",
      implementationAddress: null,
    };
  }

  if (params.tokenProgram === "spl_token") {
    const normSig = `spl_token:v1:dec=${params.decimals ?? 9}:mintAuth=${Boolean(params.mintAuthority)}:freezeAuth=${Boolean(params.freezeAuthority)}`;
    return {
      isContract: true,
      bytecodeSizeBytes: 82,
      bytecodeHash: fnvHashHex(`${normSig}:${params.bytecodeDescriptor}`),
      normalizedRuntimeHash: fnvHashHex("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA:spl_mint_82"),
      proxyType: "spl_mint",
      implementationAddress: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA",
    };
  }

  if (params.tokenProgram === "token_2022") {
    const normSig = `token_2022:dec=${params.decimals ?? 9}:mintAuth=${Boolean(params.mintAuthority)}:freezeAuth=${Boolean(params.freezeAuthority)}`;
    return {
      isContract: true,
      bytecodeSizeBytes: 165,
      bytecodeHash: fnvHashHex(`${normSig}:${params.bytecodeDescriptor}`),
      normalizedRuntimeHash: fnvHashHex("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb:token_2022_mint"),
      proxyType: "token_2022_mint",
      implementationAddress: "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
    };
  }

  return {
    isContract: true,
    bytecodeSizeBytes: 36,
    bytecodeHash: fnvHashHex(params.bytecodeDescriptor),
    normalizedRuntimeHash: fnvHashHex(`bpf:${params.bytecodeDescriptor}`),
    proxyType: "bpf_upgradeable",
    implementationAddress: null,
  };
}
