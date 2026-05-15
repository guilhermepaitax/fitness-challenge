import { describe, expect, it } from "vitest";
import type {
  BodyAssessment,
  BodyMeasurements,
  Participant,
} from "@/types/participant";
import {
  WEIGHTS,
  applyPenalties,
  clamp,
  clampedLinear,
  computeFatLossScore,
  computeFinalScore,
  computeHealthScore,
  computeMeasurementsScore,
  computeMuscleGainScore,
  computeScoreBreakdown,
  pctDelta,
} from "./score";

const baseMeasurements: BodyMeasurements = {
  waist: 90,
  hip: 100,
  glutes: 100,
  neck: 38,
  shoulder: 110,
  chest: 100,
  leftArm: 35,
  rightArm: 35,
  leftThigh: 55,
  rightThigh: 55,
  leftCalf: 38,
  rightCalf: 38,
};

const baseAssessment: BodyAssessment = {
  date: "2026-01-01",
  weight: 80,
  bmi: 25,
  bodyFatPercent: 30,
  bodyFatWeight: 24,
  skeletalMusclePercent: 35,
  skeletalMuscleWeight: 28,
  muscleMass: 32,
  visceralFat: 10,
  waterPercent: 55,
  waterWeight: 44,
  metabolism: 1700,
  measurements: { ...baseMeasurements },
};

function scaleMeasurements(
  m: BodyMeasurements,
  factor: number,
): BodyMeasurements {
  const out = { ...m } as BodyMeasurements;
  (Object.keys(out) as (keyof BodyMeasurements)[]).forEach((k) => {
    out[k] = out[k] * factor;
  });
  return out;
}

function makeAssessment(overrides: Partial<BodyAssessment> = {}): BodyAssessment {
  return {
    ...baseAssessment,
    ...overrides,
    measurements: { ...baseAssessment.measurements, ...(overrides.measurements ?? {}) },
  };
}

