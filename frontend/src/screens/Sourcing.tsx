import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  Boxes,
  Check,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Factory,
  FileText,
  FlaskConical,
  Handshake,
  Headset,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Ship,
  TrendingUp,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { LatestArrivals } from "@/components/public/LatestArrivals";
import {
  CARD,
  FaqSection,
  H2,
  ICON_TILE,
  PhotoHero,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_LINK,
  Underlined,
  type Faq,
} from "@/components/public/PageSections";
import { Photo, type PhotoFiles } from "@/components/public/Photo";
import { SourceRequestForm } from "@/components/SourceRequestForm";
import { MIN_ORDER_QTY } from "@/lib/order";
import { GUANGZHOU, PORT, SHENZHEN, WAREHOUSE, YIWU } from "@/lib/sourcingPhotos";
import { cn } from "@/lib/utils";

const STEPS: { icon: LucideIcon; title: string; text: string; forYou: string }[] = [
  {
    icon: TrendingUp,
    title: "We find what is selling",
    text: "We follow TikTok, Daraz and Instagram to see which products people are starting to buy. Those are the ones we go looking for.",
    forYou: "you stock products while demand is still growing.",
  },
  {
    icon: Factory,
    title: "We find and check the factory",
    text: "Our team works on the ground in Guangzhou, Yiwu and Shenzhen. They look for the maker and verify the factory before we buy from it.",
    forYou: "you don't have to trust a supplier you have never met.",
  },
  {
    icon: Handshake,
    title: "We agree the price",
    text: "We buy in container loads and negotiate importer pricing straight with the source, with no middlemen in between.",
    forYou: "you get a wholesale price even on a small order.",
  },
  {
    icon: FlaskConical,
    title: "We test the product",
    text: "Our sourcing team physically checks every product before it is approved for the website.",
    forYou: "someone has held and tested the product before you buy it.",
  },
  {
    icon: Ship,
    title: "We ship it and clear customs",
    text: "We arrange the freight from China, the customs paperwork and the duty.",
    forYou: "no import account, no paperwork and no duty bill.",
  },
  {
    icon: Boxes,
    title: "We split it into small lots",
    text: `A container load is divided into lots of ${MIN_ORDER_QTY} pieces and listed on the website. We aim to dispatch confirmed orders within 48 hours.`,
    forYou: `you can test a product with ${MIN_ORDER_QTY} pieces, then reorder more.`,
  },
];

type City = {
  name: string;
  known: string;
  text: string;
  photo: { files: PhotoFiles; alt: string; place: string };
};

// Photos from Wikimedia Commons. Two of their licences ask for a credit: it is on the Terms page (section 9).
const CITIES: City[] = [
  {
    name: "Yiwu",
    known: "Everyday goods",
    text: "Home to the International Trade Mart, the world's largest wholesale market for small goods: home and kitchen items, toys, gifts and accessories.",
    photo: {
      files: YIWU,
      alt: "Gate 59 of the Yiwu International Trade Mart, with a sign listing what each floor sells",
      place: "International Trade Mart",
    },
  },
  {
    name: "Guangzhou",
    known: "Fashion and beauty",
    text: "Home to the Canton Fair, and one of China's main trading cities for clothing, bags, shoes, cosmetics and beauty tools.",
    photo: {
      files: GUANGZHOU,
      alt: "The Canton Tower above the Pearl River and the city of Guangzhou",
      place: "Canton Tower",
    },
  },
  {
    name: "Shenzhen",
    known: "Electronics",
    text: "The centre of China's electronics industry, with the famous Huaqiangbei market: chargers, audio, phone accessories and smart gadgets.",
    photo: {
      files: SHENZHEN,
      alt: "Entrance of the SEG Electronics Market on Huaqiang North Road in Shenzhen",
      place: "SEG Electronics Market",
    },
  },
];

const CHECKS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Factory, title: "The factory", text: "We verify who makes the product before we place an order with them." },
  { icon: Package, title: "The product", text: "Our sourcing team handles and tests the real item, not just its photos." },
  { icon: ClipboardCheck, title: "The listing", text: "We look at the item itself before listing it, so the page describes what you will receive." },
];

