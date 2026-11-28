"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type PromoContextValue = {
  open: boolean;
  openPromo: () => void;
  closePromo: () => void;
  setOpen: (open: boolean) => void;
};

const PromoContext = createContext<PromoContextValue | null>(null);

export function PromoProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openPromo = useCallback(() => setOpen(true), []);
  const closePromo = useCallback(() => setOpen(false), []);
  const value = useMemo(
    () => ({ open, openPromo, closePromo, setOpen }),
    [open, openPromo, closePromo],
  );
  return (
    <PromoContext.Provider value={value}>{children}</PromoContext.Provider>
  );
}

export function usePromo() {
  const ctx = useContext(PromoContext);
  if (!ctx) throw new Error("usePromo must be used within PromoProvider");
  return ctx;
}
