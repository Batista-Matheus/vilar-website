import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[transform,background-color,color,border-color,box-shadow,filter] duration-[150ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-px active:not-aria-[haspopup]:translate-y-px active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-brand text-obsidian shadow-xs hover:brightness-95",
        lime: "bg-brand text-obsidian shadow-xs hover:brightness-95",
        graphite:
          "bg-obsidian text-[#FAFAFA] border border-white/[0.08] hover:bg-[#111114]",
        outline:
          "border-zinc-200/70 bg-white text-obsidian shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-zinc-50",
        "outline-dark":
          "border-white/[0.08] bg-white/5 text-[#FAFAFA] hover:bg-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]",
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
