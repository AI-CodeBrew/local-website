"use client";

import { useEffect, useState } from "react";
import { preconnect, preload } from "react-dom";
import { ChatboxColors, Crisp } from "crisp-sdk-web";
import { Loader2, X } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { openSupportChat } from "@/lib/supportChat";

const WEBSITE_ID = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID;
const CRISP_HOST = "https://client.crisp.chat/";
const CRISP_SCRIPT = `${CRISP_HOST}l.js`;
// Crisp loads a small script, which then loads the chat itself. It asks for each file once and
// gives up if a download fails, which leaves the page without a chat until it's refreshed.
// These are the waits before asking for a failed file again.
const RETRY_DELAYS_MS = [2_000, 8_000, 20_000];

/** The address of a Crisp script or stylesheet on the page, or null for anything else. */
function crispFile(el: EventTarget | null): string | null {
  const url =
    el instanceof HTMLScriptElement ? el.src : el instanceof HTMLLinkElement && el.rel === "stylesheet" ? el.href : "";
  return url.startsWith(CRISP_HOST) ? url : null;
}

/** Downloads a failed file again, by swapping its tag for a fresh copy (browsers never re-run the same tag). */
function reload(failed: Element) {
  const copy = document.createElement(failed.tagName);
  for (const { name, value } of Array.from(failed.attributes)) copy.setAttribute(name, value);
  failed.replaceWith(copy);
}
// How long a visitor who clicked waits before being offered WhatsApp instead.
const SLOW_MS = 12_000;

/**
 * Loads the Crisp live chat widget. Mounted once, in the root layout.
 *
 * The "Support" button is our own and is already in the page's HTML, as Crisp takes several
 * seconds to arrive. Clicking it early opens the chat as soon as Crisp is there. Crisp's own
 * button only shows while the chat is open, to close it (see "Support button" in globals.css).
 */
export function CrispChat() {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<"idle" | "opening" | "slow">("idle");
  const [unread, setUnread] = useState(0);

  if (WEBSITE_ID) {
    // Starts the download with the page instead of after it.
    preconnect("https://client.crisp.chat");
    preload(CRISP_SCRIPT, { as: "script" });
  }

  useEffect(() => {
    if (!WEBSITE_ID) return;

    const retries = new Map<string, number>();
    const retryTimers: number[] = [];
    // A file's error event doesn't bubble, so it's caught on the way down.
    const onError = (e: Event) => {
      const file = crispFile(e.target);
      if (!file) return;
      const tried = retries.get(file) ?? 0;
      if (tried >= RETRY_DELAYS_MS.length) return;
      retries.set(file, tried + 1);
      retryTimers.push(window.setTimeout(() => reload(e.target as Element), RETRY_DELAYS_MS[tried]));
    };
    window.addEventListener("error", onError, true);

    // Safe to call again: Crisp only injects its script once.
    Crisp.configure(WEBSITE_ID);
    Crisp.setColorTheme(ChatboxColors.Black);
    Crisp.message.onMessageReceived(() => setUnread(Crisp.chat.unreadCount()));
    Crisp.chat.onChatOpened(() => setUnread(0));

    const readyTimer = window.setInterval(() => {
      if (!document.querySelector(".crisp-client [role=button]")) return;
      window.clearInterval(readyTimer);
      setReady(true);
      setState("idle");
      setUnread(Crisp.chat.unreadCount());
    }, 200);

    return () => {
      window.removeEventListener("error", onError, true);
      retryTimers.forEach(id => window.clearTimeout(id));
      window.clearInterval(readyTimer);
      Crisp.message.offMessageReceived();
      Crisp.chat.offChatOpened();
    };
  }, []);

  useEffect(() => {
    if (state !== "opening") return;
    const id = window.setTimeout(() => setState("slow"), SLOW_MS);
    return () => window.clearTimeout(id);
  }, [state]);

  if (!WEBSITE_ID) return null;

  return (
    // Lines up with the close button Crisp shows here while the chat is open (closer to the corner on phones).
    <div className="support-button fixed bottom-3 right-6 z-[1000000] max-[450px]:bottom-2 max-[450px]:right-3.5 print:hidden">
      {state !== "idle" && (
        <div
          role="status"
          className="absolute bottom-full right-0 mb-3 w-60 rounded-xl bg-white p-3.5 pr-9 text-sm text-neutral-700 shadow-xl ring-1 ring-black/10"
        >
          {state === "opening" ? (
            "Opening the chat…"
          ) : (
            <>
              The chat is taking a while.{" "}
              <a
                href={COMPANY.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline underline-offset-2"
              >
                Message us on WhatsApp
              </a>
            </>
          )}
          <button
            type="button"
            onClick={() => setState("idle")}
            aria-label="Close"
            className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      )}
      <button
        type="button"
        aria-label={unread ? `Support chat, ${unread} new` : "Support chat"}
        onClick={() => {
          if (!ready) setState("opening");
          openSupportChat();
        }}
        className="group flex flex-col items-center rounded-full"
      >
        <span className="attention-button grid h-[54px] w-[54px] place-items-center rounded-full bg-gradient-to-r from-slate-950 via-slate-800 to-slate-700 text-white transition-transform duration-200 [animation-duration:2.8s] group-hover:scale-105">
          {state === "opening" ? (
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
          ) : (
            <svg viewBox="0 0 54 54" className="h-full w-full" aria-hidden>
              <path
                d="M12.6 19.6 39.2 16.3 40.4 31.9 32.2 33 28 39 23.2 34.2 14.4 35.2Z"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
        <span className="relative -mt-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold leading-none text-slate-900 shadow-md ring-1 ring-slate-900/10">
          Support
        </span>
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
    </div>
  );
}
