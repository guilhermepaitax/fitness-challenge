import { useContext } from "react";
import { ParticipantsContext } from "@/store/ParticipantsContext";

export function useParticipants() {
  const ctx = useContext(ParticipantsContext);
  if (!ctx) {
    throw new Error(
      "useParticipants must be used within ParticipantsProvider",
    );
  }
  return ctx;
}
