"use client";

import { useEffect, useMemo, useState } from "react";
import VoteAuditTable from "@/components/VoteAuditTable";
import { getCachedVotes, getMembers, getProposals } from "@/lib/storage";
import { getVoteTransactionsForProposal } from "@/lib/stellar";
import { countVotes } from "@/lib/voting";
import type { Proposal, RawVote } from "@/lib/types";

export default function AuditPage() {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [chainVotes, setChainVotes] = useState<RawVote[]>([]);
  const members = typeof window !== "undefined" ? getMembers() : [];

  useEffect(() => {
    const first = getProposals()[0] || null;
    setProposal(first);
    if (first) {
      getVoteTransactionsForProposal({ proposalWallet: first.proposalWallet, proposalId: first.id }).then(setChainVotes).catch(() => setChainVotes([]));
    }
  }, []);

  const rawVotes = useMemo(() => {
    const map = new Map<string, RawVote>();
    [...getCachedVotes(), ...chainVotes].forEach((vote) => map.set(vote.transactionHash, vote));
    return Array.from(map.values());
  }, [chainVotes]);

  const records = proposal ? countVotes({ rawVotes, members, proposal }).records : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Public audit ledger</h1>
        <p className="mt-2 text-slate-600">Every vote transaction stays visible, including superseded, late, rejected, and ignored records.</p>
      </div>
      <VoteAuditTable records={records} />
    </div>
  );
}
