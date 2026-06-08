"use client";

import { useEffect, useState } from "react";
import WalletConnect from "./WalletConnect";
import BalanceCard from "./BalanceCard";
import TransactionResult from "./TransactionResult";
import { createPaymentTransaction, submitSignedTransaction } from "@/lib/stellar";
import { signTransactionXdr } from "@/lib/freighter";
import { buildVoteMemo, isMemberVoter } from "@/lib/voting";
import { getMembers, getProposals, saveCachedVote } from "@/lib/storage";
import type { Proposal, TransactionResult as TxResult, VoteChoice } from "@/lib/types";

export default function VoteForm() {
  const [wallet, setWallet] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [proposalId, setProposalId] = useState("");
  const [choice, setChoice] = useState<VoteChoice>("YES");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TxResult | null>(null);

  useEffect(() => {
    const saved = getProposals();
    setProposals(saved);
    setProposalId(saved[0]?.id || "");
  }, []);

  const proposal = proposals.find((item) => item.id === proposalId);
  const members = typeof window !== "undefined" ? getMembers() : [];
  const allowed = wallet ? isMemberVoter(wallet, members) : false;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!wallet || !proposal) return;
    if (!allowed) {
      setResult({ hash: "", status: "error", message: "Connected wallet is not in the member allowlist." });
      return;
    }
    setBusy(true);
    setResult({ hash: "", status: "pending", message: "Building vote transaction..." });
    try {
      const memo = buildVoteMemo({ proposalId: proposal.id, choice });
      const xdr = await createPaymentTransaction({
        sourcePublicKey: wallet,
        destinationPublicKey: proposal.proposalWallet,
        amount: "0.00001",
        memoText: memo,
      });
      setResult({ hash: "", status: "pending", message: "Waiting for Freighter signature..." });
      const signed = await signTransactionXdr(xdr);
      setResult({ hash: "", status: "pending", message: "Submitting to Horizon testnet..." });
      const hash = await submitSignedTransaction(signed);
      const now = new Date().toISOString();
      saveCachedVote({
        id: hash,
        proposalId: proposal.id,
        voterPublicKey: wallet,
        sourceAccount: wallet,
        choice,
        memo,
        transactionHash: hash,
        createdAt: now,
        ledgerTime: now,
      });
      setResult({ hash, status: "success", message: "Vote submitted on Stellar testnet." });
    } catch (error) {
      setResult({
        hash: "",
        status: "error",
        message: error instanceof Error ? error.message : "Vote transaction failed.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <WalletConnect onConnect={setWallet} />
      {wallet && <BalanceCard publicKey={wallet} />}
      <form onSubmit={submit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Cast a proof-of-vote</h2>
        {proposals.length === 0 ? (
          <p className="text-sm text-slate-500">Create a proposal first.</p>
        ) : (
          <>
            <select className="w-full rounded-md border border-slate-300 px-3 py-2" value={proposalId} onChange={(e) => setProposalId(e.target.value)}>
              {proposals.map((proposal) => <option key={proposal.id} value={proposal.id}>{proposal.title}</option>)}
            </select>
            <div className="grid gap-2 sm:grid-cols-3">
              {(["YES", "NO", "ABSTAIN"] as VoteChoice[]).map((item) => (
                <label key={item} className={`rounded-md border px-3 py-3 text-center text-sm font-semibold ${choice === item ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-300 bg-white"}`}>
                  <input type="radio" name="choice" className="sr-only" checked={choice === item} onChange={() => setChoice(item)} />
                  {item}
                </label>
              ))}
            </div>
            {wallet && !allowed && <p className="text-sm text-rose-700">This wallet is not a group member. The app will reject it from the tally.</p>}
            <button disabled={busy || !wallet} className="focus-ring rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400">
              {busy ? "Submitting..." : "Submit vote transaction"}
            </button>
          </>
        )}
        <TransactionResult result={result} />
      </form>
    </div>
  );
}
