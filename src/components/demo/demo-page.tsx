"use client";
import { usePromo } from "@/components/promo/promo-context";
import { ConversionBanner } from "@/components/layout/conversion-banner";
import { useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { APP_URL } from "@/lib/links";
const steps = [
  [
    "Manager OS",
    "Assign a repair",
    "Review a multilingual request, assign it to maintenance and check vendor arrivals.",
    "/workspace/index.html?view=dash",
  ],
  [
    "Vendor",
    "Complete an assigned repair",
    "Open an assigned work order, review the unit and repair details, then update the job status.",
    "/workspace/index.html?view=vendor",
  ],
  [
    "Head Office",
    "Compare buildings",
    "Review portfolio performance, executive summaries, cheque batches and debit slips.",
    "/workspace/index.html?view=portfolio",
  ],
  [
    "Vilar Access",
    "Time a delivery",
    "Test a courier PIN before, during and after its delivery window. Explore guest access, tours and elevator bookings.",
    "/vilar-access#example",
  ],
  [
    "App sign-in",
    "Return to your building",
    "Use your Vilar account to switch from the sample data to your own live building.",
    APP_URL,
  ],
];
const desks=[["Manager OS","dash"],["Vendor","vendor"],["Resident","resident"],["Head office","portfolio"]];
export function DemoPage() {
  const {openPromo}=usePromo();
  const [active,switchTo]=useState(0);
  const sample="/workspace/index.html?view="+desks[active][1];
  const [i, select] = useState(0);
  return (
    <>
      <section className="demo-stage" id="workspace">
        <span className="eyeline">Limited demo · Sample data</span>
        <h1>Step inside <em>Vilar.</em></h1>
        <p>Assign a repair, complete a job as a vendor or follow a resident’s request. This demo covers the basics. <a className="underline" href="/pilot">Try the full platform for 60 days.</a></p>
        <div className="demo-bar">
          <div role="group" aria-label="Choose a workspace">
            {desks.map(([name],k)=><button key={name} onClick={()=>switchTo(k)} aria-pressed={active===k}>{name}</button>)}
          </div>
          <button onClick={openPromo}><Play size={14}/> Watch tour · 15s</button>
          <a target="_blank" rel="noopener" href={sample}>Open workspace <ArrowUpRight size={17}/></a>
        </div>
        <iframe key={sample} src={sample} title={desks[active][0]+" sample workspace"}/>
      </section>
      <section className="lab demo-tour">
        <div className="labgrid">
          <div>
            <span className="eyeline">Guided tour</span>
            <h2>Choose a task.</h2>
            <div className="chips">
              {steps.map(([name], k) => (
                <button
                  key={name}
                  onClick={() => select(k)}
                  aria-pressed={i === k}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="result" aria-live="polite">
            <div key={i}>
              <span>0{i + 1} / 0{steps.length}</span>
              <b>{steps[i][1]}</b>
              <p>{steps[i][2]}</p>
              <a className="v-btn" href={steps[i][3]}>
                {steps[i][3] === APP_URL ? "Sign in" : "Try this task"}{" "}
                <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>
      <ConversionBanner
        title="Bring your own building to the demo."
        subtitle="Book a walkthrough or try a 60-day pilot with your team."
      />
    </>
  );
}
