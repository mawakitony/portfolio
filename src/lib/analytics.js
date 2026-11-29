export function trackEvent(name, properties) {
  if (!import.meta.env.PROD) return;
  import("@vercel/analytics").then(({ track }) => track(name, properties));
}

export function trackStart(location) {
  trackEvent("Start project", { location });
}
