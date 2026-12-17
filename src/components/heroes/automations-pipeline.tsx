"use client";

import { Mail, Sparkles, ClipboardCheck, Check, Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const steps = [
  { label: "Intake", icon: Mail, title: "Resident call", detail: "Light out · Unit 604" },
  { label: "AI triage", icon: Sparkles, title: "Vendor contacted", detail: "$85 within $150 limit" },
  { label: "Work Order", icon: ClipboardCheck, title: "Visit confirmed", detail: "Resident chose 10 AM" },
];

export function AutomationsPipelineVisual() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState<boolean>();
  const reduced = useReducedMotion();
  const playing = !(paused ?? reduced);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStep(i => (i + 1) % steps.length), 2600);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <div className="route-timeline" role="group" aria-label="Lya Pro · Sample repair">
      <div className="route-heading">
        <strong>Lya Pro · Sample repair</strong>
        <span>{step === 2 ? "Booked" : "Auto-route on"}</span>
        <button aria-label={playing ? "Pause timeline" : "Play timeline"}
          onClick={() => setPaused(playing)}>
          {playing ? <Pause size={14}/> : <Play size={14}/>}
        </button>
      </div>
      <div className="route-steps">
        {steps.map(({label, icon: Icon, title, detail}, i) => (
          <button key={label} aria-pressed={step===i} data-past={i<step}
            onClick={() => { setStep(i); setPaused(true); }}>
            <span>{i<step ? <Check size={17}/> : <Icon size={17}/>} {label}</span>
            <strong>{title}</strong>
            <small>{detail}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
