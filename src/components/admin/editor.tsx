import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, ChevronDown } from "lucide-react";
import { cad, dateLabel, plus, plans, price, stages, type RecordItem, type Lead, type Stage } from "./model";

export function Drawer({onClose,title,children}:{onClose:()=>void;title:string;children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const d=ref.current!;
    d.showModal();
    return ()=>d.close();
  },[]);
  return <dialog ref={ref} className="va-drawer" aria-label={title} onCancel={e=>{e.preventDefault();onClose()}}
    onClick={e=>{if(e.target===e.currentTarget && e.clientX<e.currentTarget.getBoundingClientRect().left)onClose()}}>
    <div className="va-flex va-dhead"><h2>{title}</h2><button type="button" aria-label="Close" onClick={onClose}><X size={21}/></button></div>
    {children}
  </dialog>;
}
export function Editor({item,save,close,today,preview}:{item:RecordItem;save:(r:RecordItem)=>Promise<void>;close:()=>void;today:string;preview:boolean}){
  const [draft,set]=useState(item);
  const [busy,lock]=useState(false), [error,warn]=useState("");
  const lead=draft.kind==="lead"?draft:null;
  const imported=lead?.id.startsWith("in-");
  function change(values:Partial<Lead>){
    if(!lead)return;
    set({...lead,...values});
  }
  function stage(stage:Stage){
    if(!lead)return;
    const start=lead.start||today;
    change({stage,
      ...(stage==="Pilot"?{start,follow:plus(start,55),next:"Review pilot results"}:{}),
      ...(stage==="Customer"?{won:lead.won||today,follow:"",next:""}:{}),
      ...(stage==="Lost"?{follow:"",next:""}:{})});
  }
  const title=(draft.id?"Edit ":"Add ")+(lead?"lead":"monthly cost");
  function dismiss(){if(!busy)close()}
  return <Drawer onClose={dismiss} title={title}>
    <form onSubmit={async e=>{
      e.preventDefault();if(busy)return;
      warn("");lock(true);
      try{await save(draft)}catch(e){warn(e instanceof Error?e.message:"Unable to save.");lock(false)}
    }}>
      <div className="va-fields">
        {preview&&<p className="va-note">Sample workspace · Use fictional information only. Changes stay in this browser.</p>}
        {lead?<>{lead.request&&<div className="va-request"><strong>Website request</strong><p>{lead.request}</p></div>}
          <label className="va-full">Company<input required readOnly={imported} maxLength={160} value={lead.company} onChange={e=>change({company:e.target.value})}/></label>
          <label>Contact<input required readOnly={imported} maxLength={120} value={lead.name} onChange={e=>change({name:e.target.value})}/></label>
          <label>Units<input required readOnly={imported} type="number" min={1} max={1000000} value={lead.units||""} onChange={e=>change({units:+e.target.value,amount:price(lead.plan,+e.target.value)})}/></label>
          <label className="va-full">Work email<input type="email" required readOnly={imported} maxLength={254} value={lead.email} onChange={e=>change({email:e.target.value})}/></label>
          <label>Stage<span className="va-select"><select value={lead.stage} onChange={e=>stage(e.target.value as Stage)}>{stages.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={16}/></span></label>
          <label>Assigned to<input placeholder="Unassigned" maxLength={90} value={lead.owner} onChange={e=>change({owner:e.target.value})}/></label>
          <label className="va-full">Walkthrough · Toronto time<input type="datetime-local" required={lead.stage==="Walkthrough"} value={lead.meeting} onChange={e=>change({meeting:e.target.value})}/></label>
          <p className="va-note">Internal schedule only. Confirm the time with the contact separately.</p>
          {lead.stage==="Pilot"&&<>
            <label>Pilot start<input required type="date" max={today} value={lead.start} onChange={e=>change({start:e.target.value,follow:e.target.value?plus(e.target.value,55):""})}/></label>
            <label>60-day review<output>{lead.start?dateLabel(plus(lead.start,60),true):"—"}</output></label>
          </>}
          {lead.stage==="Customer"&&<label className="va-full">Customer since<input type="date" required max={today} value={lead.won} onChange={e=>change({won:e.target.value})}/></label>}
          <label>Next action<input maxLength={200} placeholder="Call prospect" value={lead.next} onChange={e=>change({next:e.target.value})}/></label>
          <label>Follow-up date<input type="date" value={lead.follow} onChange={e=>change({follow:e.target.value})}/></label>
          <label>Plan<span className="va-select"><select value={lead.plan} onChange={e=>change({plan:e.target.value,amount:price(e.target.value,lead.units)})}>{plans.map(p=><option key={p}>{p}</option>)}</select><ChevronDown size={16}/></span></label>
        </>:<label className="va-full">Cost name<input required maxLength={120} placeholder="e.g. Cloud hosting" value={draft.name} onChange={e=>set({...draft,name:e.target.value})}/></label>}
        <label className={lead?"":"va-full"}>{lead&&lead.stage!=="Customer"?"Quote":"Amount"} · CAD / mo<input type="number" required min={0} max={100000000} step=".01" value={draft.amount} onChange={e=>set({...draft,amount:+e.target.value})}/></label>
        <p className="va-note">{lead?(lead.plan==="Custom"?"Enter the agreed amount.":"One-building estimate "+cad(price(lead.plan,lead.units))+". Adjust for the actual agreement.")+" Only customers count toward revenue.":"Use a monthly equivalent. Set the amount to zero to stop including this cost."}</p>
        <label className="va-full">Internal notes<textarea rows={3} maxLength={2500} value={draft.notes} onChange={e=>set({...draft,notes:e.target.value})}/></label>
      </div>
      <div className="va-dfoot">{error&&<p role="alert">{error}</p>}<button type="button" className="va-btn" disabled={busy} onClick={dismiss}>Cancel</button><button type="submit" className="va-btn primary" disabled={busy}>{busy?"Saving…":draft.id?"Save changes":title}</button></div>
    </form>
  </Drawer>;
}

