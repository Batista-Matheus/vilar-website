import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all duration-150 outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-brand text-obsidian shadow-xs hover:brightness-95",
        lime: "bg-brand text-obsidian shadow-xs hover:brightness-95",
        graphite:
          "bg-obsidian text-white border border-zinc-800 hover:bg-zinc-900",
        outline:
          "border-zinc-200/70 bg-white text-obsidian shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-zinc-50",
        "outline-dark":
          "border-white/15 bg-white/5 text-white hover:bg-white/10",
        secondary:
          "bg-zinc-surface text-obsidian border border-zinc-200/70 hover:bg-zinc-100",
        ghost: "hover:bg-muted hover:text-foreground",
        "ghost-dark": "text-zinc-300 hover:bg-white/10 hover:text-white",
        link: "text-brand-text underline-offset-4 hover:underline",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20",
      },
      size: {
        default: "h-11 min-h-11 gap-2 px-5 md:h-10",
        sm: "h-9 gap-1.5 px-3.5 text-sm",
        lg: "h-12 min-h-12 gap-2 px-6 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
