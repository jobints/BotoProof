"use client";

import { useState } from "react";
import InfoCard from "@/components/InfoCard";
import { clearDemoData, loadDemoData } from "@/lib/storage";
import { isValidPublicKey } from "@/lib/stellar";

export default function DemoPage() {
  const [treasuryWallet, setTreasuryWallet] = useState("");
  const [message, setMessage] = useState("");

  function loadDemo() {
    if (treasuryWallet && !isValidPublicKey(treasuryWallet)) {
      setMessage("Paste a valid Stellar testnet public key, or leave it blank to use the placeholder.");
      return;
    }
    loadDemoData(treasuryWallet || undefined);
    setMessage("Classroom election demo loaded.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Demo and judging pitch</h1>
        <p className="mt-2 text-slate-600">Built with Stellar testnet payments and public transaction history, BotoProof turns informal elections into transparent, tamper-proof election records.</p>
      </div>
      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Load classroom election demo</h2>
        <input className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm" placeholder="Optional treasury public key" value={treasuryWallet} onChange={(e) => setTreasuryWallet(e.target.value.trim())} />
        <div className="flex flex-wrap gap-2">
          <button onClick={loadDemo} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Load classroom election demo</button>
          <button onClick={() => { clearDemoData(); setMessage("Demo data cleared."); }} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100">Clear demo data</button>
        </div>
        {message && <p className="text-sm text-slate-600">{message}</p>}
      </section>
      <InfoCard title="Demo story">
        A school class has 30 students. They need to elect a class president. The adviser creates an election. Students vote with Freighter. One student changes their vote before the deadline. BotoProof counts only the latest valid vote per wallet and shows older votes as superseded.
      </InfoCard>
      <InfoCard title="Judge flow">
        Create or load an organization, add Freighter testnet wallets as voters, create the class president election, vote YES/NO/ABSTAIN, open results, then inspect the Stellar Expert links in the audit ledger.
      </InfoCard>
    </div>
  );
}
