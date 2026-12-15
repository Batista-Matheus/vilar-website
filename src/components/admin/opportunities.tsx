import { useState } from "react";
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MonitorPlay,
  UsersRound,
  ChevronDown,
  Inbox,
} from "lucide-react";
import { dateLabel, plus, type Data, type Lead } from "./model";
import {
  accepted,
  confirmed,
  first48,
  inquiry,
  openLead,
  pipeline,
  priority,
  qualified,
  suggestedStep,
  type Progress,
} from "./opportunity";

const toronto = (t: number) =>
  new Date(t).toLocaleString("en-CA", {
    timeZone: "America/Toronto",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const sortLabels = [
  "Overdue",
  "Unassigned",
  "Missing next step",
  "Due today",
  "Scheduled",
  "Closed",
];
export function Opportunities({
  data,
  today,
  edit,
  search,
}: {
  data: Data;
  today: string;
  edit: (l: Lead) => void;
  search: string;
}) {
  const [filter, setFilter] = useState("Open");
  const { leads } = data;
  const p = pipeline(leads, today);
  const launch = first48(leads, data.release || "", Date.now());
  const live = leads.filter((l) => !l.sales?.internal);
  const demos = data.traffic
    .filter((t) => t.day >= plus(today, -29) && t.day <= today)
    .reduce((a, d) => a + d.demos, 0);
  const groups: Record<string, Lead[]> = {
    Open: p.queue,
    "Needs attention": p.attention,
    Unassigned: p.queue.filter((l) => !l.owner.trim()),
    "Website requests": live.filter((l) => l.received || l.request),
    "Meetings confirmed": live.filter(confirmed),
    "Qualified managers": live.filter(qualified),
    "Demos held": live.filter((l) => l.sales?.demo),
    "Proposals sent": live.filter((l) => l.sales?.proposal),
    "Buildings agreed": live.filter(accepted),
    "First 48 hours": launch.rows,
    "Email checks pending": launch.pending,
    "Internal tests": leads.filter((l) => l.sales?.internal),
  };
  const goals = [
    ["Qualified managers", p.managers, 10, UsersRound],
    ["Demos held", p.demos, 5, MonitorPlay],
    ["Proposals sent", p.proposals, 3, FileText],
    ["Buildings agreed", p.buildings, 1, Building2],
  ] as const;
  const rows = groups[filter].filter((l) =>
    [l.company, l.email, l.name, l.owner, l.sales?.building, l.sales?.issue]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const audit =
    filter === "First 48 hours" || filter === "Email checks pending";
  return (
    <>
      <section className="op-targets" aria-label="Phase 2 goals">
        {goals.map(([label, count, goal, Icon]) => (
          <button
            key={label}
            aria-pressed={filter === label}
            onClick={() => setFilter(label)}
          >
            <span>
              <Icon size={18} />
              {label}
            </span>
            <strong>
              {count} <small>/ {goal}</small>
            </strong>
            <progress
              aria-label={label}
              value={Math.min(count, goal)}
              max={goal}
            />
          </button>
        ))}
      </section>
      <div className="op-signals">
        <span>
          <MonitorPlay size={17} />
          <b>{demos}</b> demo sessions · 30 days
        </span>
        <button onClick={() => setFilter("Meetings confirmed")}>
          <CalendarCheck size={17} />
          <b>{p.meetings}</b> contacts with confirmed meetings
        </button>
        <button onClick={() => setFilter("Website requests")}>
          <Inbox size={17} />
          <b>{groups["Website requests"].length}</b> website requests
        </button>
      </div>
      <section className="va-panel op-launch">
        <div>
          <div className="va-flex">
            <h2>First 48 hours</h2>
            <b>{launch.state}</b>
          </div>
          <p>
            {Number.isFinite(launch.start)
              ? toronto(launch.start) + " – " + toronto(launch.end) + " ET"
              : "Waiting for the official release time."}
          </p>
        </div>
        {Number.isFinite(launch.start) && (
          <div className="va-flex">
            <button
              className="va-btn"
              onClick={() => setFilter("First 48 hours")}
            >
              <ClipboardCheck size={16} />
              {launch.rows.length} requests
            </button>
            <button
              className="va-btn op-pending"
              onClick={() => setFilter("Email checks pending")}
            >
              To verify · {launch.pending.length}
            </button>
          </div>
        )}
      </section>
      <section className="va-panel va-list op-panel">
        <div className="va-flex">
          <h2>Follow-up queue</h2>
          <button
            className="va-link"
            onClick={() =>
              setFilter(
                filter === "Needs attention" ? "Open" : "Needs attention",
              )
            }
          >
            {filter === "Needs attention"
              ? "View open"
              : "Needs attention · " + p.attention.length}
          </button>
          <label className="va-select">
            <select
              aria-label="Filter opportunities"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {Object.keys(groups).map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
        </div>
        {audit && (
          <p className="op-tip">
            Compare the request ID with the team alert and verify the receipt
            separately. Open the record to mark each check.
          </p>
        )}
        <div className="op-grid op-head">
          <span>Building & contact</span>
          <span>Inquiry</span>
          <span>{audit ? "Email checks" : "Next action"}</span>
          <span>Owner</span>
          <span>{audit ? "Received · ET" : "Follow-up"}</span>
        </div>
        {rows.map((l) => {
          const rank = priority(l, today);
          return (
            <button key={l.id} className="op-grid" onClick={() => edit(l)}>
              <span>
                <b>{l.sales?.building || l.company}</b>
                <small>
                  {l.name} · {l.units.toLocaleString("en-CA")} units
                </small>
              </span>
              <span>
                {inquiry(l.request)}
                <small>{l.stage}</small>
              </span>
              <span>
                {audit ? (
                  <>
                    {l.sales?.teamChecked ? "Team checked" : "Check team"}
                    <small>
                      {l.sales?.receiptChecked
                        ? "Receipt checked"
                        : "Check receipt"}
                    </small>
                  </>
                ) : (
                  l.next || (openLead(l) ? "Set next action" : "—")
                )}
              </span>
              <span>{l.owner || "Unassigned"}</span>
              <span>
                {audit ? (
                  toronto(Date.parse(l.received!))
                ) : (
                  <>
                    {dateLabel(l.follow, true)}
                    <small className={"op-rank op-r" + rank}>
                      {rank === 5 ? l.stage : sortLabels[rank]}
                    </small>
                  </>
                )}
              </span>
            </button>
          );
        })}
        {!rows.length && (
          <p className="va-empty">
            {search
              ? "No matching contacts in this filter."
              : "No records in this view."}
          </p>
        )}
        <p className="op-tip">
          {rows.length} records · Goals count unique contact emails and agreed
          buildings. Internal tests are excluded.
        </p>
      </section>
    </>
  );
}

export function SalesFields({
  lead,
  change,
  today,
}: {
  lead: Lead;
  change: (v: Partial<Lead>) => void;
  today: string;
}) {
  const s = lead.sales || {};
  function update(patch: Progress) {
    change({ sales: { ...s, ...patch } });
  }
  return (
    <>
      <h2 className="va-full">Commercial progress</h2>
      <label className="va-full">
        Building name or address
        <input
          value={s.building || ""}
          maxLength={160}
          onChange={(e) => update({ building: e.target.value })}
        />
      </label>
      <label className="va-full">
        Main problem
        <input
          value={s.issue || ""}
          maxLength={350}
          onChange={(e) => update({ issue: e.target.value })}
        />
      </label>
      <label>
        Qualified on
        <input
          type="date"
          max={today}
          value={s.qualified || ""}
          onChange={(e) => update({ qualified: e.target.value })}
        />
      </label>
      <label>
        Demo held on
        <input
          type="date"
          max={today}
          value={s.demo || ""}
          onChange={(e) => update({ demo: e.target.value })}
        />
      </label>
      {s.qualified && !qualified(lead) && (
        <p className="va-note">
          Enter the building and main problem to count this manager.
        </p>
      )}
      <label>
        Proposal sent on
        <input
          type="date"
          max={today}
          value={s.proposal || ""}
          onChange={(e) => update({ proposal: e.target.value })}
        />
      </label>
      <label className="op-check">
        <input
          type="checkbox"
          disabled={!lead.meeting}
          checked={confirmed(lead)}
          onChange={(e) => update({ confirmed: e.target.checked })}
        />
        Meeting confirmed
      </label>
      <button
        type="button"
        className="va-btn va-full"
        onClick={() =>
          change({ next: suggestedStep(lead), follow: plus(today, 1) })
        }
      >
        Use suggestion · {suggestedStep(lead)} tomorrow
      </button>
      <details
        className="va-full op-agreement"
        open={!!s.agreement || undefined}
      >
        <summary>
          Written pilot agreement {accepted(lead) && " · Complete"}
        </summary>
        <p className="va-note">
          Record the signed agreement separately from activation. Complete
          qualification, owner and all five fields to count a building. This
          does not grant access.
        </p>
        <label>
          Written acceptance reference
          <input
            maxLength={200}
            value={s.agreement || ""}
            onChange={(e) => update({ agreement: e.target.value })}
          />
        </label>
        <label>
          Proposed activation date
          <input
            type="date"
            value={s.activation || ""}
            onChange={(e) => update({ activation: e.target.value })}
          />
        </label>
        {(
          [
            ["scope", "Pilot scope"],
            ["participants", "People responsible"],
            ["exitPlan", "Exit plan"],
          ] as const
        ).map(([k, label]) => (
          <label key={k}>
            {label}
            <input
              maxLength={350}
              value={s[k] || ""}
              onChange={(e) => update({ [k]: e.target.value })}
            />
          </label>
        ))}
        {accepted(lead) && (
          <small>
            <CheckCircle2 size={16} />
            Written agreement recorded
          </small>
        )}
      </details>
      {lead.received && (
        <div className="va-full op-checks">
          <b>Request verification</b>
          <small>
            {lead.id.replace(/^in-/, "")} · {toronto(Date.parse(lead.received))}{" "}
            ET
          </small>
          <label className="op-check">
            <input
              type="checkbox"
              checked={!!s.teamChecked}
              onChange={(e) => update({ teamChecked: e.target.checked })}
            />
            Team email verified
          </label>
          <label className="op-check">
            <input
              type="checkbox"
              checked={!!s.receiptChecked}
              onChange={(e) => update({ receiptChecked: e.target.checked })}
            />
            Requester receipt verified
          </label>
        </div>
      )}
      <label className="op-check va-full">
        <input
          type="checkbox"
          checked={!!s.internal}
          onChange={(e) => update({ internal: e.target.checked })}
        />
        Internal test · exclude from sales reports
      </label>
    </>
  );
}
