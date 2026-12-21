"use client";
import { useState, useEffect } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
type Callback = {
  sid: string;
  topic: string;
  caller: string;
  created_at: string;
  handled: boolean;
};
export function Reception({ db, uid }: { db?: SupabaseClient; uid: string }) {
  const [calls, setCalls] = useState<Callback[]>([]),
    [line, setLine] = useState(""),
    [error, setError] = useState(false),
    [reload, setReload] = useState(0);
  useEffect(() => {
    if (!db) return;
    let live = true;
    async function read(client: SupabaseClient) {
      const [a, c] = await Promise.all([
        client
          .from("essentials_lya_access")
          .select("phone_line,minutes")
          .eq("owner_id", uid)
          .maybeSingle(),
        client
          .from("essentials_lya_calls")
          .select("sid,topic,caller,created_at,handled")
          .eq("owner_id", uid)
          .eq("handled", false)
          .order("created_at", { ascending: false }),
      ]);
      if (!live) return;
      setError(!!a.error || !!c.error);
      setLine(
        a.data?.phone_line
          ? a.data.phone_line + " · " + a.data.minutes + " minutes / month"
          : "",
      );
      setCalls(c.data || []);
    }
    void read(db);
    return () => {
      live = false;
    };
  }, [db, uid, reload]);
  if (!db) return null;
  async function done(sid: string) {
    if (!db) return;
    const r = await db
      .from("essentials_lya_calls")
      .update({ handled: true })
      .eq("sid", sid)
      .eq("owner_id", uid)
      .select("sid")
      .single();
    if (r.error) setError(true);
    else setReload((n) => n + 1);
  }
  return (
    <details className="vd-panel">
      <summary>
        AI receptionist ·{" "}
        {line ? calls.length + " pending callbacks" : "Phone setup"}
      </summary>
      {error ? (
        <p role="alert">Unable to check callbacks. Refresh to retry.</p>
      ) : line ? (
        <p>{line}</p>
      ) : (
        <p>
          A verified phone number and separate activation are required.{" "}
          <a href="mailto:support@vilar.ca?subject=Essentials%20phone%20setup">
            Request setup ↗
          </a>
        </p>
      )}
      {calls.map((c) => (
        <div key={c.sid}>
          <b>
            {c.topic} · {c.caller}
          </b>
          <p>{new Date(c.created_at).toLocaleString("en-CA")}</p>
          <button className="vd-link" onClick={() => done(c.sid)}>
            Mark handled
          </button>
        </div>
      ))}
      {(line || error) && (
        <button className="vd-link" onClick={() => setReload((n) => n + 1)}>
          Refresh callbacks
        </button>
      )}
    </details>
  );
}
