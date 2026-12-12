import type { Metadata } from "next";
import { Geist_Mono, Inter, Syne, Unbounded } from "next/font/google";
import Script from "next/script";
import { BookingProvider } from "@/components/booking/booking-context";
import { BookingModal } from "@/components/booking/booking-modal";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PageChoreography } from "@/components/motion/page-choreography";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { PromoProvider } from "@/components/promo/promo-context";
import { PromoModal } from "@/components/promo/promo-modal";
import "./globals.css";

/** Browser extensions (e.g. Bitdefender) inject bis_skin_checked before React hydrates. */
const STRIP_EXTENSION_ATTRS = `(function(){try{var A=["bis_skin_checked","bis_register"];function s(r){if(!r||!r.querySelectorAll)return;for(var i=0;i<A.length;i++){r.querySelectorAll("["+A[i]+"]").forEach(function(el){el.removeAttribute(A[i]);});}}s(document.documentElement);new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==="attributes"&&A.indexOf(m.attributeName)!==-1)m.target.removeAttribute(m.attributeName);}}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:A});}catch(e){}})();`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

/** Brand wordmark ("vilar.") only. */
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
});

/** Pre-hide the intro only when motion is allowed; GSAP takes over on mount. */
const MOTION_CLASS = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("js-motion")}catch(e){}`;

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Vilar AI — Building Operations OS",
    template: "%s | Vilar AI",
  },
  description:
    "Vilar AI is the Building Operations OS for Canadian multifamily — ten operational pillars from Unit Turnover to Portfolio Analytics. Go live from CSV in five minutes or sync your ERP. Hosted in ca-central-1.",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/vilar-mark.png", sizes: "64x64", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: {
    title: "Vilar AI — Building Operations OS",
    description:
      "Built in Canada. Ten operational pillars — CSV in five minutes or ERP sync. Hosted in ca-central-1.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Vilar AI — Building Operations OS",
    description:
      "Built in Canada. Ten operational pillars — CSV in five minutes or ERP sync. Hosted in ca-central-1.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${syne.variable} ${unbounded.variable} ${geistMono.variable} h-full bg-obsidian antialiased`}
      suppressHydrationWarning
    >
      <body
        className="flex min-h-full flex-col font-sans"
        suppressHydrationWarning
      >
        <Script
          id="strip-extension-attrs"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: STRIP_EXTENSION_ATTRS }}
        />
        <Script
          id="motion-class"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: MOTION_CLASS }}
        />
        <div className="site-grain" aria-hidden="true" />
        <BookingProvider>
          <PromoProvider>
            <SmoothScroll>
              <a
                href="#main"
                className="sr-only rounded-lg bg-brand px-4 py-3 text-sm font-medium text-obsidian focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60]"
              >
                Skip to content
              </a>
              <SiteHeader />
              <main id="main" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>
              <SiteFooter />
              <PageChoreography />
            </SmoothScroll>
            <BookingModal />
            <PromoModal />
          </PromoProvider>
        </BookingProvider>
      </body>
    </html>
  );
}
