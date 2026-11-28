"use client";

import { motion } from "framer-motion";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<typeof Button> &
  VariantProps<typeof buttonVariants>;

export function SpringButton({ className, ...props }: ButtonProps) {
  const fullWidth = typeof className === "string" && className.includes("w-full");
  return (
    <motion.div
      className={cn(fullWidth ? "flex w-full" : "inline-flex")}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
    >
      <Button className={cn(className)} {...props} />
    </motion.div>
  );
}
