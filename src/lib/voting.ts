import type {
  CountedVote,
  Member,
  Proposal,
  ProposalStatus,
  RawVote,
  VoteAuditStatus,
  VoteChoice,
  VoteTally,
} from "./types";

const longChoices: VoteChoice[] = ["YES", "NO", "ABSTAIN"];
const shortChoices: Record<string, VoteChoice> = { Y: "YES", N: "NO", A: "ABSTAIN" };

export function buildVoteMemo({
  proposalId,
  choice,
}: {
  proposalId: string;
  choice: VoteChoice;
}) {
  const memo = `BOTO:${proposalId}:${choice}`;
  if (memo.length <= 28) return memo;
  return `BP:${proposalId.slice(0, 12)}:${choice[0]}`;
}

export function parseVoteMemo(memo: string) {
  const parts = memo.trim().split(":");
  if (parts.length !== 3) return null;
  if (parts[0] === "BOTO" && isValidVoteChoice(parts[2])) {
    return { proposalId: parts[1], choice: parts[2] as VoteChoice };
  }
  if (parts[0] === "BP" && shortChoices[parts[2]]) {
    return { proposalId: parts[1], choice: shortChoices[parts[2]] };
  }
  return null;
}

export function isValidVoteChoice(choice: string): choice is VoteChoice {
  return longChoices.includes(choice as VoteChoice);
}

export function isMemberVoter(publicKey: string, members: Member[]) {
  return members.some(
    (member) => member.publicKey.toUpperCase() === publicKey.toUpperCase(),
  );
}

export function sortVotesByTimestamp<T extends { ledgerTime: string }>(votes: T[]) {
  return [...votes].sort(
    (a, b) =>
      new Date(a.ledgerTime).getTime() - new Date(b.ledgerTime).getTime(),
  );
}

export function getVoteStatus({
  vote,
  latestVoteByWallet,
  members,
  proposal,
}: {
  vote: RawVote;
  latestVoteByWallet: Map<string, RawVote>;
  members: Member[];
  proposal: Proposal;
}): VoteAuditStatus {
  const parsed = parseVoteMemo(vote.memo);
  if (!parsed || parsed.proposalId !== proposal.id || !vote.choice) {
    return "Ignored, invalid memo";
  }
  if (!isMemberVoter(vote.voterPublicKey, members)) {
    return "Rejected, non-member";
  }
  if (new Date(vote.ledgerTime).getTime() > new Date(proposal.deadline).getTime()) {
    return "Late, after deadline";
  }
  const latest = latestVoteByWallet.get(vote.voterPublicKey.toUpperCase());
  if (latest?.transactionHash !== vote.transactionHash) return "Superseded";
  return "Counted";
}

export function countVotes({
  rawVotes,
  members,
  proposal,
}: {
  rawVotes: RawVote[];
  members: Member[];
  proposal: Proposal;
}) {
  const proposalIds = new Set([proposal.id, proposal.id.slice(0, 12)]);
  const relevant = rawVotes.filter((vote) => {
    const parsed = parseVoteMemo(vote.memo);
    return parsed ? proposalIds.has(parsed.proposalId) : true;
  });

  const validBeforeDeadline = sortVotesByTimestamp(
    relevant.filter((vote) => {
      const parsed = parseVoteMemo(vote.memo);
      return (
        parsed &&
        proposalIds.has(parsed.proposalId) &&
        vote.choice &&
        isMemberVoter(vote.voterPublicKey, members) &&
        new Date(vote.ledgerTime).getTime() <=
          new Date(proposal.deadline).getTime()
      );
    }),
  );

  const latestVoteByWallet = new Map<string, RawVote>();
  for (const vote of validBeforeDeadline) {
    latestVoteByWallet.set(vote.voterPublicKey.toUpperCase(), vote);
  }

  const records: CountedVote[] = sortVotesByTimestamp(relevant).map((vote) => {
    const member = members.find(
      (item) => item.publicKey.toUpperCase() === vote.voterPublicKey.toUpperCase(),
    );
    return {
      id: vote.id,
      proposalId: proposal.id,
      voterPublicKey: vote.voterPublicKey,
      voterName: member?.name || "Unknown wallet",
      choice: vote.choice,
      transactionHash: vote.transactionHash,
      ledgerTime: vote.ledgerTime,
      status: getVoteStatus({ vote, latestVoteByWallet, members, proposal }),
      memo: vote.memo,
    };
  });

  const tally: VoteTally = {
    yes: records.filter((vote) => vote.status === "Counted" && vote.choice === "YES")
      .length,
    no: records.filter((vote) => vote.status === "Counted" && vote.choice === "NO")
      .length,
    abstain: records.filter(
      (vote) => vote.status === "Counted" && vote.choice === "ABSTAIN",
    ).length,
    counted: records.filter((vote) => vote.status === "Counted").length,
    superseded: records.filter((vote) => vote.status === "Superseded").length,
    rejected: records.filter((vote) => vote.status === "Rejected, non-member").length,
    late: records.filter((vote) => vote.status === "Late, after deadline").length,
    ignored: records.filter((vote) => vote.status === "Ignored, invalid memo").length,
    turnoutPercent: 0,
    proposalStatus: "Open",
  };
  tally.turnoutPercent = calculateTurnout({ countedVotes: tally.counted, members });
  tally.proposalStatus = calculateProposalStatus({
    tally,
    proposal,
    now: new Date(),
  });

  return { tally, records };
}

export function calculateTurnout({
  countedVotes,
  members,
}: {
  countedVotes: number;
  members: Member[];
}) {
  if (members.length === 0) return 0;
  return (countedVotes / members.length) * 100;
}

export function calculateProposalStatus({
  tally,
  proposal,
  now,
}: {
  tally: Pick<VoteTally, "yes" | "no" | "counted">;
  proposal: Proposal;
  now: Date;
}): ProposalStatus {
  if (now.getTime() <= new Date(proposal.deadline).getTime()) return "Open";
  if (tally.counted === 0) return "Expired";
  const yesPercent = (tally.yes / tally.counted) * 100;
  return yesPercent >= proposal.approvalThreshold ? "Passed" : "Failed";
}
