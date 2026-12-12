import { solarIcons, type SolarIconName } from "@/lib/solar-icons";
import { cn } from "@/lib/utils";

/** Solar icon set (Iconify), inlined at build time. Decorative unless given a label. */
export function Icon({
  name,
  className,
  label,
}: {
  name: SolarIconName;
  className?: string;
  label?: string;
}) {
  const icon = solarIcons[name];
  return (
    <svg
      viewBox={icon.viewBox}
      className={cn("size-4 shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}
