import type { Metadata } from "next";
import { Geist_Mono, Inter, Syne } from "next/font/google";
import Script from "next/script";
import { BookingProvider } from "@/components/booking/booking-context";
import { BookingModal } from "@/components/booking/booking-modal";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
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
      className={`${inter.variable} ${syne.variable} ${geistMono.variable} h-full antialiased`}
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
        <div className="site-grain" aria-hidden="true" />
        <BookingProvider>
          <PromoProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <BookingModal />
            <PromoModal />
          </PromoProvider>
        </BookingProvider>
      </body>
    </html>
  );
}
