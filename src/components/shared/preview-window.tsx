"use client";
import { LyaOrb } from "@/components/brand/lya-orb";
import { useState, type ReactNode } from "react";
import { Maximize2, Layers } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
export function PreviewWindow({
  children,
  title,
  dark = false,
}: {
  children: ReactNode;
  title: string;
  dark?: boolean;
}) {
  const [open, show] = useState(false);
  return (
    <div className={"window " + (dark ? "ink-window" : "")}>
      <button
        className="window-title"
        aria-label={"Expand " + title}
        onClick={() => show(true)}
      >
        {title.includes("Lya") ? <LyaOrb decorative size={21} /> : <Layers size={16} />}
        <span>{title}</span>
        <Maximize2 size={16} />
      </button>
      <div className="window-body">{children}</div>
      <Dialog open={open} onOpenChange={show}>
        <DialogContent className={"window-focus " + (dark ? "ink-window" : "")}>
          <DialogTitle>{title}</DialogTitle>
          <div>{open && children}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
