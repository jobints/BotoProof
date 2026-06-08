"use client";

import Link from "next/link";
import { deleteProposal } from "@/lib/storage";
import { formatDateTime } from "@/lib/format";
import { getStellarExpertAccountUrl, shortenAddress } from "@/lib/stellar";
import type { Proposal } from "@/lib/types";
import StatusBadge from "./StatusBadge";

export default function ProposalCard({ proposal }: { proposal: Proposal }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">{proposal.title}</h3>
          <p className="mt-1 text-sm text-slate-600">{proposal.description}</p>
        </div>
        <StatusBadge status={proposal.status} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-slate-500">Deadline</dt><dd>{formatDateTime(proposal.deadline)}</dd></div>
        <div><dt className="text-slate-500">Threshold</dt><dd>{proposal.approvalThreshold}% YES among counted votes</dd></div>
        {proposal.requestedAmount && <div><dt className="text-slate-500">Details</dt><dd>{proposal.requestedAmount}</dd></div>}
        <div><dt className="text-slate-500">Election wallet</dt><dd><a className="font-mono text-blue-700 underline" href={getStellarExpertAccountUrl(proposal.proposalWallet)} target="_blank" rel="noreferrer">{shortenAddress(proposal.proposalWallet)}</a></dd></div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/vote" className="rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700">Vote</Link>
        <Link href="/results" className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-100">Results</Link>
        <button onClick={() => deleteProposal(proposal.id)} className="rounded-md border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
      </div>
    </article>
  );
}
