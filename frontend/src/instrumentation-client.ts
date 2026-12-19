import posthog, { type CaptureResult } from "posthog-js";
import { POSTHOG_PATH, hidesText, isAdminPath } from "@/lib/analytics";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;

// Events that carry the text of what was clicked.
const CLICK_EVENTS = ["$autocapture", "$rageclick", "$dead_click", "$copy_autocapture"];

/** The last check before anything leaves the browser, recordings included. Returning null drops it. */
function beforeSend(event: CaptureResult | null): CaptureResult | null {
  if (!event) return null;
  const path = window.location.pathname;
  if (isAdminPath(path)) return null;
  if (CLICK_EVENTS.includes(event.event)) {
    const clicked = JSON.stringify([event.properties.$elements, event.properties.$elements_chain]);
    if (hidesText(path) || clicked.includes("crisp-client")) return null;
  }
  return event;
}

if (KEY) {
  posthog.init(KEY, {
    // Through our own domain, so fewer ad blockers stop it.
    api_host: POSTHOG_PATH,
    ui_host: "https://us.posthog.com",
    // Next.js redirects addresses that end in "/"; the rewrite in next.config.ts puts it back.
    rewriteRequestPath: url => {
      url.pathname = url.pathname.replace(/\/$/, "");
      return url;
    },
    // PostHog's settings as of this date: counts page changes, drops "#..." from addresses (sign-in
    // links carry tokens there) and marks localhost visits as test visits.
    defaults: "2026-08-30",
    person_profiles: "identified_only",
    before_send: beforeSend,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: "*",
      maskTextFn: text => (hidesText(window.location.pathname) ? text.replace(/\S/g, "*") : text),
      // Customers share phone numbers and addresses in the support chat, and the name of an
      // uploaded file (a payment receipt) isn't covered by maskAllInputs.
      blockSelector: ".crisp-client, input[type=file]",
    },
    // Both can contain a member's email (it's in the address of one of our own requests).
    capture_performance: { network_timing: false },
    enable_recording_console_log: false,
  });
}
