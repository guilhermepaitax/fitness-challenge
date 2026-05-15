import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as storage from "@/services/storage";
import type {
  Participant,
  ParticipantCreateInput,
  BodyAssessment,
} from "@/types/participant";

export type ParticipantsContextValue = {
  participants: Participant[];
  loading: boolean;
  addParticipant: (input: ParticipantCreateInput) => Participant;
  updateAfterAssessment: (id: string, after: BodyAssessment) => Participant;
  updateParticipant: (
    id: string,
    patch: Partial<Omit<Participant, "id" | "createdAt" | "updatedAt">>,
  ) => Participant;
  removeParticipant: (id: string) => void;
};

export const ParticipantsContext =
  createContext<ParticipantsContextValue | null>(null);

export function ParticipantsProvider({ children }: { children: ReactNode }) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setParticipants(storage.getAll());
    setLoading(false);
  }, []);

  const addParticipant = useCallback((input: ParticipantCreateInput) => {
    const created = storage.create(input);
    setParticipants((prev) => [...prev, created]);
    return created;
  }, []);

  const updateAfterAssessment = useCallback(
    (id: string, after: BodyAssessment) => {
      const next = storage.setAfter(id, after);
      setParticipants((prev) => prev.map((p) => (p.id === id ? next : p)));
      return next;
    },
    [],
  );

  const updateParticipant = useCallback(
    (
      id: string,
      patch: Partial<Omit<Participant, "id" | "createdAt" | "updatedAt">>,
    ) => {
      const next = storage.update(id, patch);
      setParticipants((prev) => prev.map((p) => (p.id === id ? next : p)));
      return next;
    },
    [],
  );

  const removeParticipant = useCallback((id: string) => {
    storage.remove(id);
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const value = useMemo<ParticipantsContextValue>(
    () => ({
      participants,
      loading,
      addParticipant,
      updateAfterAssessment,
      updateParticipant,
      removeParticipant,
    }),
    [
      participants,
      loading,
      addParticipant,
      updateAfterAssessment,
      updateParticipant,
      removeParticipant,
    ],
  );

  return (
    <ParticipantsContext.Provider value={value}>
      {children}
    </ParticipantsContext.Provider>
  );
}
