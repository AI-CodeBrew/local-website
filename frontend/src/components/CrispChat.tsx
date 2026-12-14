"use client";

import { useEffect } from "react";
import { Crisp } from "crisp-sdk-web";

/** Loads the Crisp live chat widget. Mounted once, in the root layout. */
export function CrispChat() {
  useEffect(() => {
    const websiteId = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID;
    if (!websiteId) return;
    // Safe to call again: Crisp only injects its script once.
    Crisp.configure(websiteId);
  }, []);

  return null;
}
