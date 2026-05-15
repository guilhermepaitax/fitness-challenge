import type {
  BodyAssessment,
  BodyMeasurements,
  Participant,
  ParticipantGoal,
} from "@/types/participant";

export type SubScoreKey = "fatLoss" | "muscleGain" | "measurements" | "health";

export interface ScoreBreakdown {
  fatLoss: number;
  muscleGain: number;
  measurements: number;
  health: number;
  final: number;
}

export const WEIGHTS: Record<ParticipantGoal, Record<SubScoreKey, number>> = {
  LOSE_WEIGHT: { fatLoss: 45, muscleGain: 10, measurements: 25, health: 20 },
  GAIN_MASS: { fatLoss: 10, muscleGain: 50, measurements: 20, health: 20 },
};

export const TARGETS = {
  LOSE_WEIGHT: {
    bodyFatPercent: -25,
    skeletalMuscleWeight: 3,
    muscleMass: 2,
    measurementsWaistHip: -10,
    measurementsLimbs: -10,
  },
  GAIN_MASS: {
    bodyFatPercent: -5,
    skeletalMuscleWeight: 15,
    muscleMass: 12,
    measurementsWaistHip: 0,
    measurementsLimbs: 5,
  },
} as const;

export const HEALTH_INNER_WEIGHTS = {
  water: 30,
  metabolism: 35,
  visceral: 35,
} as const;

export const HEALTH_TARGETS = {
  waterAbs: 3,
  metabolismPct: 5,
  visceralAbs: -1,
} as const;

export const PENALTIES = {
  muscleLoss: { thresholdPct: -2, amount: 30, target: "muscleGain" as const },
  waterDrop: { thresholdAbs: -3, amount: 25, target: "health" as const },
  metabolismDrop: { thresholdPct: -5, amount: 20, target: "health" as const },
  visceralGain: { thresholdAbs: 1, amount: 25, target: "health" as const },
} as const;

const MEASUREMENT_KEYS: (keyof BodyMeasurements)[] = [
  "waist",
  "hip",
  "glutes",
  "neck",
  "shoulder",
  "chest",
  "leftArm",
  "rightArm",
  "leftThigh",
  "rightThigh",
  "leftCalf",
  "rightCalf",
];

const WAIST_HIP_KEYS = new Set<keyof BodyMeasurements>(["waist", "hip", "glutes"]);

