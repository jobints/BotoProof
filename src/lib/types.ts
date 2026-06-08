export type VoteChoice = "YES" | "NO" | "ABSTAIN";

export type ProposalStatus = "Open" | "Passed" | "Failed" | "Expired";

export type VoteAuditStatus =
  | "Counted"
  | "Superseded"
  | "Rejected, non-member"
  | "Ignored, invalid memo"
  | "Late, after deadline";

export interface Group {
  id: string;
  name: string;
  description: string;
  treasuryWallet: string;
  createdAt: string;
}

export interface Member {
  id: string;
  name: string;
  publicKey: string;
  role: string;
  createdAt: string;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  proposalWallet: string;
  deadline: string;
  requestedAmount: string;
  recipientWallet: string;
  purpose: string;
  approvalThreshold: number;
  status: ProposalStatus;
  createdAt: string;
  treasuryPaymentHash?: string;
}

export interface RawVote {
  id: string;
  proposalId: string;
  voterPublicKey: string;
  choice: VoteChoice | null;
  memo: string;
  transactionHash: string;
  createdAt: string;
  ledgerTime: string;
  sourceAccount: string;
}

export interface CountedVote {
  id: string;
  proposalId: string;
  voterPublicKey: string;
  voterName: string;
  choice: VoteChoice | null;
  transactionHash: string;
  ledgerTime: string;
  status: VoteAuditStatus;
  memo: string;
}

export interface VoteTally {
  yes: number;
  no: number;
  abstain: number;
  counted: number;
  superseded: number;
  rejected: number;
  late: number;
  ignored: number;
  turnoutPercent: number;
  proposalStatus: ProposalStatus;
}

export interface WalletState {
  publicKey: string;
  isConnected: boolean;
  balance: string;
}

export interface TransactionResult {
  hash: string;
  status: "success" | "error" | "pending";
  message: string;
}

export interface VoteCountResult {
  tally: VoteTally;
  records: CountedVote[];
}
