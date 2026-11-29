import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { BookingProvider } from "@/components/booking/booking-context";
import { BookingModal } from "@/components/booking/booking-modal";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PromoProvider } from "@/components/promo/promo-context";
import { PromoModal } from "@/components/promo/promo-modal";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Vilar | The Operating System for Modern Residential Buildings",
    template: "%s | Vilar",
  },
  description:
    "Vilar is the operating system for modern residential buildings — built in Canada for Ontario operations, resident translation, OpenLobby access, and bi-directional ERP sync.",
  icons: {
    icon: "/vilar-mark.svg",
  },
  openGraph: {
    title: "Vilar | Property operations OS",
    description:
      "Built in Canada. Run Manager OS, Resident App, and Head Office on one intelligent operating system.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="flex min-h-full flex-col font-sans"
        suppressHydrationWarning
      >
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
