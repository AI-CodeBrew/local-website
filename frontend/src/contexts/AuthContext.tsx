import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Member } from "@/data/mockData";
import {
  applicationToMember,
  fetchMyMembershipApplicationForUser,
  tryInsertMembershipFromSignupMetadata,
} from "@/lib/supabase/applicationsApi";
import { memberSignInErrorMessage, WRONG_CREDENTIALS_MESSAGE } from "@/lib/authMessages";
import { adminSignIn, type AdminSignInResult } from "@/lib/api/adminAuthApi";
import { isPhoneNumber, phoneSignIn } from "@/lib/api/memberAuthApi";
import { isCorruptAuthSessionError } from "@/lib/supabase/authErrors";
import { checkSubscriptionStatus } from "@/lib/api/subscriptionApi";
import { checkSessionWindow, clearSessionWindow, startSessionWindow } from "@/lib/sessionPolicy";

type SubscriptionStatus = "pending" | "active" | "rejected" | "expired" | "none";

interface AuthState {
  authReady: boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  member: Member | null;
  /** `identifier`: the member's email or phone number. `remember`: stay signed in after the browser closes (for up to 12 hours). */
  login: (identifier: string, password: string, remember?: boolean) => Promise<{ ok: boolean; message?: string }>;
  adminLogin: (email: string, password: string, remember?: boolean) => Promise<Omit<AdminSignInResult, "session">>;
  /** Re-load member/admin state from the current Supabase session (e.g. after registration completes). */
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  /** Fetched once per member session and shared everywhere, so pages don't each re-fetch and flash a "locked" state on load. */
  isSubscribed: boolean;
  subscriptionStatus: SubscriptionStatus;
  subscriptionLoading: boolean;
  refreshSubscription: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

function isAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const expected = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim();
  if (!expected) return false;
  return email.toLowerCase() === expected.toLowerCase();
}

