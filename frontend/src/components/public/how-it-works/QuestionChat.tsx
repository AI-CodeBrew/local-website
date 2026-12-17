"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { AskChatButton } from "@/components/public/AskChatButton";
import { timing } from "@/lib/useOnScreen";
import { cn } from "@/lib/utils";

/** Questions on the left; picking one plays it as a short chat with its answer on the right. */
export function QuestionChat({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  // Nothing plays until someone picks a question.
  const [picked, setPicked] = useState(false);
  const chat = useRef<HTMLDivElement>(null);

  // On phones the chat is under the questions, so bring the answer into view.
  useEffect(() => {
    if (picked) chat.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [open, picked]);

  return (
    <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
      <ul className="flex flex-col gap-2.5 lg:col-span-5">
        {items.map(({ q }, i) => (
          <li key={q}>
            <button
              type="button"
              aria-pressed={i === open}
              onClick={() => {
                setPicked(true);
                setOpen(i);
              }}
              className={cn(
                "w-full rounded-2xl border-[1.5px] px-5 py-3.5 text-left font-heading font-bold leading-snug transition-colors",
                i === open
                  ? "border-primary bg-primary text-white"
                  : "border-orange-200 bg-white text-neutral-950 hover:border-primary hover:text-primary",
              )}
            >
              {q}
            </button>
          </li>
        ))}
      </ul>

      <div
        ref={chat}
        className="flex scroll-mb-4 scroll-mt-20 flex-col overflow-hidden rounded-3xl border-[1.5px] border-primary/60 bg-[hsl(24_60%_94%)] shadow-[0_20px_45px_-20px_hsl(24_60%_25%/0.45)] lg:col-span-7"
      >
        <div className="flex items-center gap-3 border-b border-orange-200/70 bg-white px-5 py-3.5">
          <Image src="/logo-mark.png" alt="" width={32} height={32} className="h-8 w-8" />
          <p className="font-heading font-bold text-neutral-950">The Local Baba</p>
        </div>

        <div className="min-h-[230px] flex-1 space-y-4 p-5 sm:p-6" aria-live="polite">
          <div key={`q${open}`} className={cn("flex justify-end", picked && "tour-in")}>
            <p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-3 font-semibold leading-relaxed text-white">
              {items[open].q}
            </p>
          </div>
          <div key={`a${open}`} className="relative">
            {picked && (
              <span aria-hidden className="typing-dots absolute left-0 top-0 flex gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-[18px]">
                <span />
                <span />
                <span />
              </span>
            )}
            <p
              className={cn(
                "relative max-w-[90%] rounded-2xl rounded-bl-md bg-white px-4 py-3 leading-relaxed text-neutral-800 shadow-sm",
                picked && "tour-pop origin-top-left",
              )}
              style={timing(1.1)}
            >
              {items[open].a}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-orange-200/70 bg-white px-5 py-3.5">
          <p className="text-sm text-neutral-600">Have another question?</p>
          <div>
            <AskChatButton
              message="Hi, I have a question about ordering: "
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-accent-hover"
            >
              <MessageCircle className="h-4 w-4" aria-hidden />
              Chat with our team
            </AskChatButton>
          </div>
        </div>
      </div>
    </div>
  );
}
