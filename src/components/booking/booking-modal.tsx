"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function BookingModal() {
  const { open, setOpen } = useBooking();
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/pilot-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(result.error || "We could not send your request. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("You appear to be offline. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      window.setTimeout(() => {
        setSubmitted(false);
        setError(null);
      }, 200);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl p-6" showCloseButton>
        {submitted ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-brand-tint text-brand-text">
              <CheckCircle2 className="size-6" strokeWidth={1.75} />
            </div>
            <DialogHeader className="items-center">
              <DialogTitle className="font-display text-xl tracking-tight">
                Pilot request received
              </DialogTitle>
              <DialogDescription className="max-w-sm text-center">
                Our Canadian onboarding team will reply within one business day
                with your 30-day pilot schedule and ERP import checklist.
              </DialogDescription>
            </DialogHeader>
            <Button className="mt-6" onClick={() => handleOpenChange(false)}>
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl tracking-tight">
                Start your 30-day pilot
              </DialogTitle>
              <DialogDescription>
                Zero setup fee. ERP CSV/API import included. Canadian billing
                with HST/GST/PST and PAD.
              </DialogDescription>
            </DialogHeader>
            <form className="mt-2 grid gap-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    name="name"
                    required
                    placeholder="Alex Chen"
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Work email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="alex@buildingco.ca"
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    name="company"
                    required
                    placeholder="Your company"
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="units">Portfolio units</Label>
                  <Input
                    id="units"
                    name="units"
                    type="number"
                    min={50}
                    required
                    placeholder="220"
                    className="h-11 rounded-xl tabular-nums"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Buildings & PMS</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  placeholder="Number of buildings · current system (e.g. MRI, AppFolio)"
                  className="min-h-24 rounded-xl"
                />
              </div>
              {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              {error ? (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
                  {error} You can also email{" "}
                  <a href="mailto:support@vilar.ca" className="font-medium underline underline-offset-2">
                    support@vilar.ca
                  </a>
                  .
                </p>
              ) : null}
              <Button type="submit" size="lg" disabled={pending} className="w-full">
                {pending ? "Submitting…" : "Request pilot access"}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
