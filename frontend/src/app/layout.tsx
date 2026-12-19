import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { Providers } from "./providers";
import WhatsAppCommunityModal from "@/components/WhatsAppCommunityModal";
import { CrispChat } from "@/components/CrispChat";

// The one font for the whole site (see fontFamily in tailwind.config.ts). 600 is left out on purpose:
// semibold text then uses 700, so it stays as bold as it has always looked.
const fontBody = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "The Local Baba — Direct from importers. Delivered to your door.",
  description:
    "Pakistan's first direct-importer B2B wholesale platform. MOQ of just 30 pcs. 48-hour dispatch. Join 500+ verified sellers.",
  icons: {
    icon: [
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-144x144.png", sizes: "144x144", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/icon-96x96.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "The Local Baba — Wholesale, the way it should be.",
    description:
      "Direct from importers. MOQ of just 30 pcs. 48-hour dispatch. Join 500+ verified sellers.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

const CRISP_WEBSITE_ID = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID;
// Notes Crisp files that fail before React is running, so <CrispChat /> can ask for them again.
const CRISP_NOTE_FAILURES = `window.crispFailed=[];window.addEventListener("error",function(e){var t=e.target;if(t instanceof Element&&String(t.src||t.href||"").indexOf("https://client.crisp.chat/")===0)window.crispFailed.push(t);},true);`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontBody.variable} h-full`}
    >
      <head>
        <link rel="icon" href="/icon-48x48.png" sizes="48x48" type="image/png" />
        <link rel="icon" href="/icon-96x96.png" sizes="96x96" type="image/png" />
        <link rel="icon" href="/icon-192x192.png" sizes="192x192" type="image/png" />
        <link rel="icon" href="/icon-512x512.png" sizes="512x512" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <link rel="shortcut icon" href="/favicon.ico" />
        {CRISP_WEBSITE_ID ? (
          <script
            type="text/javascript"
            dangerouslySetInnerHTML={{
              __html: `${CRISP_NOTE_FAILURES}window.$crisp=[];window.CRISP_WEBSITE_ID=${JSON.stringify(CRISP_WEBSITE_ID)};(function(){d=document;s=d.createElement("script");s.src="https://client.crisp.chat/l.js";s.async=1;d.getElementsByTagName("head")[0].appendChild(s);})();`,
            }}
          />
        ) : null}
      </head>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers>
          {children}
          <WhatsAppCommunityModal />
        </Providers>
        <CrispChat />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
