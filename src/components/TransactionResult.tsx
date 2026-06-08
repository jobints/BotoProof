import { getStellarExpertTxUrl } from "@/lib/stellar";
import type { TransactionResult as TxResult } from "@/lib/types";

export default function TransactionResult({ result }: { result: TxResult | null }) {
  if (!result) return null;
  return (
    <div
      className={`rounded-lg border p-4 text-sm ${
        result.status === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : result.status === "error"
            ? "border-rose-200 bg-rose-50 text-rose-900"
            : "border-blue-200 bg-blue-50 text-blue-900"
      }`}
    >
      <p className="font-semibold">{result.message}</p>
      {result.hash && (
        <a
          href={getStellarExpertTxUrl(result.hash)}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block underline"
        >
          View transaction on Stellar Expert
        </a>
      )}
    </div>
  );
}
