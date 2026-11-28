export type InvestigationStatus =
  | "queued"
  | "collecting"
  | "analyzing"
  | "summarizing"
  | "completed"
  | "partial"
  | "failed"
  | "cancelled";

export type TargetKind =
  | "token_contract"
  | "contract"
  | "wallet"
  | "website"
  | "github_repo";

export type ConfidenceCategory =
  | "confirmed"
  | "supported"
  | "weak_association"
  | "unverified";

export type VerificationStatus =
  | "verified"
  | "derived"
  | "hypothesis"
  | "missing";

export type EvidenceSourceType =
  | "solana_rpc"
  | "helius_rpc"
  | "dexscreener"
  | "pump_fun"
  | "solscan"
  | "metaplex"
  | "github_api"
  | "rdap"
  | "website_html"
  | "persistent_memory"
  | "code_fingerprint";

export type AgentRoleId =
  | "ARGUS"
  | "HERMES"
  | "DAEDALUS"
  | "NYX"
  | "MNEMOSYNE"
  | "THEMIS";

export type GraphNodeType =
  | "token"
  | "wallet"
  | "contract"
  | "funding_source"
  | "website"
  | "repository"
  | "project";

export type GraphEdgeType =
  | "created"
  | "funded"
  | "transferred"
  | "shared_funding_source"
  | "exact_bytecode_match"
  | "repository_reference"
  | "code_similarity"
  | "observed_association";

export interface EvidenceRecord {
  id: string;
  investigationId: string;
  sourceType: EvidenceSourceType;
  sourceUrl: string | null;
  transactionHash: string | null;
  blockNumber: number | null;
  observedAt: string;
  subject: string;
  predicate: string;
  object: string;
  description: string;
  confidence: ConfidenceCategory;
  verificationStatus: VerificationStatus;
  provider: string;
  methodologyVersion: string;
  evidenceHash: string;
  metadata?: Record<string, unknown>;
}

export interface EntityRecord {
  id: string;
  canonicalKey: string;
  entityType: GraphNodeType;
  chainId: number | null;
  addressOrIdentifier: string;
  displayLabel: string;
  firstObservedAt: string;
  lastObservedAt: string;
  metadata: Record<string, unknown>;
}

export interface EntityRelationshipRecord {
  id: string;
  sourceEntityKey: string;
  targetEntityKey: string;
  relationshipType: GraphEdgeType;
  evidenceId: string;
  sourceReference: string | null;
  confidence: ConfidenceCategory;
  observedAt: string;
  investigationId: string;
}

export interface GraphNodeData {
  id: string;
  label: string;
  nodeType: GraphNodeType;
  addressOrUrl: string;
  chainId: number | null;
  explorerUrl: string | null;
  verified: boolean;
  isPrimaryTarget?: boolean;
}

export interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  relationshipType: GraphEdgeType;
  evidenceId: string;
  sourceReference: string | null;
  confidence: ConfidenceCategory;
  observedAt: string;
  inferred: boolean;
}

export interface ConnectionGraphPayload {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  truncated: boolean;
}

export interface ContractInspectionResult {
  address: string;
  chainId: number;
  isContract: boolean;
  name: string | null;
  symbol: string | null;
  decimals: number | null;
  totalSupplyRaw: string | null;
  totalSupplyFormatted: string | null;
  ownerAddress: string | null;
  mintAuthority?: string | null;
  freezeAuthority?: string | null;
  tokenProgram?: "spl_token" | "token_2022" | "bpf_program" | "system_account" | null;
  isMutableMetadata?: boolean | null;
  metadataUri?: string | null;
  dexId?: string | null;
  dexPairUrl?: string | null;
  dexLiquidityUsd?: number | null;
  dexMarketCapUsd?: number | null;
  dexVolume24hUsd?: number | null;
  bytecodeSizeBytes: number;
  bytecodeHash: string | null;
  normalizedRuntimeHash: string | null;
  proxyType: "none" | "spl_mint" | "token_2022_mint" | "bpf_upgradeable" | "unknown";
  implementationAddress: string | null;
  creationTxHash: string | null;
  creationBlockNumber: number | null;
  creationTimestamp: string | null;
  creatorAddress: string | null;
  deploymentFactoryAddress: string | null;
  verifiedSource: boolean | null;
  contractName: string | null;
  compilerVersion: string | null;
}

export interface FundingHop {
  hop: 1 | 2;
  from: string;
  to: string;
  valueLamports: string;
  valueSolFormatted: string;
  txHash: string;
  blockNumber: number;
  timestamp: string | null;
  classification: "eoa_or_unknown" | "contract_or_service" | "high_volume_relayer";
}

export type HolderClassification =
  | "burn_address"
  | "bonding_curve"
  | "liquidity_pool"
  | "locker_or_vesting"
  | "program_account"
  | "wallet_or_unknown";

export interface HolderEntry {
  address: string;
  balanceRaw: string;
  sharePercent: number | null;
  classification: HolderClassification;
  label: string | null;
}
