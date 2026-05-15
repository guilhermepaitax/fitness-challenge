import { z } from "zod";

export const participantGoalSchema = z.enum(["LOSE_WEIGHT", "GAIN_MASS"]);
export const genderSchema = z.enum(["MALE", "FEMALE"]);

const positive = z.number().positive();
const nonNeg = z.number().nonnegative();
const percent = z.number().min(0).max(100);

export const bodyMeasurementsSchema = z.object({
  waist: positive,
  hip: positive,
  glutes: positive,
  neck: positive,
  shoulder: positive,
  chest: positive,
  leftArm: positive,
  rightArm: positive,
  leftThigh: positive,
  rightThigh: positive,
  leftCalf: positive,
  rightCalf: positive,
});

export const bodyAssessmentSchema = z.object({
  date: z.iso.date(),
  weight: positive,
  bmi: positive,
  bodyFatPercent: percent,
  bodyFatWeight: nonNeg,
  skeletalMusclePercent: percent,
  skeletalMuscleWeight: nonNeg,
  muscleMass: nonNeg,
  visceralFat: nonNeg,
  waterPercent: percent,
  waterWeight: nonNeg,
  metabolism: positive,
  measurements: bodyMeasurementsSchema,
});

export const participantSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(80),
  age: z.int().min(10).max(120),
  gender: genderSchema,
  height: z.number().positive().max(2.5),
  goal: participantGoalSchema,
  before: bodyAssessmentSchema,
  after: bodyAssessmentSchema.optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const participantCreateSchema = participantSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  after: true,
});

export const participantUpdateSchema = participantSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const bodyAssessmentInputSchema = bodyAssessmentSchema;
