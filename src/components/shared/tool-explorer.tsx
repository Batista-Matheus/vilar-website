"use client";
import { Children, useState, useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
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
        <div className="te-switch">
          {options.map(({ name, href }) => {
            const i = local.findIndex((o) => o.href === href);
            return i === -1 ? (
              <Link key={href} href={href}>
                {name}
              </Link>
            ) : (
              <button
                type="button"
                key={href}
                aria-pressed={i === active}
                aria-controls="tool-sample"
                onClick={() => show(i)}
              >
                {name}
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
