import type { Participant, ParticipantGoal } from "@/types/participant";
import {
  computeScoreBreakdown,
  pctDelta,
  type ScoreBreakdown,
} from "@/algorithms/score";

export type PrimaryDelta = {
  value: number;
  pct: number;
  favorable: boolean;
};

export type RankedEntry = {
  participant: Participant;
  score: number;
  breakdown: ScoreBreakdown;
  delta: PrimaryDelta;
};

const PRIMARY_METRIC: Record<ParticipantGoal, "bodyFatPercent" | "skeletalMusclePercent"> = {
  LOSE_WEIGHT: "bodyFatPercent",
  GAIN_MASS: "skeletalMusclePercent",
};

export function primaryMetricDelta(p: Participant): PrimaryDelta | null {
  if (!p.after) return null;
  const key = PRIMARY_METRIC[p.goal];
  const before = p.before[key];
  const after = p.after[key];
  const value = after - before;
  const pct = before === 0 ? 0 : pctDelta(before, after);
  const favorable = p.goal === "LOSE_WEIGHT" ? value < 0 : value > 0;
  return { value, pct, favorable };
}

export function rankParticipants(list: Participant[]): RankedEntry[] {
  const entries: RankedEntry[] = [];
  for (const p of list) {
    const breakdown = computeScoreBreakdown(p);
    const delta = primaryMetricDelta(p);
    if (!breakdown || !delta) continue;
    entries.push({ participant: p, score: breakdown.final, breakdown, delta });
  }
  entries.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.participant.name.localeCompare(b.participant.name);
  });
  return entries;
}

export function partialWinner(list: Participant[]): RankedEntry | null {
  const ranked = rankParticipants(list);
  return ranked[0] ?? null;
}

export function bestEvolution(list: Participant[]): RankedEntry | null {
  const ranked = rankParticipants(list).filter((e) => e.delta.favorable);
  if (ranked.length === 0) return null;
  return ranked.reduce((best, cur) =>
    Math.abs(cur.delta.pct) > Math.abs(best.delta.pct) ? cur : best,
  );
}
