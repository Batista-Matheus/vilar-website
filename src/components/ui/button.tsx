import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all duration-150 outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:brightness-95",
        outline:
          "border-border bg-white text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-zinc-50",
        secondary:
          "bg-secondary text-secondary-foreground border border-border hover:bg-zinc-50",
        ghost: "hover:bg-muted hover:text-foreground",
        dark: "bg-zinc-900 text-white border border-zinc-800 hover:bg-zinc-800/90",
        link: "text-brand-text underline-offset-4 hover:underline hover:text-brand-text",
      },
      size: {
        default: "h-11 min-h-11 gap-2 px-5 md:h-10",
        sm: "h-9 gap-1.5 px-3.5 text-sm",
        lg: "h-12 min-h-12 gap-2 px-6 text-base",
        icon: "size-10",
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