function applyAdminFromSession(session: Session | null, setIsAdmin: (v: boolean) => void) {
  setIsAdmin(isAdminEmail(session?.user?.email));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>("none");
  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  // When the current sign-in has to end (see lib/sessionPolicy.ts); null when signed out.
  const sessionEndsAt = useRef<number | null>(null);

  const endSession = useCallback(async () => {
    sessionEndsAt.current = null;
    clearSessionWindow();
    // Let Supabase finish the auth event that may have led here before signing out.
    await new Promise(resolve => setTimeout(resolve, 0));
    // Only this browser: the user may also be signed in on another device.
    await createClient().auth.signOut({ scope: "local" });
    setIsAdmin(false);
    setIsLoggedIn(false);
    setMember(null);
  }, []);

  const applySession = useCallback(async (session: Session | null) => {
    if (session?.user) {
      const sessionWindow = checkSessionWindow(session);
      if (!sessionWindow.ok) {
        await endSession();
        return;
      }
      sessionEndsAt.current = sessionWindow.endsAt;
    } else {
      sessionEndsAt.current = null;
    }
    applyAdminFromSession(session, setIsAdmin);
    if (!session?.user) {
      setIsLoggedIn(false);
      setMember(null);
      return;
    }

    if (isAdminEmail(session.user.email)) {
      setIsLoggedIn(false);
      setMember(null);
      return;
    }

    try {
      let app = await fetchMyMembershipApplicationForUser(session.user.id);
      if (!app) {
        await tryInsertMembershipFromSignupMetadata(session);
        app = await fetchMyMembershipApplicationForUser(session.user.id);
      }
      if (!app) {
        setIsLoggedIn(false);
        setMember(null);
        return;
      }
      if (app.status !== "approved") {
        await createClient().auth.signOut();
        setIsLoggedIn(false);
        setMember(null);
        setIsAdmin(false);
        return;
      }
      setMember(applicationToMember(app));
      setIsLoggedIn(true);
    } catch {
      setIsLoggedIn(false);
      setMember(null);
    }
  }, [endSession]);

  const refreshAuth = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.getSession();
    if (error && isCorruptAuthSessionError(error)) {
      await supabase.auth.signOut();
      await applySession(null);
      return;
    }
    await applySession(data.session);
  }, [applySession]);

  const refreshSubscription = useCallback(async () => {
    if (!member?.email) {
      setIsSubscribed(false);
      setSubscriptionStatus("none");
      setSubscriptionLoading(false);
      return;
    }
    setSubscriptionLoading(true);
    const sub = await checkSubscriptionStatus(member.email);
    setIsSubscribed(sub.isSubscribed);
    setSubscriptionStatus(sub.status);
    setSubscriptionLoading(false);
  }, [member?.email]);

  useEffect(() => {
    void refreshSubscription();
  }, [refreshSubscription]);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    void (async () => {
      const { data, error } = await supabase.auth.getSession();
      if (cancelled) return;
      if (error && isCorruptAuthSessionError(error)) {
        await supabase.auth.signOut();
        await applySession(null);
      } else {
        await applySession(data.session);
      }
      if (!cancelled) setAuthReady(true);
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySession(session);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [applySession]);

  // End the session on time even while the page stays open.
  useEffect(() => {
    if (!isLoggedIn && !isAdmin) return;
    const check = () => {
      const end = sessionEndsAt.current;
      if (end != null && Date.now() >= end) {
        void endSession().then(() => toast.info("Your session has ended. Please sign in again."));
      }
    };
    const id = setInterval(check, 30_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [isLoggedIn, isAdmin, endSession]);

  const memberSignIn = useCallback(
    async (identifier: string, password: string) => {
      const supabase = createClient();
      let result;
      if (isPhoneNumber(identifier)) {
        const phone = await phoneSignIn(identifier, password);
        if (!phone.ok) {
          return { ok: false, message: phone.wrong ? WRONG_CREDENTIALS_MESSAGE : phone.message };
        }
        result = await supabase.auth.setSession(phone.session);
      } else {
        result = await supabase.auth.signInWithPassword({
          email: identifier.trim().toLowerCase(),
          password,
        });
      }
      const { data, error } = result;
      if (error) {
        return {
          ok: false,
          message: memberSignInErrorMessage(error, "Could not sign you in. Try again."),
        };
      }
      if (!data.session) {
        return {
          ok: false,
          message:
            "Please confirm your email using the link we sent you when you signed up, then try signing in again.",
        };
      }

      await applySession(data.session);

      let app;
      try {
        app = await fetchMyMembershipApplicationForUser(data.session.user.id);
      } catch (e) {
        await supabase.auth.signOut();
        await applySession(null);
        const msg = e instanceof Error ? e.message : "Could not load your member profile.";
        return { ok: false, message: msg || "Could not verify your account. Try again." };
      }

      if (!app || app.status !== "approved") {
        await supabase.auth.signOut();
        await applySession(null);
        if (!app) {
          return {
            ok: false,
            message:
              "We could not find your member profile for this account. Try signing up again with the same email, or use a different email if that address is already taken.",
          };
        }
        return { ok: false, message: "Your membership is not active. Contact support if you need help." };
      }

      return { ok: true };
    },
    [applySession],
  );

  const login = useCallback(
    async (identifier: string, password: string, remember = false) => {
      if (isAdminEmail(identifier.trim())) {
        // The admin account never signs in here, and the reply must look exactly like a
        // wrong password: this page shouldn't reveal which email is the admin's, or let
        // anyone guess the admin password around the admin login's attempt limit.
        await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 400));
        return { ok: false, message: WRONG_CREDENTIALS_MESSAGE };
      }
      // Set before signing in, so the new session is accepted the moment it arrives.
      startSessionWindow(remember);
      const result = await memberSignIn(identifier, password);
      if (!result.ok) clearSessionWindow();
      return result;
    },
    [memberSignIn],
  );

  const adminLogin = useCallback(
    async (email: string, password: string, remember = false) => {
      // Checked by the backend, which also limits failed attempts.
      const { session, ...result } = await adminSignIn(email.trim().toLowerCase(), password);
      if (!result.ok || !session) return result;
      startSessionWindow(remember);
      const supabase = createClient();
      const { data, error } = await supabase.auth.setSession(session);
      if (error || !data.session) {
        clearSessionWindow();
        return { ok: false, message: "Signed in, but the session couldn't be started. Try again." };
      }
      await applySession(data.session);
      return { ok: true };
    },
    [applySession],
  );

  const logoutAdmin = useCallback(async () => {
    sessionEndsAt.current = null;
    clearSessionWindow();
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsAdmin(false);
    setIsLoggedIn(false);
    setMember(null);
  }, []);

  const logout = useCallback(async () => {
    sessionEndsAt.current = null;
    clearSessionWindow();
    await createClient().auth.signOut();
    setIsLoggedIn(false);
    setMember(null);
    setIsAdmin(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        isLoggedIn,
        isAdmin,
        member,
        login,
        adminLogin,
        refreshAuth,
        logout,
        logoutAdmin,
        isSubscribed,
        subscriptionStatus,
        subscriptionLoading,
        refreshSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
