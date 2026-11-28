import Image from "next/image";
import {
  Building2,
  CalendarDays,
  DoorOpen,
  Headphones,
  Package,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductMock } from "@/components/product-mock";
import { SiteHeader } from "@/components/site-header";

const DEMO_URL = "https://vilar-os.vercel.app";

const portals = [
  {
    title: "Manager OS",
    copy: "Run the building day from one briefing: work orders, lobby access, calendar, and Ontario notices.",
    icon: Building2,
  },
  {
    title: "Resident",
    copy: "Access, visitors, maintenance, amenity bookings, and Ask Vilar — in the resident’s language.",
    icon: DoorOpen,
  },
  {
    title: "Vendor",
    copy: "Dispatch cleaning and turnover jobs with photo proof, no login friction for contractors.",
    icon: Wrench,
  },
  {
    title: "Head Office",
    copy: "Portfolio oversight across properties: invoices, fire audits, renewals, and savings radar.",
    icon: ShieldCheck,
  },
];

const operations = [
  {
    title: "OpenLobby access",
    copy: "Delivery PINs, guest passes, and intercom flows that keep the lobby moving without the front desk bottleneck.",
    icon: Package,
  },
  {
    title: "Operations calendar",
    copy: "Moves, amenities, inspections, and notices on one shared schedule — exportable and property-scoped.",
    icon: CalendarDays,
  },
  {
    title: "Ask Vilar",
    copy: "A building-aware assistant that triages noise, drafts notices, and answers from your welcome pack.",
    icon: Sparkles,
  },
  {
    title: "AI Central Call",
    copy: "Train after-hours phone triage with hold-to-acknowledge escalation and a replayable briefing.",
    icon: Headphones,
  },
];

export function LandingPage() {
  return (
    <div className="flex min-h-full flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian text-white">
          <div className="hero-grid absolute inset-0" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(132,204,22,0.22),transparent_55%)]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent" />

          <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-24 md:px-8 md:pb-24 md:pt-36">
            <div className="mx-auto max-w-3xl text-center">
              <p className="animate-rise delay-100 mb-4 inline-flex items-center gap-2 text-sm font-medium text-brand md:mb-5">
                <Image
                  src="/vilar-mark.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="size-5"
                  priority
                />
                Property operations
              </p>
              <h1 className="animate-rise delay-200 text-4xl font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
                Vilar
              </h1>
              <p className="animate-rise delay-300 mx-auto mt-4 max-w-xl text-base leading-relaxed text-zinc-300 md:mt-5 md:text-lg">
                The operating system for multifamily buildings — access,
                residents, turnovers, and head-office control in one workspace.
              </p>
              <div className="animate-rise delay-400 mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-8">
                <Button
                  nativeButton={false}
                  render={
                    <a
                      href={DEMO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  size="lg"
                  className="animate-pulse-lime w-full bg-brand text-obsidian hover:brightness-95 sm:w-auto"
                >
                  Explore the live demo
                </Button>
                <Button
                  nativeButton={false}
                  render={<a href="#product" />}
                  size="lg"
                  variant="outline"
                  className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10 sm:w-auto"
                >
                  See how it works
                </Button>
              </div>
            </div>

            <div className="animate-rise delay-500 mt-8 md:mt-20">
              <ProductMock />
            </div>
          </div>
        </section>

        <section
          id="product"
          className="scroll-mt-20 border-b border-border bg-workspace py-20 md:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
                Built for the building, not another inbox.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                Vilar connects lobby access, maintenance, leasing, and portfolio
                oversight so managers resolve issues before they pile up — and
                residents feel a building that actually works.
              </p>
            </div>
          </div>
        </section>

        <section
          id="portals"
          className="scroll-mt-20 border-b border-border bg-white py-20 md:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
                Four portals. One property truth.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                Switch between Manager OS, Resident, Vendor, and Head Office
                without losing context on the building.
              </p>
            </div>

            <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {portals.map((portal) => (
                <article key={portal.title} className="group">
                  <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand-text transition-colors duration-150 group-hover:bg-brand group-hover:text-obsidian">
                    <portal.icon className="size-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-obsidian">
                    {portal.title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
                    {portal.copy}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="operations"
          className="scroll-mt-20 border-b border-border bg-workspace py-20 md:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight text-obsidian md:text-4xl">
                Everyday operations, tightened.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                From delivery access to after-hours triage — the workflows
                property teams already run, without the spreadsheet sprawl.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {operations.map((item) => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.25)] md:p-8"
                >
                  <div className="mb-5 flex size-10 items-center justify-center rounded-xl bg-obsidian text-brand">
                    <item.icon className="size-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-obsidian">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {item.copy}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="contact"
          className="scroll-mt-20 bg-obsidian py-20 text-white md:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Run your next building on Vilar.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-zinc-300 md:text-lg">
                Start with the live demo for The Grove in London, Ontario — then
                tell us which property you want to pilot.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  nativeButton={false}
                  render={
                    <a
                      href={DEMO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  size="lg"
                  className="w-full bg-brand text-obsidian hover:brightness-95 sm:w-auto"
                >
                  Open demo
                </Button>
                <Button
                  nativeButton={false}
                  render={
                    <a href="mailto:hello@vilar.app?subject=Vilar%20pilot%20request" />
                  }
                  size="lg"
                  variant="outline"
                  className="w-full border-white/15 bg-transparent text-white hover:bg-white/10 sm:w-auto"
                >
                  Email the team
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-obsidian">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-zinc-500 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex items-center gap-2.5 text-zinc-300">
            <Image
              src="/vilar-mark.svg"
              alt=""
              width={20}
              height={20}
              className="size-5"
            />
            <span className="font-medium">Vilar</span>
          </div>
          <p>Property operations for multifamily teams.</p>
          <p>© 2026 Vilar</p>
        </div>
      </footer>
    </div>
  );
}
