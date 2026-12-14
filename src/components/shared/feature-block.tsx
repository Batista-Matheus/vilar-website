import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

export function FeatureBlock({
  eyebrow,
  title,
  description,
  bullets,
  reverse = false,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  reverse?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="v-block border-b border-zinc-200/70 py-16 md:py-24">
      <div
        className={cn(
          "mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8",
          reverse && "lg:[&>*:first-child]:order-2",
        )}
      >
        <Reveal variant="rise" className="min-w-0">
          <p className="tech-label mb-2 text-brand-text">{eyebrow}</p>
          <h2 className="font-display text-3xl font-semibold tracking-display leading-monument text-obsidian md:text-4xl">
            {title}
          </h2>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-zinc-600">
            {description}
          </p>
          <ul className="mt-6 space-y-3">
            {bullets.map((bullet) => (
              <li key={bullet} className="flex gap-3 text-sm text-zinc-700">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal variant="blur" delay={0.08} className="min-w-0">
          {children}
        </Reveal>
      </div>
    </section>
  );
}

export {PreviewWindow as MockFrame} from "./preview-window";
