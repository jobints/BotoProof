"use client";

import { useEffect, useState } from "react";
import ProposalCard from "@/components/ProposalCard";
import ProposalForm from "@/components/ProposalForm";
import { getProposals } from "@/lib/storage";
import type { Proposal } from "@/lib/types";

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const refresh = () => setProposals(getProposals());

  useEffect(() => {
    refresh();
    window.addEventListener("botoproof-storage", refresh);
    return () => window.removeEventListener("botoproof-storage", refresh);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Proposals</h1>
        <p className="mt-2 text-slate-600">Create an election or position to vote on and choose the wallet that receives vote transactions.</p>
      </div>
      <ProposalForm />
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Saved proposals</h2>
        {proposals.length === 0 ? (
          <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-500">No proposals yet.</p>
        ) : (
          proposals.map((proposal) => <ProposalCard key={proposal.id} proposal={proposal} />)
        )}
      </section>
    </div>
  );
}
