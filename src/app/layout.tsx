import type { Metadata } from "next";
import "@fontsource-variable/inter/index.css";
import Script from "next/script";
import { SiteFrame } from "@/components/layout/site-frame";
import "./globals.css";
import "./design.css";
import "./studio.css";
import "./scenes.css";
import "./turnover-board.css";
import "./growth.css";
import "./lya-site.css";
import "./building-ride.css";
import "./showcase.css";


/** Browser extensions (e.g. Bitdefender) inject bis_skin_checked before React hydrates. */
const STRIP_EXTENSION_ATTRS = `(function(){try{var A=["bis_skin_checked","bis_register"];function s(r){if(!r||!r.querySelectorAll)return;for(var i=0;i<A.length;i++){r.querySelectorAll("["+A[i]+"]").forEach(function(el){el.removeAttribute(A[i]);});}}s(document.documentElement);new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==="attributes"&&A.indexOf(m.attributeName)!==-1)m.target.removeAttribute(m.attributeName);}}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:A});}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL("https://vilar.ca"),
  title: {
    default: "Lya by Vilar | Your AI employee for property management",
    template: "%s | Vilar AI",
  },
  description:
    "Lya answers resident calls 24/7. Lya Pro books repairs and follows up within your rules. Compare three plans for Canadian rental buildings and request a 30-day pilot.",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/vilar-mark.png", sizes: "64x64", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  openGraph: {
    title: "Lya by Vilar | Your AI employee for property management",
    description:
      "Meet Lya, the AI employee for Canadian rental buildings. Follow a repair from the first call to resident confirmation.",
    type: "website",
    images: ["/experience/apartments.webp"],
  },
  twitter: {
    card: "summary",
    title: "Lya by Vilar | Your AI employee for property management",
    description:
      "Meet Lya, the AI employee for Canadian rental buildings. Follow a repair from the first call to resident confirmation.",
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
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
