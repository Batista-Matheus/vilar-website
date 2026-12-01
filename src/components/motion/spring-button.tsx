import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

/** Button wrapped in a span so it can sit in flex rows; the press/hover spring lives in the Button variants. */
export function SpringButton({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  const fullWidth =
    typeof className === "string" && className.includes("w-full");
  return (
    <span className={cn(fullWidth ? "flex w-full" : "inline-flex")}>
      <Button className={cn(fullWidth && "w-full", className)} {...props} />
    </span>
  );
}
