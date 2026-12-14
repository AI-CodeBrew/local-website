"use client";

import type { ReactNode } from "react";
import { openSupportChat } from "@/lib/supportChat";

/** A button that opens the Crisp live chat, for use in server components such as the footer. */
export function ChatButton({ className, children, message }: { className?: string; children: ReactNode; message?: string }) {
  return (
    <button type="button" onClick={() => openSupportChat(message)} className={className}>
      {children}
    </button>
  );
}
