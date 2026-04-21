export interface ApiBaseUrlSource {
  __FINOPSLITE_API_BASE_URL__?: unknown;
}

const DEFAULT_API_BASE_URL = "http://localhost:3000";

const trimTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

export const resolveApiBaseUrl = (): string => {
  const globalBaseUrl = (globalThis as typeof globalThis & ApiBaseUrlSource)
    .__FINOPSLITE_API_BASE_URL__;

  if (typeof globalBaseUrl === "string" && globalBaseUrl.length > 0) {
    return trimTrailingSlash(globalBaseUrl);
  }

  return DEFAULT_API_BASE_URL;
};
