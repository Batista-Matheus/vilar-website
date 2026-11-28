export function ProductMock() {
  return (
    <div className="animate-float relative mx-auto w-full max-w-5xl">
      <div className="absolute -inset-4 rounded-[2rem] bg-[radial-gradient(circle_at_center,rgba(132,204,22,0.18),transparent_65%)] blur-2xl md:-inset-8" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#09090B] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.65)]">
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-3 md:px-4">
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <span className="size-2.5 rounded-full bg-zinc-700" />
          <div className="ml-2 min-w-0 flex-1 truncate rounded-lg bg-zinc-900 px-3 py-1.5 text-xs text-zinc-500 md:ml-3">
            vilar.app / Manager OS · The Grove
          </div>
        </div>

        <div className="grid md:min-h-[360px] md:grid-cols-[220px_1fr]">
          <aside className="hidden border-r border-white/10 bg-[#09090B] p-4 md:block">
            <div className="mb-5 flex items-center gap-2 px-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-brand text-xs font-bold text-obsidian">
                V
              </div>
              <div>
                <p className="text-sm font-medium text-white">Vilar</p>
                <p className="text-[10px] text-zinc-500">Property OS</p>
              </div>
            </div>
            <ul className="space-y-1 text-xs text-zinc-400">
              {[
                { label: "Overview", active: true },
                { label: "Operations Calendar", active: false },
                { label: "Maintenance & Safety", active: false },
                { label: "Lobby & Access", active: false },
                { label: "Ask Vilar", active: false },
              ].map((item) => (
                <li
                  key={item.label}
                  className={
                    item.active
                      ? "rounded-xl bg-brand px-3 py-2.5 font-medium text-obsidian"
                      : "rounded-xl px-3 py-2.5 hover:bg-white/5"
                  }
                >
                  {item.label}
                </li>
              ))}
            </ul>
          </aside>

          <div className="bg-[#FAFAFA] p-4 md:p-6">
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1 md:hidden">
              {["Overview", "Calendar", "Lobby", "Ask Vilar"].map(
                (label, index) => (
                  <span
                    key={label}
                    className={
                      index === 0
                        ? "shrink-0 rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-obsidian"
                        : "shrink-0 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs text-zinc-500"
                    }
                  >
                    {label}
                  </span>
                ),
              )}
            </div>

            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Daily briefing
                </p>
                <h3 className="text-lg font-semibold tracking-tight text-obsidian md:text-xl">
                  The Grove · 220 units
                </h3>
              </div>
              <span className="rounded-full bg-lime-500/10 px-3 py-1 text-xs font-medium text-lime-800 ring-1 ring-inset ring-lime-600/20">
                12 open work orders
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: "Occupancy", value: "96.4%" },
                { label: "Deliveries today", value: "18" },
                { label: "Quiet hours", value: "On track" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <p className="text-xs text-zinc-500">{kpi.label}</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-obsidian">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded-2xl border border-zinc-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-obsidian">Lobby access</p>
                <span className="shrink-0 text-xs text-zinc-500">
                  Live · Eastern
                </span>
              </div>
              <div className="space-y-2">
                {[
                  { unit: "604", event: "Delivery PIN verified", tone: "ready" },
                  { unit: "318", event: "Guest pass issued", tone: "soft" },
                  { unit: "112", event: "Vendor check-in", tone: "warn" },
                ].map((row) => (
                  <div
                    key={row.unit + row.event}
                    className="flex items-center justify-between gap-2 rounded-xl bg-zinc-50 px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="font-medium tabular-nums text-obsidian">
                        {row.unit}
                      </span>
                      <span className="truncate text-sm text-zinc-600">
                        {row.event}
                      </span>
                    </div>
                    <span
                      className={
                        row.tone === "ready"
                          ? "size-2 shrink-0 rounded-full bg-brand"
                          : row.tone === "warn"
                            ? "size-2 shrink-0 rounded-full bg-amber-500"
                            : "size-2 shrink-0 rounded-full bg-zinc-400"
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
