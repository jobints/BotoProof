import {
  Asset,
  BASE_FEE,
  Horizon,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import type { RawVote } from "./types";
import { parseVoteMemo } from "./voting";

export function getNetworkPassphrase() {
  return Networks.TESTNET;
}

export function getServer() {
  return new Horizon.Server(
    process.env.NEXT_PUBLIC_STELLAR_HORIZON_URL ||
      "https://horizon-testnet.stellar.org",
  );
}

export function isValidPublicKey(publicKey: string) {
  try {
    return Keypair.fromPublicKey(publicKey).publicKey() === publicKey;
  } catch {
    return false;
  }
}

export function shortenAddress(publicKey: string) {
  if (!publicKey) return "";
  return `${publicKey.slice(0, 6)}...${publicKey.slice(-6)}`;
}

export function stroopsToXlm(stroops: string | number) {
  return (Number(stroops) / 10_000_000).toString();
}

export function xlmToStroops(xlm: string | number) {
  return Math.round(Number(xlm) * 10_000_000).toString();
}

export async function getAccountBalances(publicKey: string) {
  const account = await getServer().loadAccount(publicKey);
  return account.balances.map((balance) => ({
    asset:
      balance.asset_type === "native"
        ? "XLM"
        : "asset_code" in balance
          ? balance.asset_code
          : balance.asset_type,
    balance: balance.balance,
  }));
}

export async function createPaymentTransaction({
  sourcePublicKey,
  destinationPublicKey,
  amount,
  memoText,
}: {
  sourcePublicKey: string;
  destinationPublicKey: string;
  amount: string;
  memoText: string;
}) {
  const server = getServer();
  const account = await server.loadAccount(sourcePublicKey);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: getNetworkPassphrase(),
  })
    .addMemo(Memo.text(memoText))
    .addOperation(
      Operation.payment({
        destination: destinationPublicKey,
        asset: Asset.native(),
        amount,
      }),
    )
    .setTimeout(60)
    .build();

  return tx.toXDR();
}

export async function submitSignedTransaction(signedXdr: string) {
  const tx = TransactionBuilder.fromXDR(signedXdr, getNetworkPassphrase());
  const result = await getServer().submitTransaction(tx);
  return result.hash;
}

export async function getAccountTransactions(publicKey: string) {
  return getServer()
    .transactions()
    .forAccount(publicKey)
    .order("desc")
    .limit(200)
    .call();
}

export async function getAccountPayments(publicKey: string) {
  return getServer()
    .payments()
    .forAccount(publicKey)
    .order("desc")
    .limit(200)
    .call();
}

export async function getVoteTransactionsForProposal({
  proposalWallet,
  proposalId,
}: {
  proposalWallet: string;
  proposalId: string;
}): Promise<RawVote[]> {
  if (!isValidPublicKey(proposalWallet)) return [];
  const response = await getAccountTransactions(proposalWallet);

  return response.records.map((tx) => {
    const memo = typeof tx.memo === "string" ? tx.memo : "";
    const parsed = parseVoteMemo(memo);
    return {
      id: tx.id,
      proposalId: parsed?.proposalId || proposalId,
      voterPublicKey: tx.source_account,
      sourceAccount: tx.source_account,
      choice: parsed?.choice || null,
      memo,
      transactionHash: tx.hash,
      createdAt: tx.created_at,
      ledgerTime: tx.created_at,
    };
  });
}

export function getStellarExpertTxUrl(hash: string) {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}

export function getStellarExpertAccountUrl(publicKey: string) {
  return `https://stellar.expert/explorer/testnet/account/${publicKey}`;
}
