import { LyaOrb } from "@/components/brand/lya-orb";
import type { Metadata } from "next";
import { ResidentsMobileVisual } from "@/components/heroes/residents-mobile";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { PageHero } from "@/components/layout/page-hero";
import { PhoneMock } from "@/components/residents/phone-mock";

export const metadata: Metadata = {
  alternates: {canonical:"/residents"},
  title: "Resident Experience",
  description:
    "Mobile resident portal for OpenLobby PINs, guest passes, amenity booking, parcel alerts, and native-language maintenance chat.",
};

const features = [
  {
    label: "Access",
    title: "OpenLobby Access PIN & 1× Guest Pass",
    copy: "Residents issue time-boxed guest passes and delivery PINs without calling the desk.",
    screen: (
      <>
        <p className="text-xs text-zinc-500">Access</p>
        <p className="mt-1 text-lg font-semibold tracking-tight text-obsidian">
          Guest pass
        </p>
        <div className="mt-4 rounded-2xl bg-obsidian p-4 text-center text-white">
          <p className="text-xs text-zinc-400">PIN</p>
          <p className="metric mt-1 text-3xl font-semibold tracking-tight text-brand">
            7319
          </p>
          <p className="mt-2 text-xs text-zinc-400">Expires tonight 9:00 PM</p>
        </div>
        <button
          type="button"
          className="mt-4 w-full rounded-xl bg-brand py-3 text-sm font-medium text-obsidian"
        >
          Share pass
        </button>
      </>
    ),
  },
  {
    label: "Amenities",
    title: "Instant Amenity Booking",
    copy: "Any bookable building amenity — configured with custom property rates, live availability, and automated local tax totals.",
    screen: (
      <>
        <p className="text-xs text-zinc-500">Amenities</p>
        <p className="mt-1 text-lg font-semibold tracking-tight text-obsidian">
          Amenity Space
        </p>
        <div className="mt-4 space-y-2">
          {["Fri Mar 14", "Sat Mar 15", "Sun Mar 16"].map((day, i) => (
            <div
              key={day}
              className={`rounded-2xl border px-3 py-3 text-sm ${
                i === 1
                  ? "border-brand bg-brand-tint"
                  : "border-zinc-200/70 bg-zinc-surface"
              }`}
            >
              <div className="flex justify-between gap-2">
                <span className="font-medium">{day}</span>
                <span className="text-right text-[11px] font-medium text-zinc-600">
                  Property-defined rate
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                Custom rate & local tax rules
              </p>
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    label: "Parcels",
    title: "Parcel Pickup Alerts",
    copy: "Expedibox locker sync notifies the unit the moment a parcel is ready.",
    screen: (
      <>
        <p className="text-xs text-zinc-500">Parcels</p>
        <p className="mt-1 text-lg font-semibold tracking-tight text-obsidian">
          Ready for pickup
        </p>
        <div className="mt-4 rounded-2xl border border-zinc-200/70 bg-zinc-surface p-4">
          <p className="text-sm font-medium">Expedibox A-14</p>
          <p className="mt-1 text-xs text-zinc-500">Amazon · arrived 2:14 PM</p>
          <div className="mt-4 rounded-xl bg-obsidian px-3 py-3 text-center text-white">
            <p className="text-xs text-zinc-400">Code</p>
            <p className="metric text-xl font-semibold text-brand">482619</p>
          </div>
        </div>
      </>
    ),
  },
  {
    label: "Maintenance",
    title: "Native-Language Maintenance Chat",
    copy: "Residents write in English, Mandarin Chinese (中文), Hindi (हिन्दी), Spanish (Español), French (Français), Arabic (العربية), Bengali (বাংলা), Portuguese (Português), Russian (Русский), or Urdu (اردو) — managers still work in English.",
    screen: (
      <>
        <p className="flex items-center gap-2 text-xs text-zinc-500"><LyaOrb size={21} /> Ask Lya</p>
        <p className="mt-1 text-lg font-semibold tracking-tight text-obsidian">
          Manutenção
        </p>
        <div className="mt-4 space-y-2">
          <div className="ml-6 rounded-2xl rounded-tr-md bg-brand px-3 py-2 text-sm text-obsidian">
            A torneira da cozinha está pingando.
          </div>
          <div className="mr-6 rounded-2xl rounded-tl-md bg-zinc-surface px-3 py-2 text-sm text-zinc-700">
            Recebido — abrimos a ordem de serviço WO-1842.
          </div>
        </div>
        <p className="mt-4 text-[10px] text-zinc-500">
          Manager thread shows English source + translation status.
        </p>
      </>
    ),
  },
];

export default function ResidentsPage() {
  return (
    <>
      <PageHero
        eyebrow="[ Vilar AI // Residents ]"
        title="A resident app in their language."
        description="Mobile-first access, amenities, parcels, and maintenance chat designed for how people actually live in the building."
        visual={<ResidentsMobileVisual />}
      />

      <div className="bg-zinc-surface">
        {features.map((feature, index) => (
          <section
            key={feature.title}
            className="border-b border-zinc-200/70 py-16 md:py-24"
          >
            <div
              className={`mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8 ${
                index % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div>
                <p className="tech-label mb-2 text-brand-text">
                  {feature.label}
                </p>
                <h2 className="text-3xl font-semibold font-display tracking-display leading-monument text-obsidian md:text-4xl">
                  {feature.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-600">
                  {feature.copy}
                </p>
              </div>
              <PhoneMock>{feature.screen}</PhoneMock>
            </div>
          </section>
        ))}
      </div>

      <section className="border-b border-zinc-200/70 bg-white py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="tech-label mb-2 text-brand-text">Also in the Resident App</p>
            <h2 className="font-display text-3xl font-semibold tracking-display leading-monument text-obsidian md:text-4xl">
              Everything else they would call the office for.
            </h2>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-zinc-200/70 bg-zinc-200/70 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Parking & Lockers", "Their stall, plate and locker in one place."],
              ["Visitors", "One-time guest passes issued from the phone."],
              ["Emergency help", "A direct path to on-call help, day or night."],
              ["Building Notices", "Entry notices and announcements, acknowledged in the app."],
              ["Welcome Pack", "Move-in information for new residents."],
              ["Ask Lya", "Questions answered from the building’s own rules."],
            ].map(([title, body]) => (
              <div key={title} className="bg-white p-5">
                <p className="font-display text-base font-semibold tracking-tight text-obsidian">
                  {title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ConversionBanner
        title="Give residents a portal they’ll actually use."
        subtitle="Include Resident App access in your 30-day pilot — no separate mobile project required."
      />
    </>
  );
}
