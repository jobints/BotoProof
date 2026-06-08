import Link from "next/link";
import InfoCard from "@/components/InfoCard";

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="grid gap-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-[1.4fr_0.6fr] md:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Stellar testnet proof-of-vote</p>
          <h1 className="mt-3 text-4xl font-bold text-slate-950 sm:text-5xl">BotoProof</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            BotoProof helps schools, barangays, and small organizations run transparent elections on the Stellar testnet — every vote is recorded on-chain with a public audit trail.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700" href="/group">Create organization</Link>
            <Link className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100" href="/demo">Demo script</Link>
          </div>
        </div>
        <div className="rounded-lg bg-slate-950 p-5 text-white">
          <p className="text-sm text-blue-200">Testnet warning</p>
          <p className="mt-3 text-2xl font-bold">No mainnet. No secret keys. No real elections.</p>
          <p className="mt-3 text-sm leading-6 text-slate-300">Built for classroom elections, barangay officer voting, student council picks, and transparent community decision records.</p>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <InfoCard title="Problem">
          School and barangay elections often rely on paper ballots, chat polls, or a show of hands — easy to dispute and impossible to audit. BotoProof gives your organization a clear election page with vote totals, voter wallets, timestamps, and on-chain transaction proof.
        </InfoCard>
        <InfoCard title="Solution">
          Voters cast YES, NO, or ABSTAIN by signing a tiny Stellar testnet transaction with a memo. The app reads transactions and counts the latest valid vote per wallet — one person, one vote, fully auditable.
        </InfoCard>
        <InfoCard title="Track">
          Closest workshop track: Financial Inclusion & Everyday Payments — framed around transparent, tamper-proof community elections and organizational governance.
        </InfoCard>
      </div>
    </div>
  );
}
