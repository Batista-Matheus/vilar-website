"use client";
import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import Script from "next/script";
import { ArrowUpRight, Send } from "lucide-react";
import { LyaOrb } from "../brand/lya-orb";
import { Reception } from "./reception";
import { answer, type Plan } from "./answers";
import type { Unit } from "./model";
import "./ask.css";

type Props = {
  db?: SupabaseClient;
  uid: string;
  snapshot: Parameters<typeof answer>[1];
  navigate: (page: string) => void;
  review: (unit: Unit, text: string) => void;
};
const examples = [
  ["Monthly overview", "Summarize my rentals", "summary"],
  ["Unpaid rent", "Who still owes rent?", "balances"],
  ["Open repairs", "Which repairs are still open?", "repairs"],
  ["Rent reminder", "Draft a friendly rent reminder", "rentDraft"],
  ["Repair follow-up", "Draft a repair follow-up", "repairDraft"],
  ["Cash flow", "What was my net cash flow?", "expenses"],
  ["Tenant messages", "Show recent tenant messages", "messages"],
];
const links: Record<string, string> = {
  rent: "rent ledger",
  expenses: "expenses",
  messages: "messages",
  reports: "reports",
  repairs: "repairs",
};
export function Ask({ db, uid, snapshot, navigate, review }: Props) {
  const [access, setAccess] = useState(db ? "loading" : "demo"),
    [query, setQuery] = useState(""),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(""),
    [last, setLast] = useState(""),
    [result, show] = useState<ReturnType<typeof answer>>();
  useEffect(() => {
    if (!db) return;
    let live = true;
    db.from("essentials_lya_access")
      .select("enabled")
      .eq("owner_id", uid)
      .maybeSingle()
      .then(({ data, error }) => {
        if (live)
          setAccess(
            error ? "unavailable" : data?.enabled ? "active" : "request",
          );
      });
    return () => {
      live = false;
    };
  }, [uid, db]);
  const enabled = access === "active" || access === "demo";
  async function ask(question: string, quick?: string) {
    if (!enabled || !question.trim() || busy) return;
    setBusy(true);
    warn("");
    show(undefined);
    setLast(question);
    setQuery("");
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (db) {
        const {
          data: { session },
        } = await db.auth.getSession();
        if (!session || session.user.id !== uid) {
          warn("Sign in again to continue.");
          return;
        }
        headers.Authorization = "Bearer " + session.access_token;
      }
      const r = await fetch("/api/essentials/lya", {
        method: "POST",
        headers,
        body: JSON.stringify({ question, demo: !db }),
        signal: AbortSignal.timeout(26000),
      });
      if (r.status === 403) {
        warn("Please refresh to verify your access.");
        return;
      }
      if (r.status === 422) {
        warn(
          "Remove contact details, unit numbers and codes. Use the unit filter instead.",
        );
        return;
      }
      if (r.status === 429) {
        warn("You’ve reached the question limit. Please try again later.");
        return;
      }
      if (!r.ok) throw Error();
      const plan: Plan = await r.json();
      show(
        answer(
          quick && quick !== plan.task ? { task: quick, draft: "" } : plan,
          snapshot,
        ),
      );
    } catch {
      if (quick && access === "demo") {
        show(answer({ task: quick, draft: "" }, snapshot));
        warn(
          "AI is unavailable. Showing a local sample calculation or template.",
        );
      } else {
        warn("Lya couldn’t connect. Please try again.");
        setQuery(question);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="vd-ask">
      <Script src="/lya.js" strategy="afterInteractive" />
      <div className="vd-ask-head">
        <LyaOrb
          size={82}
          state={busy ? "listening" : result ? "speaking" : "idle"}
        />
        <div>
          <h2>
            {access === "loading"
              ? "Checking access…"
              : enabled
                ? "What needs your attention?"
                : "Ask Lya for your rentals"}
          </h2>
          <p>Check balances, track repairs or draft a message for review.</p>
        </div>
      </div>
      {access === "request" && (
        <div className="vd-panel">
          <h2>Ask Lya · CAD $9.95 per month</h2>
          <p>
            Request activation for this account. We’ll confirm the add-on with
            you first. This request does not start billing.
          </p>
          <a
            className="vd-primary"
            href="mailto:support@vilar.ca?subject=Activate%20Ask%20Lya%20for%20Essentials&amp;body=Please%20confirm%20Ask%20Lya%20activation%20for%20my%20Essentials%20account."
          >
            Request activation <ArrowUpRight size={16} />
          </a>
          <a href="/essentials?demo=1&view=lya">Try sample data ↗</a>
        </div>
      )}
      {access === "unavailable" && (
        <p role="alert">
          Access could not be checked. Refresh or contact support@vilar.ca.
        </p>
      )}
      {enabled && (
        <>
          <div className="vd-ask-examples">
            {examples.map(([label, q, t]) => (
              <button disabled={busy} key={t} onClick={() => ask(q, t)}>
                {label}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(query);
            }}
          >
            <input
              aria-label="Ask Lya a question"
              placeholder="Who still owes rent?"
              maxLength={280}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={busy}
            />
            <button
              aria-label="Ask Lya"
              className="vd-primary"
              disabled={busy || !query.trim()}
            >
              <Send size={17} />
            </button>
          </form>
          <small>
            Only your question goes to OpenAI. Use the filters for units and
            dates. Leave out names, addresses and personal details. Check
            results before acting.
          </small>
          <div aria-live="polite">
            {busy && <p>Checking your question…</p>}
            {error && <p role="alert">{error}</p>}
            {result && (
              <div className="vd-panel">
                <small>{last}</small>
                <h2>{result.title}</h2>
                {result.details.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
                {result.page && (
                  <button
                    className="vd-link"
                    onClick={() => navigate(result.page)}
                  >
                    Open {links[result.page]} <ArrowUpRight size={16} />
                  </button>
                )}
                {result.message && (
                  <>
                    <p>{result.message.text}</p>
                    <small>Draft only. Nothing has been sent.</small>
                    <button
                      className="vd-primary"
                      onClick={() => {
                        if (result.message)
                          review(result.message.unit, result.message.text);
                      }}
                    >
                      Review message <ArrowUpRight size={16} />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </>
      )}
      <Reception db={db} uid={uid} />
    </section>
  );
}