function makeParticipant(
  goal: Participant["goal"],
  before: BodyAssessment,
  after?: BodyAssessment,
): Participant {
  return {
    id: "11111111-1111-1111-1111-111111111111",
    name: "Test",
    age: 30,
    gender: "MALE",
    height: 1.75,
    goal,
    before,
    after,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("helpers", () => {
  it("clamp", () => {
    expect(clamp(50, 0, 100)).toBe(50);
    expect(clamp(-5, 0, 100)).toBe(0);
    expect(clamp(150, 0, 100)).toBe(100);
  });

  it("pctDelta", () => {
    expect(pctDelta(100, 110)).toBeCloseTo(10);
    expect(pctDelta(100, 90)).toBeCloseTo(-10);
    expect(pctDelta(0, 5)).toBe(0);
  });

  it("clampedLinear anchors", () => {
    expect(clampedLinear(-25, -25, 25)).toBe(100);
    expect(clampedLinear(0, -25, 25)).toBe(50);
    expect(clampedLinear(25, -25, 25)).toBe(0);
    expect(clampedLinear(15, 15, -15)).toBe(100);
    expect(clampedLinear(-15, 15, -15)).toBe(0);
    expect(clampedLinear(100, 15, -15)).toBe(100);
    expect(clampedLinear(-100, 15, -15)).toBe(0);
  });
});

describe("WEIGHTS invariant", () => {
  it("each goal sums to 100", () => {
    for (const goal of ["LOSE_WEIGHT", "GAIN_MASS"] as const) {
      const w = WEIGHTS[goal];
      expect(w.fatLoss + w.muscleGain + w.measurements + w.health).toBe(100);
    }
  });
});

describe("computeFatLossScore", () => {
  it("LOSE bom (fat -20%)", () => {
    const after = makeAssessment({ bodyFatPercent: 24 });
    const s = computeFatLossScore(baseAssessment, after, "LOSE_WEIGHT");
    expect(s).toBeGreaterThan(85);
  });

  it("LOSE ruim (fat +5%)", () => {
    const after = makeAssessment({ bodyFatPercent: 31.5 });
    const s = computeFatLossScore(baseAssessment, after, "LOSE_WEIGHT");
    expect(s).toBeLessThan(45);
  });

  it("before zero → neutro 50", () => {
    const before = makeAssessment({ bodyFatPercent: 0 });
    const after = makeAssessment({ bodyFatPercent: 0 });
    expect(computeFatLossScore(before, after, "LOSE_WEIGHT")).toBe(50);
  });
});

describe("computeMuscleGainScore", () => {
  it("GAIN bom (skMuscle +12%, muscleMass +12%)", () => {
    const after = makeAssessment({
      skeletalMuscleWeight: 31.36,
      muscleMass: 35.84,
    });
    const s = computeMuscleGainScore(baseAssessment, after, "GAIN_MASS");
    expect(s).toBeGreaterThan(80);
  });

  it("GAIN ruim (skMuscle -3%)", () => {
    const after = makeAssessment({
      skeletalMuscleWeight: 27.16,
      muscleMass: 31.04,
    });
    const s = computeMuscleGainScore(baseAssessment, after, "GAIN_MASS");
    expect(s).toBeLessThan(50);
  });
});

describe("computeMeasurementsScore", () => {
  it("LOSE com todas medidas -10% → alto", () => {
    const after = makeAssessment({
      measurements: scaleMeasurements(baseMeasurements, 0.9),
    });
    const s = computeMeasurementsScore(baseAssessment, after, "LOSE_WEIGHT");
    expect(s).toBeGreaterThan(95);
  });

  it("GAIN cintura/quadril estáveis + membros +5% → alto", () => {
    const after = makeAssessment({
      measurements: {
        ...baseMeasurements,
        leftArm: 35 * 1.05,
        rightArm: 35 * 1.05,
        leftThigh: 55 * 1.05,
        rightThigh: 55 * 1.05,
        leftCalf: 38 * 1.05,
        rightCalf: 38 * 1.05,
        neck: 38 * 1.05,
        shoulder: 110 * 1.05,
        chest: 100 * 1.05,
      },
    });
    const s = computeMeasurementsScore(baseAssessment, after, "GAIN_MASS");
    expect(s).toBeGreaterThan(85);
  });
});

describe("computeHealthScore", () => {
  it("água ↑ + metabolismo ↑ + visceral ↓ → ~100", () => {
    const after = makeAssessment({
      waterPercent: 58,
      metabolism: 1800,
      visceralFat: 9,
    });
    const s = computeHealthScore(baseAssessment, after);
    expect(s).toBeGreaterThan(95);
  });

  it("cenário oposto → ~0", () => {
    const after = makeAssessment({
      waterPercent: 52,
      metabolism: 1600,
      visceralFat: 11,
    });
    const s = computeHealthScore(baseAssessment, after);
    expect(s).toBeLessThan(10);
  });
});

describe("applyPenalties", () => {
  it("perda muscular > 2% subtrai 30 do muscleGain", () => {
    const after = makeAssessment({ skeletalMuscleWeight: 28 * 0.95 });
    const sub = { fatLoss: 80, muscleGain: 80, measurements: 80, health: 80 };
    const out = applyPenalties(sub, baseAssessment, after);
    expect(out.muscleGain).toBe(50);
    expect(out.fatLoss).toBe(80);
    expect(out.health).toBe(80);
  });

  it("água Δ < -3 pp subtrai 25 do health", () => {
    const after = makeAssessment({ waterPercent: 50 });
    const sub = { fatLoss: 80, muscleGain: 80, measurements: 80, health: 80 };
    const out = applyPenalties(sub, baseAssessment, after);
    expect(out.health).toBe(55);
  });

  it("metabolismo Δ% < -5% subtrai 20 do health", () => {
    const after = makeAssessment({ metabolism: 1600 });
    const sub = { fatLoss: 80, muscleGain: 80, measurements: 80, health: 80 };
    const out = applyPenalties(sub, baseAssessment, after);
    expect(out.health).toBe(60);
  });

  it("visceral Δ > +1 subtrai 25 do health", () => {
    const after = makeAssessment({ visceralFat: 12 });
    const sub = { fatLoss: 80, muscleGain: 80, measurements: 80, health: 80 };
    const out = applyPenalties(sub, baseAssessment, after);
    expect(out.health).toBe(55);
  });

  it("clamp em 0 quando soma de penalidades excede sub-score", () => {
    const after = makeAssessment({
      waterPercent: 50,
      metabolism: 1600,
      visceralFat: 12,
    });
    const sub = { fatLoss: 80, muscleGain: 80, measurements: 80, health: 10 };
    const out = applyPenalties(sub, baseAssessment, after);
    expect(out.health).toBe(0);
  });
});

describe("computeFinalScore", () => {
  it("LOSE cenário ouro → ≥ 85", () => {
    const after = makeAssessment({
      bodyFatPercent: 24,
      skeletalMuscleWeight: 28,
      muscleMass: 32,
      visceralFat: 8,
      waterPercent: 58,
      metabolism: 1800,
      measurements: scaleMeasurements(baseMeasurements, 0.9),
    });
    const p = makeParticipant("LOSE_WEIGHT", baseAssessment, after);
    const s = computeFinalScore(p);
    expect(s).not.toBeNull();
    expect(s!).toBeGreaterThanOrEqual(85);
  });

  it("LOSE falho (muscle ↓, visceral ↑) → ≤ 40", () => {
    const after = makeAssessment({
      bodyFatPercent: 29,
      skeletalMuscleWeight: 26,
      muscleMass: 30,
      visceralFat: 12,
      waterPercent: 51,
      metabolism: 1550,
      measurements: scaleMeasurements(baseMeasurements, 0.99),
    });
    const p = makeParticipant("LOSE_WEIGHT", baseAssessment, after);
    const s = computeFinalScore(p);
    expect(s).not.toBeNull();
    expect(s!).toBeLessThanOrEqual(40);
  });

  it("GAIN ouro → ≥ 85", () => {
    const after = makeAssessment({
      bodyFatPercent: 28.5,
      skeletalMuscleWeight: 28 * 1.15,
      muscleMass: 32 * 1.12,
      visceralFat: 9,
      waterPercent: 58,
      metabolism: 1800,
      measurements: {
        ...baseMeasurements,
        leftArm: 35 * 1.05,
        rightArm: 35 * 1.05,
        leftThigh: 55 * 1.05,
        rightThigh: 55 * 1.05,
        leftCalf: 38 * 1.05,
        rightCalf: 38 * 1.05,
        chest: 100 * 1.05,
        shoulder: 110 * 1.05,
        neck: 38 * 1.05,
      },
    });
    const p = makeParticipant("GAIN_MASS", baseAssessment, after);
    const s = computeFinalScore(p);
    expect(s).not.toBeNull();
    expect(s!).toBeGreaterThanOrEqual(85);
  });

  it("GAIN falho (só gordura subiu) → ≤ 35", () => {
    const after = makeAssessment({
      bodyFatPercent: 33,
      skeletalMuscleWeight: 27,
      muscleMass: 31,
      visceralFat: 12,
      waterPercent: 51,
      metabolism: 1600,
    });
    const p = makeParticipant("GAIN_MASS", baseAssessment, after);
    const s = computeFinalScore(p);
    expect(s).not.toBeNull();
    expect(s!).toBeLessThanOrEqual(35);
  });

  it("sem after → null", () => {
    const p = makeParticipant("LOSE_WEIGHT", baseAssessment, undefined);
    expect(computeFinalScore(p)).toBeNull();
  });

  it("retorna inteiro em [0,100]", () => {
    const after = makeAssessment({
      bodyFatPercent: 24,
      muscleMass: 32 * 1.05,
      skeletalMuscleWeight: 28 * 1.05,
      waterPercent: 57,
      metabolism: 1750,
      visceralFat: 9,
    });
    const p = makeParticipant("LOSE_WEIGHT", baseAssessment, after);
    const s = computeFinalScore(p);
    expect(s).not.toBeNull();
    expect(Number.isInteger(s)).toBe(true);
    expect(s!).toBeGreaterThanOrEqual(0);
    expect(s!).toBeLessThanOrEqual(100);
  });

  it("breakdown coerente com final", () => {
    const after = makeAssessment({ bodyFatPercent: 24 });
    const p = makeParticipant("LOSE_WEIGHT", baseAssessment, after);
    const b = computeScoreBreakdown(p)!;
    expect(b.final).toBeGreaterThanOrEqual(0);
    expect(b.final).toBeLessThanOrEqual(100);
    expect(b.fatLoss).toBeGreaterThanOrEqual(0);
    expect(b.fatLoss).toBeLessThanOrEqual(100);
  });
});

describe("edge cases", () => {
  it("Δ% extremo gera clamp 0–100", () => {
    const after = makeAssessment({ bodyFatPercent: 3 });
    const s = computeFatLossScore(baseAssessment, after, "LOSE_WEIGHT");
    expect(s).toBe(100);
  });

  it("before com zero em campos opcionais não gera NaN", () => {
    const beforeZ = makeAssessment({ muscleMass: 0, skeletalMuscleWeight: 0 });
    const afterZ = makeAssessment({ muscleMass: 0, skeletalMuscleWeight: 0 });
    const s = computeMuscleGainScore(beforeZ, afterZ, "GAIN_MASS");
    expect(Number.isFinite(s)).toBe(true);
    expect(s).toBe(50);
  });

  it("determinismo: 100x mesmo input → mesmo output", () => {
    const after = makeAssessment({
      bodyFatPercent: 24,
      skeletalMuscleWeight: 28.5,
      muscleMass: 32.5,
      waterPercent: 57,
      metabolism: 1750,
      visceralFat: 9,
    });
    const p = makeParticipant("LOSE_WEIGHT", baseAssessment, after);
    const first = computeFinalScore(p);
    for (let i = 0; i < 100; i++) {
      expect(computeFinalScore(p)).toBe(first);
    }
  });
});
