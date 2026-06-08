"use client";

import { useEffect, useMemo, useState } from "react";
import ResultsSummary from "@/components/ResultsSummary";
import ThresholdCard from "@/components/ThresholdCard";
import VoteAuditTable from "@/components/VoteAuditTable";
import WalletConnect from "@/components/WalletConnect";
import TransactionResult from "@/components/TransactionResult";
import { signTransactionXdr } from "@/lib/freighter";
import { createPaymentTransaction, getVoteTransactionsForProposal, submitSignedTransaction } from "@/lib/stellar";
import { getCachedVotes, getMembers, getProposals, saveProposal } from "@/lib/storage";
import { countVotes } from "@/lib/voting";
import type { Proposal, RawVote, TransactionResult as TxResult } from "@/lib/types";

export default function ResultsPage() {
  const [wallet, setWallet] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [proposalId, setProposalId] = useState("");
  const [chainVotes, setChainVotes] = useState<RawVote[]>([]);
  const [loading, setLoading] = useState(false);
  const [txResult, setTxResult] = useState<TxResult | null>(null);

  useEffect(() => {
    const saved = getProposals();
    setProposals(saved);
    setProposalId(saved[0]?.id || "");
  }, []);

  const proposal = proposals.find((item) => item.id === proposalId);
  const members = typeof window !== "undefined" ? getMembers() : [];

  async function refreshVotes() {
    if (!proposal) return;
    setLoading(true);
    try {
      setChainVotes(await getVoteTransactionsForProposal({ proposalWallet: proposal.proposalWallet, proposalId: proposal.id }));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshVotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proposalId]);

  const rawVotes = useMemo(() => {
    const map = new Map<string, RawVote>();
    [...getCachedVotes(), ...chainVotes].forEach((vote) => map.set(vote.transactionHash, vote));
    return Array.from(map.values());
  }, [chainVotes]);

  const counted = proposal
    ? countVotes({ rawVotes, members, proposal })
    : null;

  async function sendTreasuryPayment() {
    if (!proposal || !wallet) return;
    setTxResult({ hash: "", status: "pending", message: "Building treasury payment..." });
    try {
      const xdr = await createPaymentTransaction({
        sourcePublicKey: wallet,
        destinationPublicKey: proposal.recipientWallet,
        amount: proposal.requestedAmount,
        memoText: `BotoProof ${proposal.id}`,
      });
      const signed = await signTransactionXdr(xdr);
      const hash = await submitSignedTransaction(signed);
      const updated = { ...proposal, treasuryPaymentHash: hash };
      saveProposal(updated);
      setProposals(getProposals());
      setTxResult({ hash, status: "success", message: "Election result recorded on testnet." });
    } catch (error) {
      setTxResult({ hash: "", status: "error", message: error instanceof Error ? error.message : "Treasury payment failed." });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Results</h1>
        <p className="mt-2 text-slate-600">Fetch vote transactions, apply the one-final-vote-per-wallet rule, and show the public record.</p>
      </div>
      {proposals.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-500">Create a proposal first.</p>
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <select className="rounded-md border border-slate-300 px-3 py-2" value={proposalId} onChange={(e) => setProposalId(e.target.value)}>
              {proposals.map((proposal) => <option key={proposal.id} value={proposal.id}>{proposal.title}</option>)}
            </select>
            <button onClick={refreshVotes} className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">{loading ? "Fetching..." : "Fetch Horizon votes"}</button>
          </div>
          {proposal && counted && (
            <>
              <ResultsSummary tally={counted.tally} members={members} threshold={proposal.approvalThreshold} />
              <ThresholdCard proposal={proposal} tally={counted.tally} />
              {counted.tally.proposalStatus === "Passed" && (
                <section className="space-y-4 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
                  <h2 className="text-lg font-semibold text-emerald-950">Election approved — Result recorded</h2>
                  <p className="text-sm text-emerald-900">Result recipient: <span className="font-mono">{proposal.recipientWallet || "None specified"}</span></p>
                  <p className="text-sm text-emerald-900">Details: {proposal.requestedAmount || "N/A"}</p>
                  <p className="text-sm text-emerald-900">Position: {proposal.purpose}</p>
                  <WalletConnect onConnect={setWallet} />
                  <button onClick={sendTreasuryPayment} disabled={!wallet} className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:bg-slate-400">Record election result on-chain</button>
                  <TransactionResult result={txResult} />
                </section>
              )}
              <VoteAuditTable records={counted.records} />
            </>
          )}
        </>
      )}
    </div>
  );
}
