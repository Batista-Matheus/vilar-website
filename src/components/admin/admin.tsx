"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { LayoutDashboard, UsersRound, CalendarDays, Building2, ChartNoAxesCombined, Wallet, Search, Plus, X, Menu, Bell, ChevronRight, ChevronDown, BadgeCheck, RefreshCw, LogOut, RotateCcw, Download, Pencil, CircleDollarSign, Percent, LockKeyhole, CalendarCheck, MousePointerClick, Layers3, PanelLeft } from "lucide-react";
import { asDay, blank, cad, dateLabel, daysLeft, fromAPI, plus, sample, stages, type Data, type Lead, type RecordItem } from "./model";
import { Rehearsal } from "./pilot-rehearsal";
import { BriefcaseBusiness, FlaskConical } from "lucide-react";
import { Opportunities } from "./opportunities";
import { People } from "./people";
import { Drawer, Editor } from "./editor";
import { Metric, Pipeline, Traffic } from "./charts";

const pages=["Overview","Leads","Walkthroughs","Pilots","Customers","Opportunities","Finance","Analytics"] as const;
type Page=typeof pages[number]|"Pilot rehearsal";
const symbols=[LayoutDashboard,UsersRound,CalendarDays,Building2,BadgeCheck,BriefcaseBusiness,Wallet,ChartNoAxesCombined];
const demoKey="vilar-admin-preview-v1";
const brand=<span className="va-logo" aria-label="Vilar Admin"><span/>Admin</span>;
const initials=(s:string)=>s.replace(/[^a-zA-Z0-9 ]/g," ").trim().split(/ +/).slice(0,2).map(x=>x[0]).join("").toUpperCase();
function exportLeads(rows:Lead[]){
  const cells=[["Company","Name","Email","Units","Stage","Plan","Monthly CAD","Owner","Next step","Follow up","Walkthrough ET","Pilot start","Customer since","Building","Main problem","Qualified","Meeting confirmed","Demo held","Proposal sent","Acceptance reference","Planned activation"],
    ...rows.map(r=>[r.company,r.name,r.email,r.units,r.stage,r.plan,r.amount,r.owner,r.next,r.follow,r.meeting,r.start,r.won,r.sales?.building||"",r.sales?.issue||"",r.sales?.qualified||"",r.sales?.confirmed?"Yes":"No",r.sales?.demo||"",r.sales?.proposal||"",r.sales?.agreement||"",r.sales?.activation||""])];
  const csv=cells.map(row=>row.map(value=>{
    const text=String(value).replace(/[\r\n]/g," ");
    return '"'+(/^[\s]*[=+@-]/.test(text)?"'":"")+text.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="Vilar-"+asDay()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
async function api(input?:object){
  const res=await fetch("/api/admin",{method:input?"POST":"GET",cache:"no-store",credentials:"same-origin",...(input?{headers:{"Content-Type":"application/json"},body:JSON.stringify(input)}:{})});
  const data=await res.json().catch(()=>null);
  if(!res.ok||!data)throw Object.assign(new Error(data?.error||"Please check the connection and try again."),{status:res.status});
  return data;
}

export function Admin({preview}:{preview:boolean}){
  const [data,set]=useState<Data|null>(null);
  const [busy,wait]=useState(true), [error,warn]=useState("");
  const [activation,activate]=useState("");
  const [inviting,invite]=useState(false),[sent,ack]=useState(false);
  const [number,reset]=useState(0);
  const sequence=useRef(0);
  const load=useCallback(async(silent=false)=>{
    const current=++sequence.current;
    if(!silent)wait(true);
    warn("");
    try{
      if(preview){
        let saved="";
        try{saved=localStorage.getItem(demoKey)||""}catch{}
        const initial:Data=saved?JSON.parse(saved):sample();
        // Extend untouched sample records without resetting edits made in an older preview.
        if(saved&&!initial.release){
          const examples=sample();
          const originals=new Map(examples.leads.map(l=>[l.id,l]));
          for(const l of initial.leads){
            const original=originals.get(l.id);
            if(!original||l.company!==original.company)continue;
            if(l.revision===0&&!l.sales)l.sales=original.sales;
            if(original.received&&l.request&&!l.received)l.received=original.received;
          }
          initial.release=examples.release;
        }
        if(!initial.leads.some(l=>l.pilot)&&saved){
          const example=initial.leads.find(l=>l.id==="sample-15"&&l.stage==="Pilot");
          if(example)example.pilot=sample().leads.find(l=>l.id==="sample-15")?.pilot;
        }
        for(const l of initial.leads)if(l.pilot){
          const local=localStorage.getItem("va-people-v1-"+l.id);
          if(local)l.pilot.modules=JSON.parse(local).modules;
        }
        set(initial);
      }else {
        const snapshot=fromAPI(await api());
        if(current===sequence.current)set(snapshot);
      }
    }catch(e){
      if(current!==sequence.current)return;
      if((e as {status?:number}).status===401)set(null);
      else warn(e instanceof Error?e.message:"Could not load data.");
    }finally{if(current===sequence.current)wait(false)}
  },[preview]);
  useEffect(()=>{
    const startup=window.setTimeout(()=>{
      if(activation||inviting)return;
      if(!preview && location.hash.startsWith("#activate=")){
        activate(location.hash.slice(10));
        history.replaceState(null,"",location.pathname);
        wait(false);
      }else void load();
    },0);
    if(preview)return ()=>window.clearTimeout(startup);
    const refresh=()=>{if(!document.hidden && !activation && !inviting)void load(true)};
    const timer=setInterval(refresh,120000);
    const restore=(e:PageTransitionEvent)=>{if(e.persisted){set(null);void load()}};
    window.addEventListener("pageshow",restore);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{window.clearTimeout(startup);clearInterval(timer);window.removeEventListener("pageshow",restore);document.removeEventListener("visibilitychange",refresh)};
  },[load,preview,activation,inviting]);

  async function login(e:FormEvent<HTMLFormElement>){
    e.preventDefault();sequence.current++;const values=new FormData(e.currentTarget);
    wait(true);warn("");
    try{
      if(inviting){
        await api({action:"invite",email:values.get("email")});
        ack(true);wait(false);return;
      }
      const password=values.get("password");
      if(activation && (password!==values.get("confirm")||new TextEncoder().encode(String(password)).length>72))
        throw Error("Passwords must match and fit within 72 bytes.");
      await api({action:activation?"activate":"login",token:activation,email:values.get("email"),password,code:values.get("code")});
      if(activation)activate("");else await load();
    }
    catch(e){warn((e as Error).message);wait(false)}
  }
  async function exit(){
    if(preview){

      for(const key of Object.keys(localStorage))if(key.startsWith("va-people-v1-"))localStorage.removeItem(key);
      localStorage.removeItem(demoKey);set(sample());reset(n=>n+1);
    }else{
      try{await api({action:"logout"});sequence.current++;set(null);wait(false)}
      catch{warn("Could not sign out. Please retry.")}
    }
  }
  const delivery=useRef("");
  async function save(draft:RecordItem){
    delivery.current="";
    if(preview&&data){
      const id=draft.id||crypto.randomUUID();
      const item={...draft,id,revision:draft.revision+1};
      if(item.kind==="lead"&&item.approval){
        item.pilot={...item.approval,units_loaded:item.approval.unit_numbers.length,mail_state:"simulated"};delete item.approval;
        item.stage="Pilot";item.start=item.pilot.starts;item.follow=plus(item.start,55);item.next="Review pilot results";
      }
      const next={...data};
      if(item.kind==="lead")next.leads=[item,...data.leads.filter(l=>l.id!==id)];
      else next.costs=[item,...data.costs.filter(c=>c.id!==id)];
      localStorage.setItem(demoKey,JSON.stringify(next));set(next);
    }else{
      try{
        if(draft.kind==="lead"&&draft.resend){
          await api({id:draft.id,send:true,action:"resend-manager"});delivery.current="Invitation resent";
        }else if(draft.kind==="lead"&&draft.approval){
          const r=await api({...draft.approval,id:draft.id,revision:draft.revision,action:"onboard",send:true});
          delivery.current=r.sent?"Pilot created · Email sent":"Building saved · Reopen the lead to retry email";
        }
        else await api({...draft,action:"save"});
        await load(true)
      }
      catch(e){if((e as {status?:number}).status===401)set(null);throw e}
    }
  }
  if(!data)return <div className="va va-gate">
    <div>{brand}<h1>{busy?"Opening workspace…":activation?"Set your password":inviting?"Staff invitation":"Admin sign in"}</h1>
      {error&&<p role="alert">{error}</p>}
      {!busy&&!preview&&<form onSubmit={login}>
        {sent?<p role="status">If you have a pending invitation, check your inbox for a private activation link.</p>:<>
        {!activation&&<label>Work email<input name="email" type="email" autoComplete="username" required/></label>}
        {!inviting&&<label>{activation?"New password · 12 characters minimum":"Password"}<input type="password" name="password" minLength={activation?12:1} autoComplete={activation?"new-password":"current-password"} required/></label>}
        {!activation&&!inviting&&<label>Authenticator code if enabled<input inputMode="numeric" autoComplete="one-time-code" name="code" maxLength={6}/></label>}
        {activation&&<label>Confirm password<input type="password" name="confirm" autoComplete="new-password" minLength={12} required/></label>}
        <button type="submit" className="va-btn primary">{activation?"Activate and sign in":inviting?"Send activation email":"Sign in"}</button>
        </>}
        <button type="button" className="va-btn" onClick={()=>{invite(!activation&&!inviting);activate("");ack(false);warn("")}}>{activation||inviting?"Back to sign in":"Request my invitation"}</button>
        {!activation&&!inviting&&<a href="/admin/recover" style={{textDecoration:"underline"}}>Forgot password?</a>}
        <small><LockKeyhole size={14}/> Authorized Vilar staff only</small>
      </form>}
    </div>
  </div>;
  return <Dashboard key={number} data={data} preview={preview} refresh={()=>load()} busy={busy} error={error} exit={exit} save={async draft=>{await save(draft);return delivery.current}}/>;
}

function Dashboard({data,preview,refresh,busy,error,exit,save}:{data:Data;preview:boolean;refresh:()=>void;busy:boolean;error:string;exit:()=>void;save:(d:RecordItem)=>Promise<string>}){
  const [page,select]=useState<Page>("Overview"),[menu,toggle]=useState(false),[collapsed,collapse]=useState(false);
  const [editing,edit]=useState<RecordItem|null>(null),[search,find]=useState(""),[filter,choose]=useState("All stages");
  const [notice,notify]=useState("");
  const [directory,openPeople]=useState(false);
  const [resetting,confirmReset]=useState(false);
  const searchRef=useRef<HTMLInputElement>(null);
  const {costs,traffic}=data;
  const leads=data.leads.filter(l=>!l.sales?.internal);
  const opportunities=page==="Opportunities";
  const rehearsal=preview && page==="Pilot rehearsal";
  const today=asDay();
  const full=new Date(today+"T12:00Z").toLocaleDateString("en-CA",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"});
  const customers=leads.filter(l=>l.stage==="Customer"),pilots=leads.filter(l=>l.stage==="Pilot"),walks=leads.filter(l=>l.stage==="Walkthrough");
  const upcoming=walks.filter(l=>l.meeting.slice(0,10)>=today);
  const due=leads.filter(l=>l.stage!=="Lost"&&l.follow&&l.follow<=today);
  const next=leads.filter(l=>l.stage!=="Lost"&&l.follow).sort((a,b)=>a.follow.localeCompare(b.follow));
  const newCount=leads.filter(l=>l.stage==="New").length;
  const revenue=customers.reduce((n,c)=>n+c.amount,0);
  const expenses=costs.reduce((n,c)=>n+c.amount,0);
  const rate=(n:number,d:number)=>d?(n*100/d).toFixed(1)+"%":"—";
  const active=pilots.filter(l=>daysLeft(l,today)>0);
  const overview=page==="Overview", finance=page==="Finance",analytics=page==="Analytics";
  function go(p:Page,f="All stages"){
    const fragment=p==="Opportunities"?"#opportunities":p==="Pilot rehearsal"&&preview?"#phase-3":"";
    if(fragment||["#opportunities","#phase-3"].includes(location.hash))history.replaceState(null,"",location.pathname+location.search+fragment);
    select(p);toggle(false);choose(f);find("");window.scrollTo(0,0);
  }
  useEffect(()=>{
    const locationPage=()=>{
      if(window.location.hash==="#opportunities")select("Opportunities");
      if(preview&&window.location.hash==="#phase-3")select("Pilot rehearsal");
    };
    const initial=window.setTimeout(locationPage,0);
    window.addEventListener("hashchange",locationPage);
    return ()=>{window.clearTimeout(initial);window.removeEventListener("hashchange",locationPage)};
  },[preview]);
  useEffect(()=>{
    const desktop=matchMedia("(min-width:981px)");
    const closeMenu=()=>toggle(false);
    desktop.addEventListener("change",closeMenu);
    function key(e:KeyboardEvent){
      if(e.key==="Escape")toggle(false);
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!editing){e.preventDefault();searchRef.current?.focus()}
    }
    document.addEventListener("keydown",key);return ()=>{desktop.removeEventListener("change",closeMenu);document.removeEventListener("keydown",key)};
  },[editing]);
  useEffect(()=>{
    if(!notice)return;
    const t=setTimeout(()=>notify(""),3000);
    return ()=>clearTimeout(t);
  },[notice]);
  function add(){
    if(finance)edit({kind:"cost",id:"",name:"",amount:0,notes:"",revision:0});
    else{
      const l=blank();
      if(opportunities){l.follow=plus(today,1);l.next="Qualify contact";l.owner=preview?"Preview admin":data.email.slice(0,90)}
      if(page==="Walkthroughs")l.stage="Walkthrough";
      if(page==="Pilots"){l.stage="Pilot";l.start=today;l.follow=plus(today,55);l.next="Review pilot results"}
      if(page==="Customers"){l.stage="Customer";l.won=today}
      edit(l);
    }
  }
  const list = page==="Pilots"?[...pilots].sort((a,b)=>a.start.localeCompare(b.start)):
    page==="Customers"||finance?customers:page==="Walkthroughs"?[...walks].sort((a,b)=>a.meeting.localeCompare(b.meeting)):
    overview?next.slice(0,5):filter==="Due now"?due:filter==="All stages"?leads:leads.filter(l=>l.stage===filter);
  const filtered=list.filter(l=>[l.name,l.company,l.email,l.owner].join(" ").toLowerCase().includes(search.toLowerCase().trim()));
  const chart=<div className="va-charts"><Traffic rows={traffic} today={today}/><Pipeline leads={leads} show={s=>go("Leads",s)}/></div>;
  return <div className={"va va-app"+(menu?" va-open":"")+(collapsed?" va-collapse":"")}>
    {menu&&<button className="va-scrim" aria-label="Close menu" onClick={()=>toggle(false)}/>}
    <aside>
      <div className="va-flex">{brand}<button className="va-mobile" onClick={()=>toggle(false)} aria-label="Close navigation"><X/></button></div>
      <nav aria-label="Admin">
        {pages.map((p,i)=>{
          const Icon=symbols[i];
          return <div key={p}>
            {(i===0||i===6)&&<small>{i===0?"Workspace":"Performance"}</small>}
            <button title={p} onClick={()=>go(p)} aria-current={page===p?"page":undefined}><Icon size={19}/><span>{p}</span>
              {i===1&&newCount>0&&<b>{newCount}</b>}
            </button>
          </div>
        })}
        {preview&&<button title="Pilot rehearsal" aria-current={rehearsal?"page":undefined} onClick={()=>go("Pilot rehearsal")}><FlaskConical size={19}/><span>Pilot rehearsal</span></button>}
        <button title="People & access" onClick={()=>{toggle(false);openPeople(true)}}><UsersRound size={19}/><span>People &amp; access</span></button>
      </nav>
      <div className="va-base">
        <div className="va-env"><Layers3 size={18}/><span>{preview?"Preview mode":"Vilar Admin"}<small>{preview?"Sample data":"Supabase · Canada"}</small></span></div>
        {!preview&&<button title="Two-step verification" onClick={()=>window.location.assign("https://app.vilar.ca/?security=1")}><LockKeyhole size={17}/><span>Two-step verification</span></button>}
        <button onClick={preview?()=>confirmReset(true):exit} title={preview?"Reset sample data":"Sign out"}>{preview?<RotateCcw size={17}/>:<LogOut size={17}/>}<span>{preview?"Reset sample data":"Sign out"}</span></button>
      </div>
    </aside>
    <div className="va-main" inert={menu}>
      <div className="va-top">
        <button className="va-mobile" aria-label="Open navigation" onClick={()=>toggle(true)}><Menu/></button>
        <button className="va-desktop" aria-label="Toggle sidebar" onClick={()=>collapse(!collapsed)}><PanelLeft size={19}/></button>
        <div className="va-crumb">Vilar Admin <ChevronRight size={14}/> <b>{page}</b></div>
        <label className="va-search"><Search size={17}/><input type="search" aria-label="Search leads" placeholder="Search leads…" ref={searchRef} value={search}
          onChange={e=>{if(page!=="Leads"&&!opportunities)go("Leads");find(e.target.value)}}/><kbd>⌘ K</kbd></label>
        <button title="Refresh" aria-label="Refresh" onClick={refresh} disabled={busy}><RefreshCw className={busy?"va-spin":""} size={18}/></button>
        <button className="va-bell" onClick={()=>go("Leads","Due now")} title={due.length+" follow-ups due"} aria-label={due.length+" follow-ups due"}><Bell size={20}/>{due.length>0&&<i/>}</button>
        <span className="va-user" title={data.email}>{preview?"VA":initials(data.email.split("@")[0])||"VA"}</span>
      </div>
      <div className="va-wrap">
        {error&&<p role="alert">{error}</p>}
        {rehearsal?<Rehearsal today={today}/>:<>
        <div className={overview?"va-hero va-flex":"va-title va-flex"}>
          <div><small><CalendarDays size={16}/>{full}</small>
            <h1>{overview?"Commercial overview":page}{preview&&opportunities&&<span className="va-demo-tag">Sample data</span>}</h1>
          </div>
          <button className="va-btn primary" onClick={add}><Plus size={18}/>{finance?"Add cost":page==="Pilots"?"Add pilot":page==="Customers"?"Add customer":page==="Walkthroughs"?"Add walkthrough":"New lead"}</button>
        </div>
        {preview&&<p className="va-preview">Preview mode · Sample data</p>}
        {overview&&<>
          <div className="va-stats">
            <Metric label="New leads" value={String(newCount)} hint="Awaiting first contact" color="#538919" icon={UsersRound} action={()=>go("Leads","New")}/>
            <Metric label="Walkthroughs" value={String(upcoming.length)} hint="Today and upcoming" color="#725ecf" icon={CalendarCheck} action={()=>go("Walkthroughs")}/>
            <Metric label="Active pilots" value={String(active.length)} hint={active.filter(l=>daysLeft(l,today)<=7).length+" ending within 7 days"} color="#008875" icon={Building2} action={()=>go("Pilots")}/>
            <Metric label="Monthly revenue" value={cad(revenue)} hint={customers.length+" customers · CAD"} color="#b36b0b" icon={CircleDollarSign} action={()=>go("Finance")}/>
          </div>
          {chart}
        </>}
        {analytics&&<>
          <div className="va-stats">
            <Metric label="Leads" value={String(leads.length)} hint="All recorded inquiries" color="#538919" icon={UsersRound}/>
            <Metric label="Demo sessions" value={String(traffic.filter(t=>t.day>=plus(today,-29)).reduce((a,d)=>a+d.demos,0))} hint="Last 30 days" color="#725ecf" icon={MousePointerClick}/>
            <Metric label="Customers" value={String(customers.length)} hint="Current accounts" color="#008875" icon={BadgeCheck}/>
            <Metric label="Conversion" value={rate(customers.length,leads.length)} hint="Customers / all leads" color="#b36b0b" icon={Percent}/>
          </div>
          {chart}
          <p className="va-caption">Visits and demo sessions count once per browser tab per Toronto day. The pipeline shows current open leads. Conversion uses all recorded leads, including lost opportunities.</p>
        </>}
        {finance&&<>
          <div className="va-stats">
            <Metric label="Monthly revenue" value={cad(revenue)} hint="Contracted · CAD" color="#538919" icon={CircleDollarSign}/>
            <Metric label="Operating costs" value={cad(expenses)} hint="Monthly · CAD" color="#725ecf" icon={Wallet}/>
            <Metric label="Operating profit" value={cad(revenue-expenses)} hint="Monthly estimate" color="#008875" icon={ChartNoAxesCombined}/>
            <Metric label="Margin" value={rate(revenue-expenses,revenue)} hint="Based on entered costs" color="#b36b0b" icon={Percent}/>
          </div>
          <div className="va-panel va-costs"><h2>Monthly costs</h2>
            {costs.map(c=><button key={c.id} onClick={()=>edit(c)}><span>{c.name}</span><b>{cad(c.amount)}</b><Pencil size={16}/></button>)}
            {!costs.length&&<p className="va-empty">Add your recurring costs to estimate operating profit.</p>}
          </div><p className="va-caption">Amounts are before tax. Only customer contracts count toward recurring revenue. Costs are entered manually.</p>
        </>}
        {opportunities&&<Opportunities data={data} today={today} edit={edit} search={search}/>}
        {!analytics&&!opportunities&&<div className="va-panel va-list">
          <div className="va-flex"><h2>{overview?"Upcoming follow-ups":finance?"Customer contracts":page==="Pilots"?"60-day pilots":page==="Walkthroughs"?"Scheduled visits · Toronto time":page==="Leads"?"Lead directory":"Active accounts"}</h2>
            {overview?<button className="va-link" onClick={()=>go("Leads")}>View all leads</button>:<>
              {page==="Leads"&&<label className="va-select"><select aria-label="Filter leads" value={filter} onChange={e=>choose(e.target.value)}>
                {["All stages","Due now",...stages].map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={15}/></label>}
              <button className="va-btn" disabled={!filtered.length} onClick={()=>exportLeads(filtered)}><Download size={15}/>CSV</button>
            </>}
          </div>
          <div className="va-table">
            <div className="va-row va-labels"><span>Company</span><span>Stage</span><span>{page==="Pilots"?"Pilot progress":finance||page==="Customers"?"Plan":"Next action"}</span><span>{page==="Walkthroughs"?"Walkthrough":page==="Pilots"?"Review date":finance||page==="Customers"?"CAD / month":"Follow-up"}</span><span>Units</span></div>
            {filtered.map(l=><button key={l.id} className="va-row" onClick={()=>edit(l)}>
              <span className="va-company"><i>{initials(l.company)}</i><span><b>{l.company}</b><small>{l.name}</small></span></span>
              <span><b className={"va-stage va-s"+stages.indexOf(l.stage)}>{l.stage}</b></span>
              {page==="Pilots"?<span className="va-progress">{daysLeft(l,today)>0?daysLeft(l,today)+" days left":"Review due"}<progress max={60} value={Math.min(60,Math.max(0,60-daysLeft(l,today)))}/></span>:
                <span>{finance||page==="Customers"?l.plan:l.next||"—"}</span>}
              <span className={l.follow&&l.follow<today&&["Overview","Leads"].includes(page)?"va-due":""}>
                {page==="Walkthroughs"?dateLabel(l.meeting)+" · "+l.meeting.slice(11):page==="Pilots"&&l.start?dateLabel(plus(l.start,60),true):
                  finance||page==="Customers"?cad(l.amount):l.follow===today?"Today":dateLabel(l.follow,true)}
              </span><span>{l.units}</span><ChevronRight size={16}/>
            </button>)}
            {!filtered.length&&<p className="va-empty">{overview?"No follow-ups scheduled. Set a date on a lead to see it here.":search?"No matching contacts.":"No records in this view yet."}</p>}
          </div>
        </div>}
        </>}
      </div>
    </div>
    {directory&&<People leads={data.leads} preview={preview} request={api} close={()=>{openPeople(false);refresh()}}/>}
    {editing&&<Editor commercial={opportunities} assignee={preview?"Preview admin":data.email} item={editing} today={today} preview={preview} close={()=>edit(null)} save={async r=>{
      const msg=await save(r);edit(null);notify(msg||(r.kind==="lead"?r.approval?"Pilot simulated":"Lead saved":"Monthly cost saved"));
    }}/>}
    {resetting&&<Drawer title="Reset sample data?" onClose={()=>confirmReset(false)}>
      <div className="va-fields"><p className="va-full">This replaces local changes with the original sample leads, costs and activity.</p></div>
      <div className="va-dfoot"><button className="va-btn" onClick={()=>confirmReset(false)}>Cancel</button><button className="va-btn primary" onClick={()=>{confirmReset(false);void exit()}}>Reset workspace</button></div>
    </Drawer>}
    {notice&&<div className="va-toast" role="status">{notice}</div>}
  </div>;
}

