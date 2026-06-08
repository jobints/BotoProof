"use client";

import { useEffect, useState } from "react";
import { deleteMember, getMembers } from "@/lib/storage";
import { getStellarExpertAccountUrl, shortenAddress } from "@/lib/stellar";
import type { Member } from "@/lib/types";
import CopyButton from "./CopyButton";

export default function MemberList() {
  const [members, setMembers] = useState<Member[]>([]);
  const refresh = () => setMembers(getMembers());

  useEffect(() => {
    refresh();
    window.addEventListener("botoproof-storage", refresh);
    return () => window.removeEventListener("botoproof-storage", refresh);
  }, []);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Members</h2>
      {members.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No members yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {members.map((member) => (
            <div key={member.id} className="flex flex-col gap-2 rounded-md border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{member.name} <span className="text-sm text-slate-500">({member.role})</span></p>
                <a href={getStellarExpertAccountUrl(member.publicKey)} target="_blank" rel="noreferrer" className="font-mono text-xs text-blue-700 underline">{shortenAddress(member.publicKey)}</a>
              </div>
              <div className="flex gap-2">
                <CopyButton value={member.publicKey} />
                <button onClick={() => deleteMember(member.id)} className="rounded-md border border-rose-200 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
