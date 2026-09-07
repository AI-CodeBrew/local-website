import { createClient } from "@/lib/supabase/client";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
const REQUEST_TIMEOUT_MS = 10000;

export interface CustomerIssueUser {
  id: string;
  authUserId?: string;
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  businessName: string;
  status: string;
  appliedAt?: string;
}

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await createClient().auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function safeJson(res: Response): Promise<any | null> {
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return null;
  return res.json().catch(() => null);
}

/** Search for customers by email, WhatsApp, name, or business name */
export async function searchCustomerIssues(query: string = ""): Promise<{
  success: boolean;
  customers: CustomerIssueUser[];
  error?: string;
}> {
  try {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = new URL("/api/admin/customer-issues/search", origin || "http://localhost:3000");
    if (query) url.searchParams.set("q", query);

    const res = await fetch(url.toString(), {
      cache: "no-store",
    });

    const data = await safeJson(res);
    if (res.ok && data?.success) {
      return { success: true, customers: (data.customers || []) as CustomerIssueUser[] };
    }
    return { success: false, customers: [], error: data?.error || "Failed to search customers." };
  } catch (err: any) {
    return { success: false, customers: [], error: err?.message || "Could not reach server." };
  }
}

/** Reset customer password and return updated customer details */
export async function resetCustomerPassword(params: {
  email?: string;
  newPassword: string;
  userId?: string;
}): Promise<{
  success: boolean;
  message?: string;
  customer?: CustomerIssueUser;
  newPassword?: string;
  error?: string;
}> {
  try {
    const res = await fetch("/api/admin/customer-issues/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = await safeJson(res);
    if (res.ok && data?.success) {
      return {
        success: true,
        message: data.message,
        customer: data.customer,
        newPassword: data.newPassword,
      };
    }
    return { success: false, error: data?.error || "Could not reset password." };
  } catch (err: any) {
    return { success: false, error: err?.message || "Could not reach server." };
  }
}
