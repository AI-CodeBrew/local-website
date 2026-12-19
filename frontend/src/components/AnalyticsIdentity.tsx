"use client";

import { useEffect, useRef } from "react";
import posthog from "posthog-js";
import { useAuth } from "@/contexts/AuthContext";
import { track } from "@/lib/analytics";

const WHATSAPP_GROUP = "chat.whatsapp.com";
const WHATSAPP_CHAT = ["wa.me", "api.whatsapp.com"];

/** Tells PostHog who is visiting (by member ID only), and counts clicks on any WhatsApp link. Mounted once, in Providers. */
export function AnalyticsIdentity() {
  const { authReady, isAdmin, member } = useAuth();
  const memberId = member?.id;
  const identified = useRef(false);

  useEffect(() => {
    if (!authReady || !posthog.__loaded) return;
    if (isAdmin) {
      // Our own team: this browser stays uncounted, also on the public pages and after signing out.
      posthog.opt_out_capturing();
    } else if (memberId) {
      if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing({ captureEventName: false });
      posthog.identify(memberId);
      identified.current = true;
    } else if (identified.current) {
      // Signed out: whoever uses this browser next is someone else.
      posthog.reset();
      identified.current = false;
    }
  }, [authReady, isAdmin, memberId]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link) return;
      if (link.hostname === WHATSAPP_GROUP) track("whatsapp_clicked", { opens: "group" });
      else if (WHATSAPP_CHAT.includes(link.hostname)) track("whatsapp_clicked", { opens: "chat" });
    };
    // On the way down, so it's counted even if the link's own handler closes the popup it's in.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
