"use client";
import {featureTours} from "@/lib/demo-copy";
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
function watched(d:Demo){
 if(!d.analytics)return [];
 return Object.entries(featureTours).map(([id,name])=>({
   id,name,started:d.tools["guide:"+id+":start"]||0,finished:d.tools["guide:"+id+":finish"]||0
 })).filter(t=>t.started||t.finished);
}
function FeatureReport({d}:{d:Demo}){
 const viewed=watched(d);
 if(!viewed.length)return null;
 return <details className="va-tour-lead">
   <summary>Feature tours · {viewed.length}</summary>
   {viewed.map(t=><p key={t.id}><b>{t.name}</b><br/>{t.started} {t.started===1?"start":"starts"} · {t.finished} {t.finished===1?"completion":"completions"}</p>)}
 </details>;
}
const topics = ["Decision centre","Resident App","AI triage","Quote approval","Repair follow-up","Repeat repairs","Vilar Access"];
const tourFilters = ["Started tour","Completed tour","Exited early","Saved topics","Pilot link opened","Pilot form submitted"];
function matches(d:Demo, filter:string) {
 if(filter==="Feature tours")return watched(d).length>0;
 const t=d.tour;
 if(!d.analytics||!t?.started)return false;
 return !![true,t.completed,t.state==="skipped",Object.keys(t.interests||{}).length,t.pilot_click,d.pilotFormAt][tourFilters.indexOf(filter)];
}
const interests=(d:Demo)=>topics.filter((_,i)=>d.analytics&&d.tour?.interests?.[i+1]);
function TourReport({d}:{d:Demo}){
 const t=d.tour;
 if(!d.analytics)return null;
 if(!t?.started)return <span>Lya tour · No start recorded</span>;
 const marked=interests(d),step=t.step||1;
 return <div className="va-tour-lead">
   <strong>Lya tour · {t.state==="completed"?"Completed":t.state==="skipped"?"Exited early":"In progress"} · {t.lang==="fr"?"FR":"EN"}</strong>
   <progress max="7" value={step} aria-label="Last tour step"/>
   <span>{step}/7 · {topics[step-1]}</span>
   {marked.length>0&&<span>Saved · {marked.join(" · ")}</span>}
   {d.pilotFormAt?<b>Pilot form submitted · same email</b>:t.pilot_click?<b>Pilot link opened</b>:null}
   <details><summary>Tour activity</summary>
    <p>First started {stamp(t.started)}</p>
    <p>Last activity {stamp(t.updated||null)}</p>
    {t.decision&&<p>Simulation · {t.decision==="approve"?"Approved quote":"Requested another quote"}</p>}
    {t.completed&&<p>Completed {stamp(t.completed)}</p>}
    {t.pilot_click&&<p>Pilot link {stamp(t.pilot_click)}</p>}
    {d.pilotFormAt&&<p>Form received {stamp(d.pilotFormAt)} · email match only</p>}
   </details>
 </div>;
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
 const metrics=tourFilters.map(f=>all.filter(({d})=>matches(d,f)).length);
 const topicCounts=topics.map(name=>({name,count:all.filter(({d})=>interests(d).includes(name)).length})).filter(v=>v.count).sort((a,b)=>b.count-a.count);
 const byTopic=Object.entries(featureTours).map(([id,name])=>({
   id,name,started:all.filter(({d})=>d.analytics&&d.tools["guide:"+id+":start"]).length,
   completed:all.filter(({d})=>d.analytics&&d.tools["guide:"+id+":finish"]).length,
 })).filter(t=>t.started||t.completed).sort((a,b)=>b.started-a.started);
 const visible=all.filter(({d,lead,label,eligible})=>(filter==="All"||label===filter||matches(d,filter)||(filter==="Pending email"&&eligible))&&
   [lead.name,lead.email,lead.company,d.plan,d.job_title,...interests(d),...watched(d).map(x=>x.name),...Object.keys(d.tools)].join(" ").toLowerCase().includes(search.toLowerCase().trim()));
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
   <section className="va-panel va-tour" aria-label="Lya tour">
     <div><h2>Lya guided tour</h2><span>Opted-in contacts · All time</span></div>
     <div className="va-tour-metrics">
       {[0,1,2,4,5].map(i=><button key={i} aria-pressed={filter===tourFilters[i]} onClick={()=>choose(filter===tourFilters[i]?"All":tourFilters[i])}>
         <strong>{metrics[i]}{i===1&&metrics[0]>0&&<small>{Math.round(100*metrics[1]/metrics[0])}%</small>}</strong>
         {tourFilters[i]}
       </button>)}
     </div>
     <div className="va-tour-topics"><b>Saved topics</b>{topicCounts.length?topicCounts.map(v=><span key={v.name}>{v.name} · {v.count}</span>):"No topics saved yet"}</div>
     {byTopic.length>0&&<div className="va-tour-topics">
       <b>Feature tours · contacts</b>
       {byTopic.map(v=><span key={v.id}>{v.name} · {v.started} started · {v.completed} finished</span>)}
     </div>}
     <p>Counts can overlap on repeat visits. Forms match the same email after a tour starts. A click alone is counted only as a link opened.</p>
   </section>
   <section className="va-panel va-demos">
    <div className="va-flex"><h2>Demo activity · {visible.length}</h2>
      <select value={filter} onChange={e=>choose(e.target.value)} aria-label="Filter demo activity">{["All","High interest","Returning","Exploring","Verified","Private",...tourFilters,"Feature tours","Pending email"].map(k=><option key={k}>{k}</option>)}</select>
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
         <TourReport d={d}/>
         <FeatureReport d={d}/>
         <details><summary>Roles and tools</summary><p>{counts(d.roles)}</p><p>{counts(Object.fromEntries(Object.entries(d.tools).filter(([k])=>!k.startsWith("guide:"))))}</p></details>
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
