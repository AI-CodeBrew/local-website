"use client";

import { useState, type ReactNode } from "react";
import { isSupportChatReady, openSupportChat } from "@/lib/supportChat";

/**
 * Opens the live chat with `message` ready to send. If the chat hasn't appeared a
 * few seconds later (an ad blocker can stop it), says so under the button.
 */
export function AskChatButton({
  message,
  className,
  children,
}: {
  message: string;
  className?: string;
  children: ReactNode;
}) {
  const [unavailable, setUnavailable] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setUnavailable(false);
          openSupportChat(message);
          window.setTimeout(() => setUnavailable(!isSupportChatReady()), 4000);
        }}
      >
        {children}
      </button>
      {unavailable && (
        <p role="status" className="mt-2 text-xs text-red-600">
          The chat couldn&apos;t load. If you use an ad blocker, allow this site and try again.
        </p>
      )}
    </>
  );
}
