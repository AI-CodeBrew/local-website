// Phone-number sign-in goes through the Flask backend, which finds the account and checks the
// password there (see backend/app/api/member_auth/routes.py), so the browser never learns
// which email a number belongs to.

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const REQUEST_TIMEOUT_MS = 20000;

export type PhoneSignInResult =
  | { ok: true; session: { access_token: string; refresh_token: string } }
  /** `wrong`: the number or password didn't match. Otherwise `message` says what happened. */
  | { ok: false; wrong?: boolean; message?: string };

/** Whether what was typed in the "email or phone" box is a phone number. */
export function isPhoneNumber(value: string): boolean {
  const digits = value.replace(/\D/g, "").length;
  return /^[+\d][\d\s().-]*$/.test(value.trim()) && digits >= 10 && digits <= 15;
}

export async function phoneSignIn(phone: string, password: string): Promise<PhoneSignInResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(`${BACKEND_URL}/api/member-auth/phone-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
      cache: "no-store",
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => null)) as {
      success?: boolean;
      error?: string;
      session?: { access_token?: string; refresh_token?: string };
    } | null;
    const access_token = data?.session?.access_token;
    const refresh_token = data?.session?.refresh_token;
    if (res.ok && data?.success && access_token && refresh_token) {
      return { ok: true, session: { access_token, refresh_token } };
    }
    if (res.status === 401) return { ok: false, wrong: true };
    return { ok: false, message: data?.error };
  } catch {
    return { ok: false, message: "Phone sign-in isn't available right now. Please sign in with your email, or try again later." };
  } finally {
    clearTimeout(timeout);
  }
}
