import type { Group, Member, Proposal, RawVote } from "./types";

const keys = {
  group: "botoproof.group",
  members: "botoproof.members",
  proposals: "botoproof.proposals",
  votes: "botoproof.cachedVotes",
};

const placeholderWallet =
  "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const value = window.localStorage.getItem(key);
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("botoproof-storage"));
}

export function getGroup() {
  return readJson<Group | null>(keys.group, null);
}

export function saveGroup(group: Group) {
  writeJson(keys.group, group);
}

export function getMembers() {
  return readJson<Member[]>(keys.members, []);
}

export function saveMember(member: Member) {
  const members = getMembers();
  const next = [
    ...members.filter((item) => item.publicKey !== member.publicKey),
    member,
  ];
  writeJson(keys.members, next);
}

export function deleteMember(memberId: string) {
  writeJson(
    keys.members,
    getMembers().filter((member) => member.id !== memberId),
  );
}

export function getProposals() {
  return readJson<Proposal[]>(keys.proposals, []);
}

export function saveProposal(proposal: Proposal) {
  const proposals = getProposals();
  const next = [
    ...proposals.filter((item) => item.id !== proposal.id),
    proposal,
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  writeJson(keys.proposals, next);
}

export function deleteProposal(proposalId: string) {
  writeJson(
    keys.proposals,
    getProposals().filter((proposal) => proposal.id !== proposalId),
  );
}

export function getCachedVotes() {
  return readJson<RawVote[]>(keys.votes, []);
}

export function saveCachedVote(vote: RawVote) {
  const votes = getCachedVotes();
  const next = [
    vote,
    ...votes.filter((item) => item.transactionHash !== vote.transactionHash),
  ];
  writeJson(keys.votes, next);
}

export function clearDemoData() {
  if (typeof window === "undefined") return;
  Object.values(keys).forEach((key) => window.localStorage.removeItem(key));
  window.dispatchEvent(new Event("botoproof-storage"));
}

export function loadDemoData(treasuryWallet = placeholderWallet) {
  const createdAt = new Date().toISOString();
  const group: Group = {
    id: "plp-tech-guild",
    name: "PLP Tech Guild",
    description:
      "A student organization using Stellar testnet transactions to approve spending records.",
    treasuryWallet,
    createdAt,
  };
  const memberWallets = [
    "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF",
    "GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBP4",
    "GCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCD3",
    "GDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDC",
    "GEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEED6",
  ];
  const members: Member[] = [
    ["Angelo", "President"],
    ["Bea", "Treasurer"],
    ["Carlo", "Member"],
    ["Dana", "Member"],
    ["Eli", "Member"],
  ].map(([name, role], index) => ({
    id: `${name.toLowerCase()}-${index}`,
    name,
    role,
    publicKey: memberWallets[index],
    createdAt,
  }));
  const proposal: Proposal = {
    id: "seminar-food",
    title: "Spend 1,000 XLM testnet on seminar food",
    description:
      "Should the org approve testnet treasury spending for seminar food?",
    proposalWallet: treasuryWallet,
    deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    requestedAmount: "1000",
    recipientWallet: placeholderWallet,
    purpose: "Food and drinks for the student seminar.",
    approvalThreshold: 60,
    status: "Open",
    createdAt,
  };

  writeJson(keys.group, group);
  writeJson(keys.members, members);
  writeJson(keys.proposals, [proposal]);
  writeJson(keys.votes, []);
}
