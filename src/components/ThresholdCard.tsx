import type { Proposal, VoteTally } from "@/lib/types";

export default function ThresholdCard({
  proposal,
  tally,
}: {
  proposal: Proposal;
  tally: VoteTally;
}) {
  const yesPercent = tally.counted ? Math.round((tally.yes / tally.counted) * 100) : 0;
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Approval threshold</h2>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full bg-blue-600" style={{ width: `${Math.min(yesPercent, 100)}%` }} />
      </div>
      <p className="mt-3 text-sm text-slate-600">
        {yesPercent}% YES among counted votes. This proposal needs {proposal.approvalThreshold}% to pass after the deadline.
      </p>
    </section>
  );
}
