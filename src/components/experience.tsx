"use client";
import { interest } from "@/lib/interest";
import { LyaOrb } from "@/components/brand/lya-orb";
import { useEffect, useRef, useState } from "react";
import { ParkingDemo, AutomationDemo } from "./examples";
import { usePathname } from "next/navigation";
import { useBooking } from "./booking/booking-context";
import { usePromo } from "./promo/promo-context";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Check,
} from "lucide-react";

export function Scene({ mode, dark = false, fr = false, skipIntro = false, onTour }: {
  mode: "building" | "voice";
  dark?: boolean;
  fr?: boolean;
  skipIntro?: boolean;
  onTour?: () => void;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const { openBooking } = useBooking(),
    { openPromo } = usePromo();
  useEffect(() => {
    const frame = ref.current!;
    const measure = () => {
      const el = frame.contentDocument?.querySelector("section");
      if (!el || !frame.clientWidth || !el.offsetHeight) return;
      const content = el.querySelector<HTMLElement>(".intro");
      const height = mode === "voice" ? el.offsetHeight + "px"
        : frame.clientWidth <= 700 && content ? "max(100svh, " + content.offsetHeight + "px)" : "";
      if (frame.style.height !== height) frame.style.height = height;
    };
    function receive(e: MessageEvent) {
      if (e.source !== frame.contentWindow || e.origin !== location.origin)
        return;
      if (e.data?.action === "pilot") openBooking(fr ? "fr" : "pilot");
      else if (mode === "building" && e.data?.action === "tour") onTour?.();
      else if (e.data?.action === "promo") openPromo();
      else if (mode === "building" && e.data?.action === "show-unit") {
        const panel = frame.contentDocument?.querySelector(".request-panel");
        if (!panel) return;
        const bottom = frame.getBoundingClientRect().top + panel.getBoundingClientRect().bottom;
        const offset = bottom + 14 - (window.visualViewport?.height ?? window.innerHeight);
        if (offset > 0) window.scrollBy({
          top: offset,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      } else measure();
    }
    measure();
    frame.addEventListener("load", measure);
    window.addEventListener("message", receive);
    window.addEventListener("resize", measure);
    return () => {
      frame.removeEventListener("load", measure);
      window.removeEventListener("message", receive);
      window.removeEventListener("resize", measure);
    };
  }, [mode, dark, fr, onTour, openBooking, openPromo]);
  return (
    <iframe
      className={"scene " + mode}
      data-language={fr ? "fr" : "en"}
      data-skip={skipIntro ? "yes" : "no"}
      ref={ref}
      title={
        mode === "building"
          ? fr ? "Chaque immeuble. Une plateforme. Explorez les demandes en 3D." : "Every building. One platform. Explore requests in 3D"
          : "Try a sample briefing with Lya"
      }
      src={mode === "building" ? "/experience/building.html?v=lya1" : "/experience/voice.html" + (dark ? "?theme=dark" : "")}
      allow={mode === "voice" ? "microphone" : undefined}
      loading={mode === "voice" ? "lazy" : "eager"}
    />
  );
}
export function NavigationEffects() {
  const progress = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => {
    const page = path.split("/")[1]==="fr"?path.split("/")[2]:path.split("/")[1];
    if(["demo","pricing","compare","pilot"].includes(page))interest(page);
    const date = new Intl.DateTimeFormat("sv-SE", {timeZone:"America/Toronto"}).format(new Date());
    try {
      if(page==="pricing"&&navigator.doNotTrack!=="1"&&!(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl&&localStorage.getItem("vilar-demo-stats")==="1"){
        void fetch("/api/demo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"pricing"}),keepalive:true}).catch(()=>{});
      }
      for(const event of ["visit"]) {
        const key="vilar-count-"+event;
        if(sessionStorage.getItem(key)!==date) {
          sessionStorage.setItem(key,date);
          interest(event);
        }
      }
    } catch { /* Skip measurement when storage is unavailable. */ }
    const root = document.documentElement;
    const update = () => {
      root.classList.toggle("past", scrollY > 32);
      progress.current?.style.setProperty(
        "--read",
        String(scrollY / Math.max(1, root.scrollHeight - innerHeight)),
      );
    };
    const move = (e: PointerEvent) => {
      if (
        e.pointerType !== "mouse" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const highlight=document.querySelector<HTMLElement>(".v-hero");
      if(!highlight)return;
      highlight.style.setProperty("--x", (100 * e.clientX) / innerWidth + "%");
      highlight.style.setProperty("--y", e.clientY + "px");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("pointermove", move);
    };
  }, [path]);
  return <div ref={progress} className="readline" aria-hidden />;
}
const samples: Record<string, string[][]> = {
  "ai-triage": [
    ["No heat","The heat is out in the entire building.","Urgent","Notify the on-call team and link related calls to one incident."],
    ["Broken hinge","A kitchen cabinet door is hanging loose.","Maintenance","Send a repair request to the building team for review."],
    ["Visitor parking","Where can my parents park this weekend?","Resident services","Look up the visitor parking policy for this building."],
  ],
  "vilar-access": [
    [
      "8 AM",
      "Courier enters the PIN before the 9–11 AM delivery window.",
      "Access denied",
      "The courier’s PIN becomes valid at 9 AM.",
    ],
    [
      "10 AM",
      "Courier enters the PIN during the delivery window.",
      "Access granted",
      "The lobby entry appears in the manager’s access log.",
    ],
    [
      "Noon",
      "Courier tries the same PIN after the delivery window.",
      "Access denied",
      "The PIN expired at 11 AM.",
    ],
  ],
  finance: [
    ["Before the due date", "When is my rent due?", "Rent is due on Friday.", "Lya sends an in-app reminder three days before the due date."],
    ["Confirmed overdue", "I need more time. What are my options?", "Suggest a date or instalments.", "Lya follows up 24 hours after management or the connected system confirms an overdue payment."],
    ["Proposal", "Could I pay in two instalments starting Friday?", "Sent to your building manager.", "Your proposal needs approval. Your payment terms have not changed."],
  ],
  residents: [
    [
      "Maintenance",
      "The balcony door won’t close.",
      "Work order · Unit 604",
      "Assigned to maintenance for inspection.",
    ],
    [
      "Moving",
      "I need the elevator on Saturday.",
      "Elevator · Unit 703",
      "Saturday, 10 AM to noon · Confirmed",
    ],
    [
      "Amenities",
      "Can I book the lounge on Friday?",
      "Lounge · Unit 804",
      "Friday, 6 PM · Pending approval",
    ],
  ],
  compliance: [
    [
      "Inspection",
      "Unit 604 · Move-in inspection",
      "Photos attached",
      "Review the room condition with the resident.",
    ],
    [
      "Signatures",
      "Unit 604 · Condition report",
      "Two signatures",
      "Resident and manager have signed the same report.",
    ],
    [
      "Record",
      "Unit 604 · Inspection complete",
      "Ready to export",
      "The report includes photos and both signatures.",
    ],
  ],
};
function Chips({
  labels,
  index,
  change,
}: {
  labels: string[];
  index: number;
  change: (i: number) => void;
}) {
  return (
    <div className="chips">
      {labels.map((s, k) => (
        <button key={s} aria-pressed={index === k} onClick={() => change(k)}>
          {s}
        </button>
      ))}
    </div>
  );
}
function TryIt({ page }: { page: string }) {
  const [i, set] = useState(0),
    [coi, approve] = useState(false),
    [wsib, verify] = useState(true);
  const items = samples[page],
    vendor = page === "vendors",
    finance = page === "finance";
  if (!items && !vendor) return null;
  const [question, result, detail] = vendor
      ? [
          "Maple Electric · Contractor check",
          coi && wsib ? "Ready to dispatch" : "Dispatch on hold",
          coi && wsib
            ? "Both documents are on file."
            : "Missing " +
              [!coi && "insurance certificate", !wsib && "WSIB clearance"]
                .filter(Boolean)
                .join(" and ") +
              ".",
        ]
      : items[i].slice(1);
  if(page==="compliance") return (
    <section className="lab report-path" id="example">
      <div className="labgrid">
        <div><span className="eyeline">Unit 604 · Move-in</span><h2>From walkthrough to signed report.</h2></div>
        <div className="report-steps">
          {items.map(([label,title,step,copy],k)=><button key={label} aria-pressed={i===k} onClick={()=>set(k)}>
            <span>{k<i?<Check size={18}/>:k+1}</span><strong>{label}</strong>
            <small>{title}</small>
            {i===k&&<div><b>{step}</b>{copy}</div>}
          </button>)}
        </div>
      </div>
    </section>
  );
  if(page==="vilar-access")return (
    <section className="lab window-example" id="example">
      <div className="labgrid">
        <div><span className="eyeline">Courier access</span>
          <h2>When will the door open?</h2>
          <div className="window-line">
            <i style={{left:(10+40*i)+"%"}}/>
            {items.map(([time],k)=><button key={time} onClick={()=>set(k)} aria-pressed={i===k}>{time}</button>)}
          </div>
        </div>
        <div className="window-result" key={i} data-granted={i===1} aria-live="polite">
          <span>{items[i][0]}</span><div><strong>{result}</strong><p>{detail}</p></div>
        </div>
      </div>
    </section>
  );
  return (
    <section className={"lab sample-"+page} id="example">
      <div className="labgrid">
        <div>
          <span className="eyeline">
            {finance ? "Example · Rent follow-up" : vendor ? "Before dispatch" :
              page === "residents" ? "From the Resident App" : "Routing rules"}
          </span>
          <h2>
            {finance ? "See how Lya follows up" : vendor ? "Check a contractor" :
              page === "residents" ? "Choose a resident request" : "Where should the call go?"}
          </h2>
          {vendor ? (
            <div className="chips">
              {["Insurance", "WSIB"].map((s, k) => (
                <button
                  key={s}
                  aria-pressed={k ? wsib : coi}
                  onClick={() => (k ? verify(!wsib) : approve(!coi))}
                >
                  {(k ? wsib : coi) && <Check aria-hidden size={15} />}
                  {s}
                </button>
              ))}
            </div>
          ) : (
            <Chips labels={items.map((a) => a[0])} index={i} change={set} />
          )}
        </div>
        {page === "residents" || finance ? (
          <div className="request-preview" aria-live="polite" aria-atomic="true">
            <div key={question}>
              <div className="request-note">
                <span>Resident</span>
                <p>{question}</p>
              </div>
              <div className="request-reply">
                <LyaOrb decorative size={30} />
                <div>
                  <span>Lya</span>
                  <strong>{result}</strong>
                  <p>{detail}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="result" data-priority={page === "ai-triage" ? ["urgent","routine","info"][i] : undefined} aria-live="polite">
            <div key={question + detail}>
              {page === "ai-triage" && <span className="priority-label">{["High priority","Routine repair","Information only"][i]}</span>}
              <p>{question}</p>
              <b>{result}</b>
              <p>{detail}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
function ManagerTask(){
  const [assigned,assign]=useState(false);
  return <div className="task-sample">
    <div className="task-head"><span>Work order · 804</span><b>{assigned?"In progress":"Open"}</b></div>
    <strong>Kitchen faucet leak</strong>
    <div className="task-copy">Water is pooling in the cabinet under the kitchen sink.</div>
    <div className="task-line"><i style={{width:assigned?"66%":"33%"}}/></div>
    <div className="task-footer">
      <i>{assigned?"DP":"–"}</i><div aria-live="polite">{assigned?"Daniel Park":"Unassigned"}<small>Maintenance</small></div>
      <button onClick={()=>assign(!assigned)}>{assigned?<><Check size={16}/> Undo</>:"Assign to Daniel"}</button>
    </div>
  </div>
}
function VendorTask() {
  const [stage, setStage] = useState(0);
  return <div className="task-sample">
    <div className="task-head">
      <span>Assigned work · Unit 1002</span>
      <b aria-live="polite">{["Assigned", "In progress", "Completed"][stage]}</b>
    </div>
    <strong>Loose cabinet hinge</strong>
    <div className="task-copy">The pantry door needs a hinge adjustment.</div>
    <div className="task-line"><i style={{width: (stage + 1) * 100 / 3 + "%"}} /></div>
    <div className="task-footer">
      <i>NS</i><div>Northline Services<small>Service vendor</small></div>
      <button type="button" onClick={() => setStage((stage + 1) % 3)}>
        {stage === 1 && <Check size={16} />}
        {["Start work", "Mark completed", "Reset example"][stage]}
      </button>
    </div>
  </div>;
}
function Occupancy(){
  const [site,select]=useState(0);
  const properties=[["Alderwynn Place","residence",213,220],["Corvath Heights","corvath",173,185]] as const;
  const [name,image,occupied,units]=properties[site];
  return <div className="portfolio-sample">
    <div className="property-cover" key={image} style={{backgroundImage:"linear-gradient(transparent,#03151dd9),url(/workspace/"+image+".webp)"}}>
      <small>Head office · Occupancy</small><strong>{name}</strong>
    </div>
    <div className="property-count" aria-live="polite">
      <strong>{(occupied*100/units).toFixed(1)}%</strong>
      <span>{occupied} of {units} units occupied</span>
    </div>
    <div className="task-line"><i key={name} style={{width:(100*occupied/units)+"%"}}/></div>
    <div className="property-tabs">{properties.map(([label],k)=><button key={label} aria-pressed={site===k} onClick={()=>select(k)}>{label}</button>)}</div>
  </div>
}
export function Desk() {
  const [view, choose] = useState(0);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("role") !== "resident") return;
    const id = requestAnimationFrame(() => choose(2));
    return () => cancelAnimationFrame(id);
  }, []);
  const views = [
    ["Manager", "dash", "Assign a work order and check today’s requests."],
    [
      "Vendor",
      "vendor",
      "Review an assigned repair, start work and mark the job complete.",
    ],
    [
      "Resident",
      "resident",
      "See how Lya turns a resident’s message into a maintenance request.",
    ],
    [
      "Head office",
      "portfolio",
      "Compare operations across two sample properties.",
    ],
  ];
  return (
    <section className="desk" id="workspace">
      <div className="labgrid">
        <div>
          <span className="eyeline">Limited demo · Sample data</span>
          <h2>Step inside Vilar.</h2>
          <Chips labels={views.map((v) => v[0])} index={view} change={choose} />
          <p key={view} aria-live="polite">
            {views[view][2]}
          </p>
          <a
            className="v-btn"
            href="/demo"
            target="_blank"
            rel="noopener"
          >
            Open workspace{" "}
            <ArrowUpRight aria-hidden size={16} className="inline-block" />
          </a>
        </div>
        {view===0?<ManagerTask/>:view===1?<VendorTask/>:view===3?<Occupancy/>:<div
          className="build-photo desk-model resident-room"
          style={{backgroundImage:"url(/models/resident.webp)"}}
        >
            <div className="phone-chat" aria-label="Conversation with Lya">
              <div className="tenant-msg">My ceiling light bulb burned out.</div>
              <div className="lya-msg"><LyaOrb decorative size={24} state="speaking" />
                <div><strong>Lya</strong>I’ve opened a work order for Unit 604.</div>
              </div>
            </div>
          <span>
            0{view + 1} / 04　{views[view][0]}
          </span>
        </div>}
      </div>
    </section>
  );
}
function Contents() {
  const [sections, save] = useState<{ id: string; title: string }[]>([]);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      save(
        Array.from(document.querySelectorAll("main h2")).map((el, i) => {
          el.id ||= "topic-" + (i + 1);
          return { id: el.id, title: el.textContent || "" };
        }),
      ),
    );
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <nav className="toc" aria-label="On this page">
      <div>
        <span className="eyeline">On this page</span>
        {sections.map((s) => (
          <a key={s.id} href={"#" + s.id}>
            {s.title}{" "}
            <ArrowDownRight aria-hidden size={15} className="inline-block" />
          </a>
        ))}
      </div>
    </nav>
  );
}
export function HeroLinks() {
  const page = usePathname().split("/")[1],
    { openBooking } = useBooking();
  if (["privacy", "terms", "security"].includes(page)) return null;
  const link =
    page === "turnovers"
      ? "#turnover-board"
      : page === "demo"
        ? "#workspace"
        : page === "pricing"
          ? "#plans"
          : page === "ask-lya"
            ? "#voice"
            : page === "platform"
              ? "/demo"
              : "#example";
  return (
    <div className="v-actions">
      <a
        className="v-btn"
        href={link}
        rel="noopener"
      >
        {page === "pricing"
          ? "Monthly plans"
          : page === "ask-lya"
            ? "Try voice"
            : page === "turnovers"
              ? "Try the board"
              : page === "demo" || page === "platform"
                ? "Explore demo"
                : ({"ai-triage":"Route a call","vilar-access":"Test entry times",residents:"Try a request",vendors:"Check documents",finance:"See an example",automations:"Set autonomy",compliance:"See the steps","parking-lockers":"Try the floor plan"} as Record<string,string>)[page] || "Try an example"}
        <ArrowRight size={18} />
      </a>
      {page === "pricing" ? <a href="#licence" className="lic-jump">Perpetual licence <ArrowRight size={16}/></a> : <button onClick={()=>openBooking("walkthrough")}>
        Book a walkthrough{" "}
        <ArrowUpRight aria-hidden size={16} className="inline-block" />
      </button>}
    </div>
  );
}
export function AfterHero() {
  const page = usePathname().split("/")[1];
  if (page==="terms"||page==="privacy")return null;
  if (page==="security")
    return <Contents key={page} />;
  if (page === "parking-lockers") return <ParkingDemo />;
  if (page === "automations") return <AutomationDemo />;

  if (page === "ask-lya")
    return (
      <div id="voice">
        <Scene mode="voice" />
      </div>
    );
  return <TryIt key={page} page={page} />;
}
