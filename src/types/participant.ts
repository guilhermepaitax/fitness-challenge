import type { z } from "zod";
import type {
  participantSchema,
  bodyAssessmentSchema,
  bodyMeasurementsSchema,
  participantGoalSchema,
  genderSchema,
  participantCreateSchema,
  participantUpdateSchema,
} from "@/validators/participant";

export type ParticipantGoal = z.infer<typeof participantGoalSchema>;
export type Gender = z.infer<typeof genderSchema>;
export type BodyMeasurements = z.infer<typeof bodyMeasurementsSchema>;
export type BodyAssessment = z.infer<typeof bodyAssessmentSchema>;
export type Participant = z.infer<typeof participantSchema>;
export type ParticipantCreateInput = z.infer<typeof participantCreateSchema>;
export type ParticipantUpdateInput = z.infer<typeof participantUpdateSchema>;
