"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe2 } from "lucide-react";
import { useEffect, useState } from "react";

export function useFrench() {
  return usePathname().split("/")[1] === "fr";
}
export function localPath(path:string,fr:boolean) {
  if(!fr || !path.startsWith("/") || /^\/fr(?:\/|$)/.test(path))return path;
  return path==="/" ? "/fr" : "/fr"+path;
}
export function LanguageLink({ compact = false }: { compact?: boolean }) {
  const path = usePathname().replace(/\/$/, "") || "/";
  const fr = useFrench();
  const [suffix,setSuffix]=useState("");
  useEffect(()=>{
    document.documentElement.lang=fr?"fr-CA":"en-CA";
    const update=()=>setSuffix(location.search+location.hash);
    update();
    window.addEventListener("hashchange",update);
    window.addEventListener("popstate",update);
    return ()=>{window.removeEventListener("hashchange",update);window.removeEventListener("popstate",update)};
  },[path,fr]);
  const name = fr ? "English" : "Français";
  const target=fr ? path.slice(3)||"/" : localPath(path,true);
  return <Link className={compact ? "language-switch" : "inline-block py-1.5 hover:text-white"}
      lang={fr?"en-CA":"fr-CA"} hrefLang={fr?"en-CA":"fr-CA"} aria-label={name}
      href={target+suffix}>
      {compact && <Globe2 size={16} aria-hidden />}
      <span>{name}</span>
      {compact && <b aria-hidden>{fr ? "EN" : "FR"}</b>}
    </Link>;
}
