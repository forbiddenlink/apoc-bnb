import type { PostHog } from "posthog-js";

let client: Promise<PostHog | null> | null = null;

/** Analytics waits this long after the load event, so it never competes with the first paint. */
const AFTER_LOAD_DELAY_MS = 2000;

const LOCAL_HOSTS = ["localhost", "127.0.0.1"];

/** Resolves once the page has loaded, the delay has passed and the main thread is idle. */
const afterPageLoad = (): Promise<void> =>
  new Promise((resolve) => {
    const whenIdle = (): void => {
      if ("requestIdleCallback" in window) {
        window.requestIdleCallback(() => resolve(), { timeout: 3000 });
      } else {
        resolve();
      }
    };
    const afterDelay = (): void => {
      setTimeout(whenIdle, AFTER_LOAD_DELAY_MS);
    };
    if (document.readyState === "complete") afterDelay();
    else window.addEventListener("load", afterDelay, { once: true });
  });

/**
 * Loads and initializes posthog-js after the page has loaded. The SDK and the
 * recorder and survey scripts it pulls in are ~200 KB, so loading them earlier
 * competed with the page's own scripts and delayed the main content.
 */
export const loadPostHog = (): Promise<PostHog | null> => {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (typeof window === "undefined" || !key) return Promise.resolve(null);
  // Local production builds carry the live key, so check the host as well.
  if (LOCAL_HOSTS.includes(window.location.hostname)) return Promise.resolve(null);

  client ??= afterPageLoad().then(() => import("posthog-js")).then(({ default: posthog }) => {
    posthog.init(key, {
      api_host:
        process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      person_profiles: "identified_only",
      capture_pageview: false, // Handled by PostHogPageView
      capture_pageleave: true,
      loaded: (ph) => {
        if (process.env.NODE_ENV === "development") ph.opt_out_capturing();
      },
    });
    // Every app shares one PostHog project, so each event names its app.
    posthog.register({ app: "apoc-bnb" });
    return posthog;
  });
  return client;
};
