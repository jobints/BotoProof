"use client";

import { useState } from "react";
import { isValidPublicKey } from "@/lib/stellar";
import { saveMember } from "@/lib/storage";

export default function MemberForm() {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [message, setMessage] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidPublicKey(publicKey)) {
      setMessage("Enter a valid Stellar public key.");
      return;
    }
    saveMember({
      id: crypto.randomUUID(),
      name,
      role,
      publicKey,
      createdAt: new Date().toISOString(),
    });
    setName("");
    setRole("");
    setPublicKey("");
    setMessage("Member saved.");
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Add member</h2>
      <input className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Member name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} required />
      <input className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm" placeholder="Wallet public key" value={publicKey} onChange={(e) => setPublicKey(e.target.value.trim())} required />
      <button className="focus-ring rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">Add member</button>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </form>
  );
}
