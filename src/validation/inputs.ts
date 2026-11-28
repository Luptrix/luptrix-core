import { z } from "zod";
import type { TargetKind } from "../types/luptrix";

const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const BASE58_MAP = new Int16Array(128).fill(-1);
for (let i = 0; i < BASE58_ALPHABET.length; i++) {
  BASE58_MAP[BASE58_ALPHABET.charCodeAt(i)] = i;
}

export const SOLANA_ADDRESS_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function decodeBase58(input: string): Uint8Array | null {
  const str = input.trim();
  if (!str) return null;

  let zeroes = 0;
  while (zeroes < str.length && str[zeroes] === "1") {
    zeroes++;
  }

  const size = Math.floor(((str.length - zeroes) * 733) / 1000) + 1;
  const b256 = new Uint8Array(size);
  let length = 0;

  for (let i = zeroes; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 128) return null;
    let carry = BASE58_MAP[code] ?? -1;
    if (carry < 0) return null;

    let j = 0;
    for (let k = size - 1; (carry !== 0 || j < length) && k >= 0; k--, j++) {
      carry += 58 * (b256[k] ?? 0);
      b256[k] = carry % 256;
      carry = Math.floor(carry / 256);
    }
    length = j;
  }

  let it = size - length;
  while (it < size && b256[it] === 0) {
    it++;
  }

  const out = new Uint8Array(zeroes + (size - it));
  let pos = zeroes;
  while (it < size) {
    out[pos++] = b256[it++] ?? 0;
  }
  return out;
}

export function encodeBase58(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  let zeroes = 0;
  while (zeroes < bytes.length && bytes[zeroes] === 0) {
    zeroes++;
  }
  const size = Math.floor(((bytes.length - zeroes) * 138) / 100) + 1;
  const b58 = new Uint8Array(size);
  let length = 0;

  for (let i = zeroes; i < bytes.length; i++) {
    let carry = bytes[i] ?? 0;
    let j = 0;
    for (let k = size - 1; (carry !== 0 || j < length) && k >= 0; k--, j++) {
      carry += 256 * (b58[k] ?? 0);
      b58[k] = carry % 58;
      carry = Math.floor(carry / 58);
    }
    length = j;
  }

  let it = size - length;
  while (it < size && b58[it] === 0) {
    it++;
  }

  let out = "1".repeat(zeroes);
  while (it < size) {
    out += BASE58_ALPHABET[b58[it++] ?? 0] ?? "";
  }
  return out;
}

export function isValidSolanaAddress(address: string): boolean {
  const trimmed = address.trim();
  if (!SOLANA_ADDRESS_REGEX.test(trimmed)) return false;
  const decoded = decodeBase58(trimmed);
  return decoded !== null && decoded.length === 32;
}

export function normalizeWalletAddress(address: string): string {
  const trimmed = address.trim();
  if (!isValidSolanaAddress(trimmed)) {
    throw new Error(
      "Invalid Solana address format. Expected a 32-byte Base58 public key or token mint.",
    );
  }
  return trimmed;
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length < chars * 2 + 4) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export interface ParsedInvestigationTarget {
  rawInput: string;
  normalizedTarget: string;
  initialKind: Extract<TargetKind, "contract" | "website" | "github_repo">;
  githubOwnerRepo?: { owner: string; repo: string };
}

export function parseGitHubRepoUrl(
  urlStr: string,
): { owner: string; repo: string; normalizedUrl: string } | null {
  try {
    const u = new URL(urlStr.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const host = u.hostname.toLowerCase();
    if (host !== "github.com" && host !== "www.github.com") return null;
    const parts = u.pathname
      .split("/")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0]!;
    const repo = parts[1]!.replace(/\.git$/i, "");
    if (!/^[a-zA-Z0-9._-]+$/.test(owner) || !/^[a-zA-Z0-9._-]+$/.test(repo)) {
      return null;
    }
    return {
      owner,
      repo,
      normalizedUrl: `https://github.com/${owner}/${repo}`,
    };
  } catch {
    return null;
  }
}

function extractSolanaAddressFromKnownPlatformUrl(urlStr: string): string | null {
  try {
    const u = new URL(urlStr);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    const parts = u.pathname.split("/").filter(Boolean);

    if (host === "pump.fun") {
      const candidate = parts[parts.length - 1] ?? "";
      if (isValidSolanaAddress(candidate)) return candidate;
    }
    if (host === "solscan.io" || host === "solana.fm" || host === "orb.helius.dev") {
      const candidate = parts[parts.length - 1] ?? "";
      if (isValidSolanaAddress(candidate)) return candidate;
    }
    if (host === "dexscreener.com" && parts[0]?.toLowerCase() === "solana" && parts[1]) {
      if (isValidSolanaAddress(parts[1])) return parts[1];
    }
  } catch {
    // Ignore
  }
  return null;
}

export function parseTargetInput(rawInput: string): ParsedInvestigationTarget {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error(
      "Enter a Solana token mint address, wallet address, GitHub repository URL, or website URL.",
    );
  }

  if (/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
    throw new Error(
      "EVM 0x addresses are not supported. Enter a Base58 Solana token mint or wallet address.",
    );
  }

  if (isValidSolanaAddress(trimmed)) {
    return {
      rawInput: trimmed,
      normalizedTarget: trimmed,
      initialKind: "contract",
    };
  }

  const candidateUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(trimmed)
      ? `https://${trimmed}`
      : null;

  if (!candidateUrl) {
    throw new Error(
      "Unrecognized target format. Provide a Base58 Solana token mint / wallet address, https://github.com/owner/repo, or a public https:// website URL.",
    );
  }

  const extractedMint = extractSolanaAddressFromKnownPlatformUrl(candidateUrl);
  if (extractedMint) {
    return {
      rawInput: trimmed,
      normalizedTarget: extractedMint,
      initialKind: "contract",
    };
  }

  const gh = parseGitHubRepoUrl(candidateUrl);
  if (gh) {
    return {
      rawInput: trimmed,
      normalizedTarget: gh.normalizedUrl,
      initialKind: "github_repo",
      githubOwnerRepo: { owner: gh.owner, repo: gh.repo },
    };
  }

  const parsedUrl = new URL(candidateUrl);
  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error("Only http:// and https:// URLs are supported.");
  }

  parsedUrl.hash = "";
  return {
    rawInput: trimmed,
    normalizedTarget: parsedUrl.toString(),
    initialKind: "website",
  };
}

export const siwsVerifyRequestSchema = z.object({
  address: z
    .string()
    .trim()
    .refine(isValidSolanaAddress, "Invalid Solana Base58 wallet address"),
  message: z.string().min(40).max(4096),
  signature: z.string().min(64).max(512),
});
