"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Loader2, X, ZoomIn, ZoomOut } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeHover(onChange: () => void) {
  const mq = window.matchMedia(HOVER_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** True on devices with a real mouse (desktop), false on touch screens and during SSR. */
function useCanHover() {
  return useSyncExternalStore(
    subscribeHover,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => false,
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ------------------------------------------------------------------ */
/* MagnifierImage: magnifying-glass lens on the product page's photo   */
/* ------------------------------------------------------------------ */

type MagnifierProps = {
  src: string;
  alt: string;
  /** Called on click / tap / Enter: open the full-screen viewer. */
  onOpen: () => void;
  /** How much the lens magnifies. */
  zoom?: number;
  /** Lens diameter in px with a mouse. */
  lensSize?: number;
  /** Lens diameter in px on touch screens. */
  touchLensSize?: number;
};

type LensMode = "mouse" | "touch";

/** How long a finger must rest on the photo before the lens appears (shorter = scroll gestures win). */
const HOLD_MS = 180;
/** Finger movement (px) before the hold counts as a scroll instead. */
const SCROLL_SLOP = 8;
/** Gap between the fingertip and the lens on touch screens. */
const FINGER_GAP = 24;

/**
 * Fills its (positioned) parent with an object-cover image and shows a round
 * magnifying-glass lens:
 *  - mouse: the lens follows the cursor while hovering;
 *  - touch: press and hold, then slide; the lens sits just above the finger
 *    (below it near the top edge) so the finger never covers it. A quick tap
 *    still opens the viewer and a normal swipe still scrolls the page.
 * Lens position is written straight to the DOM inside requestAnimationFrame,
 * so moving never re-renders React.
 */
export function MagnifierImage({ src, alt, onOpen, zoom = 2.5, lensSize = 180, touchLensSize = 140 }: MagnifierProps) {
  const canHover = useCanHover();
  const imgRef = useRef<HTMLImageElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const lensGlassRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const [active, setActive] = useState(false);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const moveLens = useCallback(
    (clientX: number, clientY: number, mode: LensMode) => {
      const img = imgRef.current;
      const lens = lensRef.current;
      const glass = lensGlassRef.current;
      if (!img || !lens || !glass) return;

      const rect = img.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      // The photo is object-cover, so work out the size/offset it is actually drawn at.
      const nw = img.naturalWidth || rect.width;
      const nh = img.naturalHeight || rect.height;
      const cover = Math.max(rect.width / nw, rect.height / nh);
      const drawnW = nw * cover;
      const drawnH = nh * cover;
      const ix = x - (rect.width - drawnW) / 2;
      const iy = y - (rect.height - drawnH) / 2;

      const size = mode === "touch" ? touchLensSize : lensSize;
      const half = size / 2;
      let lx = x - half;
      let ly = y - half;
      if (mode === "touch") {
        // Above the finger; below it if there's no room; always fully inside the photo.
        ly = y - FINGER_GAP - size >= 0 ? y - FINGER_GAP - size : y + FINGER_GAP;
        lx = clamp(lx, 0, Math.max(0, rect.width - size));
        ly = clamp(ly, 0, Math.max(0, rect.height - size));
      }

      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        lens.style.width = `${size}px`;
        lens.style.height = `${size}px`;
        lens.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
        glass.style.backgroundSize = `${drawnW * zoom}px ${drawnH * zoom}px`;
        glass.style.backgroundPosition = `${half - ix * zoom}px ${half - iy * zoom}px`;
      });
    },
    [lensSize, touchLensSize, zoom],
  );

  // Touch: press-and-hold lens. Native listeners because touchmove must be
  // non-passive to stop the page scrolling while the lens is out. React 19
  // runs the returned cleanup when the node goes away.
  const touchRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      let timer = 0;
      let lensOn = false;
      let start: Point | null = null;
      let last: Point | null = null;

      const reset = () => {
        window.clearTimeout(timer);
        start = null;
        last = null;
      };
      const onStart = (e: TouchEvent) => {
        if (e.touches.length !== 1) {
          reset();
          return;
        }
        const t = e.touches[0];
        start = last = { x: t.clientX, y: t.clientY };
        timer = window.setTimeout(() => {
          if (!last) return;
          lensOn = true;
          moveLens(last.x, last.y, "touch");
          setActive(true);
        }, HOLD_MS);
      };
      const onMove = (e: TouchEvent) => {
        const t = e.touches[0];
        if (!t) return;
        if (lensOn) {
          e.preventDefault(); // keep the page still while magnifying
          moveLens(t.clientX, t.clientY, "touch");
          return;
        }
        if (start && Math.hypot(t.clientX - start.x, t.clientY - start.y) > SCROLL_SLOP) reset(); // it's a scroll
        else last = { x: t.clientX, y: t.clientY };
      };
      const onEnd = (e: TouchEvent) => {
        reset();
        if (!lensOn) return; // plain tap: the click opens the viewer as usual
        e.preventDefault(); // magnifying, not tapping: don't open the viewer
        lensOn = false;
        setActive(false);
      };
      // Stop the long-press "save image" menu from popping up over the lens.
      const onContextMenu = (e: Event) => {
        if (lensOn || start) e.preventDefault();
      };

      node.addEventListener("touchstart", onStart, { passive: true });
      node.addEventListener("touchmove", onMove, { passive: false });
      node.addEventListener("touchend", onEnd, { passive: false });
      node.addEventListener("touchcancel", onEnd, { passive: false });
      node.addEventListener("contextmenu", onContextMenu);
      return () => {
        window.clearTimeout(timer);
        node.removeEventListener("touchstart", onStart);
        node.removeEventListener("touchmove", onMove);
        node.removeEventListener("touchend", onEnd);
        node.removeEventListener("touchcancel", onEnd);
        node.removeEventListener("contextmenu", onContextMenu);
      };
    },
    [moveLens],
  );

  const isMouse = (e: React.PointerEvent) => e.pointerType === "mouse" || e.pointerType === "pen";

  return (
    <div
      ref={touchRef}
      role="button"
      tabIndex={0}
      aria-label={`Enlarge image: ${alt}`}
      onClick={onOpen}
      onKeyDown={e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      onPointerEnter={e => {
        if (!isMouse(e)) return;
        moveLens(e.clientX, e.clientY, "mouse");
        setActive(true);
      }}
      onPointerMove={e => isMouse(e) && moveLens(e.clientX, e.clientY, "mouse")}
      onPointerLeave={e => isMouse(e) && setActive(false)}
      className="absolute inset-0 cursor-zoom-in select-none outline-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- CDN product photo, same as ProductMedia */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        draggable={false}
        className="w-full h-full object-cover select-none [-webkit-touch-callout:none]"
      />

      <div ref={lensRef} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform">
        <div
          ref={lensGlassRef}
          className={`h-full w-full rounded-full border-[3px] border-white bg-white bg-no-repeat shadow-[0_12px_32px_rgba(0,0,0,0.28),0_0_0_1px_rgba(0,0,0,0.08)] transition-[opacity,transform] duration-200 ease-out ${
            active ? "opacity-100 scale-100" : "opacity-0 scale-75"
          }`}
          style={{ backgroundImage: `url(${JSON.stringify(src)})` }}
        />
      </div>

      <span
        className={`pointer-events-none absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity duration-200 ${
          active ? "opacity-0" : "opacity-100"
        }`}
      >
        <ZoomIn size={14} />
        {canHover ? "Click to enlarge" : "Hold to magnify · Tap to enlarge"}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ImageLightbox: full-screen zoom viewer                              */
/* ------------------------------------------------------------------ */

type View = { s: number; x: number; y: number };
type Anim = "smooth" | "fast" | "none";
type Point = { x: number; y: number };
type Gesture =
  | { kind: "pan"; startX: number; startY: number; origin: View; moved: boolean; onImage: boolean }
  | { kind: "pinch"; dist0: number; mid0: Point; origin: View };

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const CLICK_ZOOM = 2.5;
const STEP = 1.5;
const SWIPE_PX = 60;
const IDENTITY: View = { s: 1, x: 0, y: 0 };

const TRANSITIONS: Record<Anim, string> = {
  smooth: "transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease",
  fast: "transform 120ms ease-out, opacity 300ms ease",
  none: "opacity 300ms ease",
};

type LightboxProps = {
  images: string[];
  index: number;
  open: boolean;
  alt: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

/**
 * Full-screen image viewer. Click/tap or scroll to zoom, drag to pan, pinch
 * on touch screens, swipe or arrow keys to change photo, Esc to close.
 * Render it with a new `key` each time it opens so it starts un-zoomed.
 */
export function ImageLightbox({ images, index, open, alt, onIndexChange, onClose }: LightboxProps) {
  const count = images.length;
  const current = clamp(index, 0, Math.max(0, count - 1));
  const src = images[current];

  const [view, setView] = useState<View>(IDENTITY);
  const [anim, setAnim] = useState<Anim>("smooth");
  const [dragging, setDragging] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);

  const viewRef = useRef<View>(IDENTITY);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);

  const apply = useCallback((next: View, a: Anim) => {
    viewRef.current = next;
    setView(next);
    setAnim(a);
  }, []);

  /** Pointer position relative to the centre of the stage (= centre of the photo at rest). */
  const toStage = useCallback((clientX: number, clientY: number): Point => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 };
  }, []);

  /** Size the photo is drawn at when un-zoomed (object-contain inside its box). */
  const fittedSize = useCallback(() => {
    const img = imgRef.current;
    if (!img) return null;
    const bw = img.offsetWidth;
    const bh = img.offsetHeight;
    const nw = img.naturalWidth || bw;
    const nh = img.naturalHeight || bh;
    const k = Math.min(bw / nw, bh / nh);
    return { w: nw * k, h: nh * k };
  }, []);

  /** Keep the zoomed photo covering the screen: no panning past its edges. */
  const clampView = useCallback(
    (v: View): View => {
      if (v.s <= MIN_ZOOM) return IDENTITY;
      const size = fittedSize();
      const stage = stageRef.current;
      if (!size || !stage) return v;
      const maxX = Math.max(0, (size.w * v.s - stage.clientWidth) / 2);
      const maxY = Math.max(0, (size.h * v.s - stage.clientHeight) / 2);
      return { s: v.s, x: clamp(v.x, -maxX, maxX), y: clamp(v.y, -maxY, maxY) };
    },
    [fittedSize],
  );

  /** Zoom to scale `target`, keeping the photo point under `p` fixed on screen. */
  const zoomTo = useCallback(
    (target: number, p: Point, a: Anim) => {
      const v = viewRef.current;
      const s = clamp(target, MIN_ZOOM, MAX_ZOOM);
      const k = s / v.s;
      apply(clampView({ s, x: p.x - k * (p.x - v.x), y: p.y - k * (p.y - v.y) }), a);
    },
    [apply, clampView],
  );

  const goTo = useCallback(
    (i: number, dir: -1 | 1) => {
      if (count < 2) return;
      apply(IDENTITY, "none");
      setDirection(dir);
      onIndexChange((i + count) % count);
    },
    [apply, count, onIndexChange],
  );

  // Wheel / trackpad zoom. Attached natively so it can preventDefault (React's
  // onWheel is passive); React 19 runs the returned cleanup when the node goes.
  const stageCallbackRef = useCallback(
    (node: HTMLDivElement | null) => {
      stageRef.current = node;
      if (!node) return;
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
        const speed = e.ctrlKey ? 0.01 : 0.0015; // ctrlKey = trackpad pinch
        zoomTo(viewRef.current.s * Math.exp(-dy * speed), toStage(e.clientX, e.clientY), "fast");
      };
      node.addEventListener("wheel", onWheel, { passive: false });
      return () => {
        node.removeEventListener("wheel", onWheel);
        stageRef.current = null;
      };
    },
    [zoomTo, toStage],
  );

  const isOnImage = (p: Point) => {
    const size = fittedSize();
    if (!size) return false;
    const v = viewRef.current;
    return Math.abs(p.x - v.x) <= (size.w * v.s) / 2 && Math.abs(p.y - v.y) <= (size.h * v.s) / 2;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 1) {
      gesture.current = {
        kind: "pan",
        startX: e.clientX,
        startY: e.clientY,
        origin: viewRef.current,
        moved: false,
        onImage: isOnImage(toStage(e.clientX, e.clientY)),
      };
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = {
        kind: "pinch",
        dist0: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        mid0: toStage((a.x + b.x) / 2, (a.y + b.y) / 2),
        origin: viewRef.current,
      };
      setDragging(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) {
      // Plain mouse hover: zoom-in cursor over the photo, normal cursor over the
      // dark background (where a click closes). While zoomed the grab class applies.
      if (e.pointerType === "mouse") {
        e.currentTarget.style.cursor =
          viewRef.current.s <= MIN_ZOOM && isOnImage(toStage(e.clientX, e.clientY)) ? "zoom-in" : "";
      }
      return;
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;

    if (g.kind === "pinch") {
      if (pointers.current.size < 2) return;
      const [a, b] = [...pointers.current.values()];
      const mid = toStage((a.x + b.x) / 2, (a.y + b.y) / 2);
      const s = clamp((g.origin.s * Math.hypot(a.x - b.x, a.y - b.y)) / g.dist0, MIN_ZOOM, MAX_ZOOM);
      const k = s / g.origin.s;
      apply(clampView({ s, x: mid.x - k * (g.mid0.x - g.origin.x), y: mid.y - k * (g.mid0.y - g.origin.y) }), "none");
      return;
    }

    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (!g.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      g.moved = true;
      setDragging(true);
    }
    if (g.origin.s > MIN_ZOOM) {
      apply(clampView({ s: g.origin.s, x: g.origin.x + dx, y: g.origin.y + dy }), "none");
    } else if (count > 1) {
      apply({ s: 1, x: dx, y: 0 }, "none"); // swipe preview: photo follows the finger
    }
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    const g = gesture.current;

    // Lifted one finger of a pinch: carry on panning with the other.
    if (g?.kind === "pinch" && pointers.current.size === 1) {
      const [rest] = [...pointers.current.values()];
      gesture.current = { kind: "pan", startX: rest.x, startY: rest.y, origin: viewRef.current, moved: true, onImage: false };
      return;
    }
    if (pointers.current.size > 0) return;

    gesture.current = null;
    setDragging(false);
    if (!g || g.kind !== "pan") return;

    if (e.type === "pointercancel") {
      if (viewRef.current.s <= MIN_ZOOM) apply(IDENTITY, "smooth");
      return;
    }

    if (!g.moved) {
      // A click / tap.
      if (g.onImage) {
        if (viewRef.current.s > MIN_ZOOM) apply(IDENTITY, "smooth");
        else zoomTo(CLICK_ZOOM, toStage(e.clientX, e.clientY), "smooth");
      } else if (viewRef.current.s <= MIN_ZOOM) {
        onClose(); // click on the dark background
      }
      return;
    }

    if (g.origin.s <= MIN_ZOOM) {
      const dx = e.clientX - g.startX;
      if (count > 1 && Math.abs(dx) > SWIPE_PX) goTo(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      else apply(IDENTITY, "smooth");
    }
  };

  const zoomStep = (factor: number) => zoomTo(viewRef.current.s * factor, { x: 0, y: 0 }, "smooth");

  const onKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowRight":
        goTo(current + 1, 1);
        break;
      case "ArrowLeft":
        goTo(current - 1, -1);
        break;
      case "+":
      case "=":
        zoomStep(STEP);
        break;
      case "-":
      case "_":
        zoomStep(1 / STEP);
        break;
      case "0":
        apply(IDENTITY, "smooth");
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const zoomed = view.s > MIN_ZOOM;
  const loaded = loadedSrc === src;
  const enterClass =
    direction === 1 ? "slide-in-from-right-10" : direction === -1 ? "slide-in-from-left-10" : "zoom-in-95";

  const glassButton =
    "flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={o => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-300" />
        <DialogPrimitive.Content
          ref={contentRef}
          aria-describedby={undefined}
          onOpenAutoFocus={e => {
            e.preventDefault();
            contentRef.current?.focus();
          }}
          onKeyDown={onKeyDown}
          className="fixed inset-0 z-[60] select-none outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-300"
        >
          <DialogPrimitive.Title className="sr-only">{alt}</DialogPrimitive.Title>

          {/* Stage: the photo, zoom & pan */}
          <div
            ref={stageCallbackRef}
            className={`absolute inset-0 flex items-center justify-center px-4 py-20 md:px-24 ${zoomed ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""}`}
            style={{ touchAction: "none" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            <div key={src} className={`relative h-full w-full animate-in fade-in-0 duration-300 ${enterClass}`}>
              {!loaded && (
                <Loader2 className="pointer-events-none absolute left-1/2 top-1/2 -ml-4 -mt-4 h-8 w-8 animate-spin text-white/70" />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element -- CDN product photo, same as ProductMedia */}
              <img
                ref={imgRef}
                src={src}
                alt={alt}
                draggable={false}
                onLoad={() => setLoadedSrc(src)}
                onError={() => setLoadedSrc(src)}
                className="h-full w-full object-contain"
                style={{
                  transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`,
                  transition: TRANSITIONS[anim],
                  opacity: loaded ? 1 : 0,
                  willChange: "transform",
                }}
              />
            </div>
          </div>

          {/* Top bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent p-3 md:p-4">
            <span className="pointer-events-auto pl-1 text-sm font-medium tabular-nums text-white/80">
              {count > 1 ? `${current + 1} / ${count}` : ""}
            </span>
            <div className="pointer-events-auto flex items-center gap-2">
              <button type="button" onClick={() => zoomStep(1 / STEP)} disabled={!zoomed} className={glassButton} aria-label="Zoom out">
                <ZoomOut size={18} />
              </button>
              <button
                type="button"
                onClick={() => apply(IDENTITY, "smooth")}
                className="hidden h-10 min-w-[64px] rounded-full bg-white/10 px-3 text-sm font-medium tabular-nums text-white backdrop-blur-md transition-colors hover:bg-white/20 sm:block"
                aria-label="Reset zoom"
              >
                {Math.round(view.s * 100)}%
              </button>
              <button type="button" onClick={() => zoomStep(STEP)} disabled={view.s >= MAX_ZOOM} className={glassButton} aria-label="Zoom in">
                <ZoomIn size={18} />
              </button>
              <DialogPrimitive.Close className={`${glassButton} ml-1`} aria-label="Close">
                <X size={20} />
              </DialogPrimitive.Close>
            </div>
          </div>

          {count > 1 && (
            <>
              {/* Prev / next */}
              <button
                type="button"
                onClick={() => goTo(current - 1, -1)}
                className={`${glassButton} absolute left-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 sm:flex`}
                aria-label="Previous image"
              >
                <ChevronLeft size={26} />
              </button>
              <button
                type="button"
                onClick={() => goTo(current + 1, 1)}
                className={`${glassButton} absolute right-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 sm:flex`}
                aria-label="Next image"
              >
                <ChevronRight size={26} />
              </button>

              {/* Thumbnails (fade away while zoomed in, to give the photo room) */}
              <div
                className={`absolute inset-x-0 bottom-0 z-10 overflow-x-auto bg-gradient-to-t from-black/50 to-transparent px-4 pb-4 pt-6 transition-opacity duration-300 ${
                  zoomed ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <div className="mx-auto flex w-max gap-2 p-0.5">
                {images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => i !== current && goTo(i, i > current ? 1 : -1)}
                    className={`h-12 w-12 shrink-0 overflow-hidden rounded-md ring-2 transition-all duration-200 md:h-14 md:w-14 ${
                      i === current ? "opacity-100 ring-white" : "opacity-50 ring-transparent hover:opacity-90"
                    }`}
                    aria-label={`Show image ${i + 1}`}
                    aria-current={i === current}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- CDN product photo thumbnail */}
                    <img src={img} alt="" draggable={false} className="h-full w-full object-cover" />
                  </button>
                ))}
                </div>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