export function clamp(n: number, min: number, max: number): number {
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

export function pctDelta(before: number, after: number): number {
  if (before === 0) return 0;
  return ((after - before) / before) * 100;
}

export function absDelta(before: number, after: number): number {
  return after - before;
}

export function clampedLinear(value: number, target: number, opposite: number): number {
  if (target === opposite) return 50;
  if (value === target) return 100;
  if (value === opposite) return 0;

  if (target > opposite) {
    if (value >= target) return 100;
    if (value <= opposite) return 0;
    if (value >= 0) {
      return 50 + (value / target) * 50;
    }
    return 50 - (value / opposite) * 50;
  } else {
    if (value <= target) return 100;
    if (value >= opposite) return 0;
    if (value <= 0) {
      return 50 + (value / target) * 50;
    }
    return 50 - (value / opposite) * 50;
  }
}

function neutralOr(before: number, compute: () => number): number {
  if (before === 0) return 50;
  return compute();
}

export function computeFatLossScore(
  before: BodyAssessment,
  after: BodyAssessment,
  goal: ParticipantGoal,
): number {
  return neutralOr(before.bodyFatPercent, () => {
    const delta = pctDelta(before.bodyFatPercent, after.bodyFatPercent);
    const target = TARGETS[goal].bodyFatPercent;
    return clamp(clampedLinear(delta, target, -target), 0, 100);
  });
}

export function computeMuscleGainScore(
  before: BodyAssessment,
  after: BodyAssessment,
  goal: ParticipantGoal,
): number {
  const skTarget = TARGETS[goal].skeletalMuscleWeight;
  const mmTarget = TARGETS[goal].muscleMass;

  const skScore = neutralOr(before.skeletalMuscleWeight, () =>
    clamp(
      clampedLinear(
        pctDelta(before.skeletalMuscleWeight, after.skeletalMuscleWeight),
        skTarget,
        -skTarget,
      ),
      0,
      100,
    ),
  );
  const mmScore = neutralOr(before.muscleMass, () =>
    clamp(
      clampedLinear(
        pctDelta(before.muscleMass, after.muscleMass),
        mmTarget,
        -mmTarget,
      ),
      0,
      100,
    ),
  );
  return (skScore + mmScore) / 2;
}

export function computeMeasurementsScore(
  before: BodyAssessment,
  after: BodyAssessment,
  goal: ParticipantGoal,
): number {
  const targets = TARGETS[goal];
  let sum = 0;
  let count = 0;
  for (const key of MEASUREMENT_KEYS) {
    const b = before.measurements[key];
    const a = after.measurements[key];
    const target = WAIST_HIP_KEYS.has(key)
      ? targets.measurementsWaistHip
      : targets.measurementsLimbs;
    let metric: number;
    if (target === 0) {
      const delta = b === 0 ? 0 : pctDelta(b, a);
      const tol = 3;
      metric = clamp(100 - (Math.abs(delta) / tol) * 50, 0, 100);
    } else {
      if (b === 0) {
        metric = 50;
      } else {
        const delta = pctDelta(b, a);
        metric = clamp(clampedLinear(delta, target, -target), 0, 100);
      }
    }
    sum += metric;
    count += 1;
  }
  return count === 0 ? 50 : sum / count;
}

export function computeHealthScore(
  before: BodyAssessment,
  after: BodyAssessment,
): number {
  const waterDelta = absDelta(before.waterPercent, after.waterPercent);
  const waterScore = clamp(
    clampedLinear(waterDelta, HEALTH_TARGETS.waterAbs, -HEALTH_TARGETS.waterAbs),
    0,
    100,
  );

  const metabolismScore = neutralOr(before.metabolism, () =>
    clamp(
      clampedLinear(
        pctDelta(before.metabolism, after.metabolism),
        HEALTH_TARGETS.metabolismPct,
        -HEALTH_TARGETS.metabolismPct,
      ),
      0,
      100,
    ),
  );

  const visceralDelta = absDelta(before.visceralFat, after.visceralFat);
  const visceralScore = clamp(
    clampedLinear(
      visceralDelta,
      HEALTH_TARGETS.visceralAbs,
      -HEALTH_TARGETS.visceralAbs,
    ),
    0,
    100,
  );

  const totalWeight =
    HEALTH_INNER_WEIGHTS.water +
    HEALTH_INNER_WEIGHTS.metabolism +
    HEALTH_INNER_WEIGHTS.visceral;
  return (
    (waterScore * HEALTH_INNER_WEIGHTS.water +
      metabolismScore * HEALTH_INNER_WEIGHTS.metabolism +
      visceralScore * HEALTH_INNER_WEIGHTS.visceral) /
    totalWeight
  );
}

export function applyPenalties(
  subScores: Record<SubScoreKey, number>,
  before: BodyAssessment,
  after: BodyAssessment,
): Record<SubScoreKey, number> {
  const out: Record<SubScoreKey, number> = { ...subScores };

  const skDelta =
    before.skeletalMuscleWeight === 0
      ? 0
      : pctDelta(before.skeletalMuscleWeight, after.skeletalMuscleWeight);
  if (skDelta < PENALTIES.muscleLoss.thresholdPct) {
    out[PENALTIES.muscleLoss.target] = clamp(
      out[PENALTIES.muscleLoss.target] - PENALTIES.muscleLoss.amount,
      0,
      100,
    );
  }

  const waterDelta = absDelta(before.waterPercent, after.waterPercent);
  if (waterDelta < PENALTIES.waterDrop.thresholdAbs) {
    out[PENALTIES.waterDrop.target] = clamp(
      out[PENALTIES.waterDrop.target] - PENALTIES.waterDrop.amount,
      0,
      100,
    );
  }

  const metaDelta =
    before.metabolism === 0 ? 0 : pctDelta(before.metabolism, after.metabolism);
  if (metaDelta < PENALTIES.metabolismDrop.thresholdPct) {
    out[PENALTIES.metabolismDrop.target] = clamp(
      out[PENALTIES.metabolismDrop.target] - PENALTIES.metabolismDrop.amount,
      0,
      100,
    );
  }

  const viscDelta = absDelta(before.visceralFat, after.visceralFat);
  if (viscDelta > PENALTIES.visceralGain.thresholdAbs) {
    out[PENALTIES.visceralGain.target] = clamp(
      out[PENALTIES.visceralGain.target] - PENALTIES.visceralGain.amount,
      0,
      100,
    );
  }

  return out;
}

export function computeScoreBreakdown(p: Participant): ScoreBreakdown | null {
  if (!p.after) return null;
  const before = p.before;
  const after = p.after;
  const goal = p.goal;

  const raw: Record<SubScoreKey, number> = {
    fatLoss: computeFatLossScore(before, after, goal),
    muscleGain: computeMuscleGainScore(before, after, goal),
    measurements: computeMeasurementsScore(before, after, goal),
    health: computeHealthScore(before, after),
  };

  const penalized = applyPenalties(raw, before, after);
  const w = WEIGHTS[goal];
  const totalWeight = w.fatLoss + w.muscleGain + w.measurements + w.health;
  const finalRaw =
    (penalized.fatLoss * w.fatLoss +
      penalized.muscleGain * w.muscleGain +
      penalized.measurements * w.measurements +
      penalized.health * w.health) /
    totalWeight;

  return {
    fatLoss: penalized.fatLoss,
    muscleGain: penalized.muscleGain,
    measurements: penalized.measurements,
    health: penalized.health,
    final: Math.round(clamp(finalRaw, 0, 100)),
  };
}

export function computeFinalScore(p: Participant): number | null {
  const b = computeScoreBreakdown(p);
  return b ? b.final : null;
}
