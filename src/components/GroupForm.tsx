"use client";

import { useEffect, useState } from "react";
import { saveGroup, getGroup } from "@/lib/storage";
import { isValidPublicKey } from "@/lib/stellar";
import type { Group } from "@/lib/types";

export default function GroupForm() {
  const [group, setGroup] = useState<Group>({
    id: "group",
    name: "",
    description: "",
    treasuryWallet: "",
    createdAt: new Date().toISOString(),
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = getGroup();
    if (saved) setGroup(saved);
  }, []);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidPublicKey(group.treasuryWallet)) {
      setMessage("Enter a valid Stellar public key for the treasury wallet.");
      return;
    }
    saveGroup({ ...group, id: group.id || crypto.randomUUID() });
    setMessage("Group saved locally.");
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Create group</h2>
      <input className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Group name" value={group.name} onChange={(e) => setGroup({ ...group, name: e.target.value })} required />
      <textarea className="w-full rounded-md border border-slate-300 px-3 py-2" placeholder="Description" value={group.description} onChange={(e) => setGroup({ ...group, description: e.target.value })} required />
      <input className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm" placeholder="Treasury wallet public key" value={group.treasuryWallet} onChange={(e) => setGroup({ ...group, treasuryWallet: e.target.value.trim() })} required />
      <button className="focus-ring rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Save group</button>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </form>
  );
}
