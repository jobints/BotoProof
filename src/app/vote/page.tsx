import VoteForm from "@/components/VoteForm";

export default function VotePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Vote</h1>
        <p className="mt-2 text-slate-600">Connect Freighter and submit a Stellar testnet payment with a BotoProof memo.</p>
      </div>
      <VoteForm />
    </div>
  );
}
