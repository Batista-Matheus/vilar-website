"use client";

import { Mail, Sparkles, ClipboardCheck, Check, Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const steps = [
  { label: "Inbox", icon: Mail, title: "ana@resident.ca", detail: "Kitchen leak · Unit 318" },
  { label: "AI triage", icon: Sparkles, title: "Classified · Maintenance", detail: "High priority · Manager OS" },
  { label: "Work Order", icon: ClipboardCheck, title: "WO-1842 created", detail: "Vendor queue · SLA 4h" },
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
    <div className="route-timeline" role="group" aria-label="AI triage pipeline">
      <div className="route-heading">
        <strong>AI triage pipeline</strong>
        <span>{step === 2 ? "Work order ready" : "Auto-route on"}</span>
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