const COMPARE: { icon: LucideIcon; feature: string; alone: string; us: string }[] = [
  { icon: Package, feature: "Order quantity", alone: "Typically 500+ pieces", us: `From ${MIN_ORDER_QTY} pieces` },
  { icon: Truck, feature: "Delivery", alone: "25–40 days by sea", us: "48-hour dispatch target*" },
  { icon: FileText, feature: "Customs & duty", alone: "Your responsibility", us: "Handled by us" },
  { icon: ShieldCheck, feature: "Quality check", alone: "Arrange yourself", us: "Checked by our team" },
  { icon: CreditCard, feature: "Payment", alone: "International", us: "Local payment" },
  { icon: Headset, feature: "Support", alone: "Overseas supplier", us: "Pakistan-based team" },
];

const FAQS: Faq[] = [
  {
    q: "Can you source a product that isn't on your website?",
    a: `Yes, from ${MIN_ORDER_QTY} pieces. Send us the product name or a link, and the quantity you need, using the form below. Our team replies in the chat.`,
  },
  {
    q: "How long does a requested product take to arrive?",
    a: "It depends on the product and how it is shipped. As a guide, sea freight from China usually takes 25–40 days and air freight 5–10 days, plus customs. Ask for the expected time along with your quote.",
  },
  {
    q: "Are the products on the website already in Pakistan?",
    a: "Yes, they are ready stock. We aim to dispatch confirmed orders within 48 hours, and delivery usually takes 2–5 business days depending on your city.",
  },
  {
    q: "Do I need an Alibaba account or an import licence?",
    a: "No. We are the importer. You order from us inside Pakistan and pay in rupees.",
  },
  {
    q: "Should I use an import agent instead?",
    a: "Agents are convenient, but they usually add 15–25% to your cost and you still wait for the shipment. Products on our website are already in Pakistan, with the customs duty paid.",
  },
];

/** The public "how we source" page: the journey of a product, and a way to request one. */
export default function Sourcing() {
  return (
    <>
      <Hero />
      <Steps />
      <Cities />
      <Checks />
      <LatestArrivals />
      <Compare />
      <Faqs />
      <Request />
    </>
  );
}

function Hero() {
  return (
    <PhotoHero
      photo={PORT}
      title={
        <>
          We find it in China.
          <br />
          You sell it in <Underlined>Pakistan.</Underlined>
        </>
      }
      text={
        <>
          Our team works in Guangzhou, Yiwu and Shenzhen. We check the factory, agree the price, test the product and
          bring it to Pakistan, so you can order from just {MIN_ORDER_QTY} pieces.
        </>
      }
    >
      <a href="#request" className={cn(PRIMARY_BUTTON, "attention-button")}>
        <MessageCircle className="h-4 w-4" aria-hidden />
        Request a product
      </a>
      <a href="#steps" className={SECONDARY_BUTTON}>
        See how we source
        <ArrowDown className="nudge-down h-4 w-4" aria-hidden />
      </a>
    </PhotoHero>
  );
}

