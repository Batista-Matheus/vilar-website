"use client";

import {
  Building2,
  DoorOpen,
  LayoutDashboard,
  RefreshCw,
  Settings,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { icon: LayoutDashboard, label: "Overview" },
  { icon: Wrench, label: "Work Orders" },
  { icon: Building2, label: "Turnovers" },
  { icon: DoorOpen, label: "OpenLobby" },
  { icon: RefreshCw, label: "Yardi Sync" },
  { icon: Settings, label: "Settings" },
] as const;

export type OsNavLabel = (typeof nav)[number]["label"];

export function OsShell({
  children,
  moduleLabel = "Manager OS",
  activeNav,
  className,
}: {
  children: React.ReactNode;
  moduleLabel?: string;
  activeNav: OsNavLabel;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden bg-[#0c0c0e] text-white",
        className,
      )}
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-white/10 bg-[#121214] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="mx-auto flex min-w-0 max-w-md flex-1 items-center justify-center rounded-lg border border-white/10 bg-obsidian px-3 py-1">
          <span className="truncate text-[11px] text-zinc-400">
            app.vilaros.ca/{moduleLabel.toLowerCase().replace(/\s+/g, "-")}
          </span>
        </div>
        <span className="hidden text-[10px] font-medium text-[#65A30D] sm:inline">
          Live
        </span>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-14 shrink-0 flex-col border-r border-white/10 bg-[#101012] py-3 sm:flex md:w-[9.5rem]">
          <div className="mb-3 px-2 md:px-3">
            <p className="text-[10px] font-semibold tracking-tight text-white md:text-xs">
              vilar<span className="text-[#65A30D]">.</span>
            </p>
            <p className="mt-0.5 hidden text-[10px] text-zinc-500 md:block">
              Alderwynn Place
            </p>
          </div>
          <nav className="flex flex-1 flex-col gap-0.5 px-1.5">
            {nav.map((item) => {
              const active = item.label === activeNav;
              return (
                <div
                  key={item.label}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2 py-2 text-[11px] transition-colors",
                    active
                      ? "bg-[#65A30D]/15 text-[#65A30D]"
                      : "text-zinc-500",
                  )}
                >
                  <item.icon
                    className="size-3.5 shrink-0"
                    strokeWidth={1.75}
                  />
                  <span className="hidden truncate md:inline">{item.label}</span>
                </div>
              );
            })}
          </nav>
        </aside>
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden bg-zinc-surface text-obsidian">
          {children}
        </div>
      </div>
    </div>
  );
}
