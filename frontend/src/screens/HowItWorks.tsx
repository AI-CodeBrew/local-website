import Link from "next/link";
import { ArrowDown, ArrowUpRight, Banknote, Check, MapPin, Package, Truck, type LucideIcon } from "lucide-react";
import { OrderJourney } from "@/components/public/how-it-works/OrderJourney";
import { OrderWalkthrough } from "@/components/public/how-it-works/OrderWalkthrough";
import { QuestionChat } from "@/components/public/how-it-works/QuestionChat";
import { AccountReady, StartChecklist } from "@/components/public/how-it-works/StartChecklist";
import { H2, PRIMARY_BUTTON, SECONDARY_BUTTON, TEXT_LINK, Underlined, type Faq } from "@/components/public/PageSections";
import { Photo } from "@/components/public/Photo";
import { HALL, ORDER_HERO, OWNER } from "@/lib/howItWorksPhotos";
import { MIN_ORDER_QTY } from "@/lib/order";
import { cn } from "@/lib/utils";

const SECTION = "mx-auto max-w-[1400px] px-4 py-12 sm:px-6";

const FACTS: { icon: LucideIcon; text: string }[] = [
  { icon: Package, text: `From ${MIN_ORDER_QTY} pieces` },
  { icon: Banknote, text: "Pay in rupees" },
  { icon: MapPin, text: "Delivery across Pakistan" },
];

const ORDER_STAGES = ["Account created", `${MIN_ORDER_QTY} pieces chosen`, "Payment confirmed", "On its way to you"];

const FAQS: Faq[] = [
  {
    q: "How do I pay?",
    a: "By bank transfer. Our account details are shown at checkout, and you upload a photo of your receipt there. Our team then confirms the payment.",
  },
  {
    q: `Can I order fewer than ${MIN_ORDER_QTY} pieces?`,
    a: `The minimum is usually ${MIN_ORDER_QTY} pieces of a product. If a product has a different minimum, its page says so.`,
  },
  {
    q: "Do you deliver to my city?",
    a: "Yes, we deliver across Pakistan with national couriers. Remote areas can take longer and may have different charges.",
  },
  {
    q: "How long does delivery take?",
    a: "We aim to dispatch confirmed orders within 48 hours. Delivery then usually takes 2–5 business days, depending on your city.",
  },
  {
    q: "How do I track my order?",
    a: "We send the tracking on WhatsApp once the parcel is booked. You can also find it under Track Order in your account.",
  },
  {
    q: "What if something arrives wrong or damaged?",
    a: "Send us photos on WhatsApp within 48–72 hours of delivery and keep the packaging. Our team reviews it for a replacement, credit or refund.",
  },
];

export default function HowItWorks() {
  return (
    <>
      <Hero />

      <section id="steps" className="scroll-mt-16 border-b border-neutral-200 bg-white">
        <div className={SECTION}>
          <h2 className={cn(H2, "mb-6")}>Watch how an order works</h2>
          <OrderWalkthrough />
        </div>
      </section>

      <section className="border-b border-orange-200/70 bg-[hsl(24_60%_94%)]">
        <div className={cn(SECTION, "md:py-16")}>
          <h2 className={cn(H2, "mb-7 md:mb-9")}>What happens after you order</h2>
          <OrderJourney />
          <p className="mt-5 text-sm leading-relaxed text-neutral-600">
            These are our usual times, not guarantees. Delivery takes 2–5 business days after dispatch, and longer in
            remote areas.
          </p>
        </div>
      </section>

      <section className="border-b border-neutral-200 bg-white">
        <div className={cn(SECTION, "grid items-center gap-8 md:py-14 lg:grid-cols-2 lg:gap-14")}>
          <div className="relative h-[280px] overflow-hidden rounded-3xl border-[1.5px] border-primary/60 bg-neutral-100 shadow-[0_20px_45px_-20px_hsl(24_60%_25%/0.45)] sm:h-[380px] lg:h-[460px]">
            <Photo
              files={OWNER}
              alt="A shop owner signing up on a laptop"
              sizes="(min-width: 1024px) 700px, 120vw"
            />
            <AccountReady />
          </div>
          <div>
            <h2 className={cn(H2, "mb-7")}>What you need to start</h2>
            <StartChecklist />
          </div>
        </div>
      </section>

      <section className="border-b border-neutral-200 bg-[hsl(24_100%_98%)]">
        <div className={cn(SECTION, "md:py-14")}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 md:mb-8">
            <h2 className={H2}>Ask about ordering</h2>
            <Link href="/faqs" className={TEXT_LINK}>
              See all FAQs
            </Link>
          </div>
          <QuestionChat items={FAQS} />
        </div>
      </section>

      <section className="overflow-hidden bg-white pt-14 md:pt-16">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2 className={H2}>Ready to place your first order?</h2>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/apply" className={PRIMARY_BUTTON}>
              Sign up
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/products" className={SECONDARY_BUTTON}>
              Browse products
            </Link>
          </div>
          <p className="mt-5 text-neutral-600">
            Can&apos;t find your product?{" "}
            <Link href="/sourcing#request" className={TEXT_LINK}>
              We&apos;ll source it for you
            </Link>
            .
          </p>
        </div>
        {/* Wider than the screen, and sliding slowly from one end to the other. */}
        <div className="relative mt-6 h-[230px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_45%)] sm:h-[340px]">
          <div className="pan-across absolute inset-y-0 left-0 w-[max(125vw,900px)]">
            <Photo files={HALL} sizes="max(125vw, 900px)" className="bg-bottom object-bottom" />
          </div>
        </div>
      </section>
    </>
  );
}

