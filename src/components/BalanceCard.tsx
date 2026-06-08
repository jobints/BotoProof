"use client";

import { useEffect, useState } from "react";
import { getAccountBalances } from "@/lib/stellar";

export default function BalanceCard({ publicKey }: { publicKey: string }) {
  const [balance, setBalance] = useState("0");
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    if (!publicKey) return;
    setState("loading");
    getAccountBalances(publicKey)
      .then((balances) => {
        setBalance(balances.find((item) => item.asset === "XLM")?.balance || "0");
        setState("idle");
      })
      .catch(() => setState("error"));
  }, [publicKey]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">Connected XLM balance</p>
      <p className="mt-1 text-2xl font-bold text-slate-950">
        {state === "loading" ? "Loading..." : `${Number(balance).toLocaleString()} XLM`}
      </p>
      {state === "error" && (
        <p className="mt-2 text-sm text-rose-700">Could not load balance. Fund the testnet account and retry.</p>
      )}
    </div>
  );
}
