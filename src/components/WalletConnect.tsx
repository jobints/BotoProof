"use client";

import { useEffect, useState } from "react";
import { connectWallet } from "@/lib/freighter";
import { shortenAddress } from "@/lib/stellar";
import CopyButton from "./CopyButton";

export default function WalletConnect({
  onConnect,
}: {
  onConnect?: (publicKey: string) => void;
}) {
  const [publicKey, setPublicKey] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem("botoproof.wallet");
    if (saved) {
      setPublicKey(saved);
      onConnect?.(saved);
    }
  }, [onConnect]);

  async function handleConnect() {
    setStatus("Waiting for Freighter...");
    try {
      const key = await connectWallet();
      setPublicKey(key);
      window.localStorage.setItem("botoproof.wallet", key);
      onConnect?.(key);
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to connect Freighter.");
    }
  }

  function disconnect() {
    setPublicKey("");
    window.localStorage.removeItem("botoproof.wallet");
    onConnect?.("");
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-950">Freighter wallet</p>
          <p className="text-xs text-slate-500">Stellar testnet only. No secret keys.</p>
        </div>
        {publicKey ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm">{shortenAddress(publicKey)}</span>
            <CopyButton value={publicKey} />
            <button
              type="button"
              onClick={disconnect}
              className="focus-ring rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleConnect}
            className="focus-ring rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Connect Freighter
          </button>
        )}
      </div>
      {status && <p className="mt-3 text-sm text-amber-700">{status}</p>}
    </div>
  );
}
