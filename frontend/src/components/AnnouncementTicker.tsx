"use client";

import { Fragment, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { fetchPublishedBlasts, blastVisibleForMemberCity } from "@/lib/supabase/blastsApi";

/** Scroll speed in px per second, kept the same however long the text is. */
const SPEED = 55;

// Emoji render differently on every device (Windows shows the Pakistan flag as
// "PK"), so the ticker shows text only. Built with new RegExp because the TS
// target (ES2017) rejects \p{...} in a regex literal; every supported browser has it.
const EMOJI = new RegExp("[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\p{Emoji_Modifier}\\u20E3\\uFE0F\\u200D]", "gu");
const clean = (s: string) => s.replace(EMOJI, "").replace(/\s+/g, " ").trim();

/**
 * The seller portal's updates ticker: the admin's published blasts, scrolling right to
 * left in an orange bar under the member navbar. It always stays (there is no close
 * button). It lives inside <main>, so on desktop it starts to the right of the sidebar.
 * Hover pauses it, and nothing renders when there are no updates for the member's city.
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

  if (!items.length) return null;

  const dot = (
    <span className="mx-6 shrink-0 text-[10px] text-primary-foreground/70" aria-hidden>
      ◆
    </span>
  );

  const copy = (ref?: (el: HTMLDivElement | null) => void) => (
    // Each copy is at least as wide as the bar ([100cqw]), so a short message still loops without a gap jump.
    <div ref={ref} className="flex shrink-0 items-center min-w-[100cqw]">
      {items.map((a, i) => (
        <Fragment key={a.id}>
          {i > 0 && dot}
          <span className="whitespace-nowrap text-[13px] leading-none sm:text-sm">
            {a.title && <span className="font-bold text-primary-foreground">{a.title}</span>}
            {a.title && a.body && <span className="mx-2.5 text-primary-foreground/60">·</span>}
            {a.body && <span className="font-medium text-primary-foreground/90">{a.body}</span>}
          </span>
        </Fragment>
      ))}
      {dot}
    </div>
  );

  return (
    <section
      data-ticker
      aria-label="Latest updates"
      className="sticky top-16 z-30 flex h-10 items-center bg-primary text-primary-foreground shadow-sm sm:h-11"
    >
      {/* Full text for screen readers; the moving copies below are decoration. */}
      <ul className="sr-only">
        {items.map(a => (
          <li key={a.id}>{[a.title, a.body].filter(Boolean).join(": ")}</li>
        ))}
      </ul>

      <div
        aria-hidden
        className="group relative h-full min-w-0 flex-1 overflow-hidden [container-type:inline-size] [mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-24px),transparent)]"
      >
        <div className="animate-marquee flex h-full w-max items-center group-hover:[animation-play-state:paused]">
          {copy(measureRef)}
          {copy()}
        </div>
      </div>
    </section>
  );
}
