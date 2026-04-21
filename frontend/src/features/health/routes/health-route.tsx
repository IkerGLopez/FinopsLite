import { useEffect, useState, type ReactElement } from "react";

import type { HealthResponse } from "../../../../../shared/src/health/index.js";

import { fetchHealth } from "../../../shared/api/health-client.js";

interface HealthRouteState {
  data: HealthResponse | null;
  error: string | null;
  loading: boolean;
}

const initialState: HealthRouteState = {
  data: null,
  error: null,
  loading: true
};

export const HealthRoute = (): ReactElement => {
  const [state, setState] = useState<HealthRouteState>(initialState);

  useEffect(() => {
    let mounted = true;

    void fetchHealth()
      .then((data) => {
        if (!mounted) {
          return;
        }

        setState({
          data,
          error: null,
          loading: false
        });
      })
      .catch((error: unknown) => {
        if (!mounted) {
          return;
        }

        const message =
          error instanceof Error ? error.message : "Unknown health error";

        setState({
          data: null,
          error: message,
          loading: false
        });
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (state.loading) {
    return <p>Checking health...</p>;
  }

  if (state.error) {
    return <p>Health check failed: {state.error}</p>;
  }

  return (
    <section>
      <h1>FinopsLite Health</h1>
      <p>Status: {state.data?.status}</p>
      <p>Service: {state.data?.service}</p>
      <p>Timestamp: {state.data?.timestamp}</p>
    </section>
  );
};