/** Words on the left, and on the right a photo running off the edge with an order ticking itself off. */
function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-neutral-200 bg-[hsl(24_100%_98%)]">
      <div className="mx-auto grid max-w-[1400px] items-center px-4 sm:px-6 lg:min-h-[calc(100svh-65px)] lg:grid-cols-2">
        <div className="py-10 sm:py-14 lg:py-10 lg:pr-20">
          <h1 className="tour-in font-heading text-[38px] font-bold leading-[1.06] tracking-tight text-neutral-950 sm:text-5xl xl:text-[60px]">
            From sign-up to your door in <Underlined>four steps.</Underlined>
          </h1>
          <p className="tour-in mt-6 max-w-lg text-base leading-relaxed text-neutral-800 [--d:0.12s] md:text-lg">
            Create an account, choose your products and pay by bank transfer. We bring the order to you.
          </p>
          <div className="tour-in mt-7 flex flex-col gap-3 [--d:0.24s] sm:flex-row">
            <Link href="/apply" className={cn(PRIMARY_BUTTON, "attention-button")}>
              Sign up
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <a href="#steps" className={SECONDARY_BUTTON}>
              Watch how it works
              <ArrowDown className="nudge-down h-4 w-4" aria-hidden />
            </a>
          </div>
          <ul className="tour-in mt-8 flex flex-wrap gap-x-6 gap-y-2.5 [--d:0.36s]">
            {FACTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
                <Icon className="h-[18px] w-[18px] text-primary" strokeWidth={1.75} aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative -mx-4 h-[400px] sm:-mx-6 lg:static lg:mx-0 lg:h-auto">
          <div className="absolute inset-0 overflow-hidden lg:left-1/2 lg:rounded-l-[56px] lg:border-l-[6px] lg:border-primary">
            <div className="slow-zoom absolute inset-0">
              <Photo files={ORDER_HERO} eager sizes="(min-width: 1024px) 80vw, 180vw" />
            </div>
          </div>
          <OrderCard />
        </div>
      </div>
    </section>
  );
}

function OrderCard() {
  return (
    <div
      aria-hidden
      className="tour-pop absolute bottom-6 left-4 w-[270px] rounded-3xl border-[1.5px] border-primary/60 bg-white p-5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.5)] [--d:0.5s] sm:left-6 lg:bottom-auto lg:left-1/2 lg:top-1/2 lg:-ml-10 lg:-mt-[132px]"
    >
      <p className="flex items-center justify-between font-heading text-lg font-bold text-neutral-950">
        Your order
        <Truck className="h-5 w-5 text-primary" strokeWidth={1.75} />
      </p>
      <div className="relative mt-4">
        {/* The line runs from the middle of the first circle to the middle of the last. */}
        <span className="absolute bottom-4 left-[15px] top-4 w-0.5 bg-orange-200">
          <span className="order-line block h-full bg-primary" />
        </span>
        <ul className="space-y-4">
          {ORDER_STAGES.map((stage, i) => (
            <li key={stage} className="flex items-center gap-3.5 font-semibold text-neutral-950">
              <span className="relative h-8 w-8 shrink-0 rounded-full border-2 border-orange-200 bg-white">
                <span
                  className="order-tick absolute -inset-0.5 grid place-items-center rounded-full bg-primary text-white"
                  style={{ "--tick": `order-tick-${i + 1}` } as React.CSSProperties}
                >
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
              </span>
              {stage}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
