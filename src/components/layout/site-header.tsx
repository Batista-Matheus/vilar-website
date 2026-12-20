"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  ClipboardCheck,
  DoorOpen,
  FileCheck2,
  HardHat,
  Headset,
  House,
  KeyRound,
  LogIn,
  Menu,
  MessagesSquare,
  ParkingSquare,
  PhoneForwarded,
  Play,
  ReceiptText,
  Siren,
  Smartphone,
  Workflow,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { LyaOrb } from "@/components/brand/lya-orb";
import { useBooking } from "@/components/booking/booking-context";
import { APP_URL, DEMO_URL } from "@/lib/links";
import {
  navLabel,
  navDescription,
  solutionNav,
  leadingNav,
  primaryNav,
  productNav,
  type NavItem,
} from "@/lib/nav";
import { localPath, LanguageLink, useFrench } from "./language";

const icons: Record<string, typeof House> = {
  "/lya-connect": MessagesSquare,
  "/lya-assist": Headset,
  "/automations": Workflow,
  "/ai-triage": Siren,
  "/ask-lya#phone-routing": PhoneForwarded,
  "/platform#work-orders": ClipboardCheck,
  "/landlords#rent-ledger": ReceiptText,
  "/vilar-access": DoorOpen,
  "/compliance": FileCheck2,
  "/parking-lockers": ParkingSquare,
  "/residents": Smartphone,
  "/turnovers": KeyRound,
  "/vendors": HardHat,
  "/landlords": House,
  "/platform": Building2,
};

const company = [
  ["/security", "Security"],
  ["/about", "About Vilar"],
  ["/pilot", "30-day pilot"],
  ["/faq", "FAQ"],
];

function Badge({ label, fr }: { label?: string; fr: boolean }) {
  if (!label) return null;
  return (
    <span className="vn-badge">{fr ? (label === "New" ? "Nouveau" : "En vedette") : label}</span>
  );
}

function MenuItems({
  links,
  fr,
  pathname,
  close,
}: {
  links: NavItem[];
  fr: boolean;
  pathname: string;
  close: () => void;
}) {
  return (
    <ul className="vn-items">
      {links.map((item) => {
        const Icon = icons[item.href];
        // Native fragment navigation also triggers the platform explorer's hashchange handler.
        const ItemLink = item.href.startsWith(pathname + "#") ? "a" : Link;
        return (
          <li key={item.href}>
            <ItemLink
              href={localPath(item.href, fr)}
              onClick={close}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              <i aria-hidden="true">
                <Icon size={19} strokeWidth={1.75} />
              </i>
              <div>
                <strong>
                  {navLabel(item.href, item.label, fr)}
                  <Badge label={item.badge} fr={fr} />
                </strong>
                <small>{navDescription(item, fr)}</small>
              </div>
            </ItemLink>
          </li>
        );
      })}
    </ul>
  );
}

