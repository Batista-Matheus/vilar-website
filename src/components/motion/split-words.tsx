import { Fragment, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Line = string | { text: string; className?: string };

/**
 * Renders a heading as masked words that GSAP can raise one by one.
 *
 * Accessibility: screen readers get one unsplit copy (sr-only); the split
 * words are aria-hidden. Without JavaScript the words are simply visible —
 * nothing here hides them. Only plain text is split: never pass links or
 * other meaningful inline markup.
 *
 * Pass `lines` to force line breaks (each line may carry its own class).
 */
export function SplitWords({
  as: Tag = "h2",
  lines,
  className,
  wordClassName,
  id,
  hero = false,
  scrub = false,
}: {
  as?: ElementType;
  lines: Line[];
  className?: string;
  wordClassName?: string;
  id?: string;
  /** Marks the words as part of a first-paint intro (pre-hidden by CSS while JS boots). */
  hero?: boolean;
  /** Words brighten with scroll position instead of rising. */
  scrub?: boolean;
}) {
  const normalized = lines.map((line) => (typeof line === "string" ? { text: line } : line));
  const full = normalized.map((line) => line.text).join(" ");

  const visual: ReactNode = normalized.map((line, lineIndex) => (
    <span key={lineIndex} className={cn("block", line.className)}>
      {line.text.split(/\s+/).filter(Boolean).map((word, wordIndex, words) => {
        return (
          <Fragment key={wordIndex}>
            <span className="split-mask">
              <span className={cn("split-word", wordClassName)}>{word}</span>
            </span>
            {wordIndex < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </span>
  ));

  return (
    <Tag
      id={id}
      className={className}
      data-split={scrub ? "scrub" : "rise"}
      data-split-hero={hero ? "" : undefined}
    >
      <span className="sr-only">{full}</span>
      <span aria-hidden="true" className="block">
        {visual}
      </span>
    </Tag>
  );
}
