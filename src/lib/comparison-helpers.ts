import type { ParticipantGoal, BodyAssessment, BodyMeasurements } from "@/types/participant";
import { absDelta, pctDelta } from "@/algorithms/score";

export type Tone = "success" | "danger" | "muted";

export interface MetricDiff {
  key: string;
  label: string;
  before: number;
  after: number;
  delta: number;
  deltaPct: number;
  tone: Tone;
  favorable: boolean;
}

const measurementLabels: Record<keyof BodyMeasurements, string> = {
  waist: "Cintura",
  hip: "Quadril",
  glutes: "Glúteo",
  neck: "Pescoço",
  shoulder: "Ombro",
  chest: "Peito",
  leftArm: "Braço E",
  rightArm: "Braço D",
  leftThigh: "Coxa E",
  rightThigh: "Coxa D",
  leftCalf: "Panturrilha E",
  rightCalf: "Panturrilha D",
};

const assessmentLabels: Record<string, string> = {
  weight: "Peso",
  bmi: "IMC",
  bodyFatPercent: "% Gordura",
  bodyFatWeight: "Gordura (kg)",
  skeletalMusclePercent: "% Músc. Esq.",
  skeletalMuscleWeight: "Músc. Esq. (kg)",
  muscleMass: "Massa Muscular",
  visceralFat: "Gordura Visceral",
  waterPercent: "% Água",
  waterWeight: "Água (kg)",
  metabolism: "Metabolismo",
};

export function getMeasurementLabel(key: keyof BodyMeasurements): string {
  return measurementLabels[key];
}

export function getAssessmentLabel(key: string): string {
  return assessmentLabels[key] ?? key;
}

function getMeasurementTone(
  key: keyof BodyMeasurements,
  delta: number,
  goal: ParticipantGoal
): { tone: Tone; favorable: boolean } {
  if (goal === "LOSE_WEIGHT") {
    if (["waist", "hip", "glutes"].includes(key)) {
      return delta < 0
        ? { tone: "success", favorable: true }
        : delta > 0
          ? { tone: "danger", favorable: false }
          : { tone: "muted", favorable: true };
    }
    return delta < 0
      ? { tone: "success", favorable: true }
      : delta > 0
        ? { tone: "muted", favorable: false }
        : { tone: "muted", favorable: true };
  }

  // GAIN_MASS
  if (
    [
      "leftArm",
      "rightArm",
      "chest",
      "shoulder",
      "leftThigh",
      "rightThigh",
      "leftCalf",
      "rightCalf",
      "neck",
    ].includes(key)
  ) {
    return delta > 0
      ? { tone: "success", favorable: true }
      : delta < 0
        ? { tone: "danger", favorable: false }
        : { tone: "muted", favorable: true };
  }
  if (["waist", "hip", "glutes"].includes(key)) {
    if (delta > 3) return { tone: "danger", favorable: false };
    if (delta < -3) return { tone: "muted", favorable: false };
    return { tone: "muted", favorable: true };
  }
  return { tone: "muted", favorable: true };
}

function getAssessmentTone(
  key: string,
  delta: number,
  goal: ParticipantGoal
): { tone: Tone; favorable: boolean } {
  if (goal === "LOSE_WEIGHT") {
    if (["weight", "bodyFatPercent", "bodyFatWeight", "visceralFat"].includes(key)) {
      return delta < 0
        ? { tone: "success", favorable: true }
        : delta > 0
          ? { tone: "danger", favorable: false }
          : { tone: "muted", favorable: true };
    }
    if (["skeletalMuscleWeight", "muscleMass", "waterPercent", "metabolism"].includes(key)) {
      return delta > 0
        ? { tone: "success", favorable: true }
        : delta < 0
          ? { tone: "danger", favorable: false }
          : { tone: "muted", favorable: true };
    }
    if (key === "bmi") {
      return delta < 0
        ? { tone: "success", favorable: true }
        : delta > 0
          ? { tone: "muted", favorable: false }
          : { tone: "muted", favorable: true };
    }
    if (key === "waterWeight") {
      return delta > 0
        ? { tone: "success", favorable: true }
        : delta < 0
          ? { tone: "muted", favorable: false }
          : { tone: "muted", favorable: true };
    }
  } else {
    // GAIN_MASS
    if (["skeletalMuscleWeight", "muscleMass", "weight"].includes(key)) {
      return delta > 0
        ? { tone: "success", favorable: true }
        : delta < 0
          ? { tone: "danger", favorable: false }
          : { tone: "muted", favorable: true };
    }
    if (["bodyFatPercent", "visceralFat"].includes(key)) {
      return delta < 0
        ? { tone: "success", favorable: true }
        : delta > 0
          ? { tone: "danger", favorable: false }
          : { tone: "muted", favorable: true };
    }
    if (["metabolism", "waterPercent", "waterWeight"].includes(key)) {
      return delta > 0
        ? { tone: "success", favorable: true }
        : delta < 0
          ? { tone: "danger", favorable: false }
          : { tone: "muted", favorable: true };
    }
    if (key === "bmi") {
      return delta > 0
        ? { tone: "muted", favorable: true }
        : delta < 0
          ? { tone: "muted", favorable: false }
          : { tone: "muted", favorable: true };
    }
  }
  return { tone: "muted", favorable: true };
}

export function buildMeasurementDiffs(
  before: BodyAssessment,
  after: BodyAssessment,
  goal: ParticipantGoal
): MetricDiff[] {
  const keys = Object.keys(before.measurements) as (keyof BodyMeasurements)[];
  return keys.map((key) => {
    const b = before.measurements[key];
    const a = after.measurements[key];
    const delta = absDelta(b, a);
    const deltaPct = b === 0 ? 0 : pctDelta(b, a);
    const { tone, favorable } = getMeasurementTone(key, delta, goal);
    return {
      key,
      label: getMeasurementLabel(key),
      before: b,
      after: a,
      delta,
      deltaPct,
      tone,
      favorable,
    };
  });
}

export function buildAssessmentDiffs(
  before: BodyAssessment,
  after: BodyAssessment,
  goal: ParticipantGoal
): MetricDiff[] {
  const keys = [
    "weight",
    "bmi",
    "bodyFatPercent",
    "bodyFatWeight",
    "skeletalMusclePercent",
    "skeletalMuscleWeight",
    "muscleMass",
    "visceralFat",
    "waterPercent",
    "waterWeight",
    "metabolism",
  ] as const;

  return keys.map((key) => {
    const b = (before as never)[key] as number;
    const a = (after as never)[key] as number;
    const delta = absDelta(b, a);
    const deltaPct = b === 0 ? 0 : pctDelta(b, a);
    const { tone, favorable } = getAssessmentTone(key, delta, goal);
    return {
      key,
      label: getAssessmentLabel(key),
      before: b,
      after: a,
      delta,
      deltaPct,
      tone,
      favorable,
    };
  });
}

export function getTopTransformations(
  measurementDiffs: MetricDiff[],
  assessmentDiffs: MetricDiff[],
  limit = 3
): MetricDiff[] {
  const all = [...assessmentDiffs, ...measurementDiffs];
  return all
    .filter((d) => d.before !== 0)
    .sort((a, b) => Math.abs(b.deltaPct) - Math.abs(a.deltaPct))
    .slice(0, limit);
}
