"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Volume2, Square } from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import {
  estimate,
  cad,
  moduleRates,
  subscription,
} from "@/lib/lya-pricing";
import { bill, channels,connectUsage,planOrder,tiers } from "@/lib/rates";

import { useBooking } from "@/components/booking/booking-context";
import Link from "next/link";

type Recognition = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onend: () => void;
  onerror: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
function reply(q: string) {
  const t = q.toLowerCase(),
    match = t
      .replace(/,(?=\d{3})/g, "")
      .match(/\b(\d{1,6})\s*(units?|suites?|apartments?|homes?|doors?)\b/);
  if (/licen[cs]|perpetual|self.host/.test(t))
    return [
      "Perpetual licences are separate. Compare hosting, payment options and ongoing services in the licence calculator.",
      "/pricing#licence",
      "Compare licences",
    ];
  const patterns: Record<string, RegExp> = {

    turnovers: /turnover/,
    compliance: /compliance/,
    "vilar-access": /intercom|vilar access|door access/,
    "parking-lockers": /parking|lockers?/,
  };
  const all = /all (?:four |4 |five |5 )?(?:modules|add[ -]?ons|extras)/.test(t);
  const picks = moduleRates.filter((m) => all || patterns[m.slug].test(t));
  const app = /resident(?:s[’']?)? app|tenant app|resident portal/.test(t);
  if (app && !picks.length && !/all |other |list /.test(t)) {
    const n = Number(match?.[1]) || 100;
    return ["The full Resident App is included at no extra charge with Lya Pro ("+estimate(1,n)+") and Vilar OS ("+estimate(2,n)+") per month for "+n+(n===1?" unit":" units")+", before tax. Lya Connect covers leasing and building FAQs. Lya Assist adds maintenance intake and urgent handoffs.", "/residents","Explore the Resident App"];
  }
  if (
    picks.length ||
    /add[ -]?ons?|optional modules|module prices|extra modules|modules cost/.test(
      t,
    )
  ) {
    const units = Number(match?.[1]) || 100;
    const modules = picks.length ? picks : moduleRates;
    const lines = modules.map((m) => m.en + " " + cad(m.cents)).join(", ");
    const pro = subscription(
      1,
      picks.map((m) => m.slug),
    );
    const saving = bill(units,1,pro.extraCents) - bill(units,2);
    const comparison =
      saving > 0
        ? " Vilar OS saves " + cad(saving) + " per month."
        : saving === 0
          ? " Vilar OS costs the same."
          : "";
    if (/vilar os/.test(t) && !/lya pro|compare/.test(t))
      return [
        "Vilar OS includes all four add-ons at " +
          estimate(2, units) +
          " per month for " +
          units +
          (units === 1 ? " unit." : " units.") +
          " Confirm taxes, usage, and any hardware or installation costs in your quote.",
        "/pricing",
        "Compare plans",
      ];
    const cost = picks.length
      ? " Lya Pro with this selection costs " +
        cad(bill(units,1,pro.extraCents)) +
        " per month for " +
        units +
        (units === 1 ? " unit." : " units.") +
        comparison
      : "";
    const access = modules.some((m) => m.slug === "vilar-access")
      ? " Confirm intercom hardware, installation and usage in your quote."
      : "";
    return [
      (app ? "The Resident App is included. " : "") + "Paid Lya Pro add-ons per unit per month include " +
        lines +
        "." +
        cost +
        " Vilar OS includes all four modules. Prices exclude tax." +
        access,
      "/pricing#modules",
      "Configure Lya Pro",
    ];
  }
  if (/pilot|trial|start|free|30 day/.test(t))
    return [
      "Try Lya free for 30 days in one building. Agree on the workflows and connections before activation, then review the results.",
      "/pilot",
      "See the timeline",
    ];
  if (/autonom|approval|booking a repair/.test(t))
    return [
      "Lya Pro books eligible visits within your spending limit. Head Office approves over-limit quotes for that job only.",
      "/pricing#workflows",
      "Try a decision",
    ];
  if (match || /annual|yearly|pric|cost|how much|plan|monthly|lya|vilar os/.test(t)) {
    const units = Number(match?.[1]) || 100;
    const index = /vilar os/.test(t)?2:/lya pro/.test(t)?1:/lya assist/.test(t)?0:/connect|chat|voice/.test(t)?3:-1;
    const annual = /annual|yearly|per year/.test(t);
    const price=(i:number)=>tiers[i].name+" "+(i===3
      ? channels.map(c=>c.en+" "+cad(bill(units,i,0,annual,c.id))+(index===3?" ("+connectUsage(units,c.id)+")":"")).join(" / ")
      : cad(bill(units,i,0,annual)));
    const prices = planOrder.map(price);
    return [
      (index < 0 ? prices.join(", ") : price(index)) +
        (annual ? " per prepaid year for " : " per month for ") +
        units +
        (units === 1 ? " unit" : " units") +
        ", before tax, optional modules and usage charges. Allowances apply per building. Prepay 10 months for a full year.",
      "/pricing",
      "Compare plans",
    ];
  }
  if (/demo|booking|meeting|walkthrough|compare|condo control|rentcafe|building stack/.test(t))
    return [
      "Use your work email to get seven days of demo access. I’ll walk you through a sample repair, and then you can explore on your own.",
      "/demo",
      "Try the demo",
    ];
  return [
    "I can answer common sales questions about plans, pricing, the pilot and licensing. Try asking how much Lya Pro costs for 200 units.",
    "/pricing",
    "Explore pricing",
  ];
}
export function recording([,href]: string[]) {
  if (href.startsWith("/pricing") || href==="/residents") return null;
  return ({"/pilot":"pilot","/#decisions":"approval","/demo":"demo"} as Record<string,string>)[href] || "help";
}
const subscribe = () => () => {};
const server = () => false;
export function SalesGuide() {
  const [question, set] = useState(""),
    [answer, show] = useState(reply("pilot")),
    [asked, ask] = useState("What’s included in the pilot?"),
    [state, mode] = useState<"idle" | "listening" | "speaking">("idle"),
    [error, warn] = useState("");
  const voice = useSyncExternalStore(
    subscribe,
    () => {
      const w = window as SpeechWindow;
      return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
    },
    server,
  );
  const read = useSyncExternalStore(
    subscribe,
    () => "Audio" in window,
    server,
  );
  const { openWalkthrough } = useBooking(),
    mic = useRef<Recognition | null>(null);
  const pending=useRef<AbortController|null>(null);
  const previous=useRef("");
  const [busy,wait]=useState(false);
  const [custom,record]=useState<string|null|undefined>(undefined);
  const speech=useRef<SpeechSynthesisUtterance|null>(null);
  const player = useRef<HTMLAudioElement|null>(null);
  useEffect(() => {
    const stopHidden = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange",stopHidden);
    return () => {
      document.removeEventListener("visibilitychange",stopHidden);
      mic.current?.abort();
      mic.current = null;
      if (speech.current) { speech.current=null; window.speechSynthesis.cancel(); }
      player.current?.pause();
      player.current = null;
      pending.current?.abort();pending.current=null;
    };
  }, []);
  function stop() {
    pending.current?.abort();pending.current=null;wait(false);
    mic.current?.abort();
    mic.current = null;
    if (speech.current) { speech.current=null; window.speechSynthesis.cancel(); }
    player.current?.pause();
    player.current = null;
    mode("idle");
  }
  function speak(response: string[],src?:string) {
    if (!window.Audio) return;
    warn("");
    player.current?.pause();
    // Read the current calculator output instead of quoting outdated recordings.
    // Only fixed catalogue text and counts are used here, never the visitor’s question.
    const guide=recording(response);
    if(!src && !guide){
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
        warn("Audio unavailable. Read Lya’s answer above.");
        return;
      }
      const line=new SpeechSynthesisUtterance(response[0].replace(/Lya/g,"Lia"));
      line.lang="en-CA";
      speech.current=line;
      line.onend=line.onerror=()=>{if(speech.current===line){speech.current=null;mode("idle")}};
      mode("speaking");
      window.speechSynthesis.speak(line);
      return;
    }
    const clip = new Audio(src||"/lya-audio/"+guide+".mp3");
    player.current = clip;
    const failed = () => {
      if(player.current !== clip)return;
      stop();
      warn("Audio unavailable. Read Lya’s answer above or try again.");
    };
    clip.onended = () => { if(player.current === clip)stop(); };
    clip.onerror = failed;
    mode("speaking");
    clip.play().catch(failed);
  }
  function send(q: string) {
    if (!q.trim()) return;
    stop();
    warn("");
    ask(q.trim());
    set("");
    const r = reply(q);
    show(r);
    previous.current=q;record(undefined);
  }
  async function askLive(input:string,autoPlay=false) {
    const q=input.trim();
    if(!q)return;
    stop();warn("");set("");
    const ctl=pending.current=new AbortController();
    wait(true);
    try{
      const r=await fetch("/api/ask-lya",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({question:q,previous:previous.current,lang:"en-CA",sound:true}),
        signal:AbortSignal.any([ctl.signal,AbortSignal.timeout(48000)])
      });
      if(!r.ok){
        if(pending.current===ctl)warn(r.status===429?"Live Q&A limit reached. Try a sample.":r.status===422?"Remove contact details or access codes and try again.":"Live answers unavailable. Choose an example or try again later.");
        return;
      }
      const data=await r.json();
      if(pending.current!==ctl)return;
      const targets:Record<string,string[]>={
        plans:["/pricing","Compare plans"],licence:["/pricing#licence","Compare licences"],
        access:["/vilar-access","Explore Vilar Access"],residents:["/residents","Resident App"],
        pilot:["/pilot","See the pilot"],demo:["/demo","Try the demo"]
      };
      const response=[data.answer,...(targets[data.topic]||["/platform","Explore Vilar"])];
      const src=data.audio?"data:audio/mpeg;base64,"+data.audio:null;
      record(src);show(response);ask(q);previous.current=q;
      if(!src)warn("Audio unavailable. The full answer is above.");
      else if(autoPlay&&!document.hidden)speak(response,src);
    }catch{
      if(pending.current===ctl)warn("Connection interrupted. Try again or choose an example.");
    }finally{
      if(pending.current===ctl){pending.current=null;wait(false)}
    }
  }
  function listen() {
    if (state !== "idle") {
      stop();
      return;
    }
    const w = window as SpeechWindow,
      Recognizer = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognizer) return;
    const r = new Recognizer();
    r.lang = "en-CA";
    mic.current = r;
    warn("");
    mode("listening");
    r.onresult = (e) => {
      if (mic.current === r) void askLive(e.results[0][0].transcript, true);
    };
    r.onend = () => {
      if (mic.current === r) {
        mode("idle");
        mic.current = null;
      }
    };
    r.onerror = () => {
      if (mic.current === r) {
        warn(
          "Couldn’t hear you. Check microphone access or type your question.",
        );
        mode("idle");
      }
    };
    try {
      r.start();
    } catch {
      r.onerror();
    }
  }
  return (
    <section className="growth g-piece g-sales" id="sales-guide">
      <div className="g-wrap g-grid">
        <div>
          <span className="g-tag">Ask Lya · Sales guide</span>
          <h2>What would it cost for your building?</h2>
          <p>
            Ask about plans, the pilot or licensing. Include your unit count for a monthly estimate, or try an example.
          </p>
          <div className="g-switch">
            {[
              "Is the Resident App included?",
              "Lya Pro for 200 units",
              "How much is Vilar Access?",
              "All four add-ons for 100 units",
            ].map((q) => (
              <button key={q} onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        </div>
        <div className="g-panel">
          <div className="g-ask">
            <LyaOrb size={56} state={state} />
            <strong>{busy?"Lya is checking…":state === "listening" ? "Listening…" : asked}</strong>
          </div>
          <p aria-live="polite">{busy?"Preparing your answer…":answer[0]}</p>
          <div className="g-links">
            <Link className="g-text" href={answer[1]}>
              {answer[2]}
            </Link>
            <button className="g-text" onClick={openWalkthrough}>
              Meet the team
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if(busy)stop();else void askLive(question);
            }}
          >
            <input
              aria-label="Ask a sales question"
              maxLength={200}
              placeholder="Ask about a plan…"
              value={question}
              onChange={(e) => set(e.target.value)}
            />
            <button className="g-fill">{busy?"Cancel":"Ask"}</button>
          </form>
          <div className="g-links">
            {!busy && voice && state !== "speaking" && (
              <button onClick={listen}>
                <Mic size={16} />
                {state === "listening" ? "Stop" : "Ask by voice"}
              </button>
            )}
            {!busy && read && custom!==null && state !== "listening" && (
              <button
                onClick={() =>
                  state === "speaking" ? stop() : speak(answer,custom||undefined)
                }
              >
                {state === "speaking" ? (
                  <Square size={15} />
                ) : (
                  <Volume2 size={17} />
                )}
                {state === "speaking" ? "Stop" : custom?"Hear answer":"Hear summary"}
              </button>
            )}
          </div>
          <small role="status">
            AI-generated voice. Custom questions and one previous question go to OpenAI. Use fictional details only.{" "}
            {error ||
              (voice
                ? "Your browser may send speech to its recognition service. Keep personal details out of questions."
                : "Type a question or choose a sample. Voice input is unavailable in this browser.")}
          </small>
        </div>
      </div>
    </section>
  );
}
