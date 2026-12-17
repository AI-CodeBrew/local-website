import type { ReactNode } from "react";
import { ChevronDown, MessageCircle } from "lucide-react";
import { AskChatButton } from "@/components/public/AskChatButton";
import { Photo, type PhotoFiles } from "@/components/public/Photo";

// Pieces shared by the Sourcing and How it works pages.

export const H2 = "font-heading text-3xl font-bold leading-tight tracking-tight md:text-4xl";
export const CARD =
  "rounded-2xl border-[1.5px] border-primary/60 bg-white shadow-[0_20px_45px_-20px_hsl(24_60%_25%/0.45)]";
export const ICON_TILE = "grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[hsl(24_100%_91%)] text-primary";
export const TEXT_LINK =
  "font-bold text-neutral-950 underline decoration-primary decoration-2 underline-offset-4 hover:text-primary";
export const PRIMARY_BUTTON =
  "inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-primary px-7 font-heading text-[15px] font-bold text-primary-foreground transition-colors hover:bg-accent-hover";
export const SECONDARY_BUTTON =
  "inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white px-7 font-heading text-[15px] font-bold text-neutral-950 transition-colors hover:border-primary hover:text-primary";

/** Fills one screen below the 65px menu. The photo is faint behind the words and clear below them. */
export function PhotoHero({
  photo,
  title,
  text,
  children,
}: {
  photo: PhotoFiles;
  title: ReactNode;
  text: ReactNode;
  /** The buttons. */
  children: ReactNode;
}) {
  return (
    <section className="relative isolate min-h-[calc(100svh-65px)] overflow-hidden border-b border-neutral-200 bg-white pb-[130px] sm:pb-[190px]">
      {/* --words: where the paragraph ends. --clear: where the photo reaches full strength. */}
      <div aria-hidden className="absolute inset-0 -z-10 [--clear:510px] [--words:320px] sm:[--clear:450px] sm:[--words:300px]">
        <Photo
          files={photo}
          eager
          sizes="max(100vw, 160vh)"
          className="bg-top object-top [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.22)_0,rgba(0,0,0,0.22)_var(--words),black_var(--clear))]"
        />
      </div>
      <div className="mx-auto max-w-[1400px] px-6 pt-8 sm:pt-12 md:pt-14">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-heading text-[36px] font-bold leading-[1.06] tracking-tight text-neutral-950 sm:text-5xl xl:text-[60px]">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-balance text-base leading-normal text-neutral-900 sm:mt-7 sm:leading-relaxed md:text-lg">
            {text}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:justify-center">{children}</div>
        </div>
      </div>
    </section>
  );
}

/** Orange words in a heading with a hand-drawn line under them. */
export function Underlined({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap text-primary">
      {children}
      <svg
        aria-hidden
        viewBox="0 0 300 20"
        preserveAspectRatio="none"
        className="absolute -bottom-1.5 left-0 h-2.5 w-full text-primary/70 sm:-bottom-2 sm:h-3"
      >
        <path d="M3 15C70 6 165 3 297 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

export interface Faq {
  q: string;
  a: string;
}

export function FaqSection({
  title,
  intro,
  items,
  chatMessage,
}: {
  title: string;
  intro: ReactNode;
  items: Faq[];
  /** Put in the chat box, ready to finish, when someone presses "Chat with us". */
  chatMessage: string;
}) {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 sm:px-6 md:py-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 className={H2}>{title}</h2>
          <p className="mt-3 max-w-md leading-relaxed text-neutral-600">{intro}</p>
          <div className="mt-8 hidden rounded-2xl border-[1.5px] border-primary/40 bg-[hsl(24_100%_98%)] p-6 lg:block">
            <AskUs message={chatMessage} />
          </div>
        </div>

        <div className="space-y-3 lg:col-span-8">
          {items.map((f, i) => (
            // The shared name lets the browser keep one answer open at a time.
            <details
              key={f.q}
              name="page-faq"
              open={i === 0}
              className="faq group rounded-2xl border-[1.5px] border-orange-200/70 bg-white transition-colors duration-200 hover:border-primary/50 open:border-primary/60 open:bg-[hsl(24_100%_98%)] open:shadow-[0_16px_36px_-20px_hsl(24_90%_45%/0.4)]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-4 py-3.5 font-heading text-base font-bold leading-snug text-neutral-950 sm:px-6 md:text-lg [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[hsl(24_100%_93%)] text-primary transition-colors duration-200 group-open:bg-primary group-open:text-white">
                  <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" strokeWidth={2.5} aria-hidden />
                </span>
              </summary>
              <p className="max-w-[72ch] px-4 pb-5 leading-relaxed text-neutral-600 sm:px-6">{f.a}</p>
            </details>
          ))}
        </div>

        <div className="rounded-2xl border-[1.5px] border-primary/40 bg-[hsl(24_100%_98%)] p-5 lg:hidden">
          <AskUs message={chatMessage} />
        </div>
      </div>
    </section>
  );
}

/** Beside the questions on wide screens, after them on small ones. */
function AskUs({ message }: { message: string }) {
  return (
    <>
      <p className="font-heading text-lg font-bold text-neutral-950">Still have a question?</p>
      <p className="mt-1 text-sm leading-relaxed text-neutral-600">Ask our team in the live chat.</p>
      <AskChatButton
        message={message}
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] border-primary bg-white px-5 text-sm font-bold text-neutral-950 transition-colors hover:bg-primary hover:text-white"
      >
        <MessageCircle className="h-4 w-4" aria-hidden />
        Chat with us
      </AskChatButton>
    </>
  );
}

