import { describe, expect, it } from "vitest";
import type {
  BodyAssessment,
  BodyMeasurements,
  Participant,
} from "@/types/participant";
import {
  bestEvolution,
  partialWinner,
  primaryMetricDelta,
  rankParticipants,
} from "./ranking";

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

function mkAssessment(overrides: Partial<BodyAssessment> = {}): BodyAssessment {
  return {
    ...baseAssessment,
    ...overrides,
    measurements: { ...baseAssessment.measurements, ...(overrides.measurements ?? {}) },
  };
}

let idCounter = 0;
function mkParticipant(
  name: string,
  goal: Participant["goal"],
  before: BodyAssessment,
  after?: BodyAssessment,
): Participant {
  idCounter += 1;
  return {
    id: `00000000-0000-0000-0000-${idCounter.toString().padStart(12, "0")}`,
    name,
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

describe("primaryMetricDelta", () => {
  it("returns null when after missing", () => {
    const p = mkParticipant("X", "LOSE_WEIGHT", baseAssessment);
    expect(primaryMetricDelta(p)).toBeNull();
  });

  it("LOSE_WEIGHT — favorable when bodyFatPercent decreases", () => {
    const before = mkAssessment({ bodyFatPercent: 30 });
    const after = mkAssessment({ bodyFatPercent: 24 });
    const p = mkParticipant("X", "LOSE_WEIGHT", before, after);
    const d = primaryMetricDelta(p)!;
    expect(d.value).toBeCloseTo(-6);
    expect(d.pct).toBeCloseTo(-20);
    expect(d.favorable).toBe(true);
  });

  it("LOSE_WEIGHT — unfavorable when bodyFatPercent rises", () => {
    const before = mkAssessment({ bodyFatPercent: 25 });
    const after = mkAssessment({ bodyFatPercent: 28 });
    const p = mkParticipant("X", "LOSE_WEIGHT", before, after);
    const d = primaryMetricDelta(p)!;
    expect(d.favorable).toBe(false);
    expect(d.pct).toBeGreaterThan(0);
  });

  it("GAIN_MASS — favorable when skeletalMusclePercent rises", () => {
    const before = mkAssessment({ skeletalMusclePercent: 35 });
    const after = mkAssessment({ skeletalMusclePercent: 40 });
    const p = mkParticipant("X", "GAIN_MASS", before, after);
    const d = primaryMetricDelta(p)!;
    expect(d.favorable).toBe(true);
    expect(d.pct).toBeGreaterThan(0);
  });

  it("GAIN_MASS — unfavorable when skeletalMusclePercent drops", () => {
    const before = mkAssessment({ skeletalMusclePercent: 35 });
    const after = mkAssessment({ skeletalMusclePercent: 30 });
    const p = mkParticipant("X", "GAIN_MASS", before, after);
    const d = primaryMetricDelta(p)!;
    expect(d.favorable).toBe(false);
  });
});

describe("rankParticipants", () => {
  it("filters out participants without after", () => {
    const a = mkParticipant("A", "LOSE_WEIGHT", baseAssessment);
    const b = mkParticipant(
      "B",
      "LOSE_WEIGHT",
      mkAssessment({ bodyFatPercent: 30 }),
      mkAssessment({ bodyFatPercent: 25 }),
    );
    const ranked = rankParticipants([a, b]);
    expect(ranked).toHaveLength(1);
    expect(ranked[0].participant.name).toBe("B");
  });

  it("sorts by score desc, breaks ties by name asc", () => {
    const mkPair = (name: string) =>
      mkParticipant(
        name,
        "LOSE_WEIGHT",
        mkAssessment({ bodyFatPercent: 30 }),
        mkAssessment({ bodyFatPercent: 25 }),
      );
    const c = mkPair("Carlos");
    const a = mkPair("Ana");
    const b = mkPair("Bia");
    const ranked = rankParticipants([c, a, b]);
    expect(ranked.map((e) => e.participant.name)).toEqual(["Ana", "Bia", "Carlos"]);
  });

  it("higher score ranks first", () => {
    const weak = mkParticipant(
      "Weak",
      "LOSE_WEIGHT",
      mkAssessment({ bodyFatPercent: 30 }),
      mkAssessment({ bodyFatPercent: 29 }),
    );
    const strong = mkParticipant(
      "Strong",
      "LOSE_WEIGHT",
      mkAssessment({ bodyFatPercent: 30 }),
      mkAssessment({ bodyFatPercent: 22 }),
    );
    const ranked = rankParticipants([weak, strong]);
    expect(ranked[0].participant.name).toBe("Strong");
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
  });

  it("returns [] for empty list", () => {
    expect(rankParticipants([])).toEqual([]);
  });
});

describe("partialWinner", () => {
  it("returns null when nobody finalized", () => {
    expect(partialWinner([])).toBeNull();
    const a = mkParticipant("A", "LOSE_WEIGHT", baseAssessment);
    expect(partialWinner([a])).toBeNull();
  });

  it("returns top-score entry", () => {
    const a = mkParticipant(
      "A",
      "LOSE_WEIGHT",
      mkAssessment({ bodyFatPercent: 30 }),
      mkAssessment({ bodyFatPercent: 22 }),
    );
    const b = mkParticipant(
      "B",
      "LOSE_WEIGHT",
      mkAssessment({ bodyFatPercent: 30 }),
      mkAssessment({ bodyFatPercent: 29 }),
    );
    const w = partialWinner([a, b])!;
    expect(w.participant.name).toBe("A");
  });
});

describe("bestEvolution", () => {
  it("returns null when no favorable progression", () => {
    const a = mkParticipant(
      "A",
      "LOSE_WEIGHT",
      mkAssessment({ bodyFatPercent: 25 }),
      mkAssessment({ bodyFatPercent: 28 }),
    );
    expect(bestEvolution([a])).toBeNull();
  });

  it("picks largest favorable |Δ%|", () => {
    const small = mkParticipant(
      "Small",
      "LOSE_WEIGHT",
      mkAssessment({ bodyFatPercent: 30 }),
      mkAssessment({ bodyFatPercent: 28 }),
    );
    const big = mkParticipant(
      "Big",
      "GAIN_MASS",
      mkAssessment({ skeletalMusclePercent: 30 }),
      mkAssessment({ skeletalMusclePercent: 42 }),
    );
    const winner = bestEvolution([small, big])!;
    expect(winner.participant.name).toBe("Big");
  });
});