type Panel = "solutions" | "tools";
type Overlay = "demo" | "login" | "mobile";
export function SiteHeader() {
  const path = usePathname();
  return (
    <Header key={path} pathname={path.replace(/^\/fr(?=\/|$)/, "").replace(/\/$/, "") || "/"} />
  );
}
function Header({ pathname }: { pathname: string }) {
  const fr = useFrench();
  const t = (en: string, frText: string) => (fr ? frText : en);
  const { openWalkthrough } = useBooking();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLElement>(null);
  const close = () => {
    setPanel(null);
    setOverlay(null);
  };
  const launch = (kind: Overlay) => {
    setPanel(null);
    setOverlay(kind);
  };
  const drawer = overlay === "mobile",
    demo = overlay === "demo";
  const names = { solutions: "Solutions", tools: t("Tools", "Outils") };
  const demoLabel = t("Try demo", "Démo");
  const login = t("Log in", "Connexion");
  const menuLabel = "Menu";
  const closeLabel = t("Close", "Fermer");

  useEffect(() => {
    if (!overlay) return;
    const dialog = dlg.current!;
    const before = document.body.style.overflow;
    const wide = matchMedia("(min-width: 1120px)");
    const resize = () => {
      if (wide.matches && overlay === "mobile") setOverlay(null);
    };
    dialog.showModal();
    document.body.style.overflow = "hidden";
    wide.addEventListener("change", resize);
    return () => {
      wide.removeEventListener("change", resize);
      dialog.close();
      document.body.style.overflow = before;
    };
  }, [overlay]);

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        header.current?.querySelector<HTMLButtonElement>('[data-panel="' + panel + '"]')?.focus();
        setPanel(null);
      }
    };
    const outside = (e: Event) => {
      if (!header.current?.querySelector('[data-menu="' + panel + '"]')?.contains(e.target as Node))
        setPanel(null);
    };
    const narrow = matchMedia("(max-width: 1119px)");
    const resize = () => setPanel(null);
    narrow.addEventListener("change", resize);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      narrow.removeEventListener("change", resize);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [panel]);

  function direct({ href, label, badge }: (typeof leadingNav)[number], mobile = false) {
    const Icon = icons[href];
    return (
      <Link
        key={href}
        className="vn-direct"
        href={localPath(href, fr)}
        onClick={close}
        aria-current={pathname === href ? "page" : undefined}
      >
        {href === "/ask-lya" ? (
          <LyaOrb decorative size={18} />
        ) : mobile && Icon ? (
          <Icon size={18} aria-hidden />
        ) : null}
        {navLabel(href, label, fr)}
        <Badge label={badge} fr={fr} />
      </Link>
    );
  }
  function items(key: Panel) {
    return (
      <MenuItems
        links={key === "solutions" ? solutionNav : productNav}
        fr={fr}
        pathname={pathname}
        close={close}
      />
    );
  }
  function dropdown(key: Panel) {
    const expanded = panel === key,
      solutions = key === "solutions";
    const id = solutions ? "solutions-menu" : "product-menu";
    const current = (solutions ? solutionNav : productNav).some((x) => x.href === pathname);
    return (
      <div data-menu={key}>
        <button
          type="button"
          data-panel={key}
          data-current={current}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setPanel(expanded ? null : key)}
        >
          {names[key]} <ChevronDown size={15} aria-hidden />
        </button>
        {expanded && (
          <div id={id} className="vn-fly">
            {items(key)}
            <div className="company-bar">
              {solutions ? (
                <Link onClick={close} href={localPath("/pricing#lya-ai", fr)}>
                  {t("Compare Lya plans", "Comparer les forfaits Lya")} →
                </Link>
              ) : (
                <>
                  <Link onClick={close} href={localPath("/pricing#vilar-os", fr)}>
                    {t("Vilar OS pricing", "Tarifs Vilar OS")} →
                  </Link>
                  <Link onClick={close} href={localPath("/pricing#essentials", fr)}>
                    {t("Essentials pricing", "Tarifs Essentials")} →
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
  const loginButton = (
    <button
      type="button"
      className="vn-login"
      aria-haspopup="dialog"
      onClick={() => launch("login")}
    >
      <LogIn size={16} aria-hidden />
      {login}
    </button>
  );
  const demoButton = (
    <button type="button" className="vn-demo" aria-haspopup="dialog" onClick={() => launch("demo")}>
      <Play size={14} aria-hidden />
      {demoLabel}
    </button>
  );
  const walkthrough = (
    <button
      type="button"
      className="vn-walk"
      onClick={() => {
        close();
        openWalkthrough();
      }}
    >
      {t("Walkthrough", "Visite guidée")}
    </button>
  );
  return (
    <>
      <header
        className="vn-head sticky top-0 z-40 border-b border-white/[0.08]"
        ref={header}
        lang={fr ? "fr-CA" : "en-CA"}
      >
        <div className="vn-inner">
          <Logo />
          <nav className="vn-wide" aria-label={t("Main navigation", "Navigation principale")}>
            {direct(leadingNav[0])}
            {dropdown("solutions")}
            {direct(leadingNav[1])}
            {direct(leadingNav[2])}
            {dropdown("tools")}
            {direct(primaryNav[0])}
          </nav>
          <div className="vn-actions">
            <LanguageLink compact />
            {loginButton}
            {demoButton}
            {walkthrough}
            <button
              className="vn-menu"
              aria-label={menuLabel}
              aria-expanded={drawer}
              aria-haspopup="dialog"
              type="button"
              onClick={() => launch("mobile")}
            >
              <Menu size={23} />
            </button>
          </div>
        </div>
      </header>
      {panel && <div aria-hidden className="product-shade" onClick={close} />}
      {overlay && (
        <dialog
          ref={dlg}
          key={overlay}
          id={drawer ? "mobile-nav" : "vn-choice"}
          className="vn-dialog"
          lang={fr ? "fr-CA" : "en-CA"}
          aria-label={drawer ? menuLabel : demo ? demoLabel : login}
          onCancel={close}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          {drawer ? (
            <div className="vn-drawer">
              <div className="vn-drawer-top">
                <div onClickCapture={close}>
                  <Logo />
                </div>
                <LanguageLink compact />
                <button type="button" onClick={close} aria-label={closeLabel}>
                  <X />
                </button>
              </div>
              <nav aria-label={menuLabel}>
                {leadingNav.slice(1).map((link) => direct(link, true))}
                {direct(leadingNav[0], true)}
                {(["solutions", "tools"] as const).map((k) => (
                  <details key={k} name="vn-category">
                    <summary>
                      {names[k]} <ChevronDown size={18} />
                    </summary>
                    {items(k)}
                  </details>
                ))}
                {direct(primaryNav[0])}
                <div className="vn-company">
                  {company.map(([href, label]) => direct({ href, label }))}
                </div>
              </nav>
              <div className="vn-drawer-foot">
                {loginButton}
                {demoButton}
                {walkthrough}
              </div>
            </div>
          ) : (
            <div className="vn-options">
              <div>
                <h2>
                  {demo
                    ? t("Choose a demo", "Choisir une démo")
                    : t("Log in to your workspace", "Accéder à votre espace")}
                </h2>
                <button aria-label={closeLabel} onClick={close} type="button">
                  <X size={21} />
                </button>
              </div>
              <a href={demo ? localPath(DEMO_URL, fr) : APP_URL} onClick={close}>
                <i>
                  <Building2 />
                </i>
                <div>
                  <strong>Vilar OS</strong>
                  <small>
                    {t(
                      "For building teams and head office",
                      "Pour les équipes de gestion et le siège social",
                    )}
                  </small>
                </div>
                <ArrowUpRight size={17} />
              </a>
              <a href={demo ? "/essentials?demo=1" : "/essentials"} onClick={close}>
                <i>
                  <House />
                </i>
                <div>
                  <strong>
                    Vilar Essentials <Badge label="New" fr={fr} />
                  </strong>
                  <small>
                    {t(
                      "For landlords with 1–25 units",
                      "Pour les propriétaires de 1 à 25 logements · en anglais",
                    )}
                  </small>
                </div>
                <ArrowUpRight size={17} />
              </a>
            </div>
          )}
        </dialog>
      )}
    </>
  );
}
