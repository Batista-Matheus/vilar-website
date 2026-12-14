"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe2 } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

function englishRoute() {
  try {
    const route = sessionStorage.getItem("vilar:english");
    if (route && /^\/[a-z0-9-]*$/.test(route) && route !== "/fr") return route;
  } catch { /* Private browsing may disable storage. */ }
  return "/";
}

export function useFrench() {
  return usePathname().split("/")[1] === "fr";
}

export function LanguageLink({ compact = false }: { compact?: boolean }) {
  const path = usePathname().replace(/\/$/, "") || "/";
  const fr = useFrench();
  const faq = path === "/faq" || path === "/fr/faq";
  const back = useSyncExternalStore(subscribe, englishRoute, () => "/");
  const name = fr ? "English" : "Français";
  return (
    <Link
      className={compact ? "language-switch" : "inline-block py-1.5 hover:text-white"}
      lang={fr ? "en-CA" : "fr-CA"}
      hrefLang={fr ? "en-CA" : "fr-CA"}
      aria-label={name}
      href={faq ? (fr ? "/faq" : "/fr/faq") : fr ? back : "/fr"}
      onClick={() => {
        if (!fr && !faq) {
          try { sessionStorage.setItem("vilar:english", path); } catch {}
        }
      }}
    >
      {compact && <Globe2 size={16} aria-hidden />}
      <span>{name}</span>
      {compact && <b aria-hidden>{fr ? "EN" : "FR"}</b>}
    </Link>
  );
}

