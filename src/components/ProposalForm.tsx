"use client";

import { useState } from "react";
import { nowLocalInputValue } from "@/lib/format";
import { getGroup, saveProposal } from "@/lib/storage";
import { isValidPublicKey } from "@/lib/stellar";

export default function ProposalForm() {
  const group = typeof window !== "undefined" ? getGroup() : null;
  const [form, setForm] = useState({
    title: "",
    description: "",
    proposalWallet: group?.treasuryWallet || "",
    deadline: nowLocalInputValue(),
    requestedAmount: "",
    recipientWallet: "",
    purpose: "",
    approvalThreshold: 60,
  });
  const [message, setMessage] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidPublicKey(form.proposalWallet) || !isValidPublicKey(form.recipientWallet)) {
      setMessage("Election and recipient wallets must be valid Stellar public keys.");
      return;
    }
    saveProposal({
      id: crypto.randomUUID().slice(0, 12),
      ...form,
      deadline: new Date(form.deadline).toISOString(),
      status: "Open",
      createdAt: new Date().toISOString(),
    });
    setMessage("Election saved.");
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Create election</h2>
      <input className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Election title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
      <textarea className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
      <input className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm" placeholder="Election wallet" value={form.proposalWallet} onChange={(e) => setForm({ ...form, proposalWallet: e.target.value.trim() })} required />
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="datetime-local" className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} required />
        <input className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Additional details (optional)" value={form.requestedAmount} onChange={(e) => setForm({ ...form, requestedAmount: e.target.value })} />
      </div>
      <input className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm" placeholder="Result recipient wallet (optional)" value={form.recipientWallet} onChange={(e) => setForm({ ...form, recipientWallet: e.target.value.trim() })} />
      <input className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Position" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required />
      <label className="block text-sm font-medium">
        Approval threshold: {form.approvalThreshold}%
        <input type="range" min="1" max="100" className="mt-2 w-full" value={form.approvalThreshold} onChange={(e) => setForm({ ...form, approvalThreshold: Number(e.target.value) })} />
      </label>
      <button className="focus-ring rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save election</button>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </form>
  );
}
