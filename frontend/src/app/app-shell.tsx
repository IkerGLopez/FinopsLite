import type { ReactElement } from "react";

import { HealthRoute } from "../features/health/routes/health-route.js";

export const AppShell = (): ReactElement => {
  return (
    <main>
      <HealthRoute />
    </main>
  );
};
