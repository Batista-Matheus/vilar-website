"use client";
import { Children, useState, useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight, Boxes, Building2, CalendarDays, ClipboardCheck, DoorOpen, FileCheck2,
  HardHat, PhoneIncoming, KeyRound, Package, Smartphone, Truck, Users, Wrench,
} from "lucide-react";

const icons: Record<string, typeof Wrench> = {
  "/ask-lya#phone-routing": PhoneIncoming,
  "#work-orders": ClipboardCheck, "#preventive": Wrench, "#vendors": HardHat,
  "#head-office": Building2, "#leasing": Users, "#turnovers": KeyRound,
  "#moves": Truck, "/compliance": FileCheck2, "/residents": Smartphone,
  "/vilar-access": DoorOpen, "#amenities": CalendarDays, "#parking": Boxes,
  "#guest-access": KeyRound, "#parcels": Package,
};
type Choice = { name: string; href: string };
export function ToolExplorer({
  children,
  options,
  heading,
  label,
}: {
  children: ReactNode;
  options: readonly Choice[];
  heading: string;
  label: string;
}) {
  const [active, show] = useState(0);
  const local = options.filter((x) => x.href.startsWith("#"));
  const container = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    const jump = () => {
      const id = location.hash.split("#").at(-1);
      const i = options
        .filter((o) => o.href.startsWith("#"))
        .findIndex((o) => o.href === "#" + id);
      if (i >= 0) {
        show(i);
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() =>
          container.current?.scrollIntoView({
            block: "start",
            behavior: "instant",
          }),
        );
      }
    };
    jump();
    window.addEventListener("hashchange", jump);
    return () => {
      window.removeEventListener("hashchange", jump);
      cancelAnimationFrame(frame);
    };
  }, [options]);
  return (
    <section className="tool-explorer" ref={container}>
      <div className="te-wrap">
        <span className="v15-tag">{label}</span>
        <h2>{heading}</h2>
        <div className="te-switch" data-compact={options.length <= 3} role="group" aria-label={heading}>
          {options.map(({ name, href }) => {
            const i = local.findIndex((o) => o.href === href);
            const Icon = icons[href] || ClipboardCheck;
            const label = <><Icon aria-hidden size={18} strokeWidth={1.8} /><span>{name}</span></>;
            return i === -1 ? (
              <Link key={href} href={href}>
                {label}<ArrowUpRight className="te-link" aria-hidden size={15} />
              </Link>
            ) : (
              <button
                type="button"
                key={href}
                aria-pressed={i === active}
                aria-controls="tool-sample"
                onClick={() => {
                  show(i);
                  // Keep existing deep links in sync when switching tools on the same page.
                  if (local.some((tool) => tool.href === location.hash)) {
                    window.history.replaceState(null, "", href);
                  }
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <div id="tool-sample" aria-live="polite">
        {Children.toArray(children).map((child, i) => (
          <div
            id={local[i].href.slice(1)}
            key={local[i].href}
            hidden={active !== i}
          >
            {child}
          </div>
        ))}
      </div>
    </section>
  );
}
