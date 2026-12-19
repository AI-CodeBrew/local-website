"use client";

import { useEffect, useState } from "react";
import { crispPush, openSupportChat } from "@/lib/supportChat";

const WEBSITE_ID = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID;
const CRISP_HOST = "https://client.crisp.chat/";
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

type LauncherSpot = { bottom: number; right: number; size: number };

/**
 * Places "Need help?" on Crisp's launcher. Mounted once, in the root layout.
 *
 * The chat itself is loaded by Crisp's snippet in the root layout head, so the
 * browser finds it with the page instead of after this component hydrates.
 * Crisp's own launcher is the only chat icon. The label hides while the chat is open.
 */
export function CrispChat() {
  const [spot, setSpot] = useState<LauncherSpot | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (!WEBSITE_ID) return;

    const retries = new Map<string, number>();
    const retryTimers: number[] = [];
    const retry = (failed: EventTarget | null) => {
      const file = crispFile(failed);
      if (!file) return;
      const tried = retries.get(file) ?? 0;
      if (tried >= RETRY_DELAYS_MS.length) return;
      retries.set(file, tried + 1);
      retryTimers.push(window.setTimeout(() => reload(failed as Element), RETRY_DELAYS_MS[tried]));
    };
    // A file's error event doesn't bubble, so it's caught on the way down.
    const onError = (e: Event) => retry(e.target);
    window.addEventListener("error", onError, true);
    // Files that failed before this ran were noted by the snippet in the root layout.
    window.crispFailed?.filter(el => el.isConnected).forEach(retry);

    crispPush(["config", "color:theme", ["black"]]);

    const sync = () => {
      const mark = document.querySelector<HTMLElement>(".crisp-client [data-maximized]");
      if (!mark) {
        setSpot(prev => (prev ? null : prev));
        setChatOpen(false);
        return;
      }
      const rect = mark.getBoundingClientRect();
      const open = mark.getAttribute("data-maximized") === "true";
      setChatOpen(prev => (prev === open ? prev : open));
      if (rect.width < 8 || rect.height < 8) {
        setSpot(prev => (prev ? null : prev));
        return;
      }
      const next = {
        bottom: Math.round(window.innerHeight - rect.bottom),
        right: Math.round(window.innerWidth - rect.right),
        size: Math.round(rect.width),
      };
      setSpot(prev =>
        prev && prev.bottom === next.bottom && prev.right === next.right && prev.size === next.size ? prev : next,
      );
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-maximized", "data-full-view"],
    });
    window.addEventListener("resize", sync);
    // Crisp can finish laying the launcher out after the first paint.
    const settle = window.setInterval(sync, 400);
    const stopSettle = window.setTimeout(() => window.clearInterval(settle), 15_000);

    return () => {
      window.removeEventListener("error", onError, true);
      window.removeEventListener("resize", sync);
      retryTimers.forEach(id => window.clearTimeout(id));
      window.clearInterval(settle);
      window.clearTimeout(stopSettle);
      observer.disconnect();
    };
  }, []);

  if (!WEBSITE_ID || !spot || chatOpen) return null;

  return (
    <div
      className="support-help pointer-events-none fixed z-[1000003] print:hidden"
      style={{ bottom: spot.bottom, right: spot.right, width: spot.size, height: spot.size }}
    >
      <button
        type="button"
        onClick={() => openSupportChat()}
        className="pointer-events-auto absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[11px] font-bold leading-none text-slate-900 shadow-md ring-1 ring-slate-900/10"
      >
        Need help?
      </button>
    </div>
  );
}
