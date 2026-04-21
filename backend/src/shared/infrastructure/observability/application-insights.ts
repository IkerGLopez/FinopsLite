import appInsights from "applicationinsights";

export interface ApplicationInsightsConfig {
  connectionString?: string;
  samplingPercentage: number;
}

let initialized = false;

export const initializeApplicationInsights = (
  config: ApplicationInsightsConfig
): boolean => {
  if (!config.connectionString) {
    return false;
  }

  if (initialized) {
    return true;
  }

  appInsights
    .setup(config.connectionString)
    .setAutoCollectExceptions(true)
    .setAutoCollectPerformance(true, true)
    .setAutoCollectRequests(true)
    .setAutoDependencyCorrelation(true)
    .setSendLiveMetrics(false)
    .setInternalLogging(false, false)
    .start();

  appInsights.defaultClient.config.samplingPercentage = config.samplingPercentage;
  initialized = true;

  return true;
};

export const trackServerStartup = (port: number): void => {
  if (!initialized) {
    return;
  }

  appInsights.defaultClient.trackEvent({
    name: "backend_server_started",
    properties: {
      port: String(port)
    }
  });
};
