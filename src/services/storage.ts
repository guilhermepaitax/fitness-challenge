import { z } from "zod";
import {
  participantSchema,
  participantCreateSchema,
  bodyAssessmentSchema,
} from "@/validators/participant";
import type { Participant } from "@/types/participant";

const STORAGE_KEY = "fc:storage_v1";

const storeSchema = z.object({
  version: z.literal(1),
  participants: z.array(participantSchema),
});

type Store = z.infer<typeof storeSchema>;

const emptyStore = (): Store => ({ version: 1, participants: [] });

export const nowISO = (): string => new Date().toISOString();

function readStore(): Store {
  if (typeof localStorage === "undefined") return emptyStore();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyStore();
  try {
    const parsed = JSON.parse(raw);
    const result = storeSchema.safeParse(parsed);
    if (!result.success) {
      console.warn("[storage] corrupted store, resetting", result.error.issues);
      return emptyStore();
    }
    return result.data;
  } catch (e) {
    console.warn("[storage] parse error, resetting", e);
    return emptyStore();
  }
}

function writeStore(store: Store): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function getAll(): Participant[] {
  return readStore().participants;
}

export function getById(id: string): Participant | undefined {
  return readStore().participants.find((p) => p.id === id);
}

export function create(input: z.input<typeof participantCreateSchema>): Participant {
  const valid = participantCreateSchema.parse(input);
  const now = nowISO();
  const participant: Participant = {
    ...valid,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  const store = readStore();
  store.participants.push(participant);
  writeStore(store);
  return participant;
}

export function update(
  id: string,
  patch: Partial<Omit<Participant, "id" | "createdAt" | "updatedAt">>,
): Participant {
  const store = readStore();
  const idx = store.participants.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error(`Participant ${id} not found`);
  const next: Participant = {
    ...store.participants[idx],
    ...patch,
    updatedAt: nowISO(),
  };
  const valid = participantSchema.parse(next);
  store.participants[idx] = valid;
  writeStore(store);
  return valid;
}

export function setAfter(
  id: string,
  after: z.input<typeof bodyAssessmentSchema>,
): Participant {
  const valid = bodyAssessmentSchema.parse(after);
  return update(id, { after: valid });
}

export function remove(id: string): void {
  const store = readStore();
  store.participants = store.participants.filter((p) => p.id !== id);
  writeStore(store);
}

export function clear(): void {
  writeStore(emptyStore());
}
