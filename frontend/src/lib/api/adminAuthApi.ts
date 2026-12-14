// Admin sign-in goes through the Flask backend, which limits failed attempts
// (see backend/app/api/admin_auth/routes.py). Calling Supabase Auth from the
// browser here would let anyone skip that limit.

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const REQUEST_TIMEOUT_MS = 15000;

export interface AdminSignInResult {
  ok: boolean;
  message?: string;
  /** Seconds until admin login is allowed again, when it is locked. */
  retryAfter?: number;
  /** Tries left before the lock, after a wrong attempt. */
  attemptsLeft?: number;
  session?: { access_token: string; refresh_token: string };
}

interface AdminAuthResponse {
  success?: boolean;
  error?: string;
  retryAfter?: number;
  attemptsLeft?: number;
  session?: { access_token?: string; refresh_token?: string };
}

async function call(path: string, init: RequestInit = {}): Promise<{ status: number; data: AdminAuthResponse | null } | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${BACKEND_URL}/api/admin-auth${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
      cache: "no-store",
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => null)) as AdminAuthResponse | null;
    return { status: res.status, data };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function adminSignIn(email: string, password: string): Promise<AdminSignInResult> {
  const res = await call("/login", { method: "POST", body: JSON.stringify({ email, password }) });
  if (!res) return { ok: false, message: "Could not reach the server. Check your connection and try again." };
  const { status, data } = res;
  const access_token = data?.session?.access_token;
  const refresh_token = data?.session?.refresh_token;
  if (status === 200 && data?.success && access_token && refresh_token) {
    return { ok: true, session: { access_token, refresh_token } };
  }
  return {
    ok: false,
    message: data?.error || "Login failed. Try again.",
    retryAfter: typeof data?.retryAfter === "number" && data.retryAfter > 0 ? data.retryAfter : undefined,
    attemptsLeft: typeof data?.attemptsLeft === "number" ? data.attemptsLeft : undefined,
  };
}

/** Seconds left on a running lock for this network address, or 0. Null if the server couldn't be reached. */
export async function fetchAdminLoginLock(): Promise<number | null> {
  const res = await call("/status");
  if (!res?.data?.success) return null;
  return typeof res.data.retryAfter === "number" ? Math.max(0, res.data.retryAfter) : 0;
}
