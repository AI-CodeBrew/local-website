"use client";

import { Fragment, useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Megaphone, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchPublishedBlasts, blastVisibleForMemberCity } from "@/lib/supabase/blastsApi";

/** Scroll speed in px per second, kept the same however long the text is. */
const SPEED = 55;

// Emoji render differently on every device (Windows shows the Pakistan flag as
// "PK"), so the ticker shows text only. Built with new RegExp because the TS
// target (ES2017) rejects \p{...} in a regex literal; every supported browser has it.
const EMOJI = new RegExp("[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\p{Emoji_Modifier}\\u20E3\\uFE0F\\u200D]", "gu");
const clean = (s: string) => s.replace(EMOJI, "").replace(/\s+/g, " ").trim();

// Dismissing stores a fingerprint of the announcements on screen; any new or
// edited announcement changes it, so the bar comes back by itself.
const DISMISS_KEY = "localbaba_announcements_dismissed";
const readDismissed = () => {
  try {
    return typeof window === "undefined" ? null : window.localStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
};

/**
 * Admin announcements ("blasts") as a one-line ticker that scrolls right to
 * left under the member navbar. It lives inside <main>, so on desktop it starts
 * to the right of the sidebar. Hover pauses it, the x hides it until an
 * announcement is added or edited, and nothing renders when there are no
 * announcements for the member's city.
 */
export function AnnouncementTicker() {
  const { member } = useAuth();
  const { data: blasts = [] } = useQuery({
    queryKey: ["blasts-published"],
    queryFn: fetchPublishedBlasts,
    staleTime: 30_000,
  });

  const items = useMemo(
    () =>
      blasts
        .filter(b => blastVisibleForMemberCity(b, member?.city))
        .map(b => ({ id: b.id, updatedAt: b.updatedAt, title: clean(b.title ?? ""), body: clean(b.body) }))
        .filter(a => a.title || a.body),
    [blasts, member?.city],
  );

  const fingerprint = items.map(a => `${a.id}@${a.updatedAt}`).join("|");
  const [dismissed, setDismissed] = useState(readDismissed);

  // Duration = one copy's width / SPEED, re-measured when the text or screen size changes.
  const measureRef = useCallback((copy: HTMLDivElement | null) => {
    const track = copy?.parentElement;
    if (!copy || !track) return;
    const ro = new ResizeObserver(() => {
      track.style.animationDuration = `${Math.max(10, copy.offsetWidth / SPEED)}s`;
    });
    ro.observe(copy);
    return () => ro.disconnect();
  }, []);

  if (!items.length || dismissed === fingerprint) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, fingerprint);
    } catch {
      /* private mode: still hide it for this visit */
    }
    setDismissed(fingerprint);
  };

  const dot = <span className="mx-6 h-1 w-1 shrink-0 rounded-full bg-border" />;

  const copy = (ref?: (el: HTMLDivElement | null) => void) => (
    // Each copy is at least as wide as the bar ([100cqw]), so a short message still loops without a gap jump.
    <div ref={ref} className="flex shrink-0 items-center min-w-[100cqw]">
      {items.map((a, i) => (
        <Fragment key={a.id}>
          {i > 0 && dot}
          <span className="whitespace-nowrap text-[13px] leading-none">
            {a.title && <span className="font-semibold text-foreground">{a.title}</span>}
            {a.title && a.body && <span className="mx-2.5 text-muted-foreground/50">·</span>}
            {a.body && <span className="text-muted-foreground">{a.body}</span>}
          </span>
        </Fragment>
      ))}
      {dot}
    </div>
  );

  return (
    <section
      aria-label="Announcements"
      className="sticky top-16 z-30 flex h-10 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-8"
    >
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-2 py-1 text-[11px] font-semibold text-primary ring-1 ring-inset ring-primary/20 sm:px-2.5">
        <Megaphone size={13} aria-hidden />
        <span className="hidden sm:inline">Announcements</span>
      </span>

      {/* Full text for screen readers; the moving copies below are decoration. */}
      <ul className="sr-only">
        {items.map(a => (
          <li key={a.id}>{[a.title, a.body].filter(Boolean).join(": ")}</li>
        ))}
      </ul>

      <div
        aria-hidden
        className="group relative h-full min-w-0 flex-1 overflow-hidden [container-type:inline-size] [mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)]"
      >
        <div className="animate-marquee flex h-full w-max items-center group-hover:[animation-play-state:paused]">
          {copy(measureRef)}
          {copy()}
        </div>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="-mr-1 shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        aria-label="Hide announcements"
        title="Hide announcements"
      >
        <X size={14} />
      </button>
    </section>
  );
}
