"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SOCIAL } from "@/lib/social";

const STORAGE_KEY = "localbaba_whatsapp_community_modal_timestamp";
const COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes cooldown

export default function WhatsAppCommunityModal() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Never on admin pages, nor over the sign-up form.
  const hidden = !!pathname && (pathname.startsWith("/admin") || pathname === "/apply");

  useEffect(() => {
    if (hidden) return;

    try {
      const lastShownStr = localStorage.getItem(STORAGE_KEY);
      const now = Date.now();

      if (lastShownStr) {
        const lastShown = Number(lastShownStr);
        if (now - lastShown < COOLDOWN_MS) {
          // Cooldown active (< 15 minutes) - do not show modal
          return;
        }
      }

      // 15+ mins elapsed or first time -> open modal and set timestamp
      const timer = window.setTimeout(() => {
        setOpen(true);
        localStorage.setItem(STORAGE_KEY, now.toString());
      }, 500);

      return () => window.clearTimeout(timer);
    } catch (e) {
      console.error("Failed to check modal cooldown", e);
    }
  }, [pathname, hidden]);

  if (hidden) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[min(92vw,22rem)] max-w-xs rounded-2xl border border-orange-300 bg-white p-0 shadow-[0_20px_50px_rgba(0,0,0,0.18)] overflow-hidden gap-0">
        <DialogTitle className="sr-only">Join our WhatsApp community</DialogTitle>
        <DialogDescription className="sr-only">
          Get product updates and alerts by joining our WhatsApp community.
        </DialogDescription>

        <div className="px-7 pb-2 pt-2 text-center">

          {/* Top label */}
          <p className="text-xs font-semibold text-[#ff7a00]">Our Efforts</p>

          {/* Headline */}
          <h3 className="mt-0.5 text-base font-bold text-slate-900 leading-tight">
            your advantage
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">Get product updates &amp; alerts</p>

          {/* Logo */}
          <div className="mt-2 flex items-center justify-center">
            <img
              src="/Localbaba-logo.png"
              alt="LocalBaba"
              className="h-28 w-auto object-contain"
            />
          </div>

          {/* Sub text */}
          <p className="mt-1 text-xs text-slate-600">Join our</p>
          <p className="text-sm font-bold text-slate-900">Exclusive WhatsApp Channel!</p>

          {/* Join Now button */}
          <a
            href={SOCIAL.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block w-full rounded-xl bg-[#ff7a00] py-2 text-sm font-bold text-white shadow-md transition-all duration-200 hover:bg-[#e86e00] hover:-translate-y-[1px] hover:shadow-lg"
          >
            Join Now!
          </a>

          {/* Social icons */}
          <p className="mt-2 text-[10px] text-slate-400 tracking-wide">Join us for more</p>
          <div className="mt-1.5 flex items-center justify-center gap-5">

            {/* TikTok */}
            <a href={SOCIAL.tiktok.href} target="_blank" rel="noopener noreferrer" aria-label="TikTok"
              className="transition-transform duration-200 hover:scale-110">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-slate-800" xmlns="http://www.w3.org/2000/svg">
                <path d={SOCIAL.tiktok.icon}/>
              </svg>
            </a>

            {/* Instagram */}
            <a href={SOCIAL.instagram.href} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
              className="transition-transform duration-200 hover:scale-110">
              <svg viewBox="0 0 24 24" className="h-6 w-6" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="ig-pop" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f09433"/>
                    <stop offset="25%" stopColor="#e6683c"/>
                    <stop offset="50%" stopColor="#dc2743"/>
                    <stop offset="75%" stopColor="#cc2366"/>
                    <stop offset="100%" stopColor="#bc1888"/>
                  </linearGradient>
                </defs>
                <path fill="url(#ig-pop)" d={SOCIAL.instagram.icon}/>
              </svg>
            </a>

            {/* Facebook */}
            <a href={SOCIAL.facebook.href} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
              className="transition-transform duration-200 hover:scale-110">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-[#1877F2]" xmlns="http://www.w3.org/2000/svg">
                <path d={SOCIAL.facebook.icon}/>
              </svg>
            </a>

          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
