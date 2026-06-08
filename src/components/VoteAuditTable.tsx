import { formatDateTime, shortHash } from "@/lib/format";
import { getStellarExpertTxUrl, shortenAddress } from "@/lib/stellar";
import type { CountedVote } from "@/lib/types";
import StatusBadge from "./StatusBadge";

export default function VoteAuditTable({ records }: { records: CountedVote[] }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Audit ledger</h2>
      {records.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No vote transactions found yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Voter</th>
                <th className="px-3 py-2">Choice</th>
                <th className="px-3 py-2">Timestamp</th>
                <th className="px-3 py-2">Transaction</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((vote) => (
                <tr key={vote.id} className="border-b border-slate-100">
                  <td className="px-3 py-3"><p className="font-medium">{vote.voterName}</p><p className="font-mono text-xs text-slate-500">{shortenAddress(vote.voterPublicKey)}</p></td>
                  <td className="px-3 py-3">{vote.choice || "Invalid"}</td>
                  <td className="px-3 py-3">{formatDateTime(vote.ledgerTime)}</td>
                  <td className="px-3 py-3"><a className="font-mono text-blue-700 underline" href={getStellarExpertTxUrl(vote.transactionHash)} target="_blank" rel="noreferrer">{shortHash(vote.transactionHash)}</a></td>
                  <td className="px-3 py-3"><StatusBadge status={vote.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
