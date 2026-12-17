"use client";
import {useState} from "react";
import {CalendarCheck,MousePointerClick,UsersRound,CircleDollarSign} from "lucide-react";
import {Metric} from "./charts";
import {cad,price,type Data,type Demo,type Lead} from "./model";

function stamp(value:string|null){
  if(!value)return "—";
  return new Date(value.length===10?value+"T12:00Z":value).toLocaleString("en-CA",{timeZone:"America/Toronto",dateStyle:"medium",timeStyle:"short"});
}
function signals(d:Demo){
  if(!d.analytics)return "Private";
  if(!d.sessions)return "Verified";
  if(d.pricing_at&&(d.sessions>1||d.seconds>=180))return "High interest";
  return d.sessions>1?"Returning":"Exploring";
}
function counts(items:Record<string,number>){
  return Object.entries(items).sort((a,b)=>b[1]-a[1]).map(([key,n])=>key+" × "+n).join(" · ")||"—";
}
const mailLabels:Record<string,string>={waiting:"Scheduled",off:"No opt-in",stopped:"Stopped",sent:"Accepted by provider",sending:"Processing",failed:"Needs review",skipped:"Skipped"};
export function DemoAnalytics({data,edit,stop,preview,search}:{data:Data;edit:(l:Lead)=>void;stop:(id:string)=>Promise<void>;preview:boolean;search:string}){
 const [order,sort]=useState("Interest"),[filter,choose]=useState("All"),[pending,set]=useState(""),[error,warn]=useState("");
 if(!data.demos)return <div className="va-panel va-demo-empty">Demo data is unavailable. Check the database migration and refresh.</div>;
 const contacts=new Map(data.leads.map(l=>[l.id,l]));
 const all=data.demos.flatMap(d=>{
   const lead=contacts.get("in-"+d.inquiry)??(preview?contacts.get(d.inquiry):undefined);
   if(!lead)return [];
   const amount=d.plan?price(d.plan,lead.units):0;
   const label=signals(d),score=["Private","Verified","Exploring","Returning","High interest"].indexOf(label);
   const eligible=d.follow_state==="waiting"&&lead.stage==="New"&&!lead.pilot&&!!d.consent_at&&!d.unsubscribed_at;
   return [{d,lead,label,score,amount,eligible}];
 });
 const visible=all.filter(({d,lead,label,eligible})=>(filter==="All"||label===filter||(filter==="Pending email"&&eligible))&&
   [lead.name,lead.email,lead.company,d.plan,d.job_title,...Object.keys(d.tools)].join(" ").toLowerCase().includes(search.toLowerCase().trim()));
 visible.sort((a,b)=>a.d.id==="sample-registration"?-1:b.d.id==="sample-registration"?1:order==="Monthly estimate"?b.amount-a.amount:order==="Last active"?(b.d.last_seen||"").localeCompare(a.d.last_seen||""):
  (order==="Interest"?b.score-a.score:0)||b.d.verified.localeCompare(a.d.verified));
 const potential=all.filter(({lead})=>!["Lost","Customer"].includes(lead.stage)).reduce((n,r)=>n+r.amount,0);
 async function cancel(id:string){
   if(!window.confirm("Cancel this contact’s automated demo email?"))return;
   warn("");set(id);
   try{await stop(id)}catch(e){warn(e instanceof Error?e.message:"Could not stop follow-up.")}finally{set("")}
 }
 return <>
   <div className="va-stats">
    <Metric label="Verified demos" value={String(all.length)} hint="Unique contacts" color="#008875" icon={UsersRound}/>
    <Metric label="High interest" value={String(all.filter(r=>r.label==="High interest").length)} hint="Pricing + return or 3 min" color="#538919" icon={MousePointerClick}/>
    <Metric label="Pending emails" value={data.followupEnabled?String(all.filter(r=>r.eligible).length):"Off"} hint="One follow-up after 7 days" color="#725ecf" icon={CalendarCheck}/>
    <Metric label="Potential MRR" value={cad(potential)} hint="Open leads · selected plans" color="#008875" icon={CircleDollarSign}/>
   </div>
   <section className="va-panel va-demos">
    <div className="va-flex"><h2>Demo activity · {visible.length}</h2>
      <select value={filter} onChange={e=>choose(e.target.value)} aria-label="Filter demo activity">{["All","High interest","Returning","Exploring","Verified","Private","Pending email"].map(k=><option key={k}>{k}</option>)}</select>
      <select value={order} onChange={e=>sort(e.target.value)} aria-label="Sort demos">{["Interest","Most recent","Last active","Monthly estimate"].map(k=><option key={k}>{k}</option>)}</select>
    </div>
    <p className="va-note">Toronto time · Activity requires opt-in. Estimates use the selected plan and unit count. They exclude add-ons and are not booked revenue.</p>
    {!data.followupEnabled&&<p className="va-demo-info">Automatic emails are disabled. No demo follow-ups will be sent.</p>}
    {error&&<p role="alert">{error}</p>}
    {visible.map(({d,lead:l,label,amount,eligible})=><article key={d.id}>
      <div>
       <span className={"va-heat"+(label==="High interest"?" hot":"")}>{label}</span>
       <h2>{l.company}</h2><span>{l.name} · {l.stage}</span><span>{l.email}</span>
       {d.job_title&&<span>{d.job_title}</span>}{d.phone&&<span>{d.phone}</span>}
       <strong>{l.units.toLocaleString("en-CA")} units · {d.plan||"Plan undecided"}</strong>
       {d.plan&&<span>{cad(amount)} / mo estimated</span>}
      </div>
      <div>
       <strong>Confirmed {stamp(d.verified)}</strong><span>Expires {stamp(d.expires)}</span>
       {d.analytics?<><span>{d.sessions} sessions · {Math.floor(d.seconds/60)}m {d.seconds%60}s active</span>
         <span>Last active {stamp(d.last_seen)}</span><span>Pricing {stamp(d.pricing_at)}</span>
         <details><summary>Roles and tools</summary><p>{counts(d.roles)}</p><p>{counts(d.tools)}</p></details>
       </>:<span>Usage tracking off</span>}
      </div>
      <div>
        <strong>Follow-up</strong>
        <span>{d.follow_state==="waiting"&&!eligible?"Suppressed":eligible&&!data.followupEnabled?"Paused":mailLabels[d.follow_state]||"—"}</span>
        {d.consent_at&&<span>Opt-in {stamp(d.consent_at)}</span>}
        {d.sent&&<span>Sent {stamp(d.sent)}</span>}
        {d.unsubscribed_at&&<span>Stopped {stamp(d.unsubscribed_at)}</span>}
        {eligible&&<span>First daily run after expiry</span>}
        <button className="va-btn primary" onClick={()=>edit(l)}>Open lead</button>
        {d.follow_state==="waiting"&&!preview&&<button className="va-btn" disabled={!!pending} onClick={()=>cancel(d.id)}>Cancel email</button>}
      </div>
    </article>)}
    {!visible.length&&<p className="va-empty">{all.length?"No matching demos.":"Verified demo requests will appear here."}</p>}
   </section>
 </>;
}
