import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import "./index.css";
import { ParticipantsProvider } from "@/store/ParticipantsContext";
import { router } from "@/router";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ParticipantsProvider>
      <RouterProvider router={router} />
    </ParticipantsProvider>
  </StrictMode>,
);
