"use client";
import { usePathname } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { BookingProvider } from "../booking/booking-context";
import { BookingModal } from "../booking/booking-modal";
import { PromoProvider } from "../promo/promo-context";
import { PromoModal } from "../promo/promo-modal";
import { NavigationEffects } from "../experience";
import Script from "next/script";

export function SiteFrame({children}:{children:React.ReactNode}) {
  const path = usePathname();
  if(path.split("/")[1]==="admin" || path.startsWith("/essentials")) return <>{children}</>;
  return <BookingProvider><PromoProvider>
    <Script src="/lya.js" strategy="afterInteractive" />
    <div className="site-grain" aria-hidden="true" />
    <NavigationEffects />
    <SiteHeader />
    <main className="flex-1">{children}</main>
    <SiteFooter />
    <BookingModal />
    <PromoModal />
  </PromoProvider></BookingProvider>;
}

