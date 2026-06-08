import { getNetworkPassphrase } from "./stellar";

type FreighterResult<T> = T | { error?: string } | { signedTxXdr?: string };

async function withTimeout<T>(promise: Promise<T>, fallbackMessage: string) {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(fallbackMessage)), 4000),
    ),
  ]);
}

export async function isFreighterInstalled() {
  try {
    const freighter = await import("@stellar/freighter-api");
    if ("isConnected" in freighter) {
      const result = await withTimeout(
        freighter.isConnected(),
        "Freighter did not respond.",
      );
      return Boolean(
        typeof result === "object" && result !== null && "isConnected" in result
          ? result.isConnected
          : result,
      );
    }
    return false;
  } catch {
    return false;
  }
}

export async function connectWallet() {
  const publicKey = await getPublicKey();
  return publicKey;
}

export async function getPublicKey() {
  const freighter = await import("@stellar/freighter-api");
  const result = (await withTimeout(
    freighter.getAddress(),
    "Freighter address request timed out.",
  )) as FreighterResult<{ address?: string; error?: string }>;

  if (typeof result === "object" && result !== null && "error" in result) {
    throw new Error(result.error || "Freighter rejected the request.");
  }
  if (typeof result === "object" && result !== null && "address" in result) {
    if (!result.address) throw new Error("No Freighter address returned.");
    return result.address;
  }
  if (typeof result === "string") return result;
  throw new Error("Unexpected Freighter address response.");
}

export async function signTransactionXdr(xdr: string) {
  const freighter = await import("@stellar/freighter-api");
  const result = (await withTimeout(
    freighter.signTransaction(xdr, {
      networkPassphrase: getNetworkPassphrase(),
    }),
    "Freighter signing timed out.",
  )) as FreighterResult<string>;

  if (typeof result === "string") return result;
  if (typeof result === "object" && result !== null) {
    if ("error" in result && result.error) throw new Error(result.error);
    if ("signedTxXdr" in result && result.signedTxXdr) {
      return result.signedTxXdr;
    }
  }
  throw new Error("Unexpected Freighter signing response.");
}
