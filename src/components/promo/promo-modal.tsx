"use client";

import { usePromo } from "@/components/promo/promo-context";
import { PromoModalShell } from "@/components/promo/promo-reel";

export function PromoModal() {
  const { open, setOpen } = usePromo();
  return <PromoModalShell open={open} onOpenChange={setOpen} />;
}
