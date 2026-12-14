import type { Session } from "@supabase/supabase-js";

/**
 * How long a sign-in lasts.
 *
 * "Remember me" ticked: the session survives closing the browser, for up to 12 hours.
 * Not ticked: the session ends when the browser is closed (and still after 12 hours at most).
 *
 * Supabase keeps refreshing a session indefinitely, so the 12 hours are measured
 * from the actual sign-in, which Supabase records in the access token (`amr`).
 * A cookie marks this browser's sign-in: persistent for "Remember me", otherwise a
 * browser-session cookie that the browser deletes when it closes.
 */
export const SESSION_HOURS = 12;
const SESSION_MS = SESSION_HOURS * 60 * 60 * 1000;
const COOKIE = "lb_session_until";
/** A sign-in this recent counts as one that just happened, e.g. from an email confirmation link. */
const FRESH_SIGN_IN_MS = 2 * 60 * 1000;

export function startSessionWindow(remember: boolean): void {
  const parts = [`${COOKIE}=${Date.now() + SESSION_MS}`, "path=/", "SameSite=Lax"];
  if (location.protocol === "https:") parts.push("Secure");
  if (remember) parts.push(`max-age=${SESSION_HOURS * 60 * 60}`);
  document.cookie = parts.join("; ");
}

export function clearSessionWindow(): void {
  document.cookie = `${COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

function windowEnd(): number | null {
  const raw = document.cookie
    .split("; ")
    .find(c => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  const n = Number(raw);
  return raw && Number.isFinite(n) && n > 0 ? n : null;
}

/** When the user actually signed in (ms), from the access token's `amr` claim. */
function signedInAt(session: Session): number | null {
  try {
    const part = session.access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(part)) as { amr?: { timestamp?: unknown }[] };
    const times = (claims.amr ?? []).map(a => Number(a?.timestamp)).filter(t => Number.isFinite(t) && t > 0);
    return times.length ? Math.max(...times) * 1000 : null;
  } catch {
    return null;
  }
}

/** Whether a new or restored session may continue, and until when. */
export function checkSessionWindow(session: Session): { ok: true; endsAt: number } | { ok: false } {
  const now = Date.now();
  const at = signedInAt(session);
  let end = windowEnd();
  if (end == null) {
    // No marker: the sign-in just happened somewhere other than a login form (an email
    // link, registration), or "Remember me" was off and the browser has been closed since.
    if (at == null || now - at > FRESH_SIGN_IN_MS) return { ok: false };
    startSessionWindow(false);
    end = now + SESSION_MS;
  }
  const endsAt = at != null ? Math.min(end, at + SESSION_MS) : end;
  return endsAt > now ? { ok: true, endsAt } : { ok: false };
}
