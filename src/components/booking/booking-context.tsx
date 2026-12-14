"use client";

import {interest} from "@/lib/interest";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Intent = "pilot" | "walkthrough" | "quote" | "licence" | "fr";
type BookingContextValue = {
  open: boolean;
  intent: Intent;
  openWalkthrough: () => void;
  openBooking: (kind?: Intent) => void;
  closeBooking: () => void;
  setOpen: (open: boolean) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [intent, choose] = useState<Intent>("pilot");
  const openBooking = useCallback((kind:Intent="pilot")=>{choose(kind);setOpen(true);interest(kind+"_open")},[]);
  const openWalkthrough = useCallback(()=>openBooking("walkthrough"),[openBooking]);
  const closeBooking = useCallback(() => setOpen(false), []);
  const value = useMemo(
    () => ({ open, intent, openWalkthrough, openBooking, closeBooking, setOpen }),
    [open, intent, openWalkthrough, openBooking, closeBooking],
  );
  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error("useBooking must be used within BookingProvider");
  }
  return ctx;
}
