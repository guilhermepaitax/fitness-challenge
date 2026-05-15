import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from "@tanstack/react-router";
import { AppLayout } from "@/layouts/AppLayout";
import { Dashboard } from "@/pages/Dashboard";
import { ParticipantsList } from "@/pages/ParticipantsList";
import { ParticipantNew } from "@/pages/ParticipantNew";
import { ParticipantDetail } from "@/pages/ParticipantDetail";
import { ParticipantEdit } from "@/pages/ParticipantEdit";
import { ParticipantFinalAssessment } from "@/pages/ParticipantFinalAssessment";
import { Ranking } from "@/pages/Ranking";
import { Comparison } from "@/pages/Comparison";

const rootRoute = createRootRoute({
  component: () => (
    <AppLayout>
      <Outlet />
    </AppLayout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Dashboard,
});

const participantsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/participantes",
  component: ParticipantsList,
});

const participantNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/participantes/novo",
  component: ParticipantNew,
});

const participantDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/participantes/$id",
  component: ParticipantDetail,
});

const participantEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/participantes/$id/editar",
  component: ParticipantEdit,
});

const participantFinalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/participantes/$id/avaliacao-final",
  component: ParticipantFinalAssessment,
});

const rankingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ranking",
  component: Ranking,
});

const comparisonRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/comparacao/$id",
  component: Comparison,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  participantsRoute,
  participantNewRoute,
  participantDetailRoute,
  participantEditRoute,
  participantFinalRoute,
  rankingRoute,
  comparisonRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
