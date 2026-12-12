import type { ReactNode } from "react";
import { SplitWords } from "@/components/motion/split-words";

/** Strip the legacy "[ Vilar AI // X ]" bracket syntax down to "X". */
function cleanEyebrow(eyebrow: string) {
  const match = eyebrow.match(/^\[\s*(?:Vilar AI\s*\/\/\s*)?(.+?)\s*\]$/);
  return match ? match[1] : eyebrow;
}

/**
 * Inner-page hero. The intro (word-by-word heading, copy, visual) is run by
 * PageChoreography through the data-* hooks; the markup is complete without it.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  visual,
}: {
  eyebrow: string;
  title: string;
  description: string;
  visual?: ReactNode;
}) {
  return (
    <section className="relative overflow-x-clip bg-obsidian text-[#FAFAFA]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_85%_0%,rgba(132,204,22,0.10),transparent_60%)]" />
      <div className="shell-page relative pb-16 pt-14 md:pb-24 md:pt-20">
        <div data-hero-item className="mb-8 flex items-center gap-3 md:mb-10">
          <span className="signal-dot" aria-hidden="true" />
          <p className="tech-label text-[#A1A1AA]">{cleanEyebrow(eyebrow)}</p>
        </div>

        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
          <div className={visual ? "lg:col-span-7" : "lg:col-span-10"}>
            <SplitWords
              as="h1"
              hero
              lines={[title]}
              className="display-lg text-balance text-[#FAFAFA]"
            />
            <p
              data-hero-item
              className="mt-8 max-w-xl text-base leading-relaxed text-[#A1A1AA] md:text-lg"
            >
              {description}
            </p>
          </div>
          {visual ? (
            <div data-hero-visual className="min-w-0 lg:col-span-5">
              {visual}
            </div>
          ) : null}
        </div>
      </div>
      <span className="rule" data-rule aria-hidden="true" />
    </section>
  );
}
