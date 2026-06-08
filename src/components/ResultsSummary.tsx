import type { Member, VoteTally } from "@/lib/types";
import { formatPercent } from "@/lib/format";
import StatusBadge from "./StatusBadge";

export default function ResultsSummary({
  tally,
  members,
  threshold,
}: {
  tally: VoteTally;
  members: Member[];
  threshold: number;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Final tally</h2>
        <StatusBadge status={tally.proposalStatus} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-md bg-emerald-50 p-4"><p className="text-sm text-emerald-700">YES</p><p className="text-3xl font-bold">{tally.yes}</p></div>
        <div className="rounded-md bg-rose-50 p-4"><p className="text-sm text-rose-700">NO</p><p className="text-3xl font-bold">{tally.no}</p></div>
        <div className="rounded-md bg-amber-50 p-4"><p className="text-sm text-amber-700">ABSTAIN</p><p className="text-3xl font-bold">{tally.abstain}</p></div>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
        <div><dt className="text-slate-500">Eligible members</dt><dd className="font-semibold">{members.length}</dd></div>
        <div><dt className="text-slate-500">Counted votes</dt><dd className="font-semibold">{tally.counted}</dd></div>
        <div><dt className="text-slate-500">Turnout</dt><dd className="font-semibold">{formatPercent(tally.turnoutPercent)}</dd></div>
        <div><dt className="text-slate-500">Approval threshold</dt><dd className="font-semibold">{threshold}%</dd></div>
      </dl>
    </section>
  );
}