function Steps() {
  return (
    <section id="steps" className="scroll-mt-16 border-b border-neutral-200 bg-white">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className={H2}>How we source a product</h2>
            <p className="mt-4 max-w-md leading-relaxed text-neutral-600">
              Every product goes through these six steps on its way to you. We do the hard part, and you order it like any
              other online product.
            </p>
            <Link
              href="/products"
              className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition-colors hover:border-primary hover:text-primary"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden />
              See the products
            </Link>
          </div>
        </div>

        <ol className="lg:col-span-8">
          {STEPS.map(({ icon: Icon, title, text, forYou }, i) => (
            <li key={title} className="relative flex gap-4 pb-10 last:pb-0 sm:gap-6">
              {i < STEPS.length - 1 && (
                <span aria-hidden className="absolute bottom-0 left-[23px] top-12 w-0.5 bg-orange-100" />
              )}
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-orange-100 text-primary">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="grid min-w-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_280px] xl:gap-8">
                <div>
                  <p className="text-sm font-bold text-primary">Step {i + 1}</p>
                  <h3 className="mt-0.5 font-heading text-xl font-bold tracking-tight text-neutral-950">{title}</h3>
                  <p className="mt-2 max-w-[60ch] leading-relaxed text-neutral-600">{text}</p>
                </div>
                <p className="flex items-start gap-2.5 self-start rounded-2xl bg-[hsl(24_100%_97%)] p-4 text-sm leading-relaxed text-neutral-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="font-bold text-neutral-950">For you: </span>
                    {forYou}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Cities() {
  return (
    <section className="border-b border-neutral-200 bg-[hsl(24_100%_98%)]">
      <div className="mx-auto max-w-[1400px] px-6 py-14 md:py-20">
        <div className="max-w-2xl">
          <h2 className={H2}>Where our team works</h2>
          <p className="mt-4 leading-relaxed text-neutral-600">
            Each city is known for something different, which is why our team covers all three.
          </p>
        </div>
        <ul className="mt-8 grid gap-4 md:mt-10 md:grid-cols-3 lg:gap-5">
          {CITIES.map(c => (
            <li key={c.name} className="overflow-hidden rounded-2xl border border-orange-200/70 bg-white">
              <div className="relative aspect-[3/2] bg-neutral-100">
                <Photo
                  files={c.photo.files}
                  alt={c.photo.alt}
                  sizes="(min-width: 1400px) 440px, (min-width: 768px) 33vw, 100vw"
                />
                <p className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-neutral-950 shadow-sm">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
                  {c.photo.place}
                </p>
              </div>
              <div className="p-6 lg:p-7">
                <h3 className="font-heading text-2xl font-bold tracking-tight text-neutral-950">{c.name}</h3>
                <p className="mt-1.5 font-bold text-primary">{c.known}</p>
                <p className="mt-3 leading-relaxed text-neutral-600">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Checks() {
  return (
    <section className="border-b border-orange-200/70 bg-[hsl(24_60%_94%)]">
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 md:py-16">
        <h2 className={H2}>What we check before listing</h2>
        <div className="mt-7 grid gap-6 md:mt-8 lg:grid-cols-12">
          <ul className={cn(CARD, "flex flex-col divide-y divide-orange-200/70 lg:col-span-7")}>
            {CHECKS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex flex-1 items-center gap-4 px-4 py-5 sm:gap-5 sm:px-6">
                <span className={ICON_TILE}>
                  <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading text-lg font-bold leading-snug text-neutral-950">{title}</h3>
                  <p className="mt-0.5 leading-relaxed text-neutral-600">{text}</p>
                </div>
                <Check className="hidden h-5 w-5 shrink-0 text-green-600 sm:block" strokeWidth={2.5} aria-hidden />
              </li>
            ))}
          </ul>

          <div className={cn(CARD, "flex flex-col overflow-hidden lg:col-span-5")}>
            <div className="flex items-center gap-4 border-b border-orange-200/70 bg-[hsl(24_100%_95%)] px-5 py-4 sm:px-7">
              <ShieldCheck className="h-7 w-7 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
              <h3 className="font-heading text-xl font-bold tracking-tight text-neutral-950">If something is still wrong</h3>
            </div>
            <div className="flex flex-1 flex-col px-5 py-5 sm:px-7 sm:py-6">
              <p className="leading-relaxed text-neutral-600">
                Small differences in shade or packaging are normal with imported goods. But if you receive the wrong item,
                a manufacturing defect or transit damage, send us photos within 48–72 hours of delivery. Our team will
                review it for a replacement, credit or refund.
              </p>
              <Link
                href="/return-policy"
                className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-bold text-neutral-950 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:text-primary lg:mt-auto"
              >
                Read the return policy
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Compare() {
  const cell = "border-t border-t-orange-200/70 px-3 py-3.5 align-middle sm:px-5 md:py-4";
  const ours = "border-l-[1.5px] border-l-primary/50 bg-[hsl(24_100%_95%)]";
  return (
    <section className="border-b border-neutral-200 bg-[hsl(24_100%_98%)]">
      {/* One button: under the table on small screens, at the foot of the left column on wide ones. */}
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] lg:grid-rows-[1fr_auto] lg:gap-x-14 lg:gap-y-8 xl:gap-x-20">
        <div>
          <h2 className="font-heading text-[32px] font-bold leading-[1.1] tracking-tight md:text-[42px]">Skip the import hassle.</h2>
          <p className="mt-3 text-balance text-neutral-600 md:text-lg">We handle the sourcing. You focus on selling.</p>

          <dl className="mt-7 flex gap-10 lg:mt-10 lg:gap-8 xl:gap-12">
            <div className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-sm leading-snug text-neutral-600">pieces in a typical import</dt>
              <dd className="font-heading text-6xl font-bold leading-none tracking-tight text-neutral-500 xl:text-7xl">500</dd>
            </div>
            <div className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-sm leading-snug text-neutral-600">pieces from The Local Baba</dt>
              <dd className="font-heading text-6xl font-bold leading-none tracking-tight text-primary xl:text-7xl">{MIN_ORDER_QTY}</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className={cn(CARD, "overflow-hidden")}>
            <table className="w-full table-fixed border-collapse text-left text-[13px] leading-snug sm:text-[15px] md:text-base">
              <caption className="sr-only">Importing yourself compared with ordering from The Local Baba</caption>
              <colgroup>
                <col className="w-[30%]" />
                <col className="w-[32%]" />
                <col className="w-[38%]" />
              </colgroup>
              <thead>
                <tr className="bg-[hsl(24_100%_98%)]">
                  <th scope="col" className="px-3 py-4 font-medium text-neutral-500 sm:px-5">
                    Feature
                  </th>
                  <th scope="col" className="px-3 py-4 font-medium text-neutral-500 sm:px-5">
                    Importing yourself
                  </th>
                  <th scope="col" className={cn("px-3 py-3 font-bold text-neutral-950 sm:px-5", ours, "bg-[hsl(24_100%_91%)]")}>
                    <span className="flex items-center gap-2 sm:gap-2.5">
                      <Image src="/logo-mark.png" alt="" width={32} height={32} className="h-6 w-6 shrink-0 sm:h-8 sm:w-8" />
                      The Local Baba
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(({ icon: Icon, feature, alone, us }) => (
                  <tr key={feature}>
                    <th scope="row" className={cn(cell, "font-semibold text-neutral-950")}>
                      <span className="flex items-center gap-3">
                        <Icon className="hidden h-5 w-5 shrink-0 text-primary sm:block" strokeWidth={1.5} aria-hidden />
                        {feature}
                      </span>
                    </th>
                    <td className={cn(cell, "text-neutral-600")}>{alone}</td>
                    <td className={cn(cell, ours, "font-semibold text-neutral-950")}>
                      <span className="flex items-center gap-2 sm:gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-green-600 sm:h-5 sm:w-5" strokeWidth={2.5} aria-hidden />
                        {us}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-neutral-500">
            * Freight times vary. The 48-hour dispatch target applies to ready stock in Pakistan.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex h-[52px] items-center justify-center rounded-full bg-primary px-8 font-heading text-[15px] font-bold text-primary-foreground transition-colors hover:bg-accent-hover sm:justify-self-start lg:col-start-1 lg:row-start-2 lg:mb-8"
        >
          Explore products
        </Link>
      </div>
    </section>
  );
}

function Faqs() {
  return (
    <FaqSection
      title="Sourcing questions"
      intro={
        <>
          For orders, payments and returns, see the{" "}
          <Link href="/faqs" className={cn(TEXT_LINK, "whitespace-nowrap")}>
            general FAQs
          </Link>
          .
        </>
      }
      items={FAQS}
      chatMessage="Hi, I have a question about sourcing: "
    />
  );
}

function Request() {
  return (
    <section id="request" className="relative isolate scroll-mt-16 overflow-hidden bg-[hsl(24_60%_90%)]">
      <Photo files={WAREHOUSE} sizes="(min-width: 1024px) 100vw, 145vw" className="-z-10" />
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 md:py-20">
        <div className={cn(CARD, "mx-auto max-w-4xl px-5 py-8 sm:px-10 md:px-14 md:py-11")}>
          <h2 className={`${H2} text-center`}>Can&apos;t find a product? We&apos;ll source it for you.</h2>
          <p className="mx-auto mt-4 max-w-xl text-center leading-relaxed text-neutral-700">
            Tell us the product and how many pieces you need. Your request opens in our live chat, where the team replies
            with a quote.
          </p>
          <div className="mt-8">
            <SourceRequestForm tone="light" hint={`From ${MIN_ORDER_QTY} pieces. A product link helps us find the exact item.`} />
          </div>
          <p className="mt-6 border-t border-neutral-900/10 pt-6 text-center text-sm text-neutral-700">
            Want something you can order today?{" "}
            <Link href="/products" className={TEXT_LINK}>
              Browse products in stock
            </Link>{" "}
            or{" "}
            <Link href="/apply" className={TEXT_LINK}>
              sign up
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
