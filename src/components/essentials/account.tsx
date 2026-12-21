"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { type Entry, type Unit, type Data, demoId, sample } from "./model";
import { Desk } from "./desk";
import "./desk.css";

// Only the public client key. Access is enforced by the Essentials table policies.
function connect() {
  return createClient(
    "https://rkhujzjcsixlgehisgvr.supabase.co",
    "sb_publishable_3lks-sti3dkfhdPQIoSo6g_j6Yg5Swo",
    {
      auth: {
        storageKey: "vilar-essentials-session",
        detectSessionInUrl: false,
      },
    },
  );
}
async function load(db: SupabaseClient) {
  const { data, error } = await db
    .from("essentials_units")
    .select(
      "id,owner_id,slot,label,occupant,email,rent,start_month,end_month,shared",
    )
    .order("slot");
  if (error) throw error;
  const entries: Entry[] = [];
  for (let start = 0; ; start += 500) {
    const page = await db
      .from("essentials_entries")
      .select(
        "id,unit_id,author_id,kind,amount,period,day,note,status,attachment",
      )
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, start + 499);
    if (page.error) throw page.error;
    entries.push(...page.data);
    if (page.data.length < 500) break;
  }
  return { units: data as Unit[], entries };
}
export function Essentials() {
  const query = useSearchParams();
  const view = query.get("view") || "overview";
  if (query.get("demo") === "1")
    return <Desk key={"demo:" + view} uid={demoId} initial={sample()} view={view} refresh={async () => sample()} />;
  return <Account view={view === "lya" ? "lya" : "overview"} />;
}
function Account({ view }: { view: string }) {
  const [client, setClient] = useState<SupabaseClient>(),
    [uid, setUid] = useState(""),
    [info, setInfo] = useState(""),
    [busy, setBusy] = useState(true),
    [signup, setSignup] = useState(false),
    [data, setData] = useState<Data>();
  useEffect(() => {
    let live = true;
    const db = connect();
    let version = 0;
    const { data: listener } = db.auth.onAuthStateChange((event, session) => {
      if (!live || event === "TOKEN_REFRESHED") return;
      setClient(db);
      const run = ++version;
      setUid(session?.user.id || "");
      setData(undefined);
      if (!session) {
        setBusy(false);
        return;
      }
      setBusy(true);
      setTimeout(async () => {
        if (!live || run !== version) return;
        try {
          const result = await load(db);
          if (live && run === version) {
            setData(result);
            setInfo("");
          }
        } catch {
          if (live && run === version)
            setInfo(
              "Could not open your account. Please refresh or contact support@vilar.ca.",
            );
        } finally {
          if (live && run === version) setBusy(false);
        }
      }, 0);
    });
    return () => {
      live = false;
      listener.subscription.unsubscribe();
      db.auth.stopAutoRefresh();
    };
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!client || busy) return;
    const f = new FormData(e.currentTarget),
      credentials = {
        email: String(f.get("email")).trim(),
        password: String(f.get("password")),
      };
    setInfo("");
    setBusy(true);
    try {
      const res = signup
        ? await client.auth.signUp(credentials)
        : await client.auth.signInWithPassword(credentials);
      if (res.error) throw res.error;
      if (!res.data.session) {
        setInfo(
          "Check your email to confirm your account, then return here to sign in.",
        );
        setSignup(false);
      }
    } catch (err) {
      setInfo(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (data && uid)
    return (
      <Desk
        key={uid}
        uid={uid}
        initial={data}
        db={client}
        view={view}
        refresh={() => load(client!)}
      />
    );
  return (
    <main className="ve-desk ve-login">
      <div>
        <a href="/landlords">
          <ChevronLeft size={16} /> Vilar Essentials
        </a>
        <h1>{signup ? "Create your account" : "Welcome back"}</h1>
        <p>
          {signup
            ? "Use the email associated with your rental."
            : "Sign in to your landlord or tenant workspace."}
        </p>
        {!uid && (
          <form onSubmit={submit}>
            <label>
              Email
              <input required type="email" name="email" autoComplete="email" />
            </label>
            <label>
              Password
              <input
                required
                minLength={signup ? 10 : 1}
                placeholder={signup ? "At least 10 characters" : ""}
                type="password"
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
              />
            </label>
            <button disabled={busy || !client} className="vd-primary">
              {signup ? "Create account" : "Sign in"} <ArrowRight size={17} />
            </button>
          </form>
        )}
        {info && <p role="status">{info}</p>}
        {uid ? (
          <button onClick={() => client?.auth.signOut({ scope: "local" })}>
            Sign out
          </button>
        ) : (
          <button
            onClick={() => {
              setSignup(!signup);
              setInfo("");
            }}
          >
            {signup ? "Already registered? Sign in" : "Create an account"}
          </button>
        )}
        <a href="/essentials?demo=1">Try a sample portfolio ↗</a>
      </div>
      <div
        className="vd-loginpic"
        role="img"
        aria-label="Cedar Street triplex"
      />
    </main>
  );
}
