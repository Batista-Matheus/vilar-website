"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Volume2, Square } from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import {
  estimate,
  cad,
  moduleRates,
  subscription,
  monthlyCents,
} from "@/lib/lya-pricing";
import { names } from "../pricing/products.json";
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
    const n = Number(match?.[1]) || 1;
    return ["The full Resident App is included at no extra charge with Lya Pro ("+estimate(1,n)+") and Vilar OS ("+estimate(2,n)+") per month for "+n+(n===1?" unit":" units")+", before tax. The entry-level Lya plan covers phone, SMS and email.", "/residents","Explore the Resident App"];
  }
  if (
    picks.length ||
    /add[ -]?ons?|optional modules|module prices|extra modules|modules cost/.test(
      t,
    )
  ) {
    const units = Number(match?.[1]) || 1;
    const modules = picks.length ? picks : moduleRates;
    const lines = modules.map((m) => m.en + " " + cad(m.cents)).join(", ");
    const pro = subscription(
      1,
      picks.map((m) => m.slug),
    );
    const saving = (pro.rate - monthlyCents[2]) * units;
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
        cad(pro.rate * units) +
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
      "Lya Pro books eligible visits within your spending limit. Quotes over the limit need your approval.",
      "/#decisions",
      "Try a decision",
    ];
  if (match || /pric|cost|how much|plan|monthly|lya|vilar os/.test(t)) {
    const units = Number(match?.[1]) || 1;
    const index = /vilar os/.test(t)
      ? 2
      : /lya pro/.test(t)
        ? 1
        : /lya/.test(t)
          ? 0
          : -1;
    const prices = names.map((name, i) => name + " " + estimate(i, units));
    return [
      (index < 0 ? prices.join(", ") : prices[index]) +
        " per month for " +
        units +
        (units === 1 ? " unit" : " units") +
        ", before tax, optional modules and usage charges.",
      "/pricing",
      "Compare plans",
    ];
  }
  if (/compare|condo control|rentcafe|building stack/.test(t))
    return [
      "Bring one work request to both demos. Follow who receives it, who can see its status and how the resident hears back.",
      "/compare",
      "Open comparison",
    ];
  if (/demo|booking|meeting|walkthrough/.test(t))
    return [
      "You can try a sample repair without signing in or request a walkthrough with our team.",
      "/demo",
      "Try the demo",
    ];
  return [
    "I can answer common sales questions about plans, pricing, the pilot and licensing. Try asking how much Lya Pro costs for 200 units.",
    "/pricing",
    "Explore pricing",
  ];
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
    () => "speechSynthesis" in window,
    server,
  );
  const { openWalkthrough } = useBooking(),
    mic = useRef<Recognition | null>(null);
  useEffect(
    () => () => {
      mic.current?.abort();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  function stop() {
    mic.current?.abort();
    mic.current = null;
    window.speechSynthesis?.cancel();
    mode("idle");
  }
  function speak(text: string) {
    if (!window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-CA";
    u.onend = () => mode("idle");
    u.onerror = () => mode("idle");
    mode("speaking");
    window.speechSynthesis.speak(u);
  }
  function send(q: string, audio = false) {
    if (!q.trim()) return;
    stop();
    warn("");
    ask(q.trim());
    set("");
    const r = reply(q);
    show(r);
    if (audio) speak(r[0]);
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
      if (mic.current === r) send(e.results[0][0].transcript, true);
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
            Try a question about plans, pilot access or licensing. This
            interactive guide uses preset answers and the Vilar calculator.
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
            <strong>{state === "listening" ? "Listening…" : asked}</strong>
          </div>
          <p aria-live="polite">{answer[0]}</p>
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
              send(question);
            }}
          >
            <input
              aria-label="Ask a sales question"
              maxLength={200}
              placeholder="Ask about a plan…"
              value={question}
              onChange={(e) => set(e.target.value)}
            />
            <button className="g-fill">Ask</button>
          </form>
          <div className="g-links">
            {voice && state !== "speaking" && (
              <button onClick={listen}>
                <Mic size={16} />
                {state === "listening" ? "Stop" : "Ask by voice"}
              </button>
            )}
            {read && state !== "listening" && (
              <button
                onClick={() =>
                  state === "speaking" ? stop() : speak(answer[0])
                }
              >
                {state === "speaking" ? (
                  <Square size={15} />
                ) : (
                  <Volume2 size={17} />
                )}
                {state === "speaking" ? "Stop" : "Listen"}
              </button>
            )}
          </div>
          <small role="status">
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
