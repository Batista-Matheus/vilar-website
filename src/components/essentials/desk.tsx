"use client";
import { Ask } from "./ask";
import Image from "next/image";
import { useState, useRef, useEffect, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  Sparkles,
  House,
  LayoutDashboard,
  Wallet,
  ReceiptText,
  Wrench,
  MessagesSquare,
  Files,
  ChartNoAxesCombined,
  Plus,
  ArrowUpRight,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Check,
  Download,
  Printer,
  Camera,
  RefreshCw,
  Menu,
  ClipboardCheck,
  Mail,
  ArrowRight,
} from "lucide-react";
import {
  type Entry,
  type Unit,
  type Data,
  cash,
  ledger,
  sum,
  periodName,
  today,
  price,
} from "./model";
const views = [
  ["overview", "Overview", LayoutDashboard],
  ["lya", "Ask Lya", Sparkles],
  ["units", "Units", House],
  ["rent", "Rent ledger", Wallet],
  ["repairs", "Repairs", Wrench],
  ["messages", "Messages", MessagesSquare],
  ["expenses", "Expenses", ReceiptText],
  ["files", "Documents", Files],
  ["reports", "Reports", ChartNoAxesCombined],
] as const;
const actions = {
  unit: "Add unit",
  payment: "Record payment",
  repair: "Request repair",
  message: "Send message",
  expense: "Add expense",
  inspection: "Record inspection",
  document: "Add document",
  archive: "Archive tenancy",
  share: "Tenant access",
};
const icons = {
  payment: Wallet,
  expense: ReceiptText,
  message: MessagesSquare,
  repair: Wrench,
  document: Files,
  inspection: ClipboardCheck,
};
const titles = {
  payment: "Rent received",
  expense: "Expense",
  message: "Message",
  repair: "Repair",
  document: "Document",
  inspection: "Inspection",
};
type Action = keyof typeof actions;
type Dialog = { action: Action; unit?: Unit; draft?: string };
type Props = {
  db?: SupabaseClient;
  uid: string;
  initial: Data;
  view: string;
  refresh: () => Promise<Data>;
};
function cents(v: string) {
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(v) || Number(v) <= 0)
    throw Error("Enter a positive amount with up to two decimal places.");
  return Math.round(Number(v) * 100);
}
function attachmentData(file: File) {
  if (
    file.size > 2 * 1024 * 1024 ||
    !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(
      file.type,
    )
  )
    throw Error("Use a PDF, PNG, JPEG or WebP up to 2 MB.");
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error("Cannot read this file."));
    reader.readAsDataURL(file);
  });
}
function shift(p: string, n: number) {
  const d = new Date(p + "-01T12:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 7);
}
function saveFile(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
export function Desk({ db, uid, initial, view, refresh }: Props) {
  const demo = !db;
  const [data, setData] = useState(initial),
    [page, go] = useState(view),
    [month, change] = useState(today().slice(0, 7)),
    [filter, select] = useState(""),
    [revision, bump] = useState(0),
    [modal, show] = useState<Dialog>(),
    [error, warn] = useState(""),
    [busy, lock] = useState(false),
    [open, toggle] = useState(false),
    [receipt, printFor] = useState<Entry>(),
    [asTenant, switchRole] = useState(
      !initial.units.some((u) => u.owner_id === uid) &&
        initial.units.length > 0,
    );
  const popup = useRef<HTMLDialogElement>(null),
    uploads = useRef(new Map<string, string>());
  const allowed = views.filter(
    ([key]) =>
      !asTenant || ["overview", "repairs", "messages", "rent"].includes(key),
  );
  const current = allowed.find(([key]) => key === page) ?? allowed[0];
  const tab = current[0];
  const units = data.units.filter((u) =>
    asTenant
      ? demo
        ? u.shared && u.id === "u1"
        : u.owner_id !== uid
      : u.owner_id === uid,
  );
  const active = units.filter((u) => u.slot !== null),
    scoped = units.filter((u) => !filter || u.id === filter);
  const events = data.entries.filter(
    (e) =>
      scoped.some((u) => e.unit_id === u.id) &&
      (!asTenant || ["payment", "repair", "message"].includes(e.kind)),
  );
  const rows = ledger({ units: scoped, entries: events }, month);
  const due = rows.reduce((v, r) => v + r.due, 0),
    paid = rows.reduce((v, r) => v + r.paid, 0),
    expected = rows.reduce((v, r) => v + r.u.rent, 0);
  const repairs = events.filter(
    (e) =>
      e.kind === "repair" &&
      e.status !== "Complete" &&
      active.some((u) => u.id === e.unit_id),
  );
  const cashEntries = events.filter(
    (e) => e.day.startsWith(month) && ["payment", "expense"].includes(e.kind),
  );
  const spent = sum(cashEntries.filter((e) => e.kind === "expense")),
    income = sum(cashEntries.filter((e) => e.kind === "payment"));
  const roleSwitch = demo || data.units.some((u) => u.owner_id !== uid);
  function navigate(next: string) {
    go(next);
    toggle(false);
    warn("");
    window.scrollTo(0, 0);
  }
  function launch(action: Action, unit?: Unit) {
    warn("");
    show({ action, unit });
  }
  useEffect(() => {
    if (modal) popup.current?.showModal();
    else popup.current?.close();
  }, [modal]);
  useEffect(() => {
    if (!receipt) return;
    const timer = setTimeout(() => {
      window.print();
      printFor(undefined);
    }, 120);
    return () => clearTimeout(timer);
  }, [receipt]);
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    lock(true);
    warn("");
    try {
      await fn();
      show(undefined);
    } catch (err) {
      warn(
        err instanceof Error
          ? err.message
          : "Unable to save this change. Refresh and try again.",
      );
    } finally {
      lock(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modal) return;
    const f = new FormData(event.currentTarget),
      val = (k: string) => String(f.get(k) || "").trim();
    const { action, unit } = modal;
    await run(async () => {
      const id = crypto.randomUUID();
      if (action === "unit") {
        const slot = Array.from({ length: 25 }, (_, i) => i + 1).find(
          (n) => !active.some((u) => u.slot === n),
        );
        if (!slot) throw Error("Essentials supports up to 25 active units.");
        const fields = {
          id,
          slot,
          label: val("label"),
          occupant: val("occupant"),
          email: val("email"),
          rent: cents(val("amount")),
          start_month: val("start"),
        };
        if (!fields.label || !fields.occupant)
          throw Error("Please enter the address and tenant name.");
        if (
          active.some(
            (u) => u.label.toLowerCase() === fields.label.toLowerCase(),
          )
        )
          throw Error("That unit is already active.");
        if (db) {
          const r = await db.from("essentials_units").insert(fields);
          if (r.error)
            throw Error(
              "Could not add this unit. Refresh and check the details.",
            );
        }
        setData({
          ...data,
          units: [
            ...data.units,
            { ...fields, owner_id: uid, end_month: null, shared: false },
          ],
        });
        select("");
        navigate("units");
        return;
      }
      if (action === "archive" || action === "share") {
        if (!unit) return;
        const patch =
          action === "archive"
            ? { slot: null, end_month: val("end"), shared: false }
            : { shared: !unit.shared };
        if (db) {
          const r = await db
            .from("essentials_units")
            .update(patch)
            .eq("id", unit.id)
            .select("id")
            .single();
          if (r.error)
            throw Error(
              r.error.message.includes("Tenant must")
                ? r.error.message
                : "Could not change tenant access. Refresh and try again.",
            );
        }
        setData({
          ...data,
          units: data.units.map((u) =>
            u.id === unit.id ? { ...u, ...patch } : u,
          ),
        });
        select("");
        return;
      }
      const u = active.find((u) => u.id === val("unit"));
      if (!u) throw Error("Select an active unit.");
      const file = f.get("file"),
        has = file instanceof File && file.size > 0;
      if (has && action === "repair" && !file.type.startsWith("image/"))
        throw Error("Please select a photo.");
      const payload = has ? await attachmentData(file) : null;
      const day = val("date") || today(),
        period = val("period") || day.slice(0, 7);
      if (period < u.start_month)
        throw Error(
          "This tenancy starts in " + periodName(u.start_month) + ".",
        );
      const fields = {
        id,
        unit_id: u.id,
        kind: action,
        amount: val("amount") ? cents(val("amount")) : 0,
        day,
        period,
        note: [val("stage"), val("note")].filter(Boolean).join(" · "),
        status: action === "repair" ? "Open" : "",
        attachment: has ? file.name.slice(-160) : null,
      };
      if (!fields.note) throw Error("Add a short description.");
      if (db) {
        const r = await db
          .from("essentials_entries")
          .insert({ ...fields, payload });
        if (r.error)
          throw Error("Could not save. Check your access and try again.");
      } else if (payload) uploads.current.set(id, payload);
      setData({
        ...data,
        entries: [
          { ...fields, author_id: asTenant && demo ? "tenant" : uid },
          ...data.entries,
        ],
      });
      if (filter && filter !== u.id) select(u.id);
      change(period);
      navigate(
        {
          payment: "rent",
          expense: "expenses",
          message: "messages",
          repair: "repairs",
          inspection: "files",
          document: "files",
        }[action],
      );
    });
  }
  function status(e: Entry, next: string) {
    run(async () => {
      if (db) {
        const r = await db
          .from("essentials_entries")
          .update({ status: next })
          .eq("id", e.id)
          .select("id")
          .single();
        if (r.error) throw Error("Please refresh to check this repair.");
      }
      setData({
        ...data,
        entries: data.entries.map((a) =>
          a.id === e.id ? { ...a, status: next } : a,
        ),
      });
    });
  }
  function download(e: Entry) {
    run(async () => {
      let src = uploads.current.get(e.id);
      if (db) {
        const r = await db
          .from("essentials_entries")
          .select("payload")
          .eq("id", e.id)
          .single();
        src = r.data?.payload;
      }
      if (
        !src ||
        !/^data:(image\/(png|jpeg|webp)|application\/pdf);base64,/.test(src)
      )
        throw Error("Attachment unavailable.");
      const ext = src.split(";")[0].split("/")[1];
      saveFile(
        src,
        (e.attachment || "attachment").replace(/\.[^.]+$/, "") + "." + ext,
      );
    });
  }
  function csv() {
    const records = cashEntries.map((e) => [
      e.day,
      e.period,
      units.find((u) => u.id === e.unit_id)?.label || "",
      titles[e.kind],
      (e.amount / 100).toFixed(2),
      e.note,
    ]);
    const body = [
      ["Date", "Applied month", "Unit", "Type", "CAD", "Details"],
      ...records,
    ]
      .map((row) =>
        row
          .map(
            (s) =>
              '"' +
              (/^[\s]*[=+@-]/.test(s) ? "'" : "") +
              s.replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([body], { type: "text/csv;charset=utf-8" }),
    );
    saveFile(url, "Essentials-" + month + ".csv");
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  const primary: Action =
    !active.length && !asTenant
      ? "unit"
      : tab === "units"
        ? "unit"
        : tab === "messages"
          ? "message"
          : tab === "files"
            ? "document"
            : tab === "repairs" || asTenant
              ? "repair"
              : tab === "expenses" || tab === "reports"
                ? "expense"
                : "payment";
  const m = modal?.action;
  const showPeriod = ["overview", "rent", "expenses", "reports", "lya"].includes(tab);
  const signedIn = asTenant ? "Tenant portal" : "Landlord workspace";
  const actionButton = (kind: Action, u?: Unit) => (
    <button
      className="vd-primary"
      disabled={kind === "unit" ? active.length >= 25 : !active.length}
      onClick={() => launch(kind, u)}
    >
      <Plus size={17} />
      {actions[kind]}
    </button>
  );
  function list(items: Entry[]) {
    return (
      <div className="vd-list">
        {items.length === 0 ? (
          <p className="vd-empty">No matching records.</p>
        ) : (
          items.map((e) => {
            const u = units.find((a) => a.id === e.unit_id)!;
            const Icon = icons[e.kind];
            return (
              <article key={e.id}>
                <i>
                  <Icon size={17} />
                </i>
                <div>
                  <b>
                    {e.kind === "message"
                      ? e.author_id === u.owner_id
                        ? "Landlord"
                        : u.occupant
                      : titles[e.kind]}{" "}
                    · {u.label}
                  </b>
                  <small>
                    {e.day}
                    {e.kind === "payment"
                      ? " · Applied to " + periodName(e.period)
                      : ""}
                  </small>
                  <p>{e.note}</p>
                  {e.attachment && (
                    <button className="vd-link" onClick={() => download(e)}>
                      <Download size={14} />
                      {e.attachment}
                    </button>
                  )}
                </div>
                <div className="vd-end">
                  {e.kind === "repair" ? (
                    asTenant || !u.slot ? (
                      <span>{e.status}</span>
                    ) : (
                      <select
                        aria-label={"Repair status for " + u.label}
                        disabled={busy}
                        value={e.status}
                        onChange={(a) => status(e, a.target.value)}
                      >
                        {["Open", "Scheduled", "Complete"].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    )
                  ) : e.amount > 0 ? (
                    <>
                      <b>{cash(e.amount)}</b>
                      {e.kind === "payment" && (
                        <button className="vd-link" onClick={() => printFor(e)}>
                          <Printer size={14} /> Receipt
                        </button>
                      )}
                    </>
                  ) : null}
                </div>
              </article>
            );
          })
        )}
      </div>
    );
  }
  const rentList = (
    <section className="vd-panel">
      <header>
        <h2>Rent by unit</h2>
        {tab === "overview" ? (
          <button className="vd-link" onClick={() => navigate("rent")}>
            Ledger <ArrowUpRight size={15} />
          </button>
        ) : (
          <button className="vd-link" onClick={() => window.print()}>
            <Printer size={15} /> Print / PDF
          </button>
        )}
      </header>
      {rows.length === 0 ? (
        <p className="vd-empty">No tenancies for this month.</p>
      ) : (
        rows.map(({ u, paid, due, credit }) => (
          <article key={u.id} className="vd-row">
            <div>
              <b>{u.label}</b>
              <small>{u.occupant}</small>
            </div>
            <div>
              <b>{cash(paid)}</b>
              <small>of {cash(u.rent)}</small>
            </div>
            <span className={due ? "vd-due" : "vd-paid"}>
              {due
                ? cash(due) + " due"
                : credit
                  ? cash(credit) + " credit"
                  : "Paid"}
            </span>
            {!asTenant && !!u.slot && due > 0 && (
              <div className="vd-rowactions">
                <button
                  onClick={() => launch("payment", u)}
                  aria-label={"Add payment for " + u.label}
                >
                  <Plus size={16} />
                </button>
                {u.email && (
                  <a
                    aria-label={"Draft reminder for " + u.occupant}
                    title="Draft email reminder"
                    href={
                      "mailto:" +
                      encodeURIComponent(u.email) +
                      "?subject=" +
                      encodeURIComponent(
                        "Rent balance · " + periodName(month),
                      ) +
                      "&body=" +
                      encodeURIComponent(
                        "Hi " +
                          u.occupant +
                          ",\n\nOur records show a balance of " +
                          cash(due) +
                          " for " +
                          periodName(month) +
                          " at " +
                          u.label +
                          ". Please let me know if you’ve already paid.\n\nThank you!",
                      )
                    }
                  >
                    <Mail size={16} />
                  </a>
                )}
              </div>
            )}
          </article>
        ))
      )}
    </section>
  );
  return (
    <main className={"ve-desk" + (receipt ? " vd-printing" : "")}>
      <aside className={open ? "vd-open" : ""}>
        <a className="vd-brand" href="/landlords">
          <Image src="/vilar-logo.png" alt="Vilar" width={611} height={200} className="vd-wordmark" priority />
          <small>Essentials</small>
        </a>
        <div className="vd-identity">{signedIn}</div>
        <nav>
          {allowed.map(([key, label, Icon]) => (
            <button
              key={key}
              aria-current={key === tab ? "page" : undefined}
              onClick={() => navigate(key)}
            >
              <Icon size={18} />
              {label}
              {key === "repairs" && repairs.length > 0 && (
                <strong>{repairs.length}</strong>
              )}
            </button>
          ))}
        </nav>
        <div className="vd-foot">
          {!asTenant && active.length > 0 && (
            <div>
              <b>{active.length} / 25 active units</b>
              <small>{cash(price(active.length))} CAD / month · estimate</small>
            </div>
          )}
          {roleSwitch && (
            <button
              onClick={() => {
                switchRole(!asTenant);
                select("");
                navigate("overview");
              }}
            >
              <RefreshCw size={15} />
              {asTenant
                ? "Landlord view"
                : demo
                  ? "Tenant preview"
                  : "Tenant portal"}
            </button>
          )}
          {db ? (
            <button onClick={() => db.auth.signOut({ scope: "local" })}>
              <LogOut size={16} /> Sign out
            </button>
          ) : (
            <a href="/landlords">
              <ChevronLeft size={16} /> Exit demo
            </a>
          )}
        </div>
      </aside>
      {open && (
        <button
          aria-label="Close menu"
          className="vd-backdrop"
          onClick={() => toggle(false)}
        />
      )}
      <div className="vd-content">
        <div className="vd-top">
          <button
            className="vd-menu"
            onClick={() => toggle(true)}
            aria-label="Menu"
          >
            <Menu />
          </button>
          <b>Essentials</b>
          <span>/</span>
          {signedIn}
          {demo ? (
            <small>Demo · resets on reload</small>
          ) : (
            <button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  setData(await refresh());
                  bump((v) => v + 1);
                  select("");
                })
              }
            >
              <RefreshCw size={15} /> Refresh
            </button>
          )}
        </div>
        <div className="vd-body">
          <div className="vd-title">
            <h1>{current[1]}</h1>
            {active.length > 0 && tab !== "lya" && actionButton(primary)}
          </div>
          {error && !modal && <p role="alert">{error}</p>}
          {demo && (
            <p className="vd-notice">
              Sample workspace. Use fictional details only.
            </p>
          )}
          <div className="vd-tools">
            <select
              aria-label="Filter units"
              value={filter}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">All units</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                  {!u.slot ? " (archived)" : ""}
                </option>
              ))}
            </select>
            {showPeriod && (
              <div>
                <button
                  aria-label="Previous month"
                  onClick={() => change(shift(month, -1))}
                >
                  <ChevronLeft size={17} />
                </button>
                <b>{periodName(month)}</b>
                <button
                  aria-label="Next month"
                  onClick={() => change(shift(month, 1))}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </div>
          {tab === "lya" && !asTenant && active.length > 0 && (
            <Ask
              key={uid + ":" + month + ":" + filter + ":" + revision}
              uid={uid}
              db={db}
              snapshot={{ rows, units: scoped, events, month, period: periodName(month) }}
              navigate={navigate}
              review={(unit, draft) => show({action:"message", unit, draft})}
            />
          )}
          {!active.length && !asTenant && (
            <section className="vd-panel vd-onboard">
              <House />
              <h2>Add your first rental</h2>
              <p>
                Enter one address and the monthly rent to start your ledger.
                Tenant access is off until you enable it.
              </p>
              {actionButton("unit")}
            </section>
          )}
          {asTenant && due > 0 && tab === "overview" && (
            <section className="vd-panel">
              <header>
                <h2>Rent reminder</h2>
                <button onClick={() => navigate("rent")}>
                  View ledger <ArrowRight size={15} />
                </button>
              </header>
              <p>
                {cash(due)} outstanding for {periodName(month)}. If you’ve
                already paid, send your landlord the payment reference.
              </p>
            </section>
          )}
          {tab === "overview" && (
            <>
              <div className="vd-summary">
                <div className="vd-collected">
                  <small>{asTenant ? "Rent paid" : "Rent collected"}</small>
                  <strong>{cash(paid)}</strong>
                  <progress
                    value={Math.min(paid, expected)}
                    max={expected || 1}
                  />
                  <small>of {cash(expected)} expected</small>
                </div>
                <button onClick={() => navigate("rent")}>
                  <small>
                    Outstanding <ArrowUpRight />
                  </small>
                  <strong>{cash(due)}</strong>
                  <small>
                    {rows.filter((r) => r.due).length} with a balance
                  </small>
                </button>
                <button onClick={() => navigate("repairs")}>
                  <small>
                    Open repairs <ArrowUpRight />
                  </small>
                  <strong>{repairs.length}</strong>
                  <small>Across active units</small>
                </button>
              </div>
              <div className="vd-grid">
                {rentList}
                <section className="vd-panel vd-quick">
                  <header>
                    <h2>Quick actions</h2>
                  </header>
                  {(
                    [
                      "repair",
                      "message",
                      ...(asTenant ? [] : ["expense", "inspection"]),
                    ] as Action[]
                  ).map((k) => (
                    <button
                      disabled={!active.length}
                      key={k}
                      onClick={() => launch(k)}
                    >
                      {actions[k]}
                      <ArrowRight size={15} />
                    </button>
                  ))}
                </section>
              </div>
              <section className="vd-panel">
                <header>
                  <h2>Recent activity</h2>
                </header>
                {list(events.slice(0, 5))}
              </section>
            </>
          )}
          {tab === "units" && (
            <section className="vd-panel">
              <header>
                <h2>Tenancies</h2>
                {active.length === 25 && <small>25-unit limit reached</small>}
              </header>
              {scoped.map((u) => (
                <article key={u.id} className="vd-unit">
                  <div>
                    <b>
                      {u.label} · {u.occupant}
                    </b>
                    <small>
                      {u.email || "No email"} · {cash(u.rent)} / month
                    </small>
                    <small>
                      From {periodName(u.start_month)}
                      {u.end_month
                        ? " · Archived " + periodName(u.end_month)
                        : u.shared
                          ? " · Portal enabled"
                          : " · Private"}
                    </small>
                  </div>
                  <div className="vd-unitlinks">
                    <button
                      onClick={() => {
                        select(u.id);
                        change(u.end_month || month);
                        navigate("rent");
                      }}
                    >
                      History
                    </button>
                    {u.slot && (
                      <>
                        <button
                          disabled={!u.email}
                          title={
                            u.email ? "Manage access" : "An email is required"
                          }
                          onClick={() => launch("share", u)}
                        >
                          Tenant access
                        </button>
                        <button onClick={() => launch("archive", u)}>
                          Archive
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </section>
          )}
          {tab === "rent" && (
            <>
              {rentList}
              <section className="vd-panel">
                <header>
                  <h2>Payment history</h2>
                  <small>All months</small>
                </header>
                {list(events.filter((e) => e.kind === "payment"))}
              </section>
            </>
          )}
          {tab === "reports" && (
            <>
              <div className="vd-summary">
                {[
                  ["Cash received", income],
                  ["Expenses", spent],
                  ["Net cash flow", income - spent],
                ].map(([title, v]) => (
                  <div key={title}>
                    <small>{title}</small>
                    <strong>{cash(Number(v))}</strong>
                  </div>
                ))}
              </div>
              <section className="vd-panel">
                <header>
                  <h2>Cash flow by transaction date</h2>
                  <button onClick={csv}>
                    <Download size={16} /> CSV
                  </button>
                  <button onClick={() => window.print()}>
                    <Printer size={16} /> Print / PDF
                  </button>
                </header>
                {list(cashEntries)}
              </section>
            </>
          )}
          {["files", "repairs", "messages", "expenses"].includes(tab) && (
            <section className="vd-panel">
              <header>
                <h2>
                  {tab === "files"
                    ? "Inspections & documents"
                    : tab === "messages"
                      ? "Unit conversations"
                      : tab === "expenses"
                        ? "Expenses · " + cash(spent)
                        : "Repair history"}
                </h2>
                {tab === "files" && (
                  <button onClick={() => launch("inspection")}>
                    <Plus size={15} /> Inspection
                  </button>
                )}
              </header>
              {list(
                events.filter((e) =>
                  tab === "files"
                    ? ["document", "inspection"].includes(e.kind)
                    : tab === "messages"
                      ? e.kind === "message"
                      : tab === "expenses"
                        ? e.kind === "expense" && e.day.startsWith(month)
                        : e.kind === "repair",
                ),
              )}
            </section>
          )}
        </div>
      </div>
      {receipt && (
        <div className="vd-receipt">
          <h1>Rent receipt</h1>
          <p>Vilar Essentials · {receipt.id}</p>
          <h2>{cash(receipt.amount)} CAD</h2>
          <p>
            Received from{" "}
            {units.find((u) => u.id === receipt.unit_id)?.occupant}
          </p>
          <p>{units.find((u) => u.id === receipt.unit_id)?.label}</p>
          <p>
            Paid on {receipt.day} for {periodName(receipt.period)}
          </p>
          <p>{receipt.note}</p>
          <p>Landlord signature ____________________</p>
          {demo && <p>Sample only</p>}
        </div>
      )}
      <dialog
        ref={popup}
        onCancel={(e) => {
          if (busy) e.preventDefault();
          else {
            warn("");
            show(undefined);
          }
        }}
        aria-labelledby="vd-form-title"
      >
        {modal && m && (
          <form onSubmit={submit} key={m}>
            <header>
              <h2 id="vd-form-title">{actions[m]}</h2>
              <button
                type="button"
                aria-label="Close"
                disabled={busy}
                onClick={() => {
                  warn("");
                  show(undefined);
                }}
              >
                <X size={18} />
              </button>
            </header>
            {m === "unit" ? (
              <>
                <label>
                  Street address and unit
                  <input
                    required
                    name="label"
                    maxLength={120}
                    placeholder="18 Maple Ave · 2B"
                  />
                </label>
                <label>
                  Tenant name
                  <input required maxLength={100} name="occupant" />
                </label>
                <label>
                  Tenant email (for portal access)
                  <input type="email" maxLength={254} name="email" />
                </label>
                <label>
                  Monthly rent (CAD)
                  <input
                    required
                    name="amount"
                    type="number"
                    step=".01"
                    min=".01"
                    max="999999.99"
                  />
                </label>
                <label>
                  First rent month
                  <input
                    type="month"
                    name="start"
                    defaultValue={today().slice(0, 7)}
                    required
                  />
                </label>
                <p>
                  Check the tenant email carefully. To change the tenant,
                  archive the tenancy and add a new one.
                </p>
              </>
            ) : m === "share" ? (
              <p>
                {modal.unit?.shared
                  ? "Revoke portal access for " + modal.unit.email + "?"
                  : "Share rent records, messages and repairs with " +
                    modal.unit?.email +
                    "? They must first register at /essentials and verify this email. Private documents and expenses stay hidden."}
              </p>
            ) : m === "archive" ? (
              <>
                <p>
                  Archive {modal.unit?.label} and end tenant access? History is
                  retained. This cannot be undone.
                </p>
                <label>
                  Last rent month
                  <input
                    type="month"
                    name="end"
                    min={modal.unit?.start_month}
                    defaultValue={
                      modal.unit?.start_month &&
                      modal.unit.start_month > today().slice(0, 7)
                        ? modal.unit.start_month
                        : today().slice(0, 7)
                    }
                    required
                  />
                </label>
              </>
            ) : (
              <>
                <label>
                  Unit
                  <select
                    name="unit"
                    required
                    defaultValue={modal.unit?.id || filter || active[0]?.id}
                  >
                    {active.filter((u) => !modal.draft || modal.unit?.id === u.id).map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label} · {u.occupant}
                      </option>
                    ))}
                  </select>
                </label>
                {["payment", "expense"].includes(m) && (
                  <label>
                    Amount (CAD)
                    <input
                      type="number"
                      step=".01"
                      min=".01"
                      max="999999.99"
                      required
                      name="amount"
                    />
                  </label>
                )}
                {m === "payment" && (
                  <label>
                    Apply to rent for
                    <input
                      type="month"
                      name="period"
                      defaultValue={month}
                      required
                    />
                  </label>
                )}
                {["payment", "expense", "inspection"].includes(m) && (
                  <label>
                    Transaction or inspection date
                    <input
                      type="date"
                      name="date"
                      required
                      defaultValue={today()}
                      max={today()}
                    />
                  </label>
                )}
                {m === "inspection" && (
                  <label>
                    Inspection type
                    <select name="stage">
                      <option>Move-in</option>
                      <option>Move-out</option>
                      <option>Routine</option>
                    </select>
                  </label>
                )}
                <label>
                  {m === "message"
                    ? "Message"
                    : m === "payment"
                      ? "Payment method or reference"
                      : "Description"}
                  <textarea
                    maxLength={1720}
                    required
                    rows={3}
                    name="note"
                    defaultValue={modal.draft}
                    placeholder={m === "payment" ? "Interac e-Transfer" : ""}
                  />
                </label>
                {["document", "inspection", "repair"].includes(m) && (
                  <label>
                    <span>
                      <Camera size={14} />{" "}
                      {m === "repair" ? "Photo" : "PDF or photo"} · up to 2 MB
                    </span>
                    <input
                      type="file"
                      name="file"
                      required={m === "document"}
                      accept={
                        "image/png,image/jpeg,image/webp" +
                        (m === "repair" ? "" : ",application/pdf")
                      }
                    />
                  </label>
                )}
                {m === "message" && (
                  <p>
                    Visible in the tenant portal once enabled. No email is sent.
                  </p>
                )}
                {m === "payment" && (
                  <p>
                    This records an existing payment. No funds are transferred.
                  </p>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="vd-primary" disabled={busy}>
              <Check size={17} />
              {busy
                ? "Saving…"
                : m === "share"
                  ? modal.unit?.shared
                    ? "Revoke access"
                    : "Enable portal"
                  : actions[m]}
            </button>
          </form>
        )}
      </dialog>
    </main>
  );
}
