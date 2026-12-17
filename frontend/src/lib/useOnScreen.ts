"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Whether an element is on the screen, and whether it has ever been (to play an entrance once).
 * `amount` is how much of it must show, from 0 to 1.
 */
export function useOnScreen<T extends Element>(amount = 0.3) {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: amount },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [amount]);

  return { ref, onScreen, seen };
}

/** Delay (and optionally length and letter count) in seconds for the tour-* animations in globals.css. */
export function timing(delay: number, length?: number, letters?: number): React.CSSProperties {
  return {
    "--d": `${delay}s`,
    ...(length ? { "--dur": `${length}s` } : {}),
    ...(letters ? { "--n": letters } : {}),
  } as React.CSSProperties;
}
