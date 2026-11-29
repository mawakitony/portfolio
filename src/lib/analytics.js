import { track } from "@vercel/analytics";

export function trackEvent(name, properties) {
  if (!import.meta.env.PROD) return;
  track(name, properties);
}

export function trackStart(location) {
  trackEvent("Start project", { location });
}
