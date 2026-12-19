"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SOCIAL } from "@/lib/social";

const STORAGE_KEY = "localbaba_whatsapp_popup_dismissed_at";
const HIDE_FOR_MS = 7 * 24 * 60 * 60 * 1000;
const SHOW_AFTER_MS = 20_000;
const SHOW_AFTER_SCROLL = 0.5;

function isHiddenPath(pathname: string | null) {
  if (!pathname) return false;
  return pathname.startsWith("/admin") || pathname === "/apply" || pathname === "/checkout";
}

function wasDismissedRecently() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    return Number.isFinite(dismissedAt) && Date.now() - dismissedAt < HIDE_FOR_MS;
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()));
  } catch {
    // Private mode can block storage; the popup can still close.
  }
}

function scrolledHalfway() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollable <= 0) return false;
  return window.scrollY / scrollable >= SHOW_AFTER_SCROLL;
}

export default function WhatsAppCommunityModal() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const hidden = isHiddenPath(pathname);

  useEffect(() => {
    if (hidden) {
      setOpen(false);
      return;
    }
    if (wasDismissedRecently()) return;

    let shown = false;
    const show = () => {
      if (shown || wasDismissedRecently()) return;
      shown = true;
      setOpen(true);
    };

    const timer = window.setTimeout(show, SHOW_AFTER_MS);
    const onScroll = () => {
      if (scrolledHalfway()) show();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname, hidden]);

  const dismiss = () => {
    rememberDismissal();
    setOpen(false);
  };

  if (hidden) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!next) rememberDismissal();
        setOpen(next);
      }}
    >
      <DialogPortal>
        <DialogOverlay className="bg-black/50" />
        <DialogPrimitive.Content
          className="fixed z-50 bg-white font-body text-foreground shadow-[0_20px_50px_rgba(0,0,0,0.18)] outline-none
            max-md:inset-x-0 max-md:bottom-0 max-md:top-auto max-md:w-full max-md:rounded-t-2xl max-md:px-5 max-md:pb-6 max-md:pt-8
            md:left-1/2 md:top-1/2 md:w-[min(92vw,380px)] md:max-w-[380px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:px-6 md:pb-6 md:pt-5"
        >
          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute right-1 top-1 z-10 flex h-11 w-11 items-center justify-center border-0 bg-transparent text-slate-500 shadow-none outline-none ring-0 hover:text-slate-700 focus:outline-none focus-visible:outline-none"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </DialogPrimitive.Close>

          <img
            src="/Localbaba-logo.png"
            alt="The Local Baba"
            className="mx-auto h-10 w-auto object-contain"
          />

          <DialogTitle className="mt-4 text-center font-heading text-xl font-bold leading-tight text-foreground">
            Get new products first
          </DialogTitle>
          <DialogDescription className="mt-2 text-center text-sm leading-relaxed text-muted-foreground">
            Join our WhatsApp channel for new arrivals, low prices and stock alerts.
          </DialogDescription>

          <a
            href={SOCIAL.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={dismiss}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] text-sm font-bold text-white transition hover:bg-[#1ebe5d]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden="true">
              <path d={SOCIAL.whatsapp.icon} />
            </svg>
            Join on WhatsApp
          </a>

          <p className="mt-2 text-center text-xs text-slate-400">Free · Leave anytime</p>

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-center text-xs font-medium text-muted-foreground">Follow us:</p>
            <div className="mt-3 flex items-center justify-center gap-5">
              <a
                href={SOCIAL.tiktok.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                onClick={dismiss}
                className="transition-transform hover:scale-110"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 fill-slate-800" aria-hidden="true">
                  <path d={SOCIAL.tiktok.icon} />
                </svg>
              </a>
              <a
                href={SOCIAL.instagram.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                onClick={dismiss}
                className="transition-transform hover:scale-110"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                  <defs>
                    <linearGradient id="ig-pop" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f09433" />
                      <stop offset="25%" stopColor="#e6683c" />
                      <stop offset="50%" stopColor="#dc2743" />
                      <stop offset="75%" stopColor="#cc2366" />
                      <stop offset="100%" stopColor="#bc1888" />
                    </linearGradient>
                  </defs>
                  <path fill="url(#ig-pop)" d={SOCIAL.instagram.icon} />
                </svg>
              </a>
              <a
                href={SOCIAL.facebook.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                onClick={dismiss}
                className="transition-transform hover:scale-110"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#1877F2]" aria-hidden="true">
                  <path d={SOCIAL.facebook.icon} />
                </svg>
              </a>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
