import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import Script from "next/script";
import { BookingProvider } from "@/components/booking/booking-context";
import { BookingModal } from "@/components/booking/booking-modal";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PromoProvider } from "@/components/promo/promo-context";
import { PromoModal } from "@/components/promo/promo-modal";
import "./globals.css";
import "./design.css";
import "./studio.css";
import "./scenes.css";
import "./turnover-board.css";
import "./growth.css";
import { NavigationEffects } from "@/components/experience";

/** Browser extensions (e.g. Bitdefender) inject bis_skin_checked before React hydrates. */
const STRIP_EXTENSION_ATTRS = `(function(){try{var A=["bis_skin_checked","bis_register"];function s(r){if(!r||!r.querySelectorAll)return;for(var i=0;i<A.length;i++){r.querySelectorAll("["+A[i]+"]").forEach(function(el){el.removeAttribute(A[i]);});}}s(document.documentElement);new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==="attributes"&&A.indexOf(m.attributeName)!==-1)m.target.removeAttribute(m.attributeName);}}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:A});}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL("https://vilar.ca"),
  title: {
    default: "Vilar AI — Building Operations OS",
    template: "%s | Vilar AI",
  },
  description:
    "Manage work orders, suite turnovers and resident communication in one place. Built in Canada for multifamily teams. Try Vilar Complete free for 60 days.",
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
      "Work orders, turnovers and resident communication for Canadian multifamily teams. Try one building for 60 days.",
    type: "website",
    images: ["/experience/apartments.webp"],
  },
  twitter: {
    card: "summary",
    title: "Vilar AI — Building Operations OS",
    description:
      "Work orders, turnovers and resident communication for Canadian multifamily teams. Try one building for 60 days.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head><link rel="stylesheet" href="/lya.css" /></head>
      <body
        className="flex min-h-full flex-col font-sans"
        suppressHydrationWarning
      >
        <Script
          id="strip-extension-attrs"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: STRIP_EXTENSION_ATTRS }}
        />
        <Script src="/lya.js" strategy="afterInteractive" />
        <div className="site-grain" aria-hidden="true" />
        <BookingProvider>
          <PromoProvider>
            <NavigationEffects />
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
