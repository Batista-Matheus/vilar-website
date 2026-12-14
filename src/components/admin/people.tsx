import { useEffect, useState } from "react";
import { Drawer } from "./editor";
import { features, residentRows, type Directory, type Person } from "./directory";
import type { Lead } from "./model";

type Props={leads:Lead[];preview:boolean;close:()=>void;request:(input:object)=>Promise<Directory & {sent?:boolean}>};
const sampleKey="va-people-v1-";
const reasons="No linked buildings yet. Open a saved lead and choose Set up pilot first.";
type Draft=Omit<Person,"id"|"status">;
export function People({leads,preview,close,request}:Props){
  const options=leads.filter(l=>l.pilot?.units_loaded);
  const [lead,pick]=useState(options[0]?.id||"");
  const selected=leads.find(l=>l.id===lead);
  const [data,set]=useState<Directory|null>(null),[busy,wait]=useState(false),[message,warn]=useState("");
  const [tab,select]=useState("Directory"),[filter,search]=useState(""),[raw,change]=useState("");
  const [mods,choose]=useState<string[]>([]),[editing,edit]=useState<Person|null>(null);
  const [confirm,ask]=useState<"invite"|"revoke"|null>(null);
  const [drafts,stage]=useState<Draft[]>([]);
  async function read(){
    if(!selected?.pilot)return;
    const local=preview&&localStorage.getItem(sampleKey+lead);
    const result:Directory=preview?local?JSON.parse(local):{units:(selected.pilot as {unit_numbers?:string[]}).unit_numbers||[],modules:selected.pilot.modules,people:lead==="sample-15"?[
      {id:"example-resident",kind:"resident",name:"Alex Sample",email:"resident@example.invalid",unit:"101",modules:["work_orders"],status:"draft"},
      {id:"example-team",kind:"staff",name:"Jamie Sample",email:"team@example.invalid",unit:"",modules:["work_orders","unit_turnovers"],status:"active"}
    ]:[]}:
      await request({action:"directory",lead,operation:"list"});
    set(result);choose(result.modules);
  }
  useEffect(()=>{
    if(!lead)return;
    const timer=setTimeout(()=>{wait(true);read().catch(()=>warn("Could not load this directory.")).finally(()=>wait(false))},0);
    return ()=>clearTimeout(timer);
    // A stable lead ID defines a directory. Refreshing other dashboard data must not discard drafts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[lead]);
  function go(name:string,p?:Person){
    select(name);warn("");ask(null);edit(p||null);stage([]);change("");search("");
    choose(p?.modules|| (name==="Modules"?data?.modules||[]:["work_orders"]));
  }
  async function run(operation:string,values:unknown={},id?:string){
    if(!data||busy)return;
    wait(true);warn("");
    try{
      let sent=true;
      if(preview){
        const next=structuredClone(data);
        if(operation==="import")next.people.push(...(values as Draft[]).map(d=>({...d,status:"draft",id:crypto.randomUUID()})));
        if(operation==="modules"){next.modules=mods;next.people.forEach(p=>{if(p.kind==="staff")p.modules=p.modules.filter(m=>mods.includes(m))})}
        if(operation==="permissions")next.people.forEach(p=>{if(p.id===id)p.modules=mods});
        if(operation==="revoke")next.people=next.people.filter(p=>p.id!==id);
        if(operation==="invite")next.people.forEach(p=>{if(p.id===id)p.status="simulated"});
        localStorage.setItem(sampleKey+lead,JSON.stringify(next));
      }else{
        const result=await request({action:"directory",lead,operation,values,id,send:operation==="invite"});
        sent=result.sent!==false;
      }
      go("Directory");await read();
      warn(operation==="invite"?preview?"Invitation simulated":sent?"Email accepted for delivery.":"Delivery failed. Retry in a minute.":operation==="import"?"Directory saved. Open each profile to invite them.":"Changes saved.");
    }catch(e){warn((e as Error).message)}
    finally{wait(false)}
  }
  const list=data?.people.filter(p=>(p.name+" "+p.email+" "+(p.unit||"")).toLowerCase().includes(filter.toLowerCase()))||[];
  const permissions=<>{features.filter(([key])=>tab==="Modules"||data?.modules.includes(key)).map(([key,label])=>
    <button className="va-option" type="button" key={key} disabled={busy||key==="work_orders"} aria-pressed={mods.includes(key)}
      onClick={()=>choose(prev=>prev.includes(key)?prev.filter(v=>v!==key):[...prev,key])}>
      <span>{mods.includes(key)?"✓":"+"}</span>{label}</button>)}</>;
  return <Drawer title="People & access" onClose={()=>{if(!busy)close()}}>
    <div className="va-fields">
      {preview&&<p className="va-note">Preview · Fictional data only. No messages are sent.</p>}
      {options.length?<label className="va-full">Building<select value={lead} disabled={busy} onChange={e=>{set(null);pick(e.target.value);go("Directory")}}>
        {options.map(l=><option key={l.id} value={l.id}>{l.pilot?.building} · {l.company}</option>)}</select></label>:<p className="va-note">{reasons}</p>}
      {data&&<>
        <div className="va-full va-access-tabs">{["Directory","Residents","Staff","Modules"].map(n=><button key={n} className={"va-btn"+(tab===n?" primary":"")} disabled={busy} onClick={()=>go(n)}>{n}</button>)}</div>
        {tab==="Directory"&&<>
          <div className="va-request va-grant"><strong>{data.people.length} {data.people.length===1?"person":"people"} · {data.units.length} {data.units.length===1?"unit":"units"}</strong><p>{data.modules.length} enabled {data.modules.length===1?"module":"modules"}</p></div>
          <label className="va-full">Find a person<input type="search" value={filter} onChange={e=>search(e.target.value)} placeholder="Name, email or unit"/></label>
          {!list.length&&<p className="va-note">No matching people. Import residents or add staff to this building.</p>}
          {list.map(p=><button key={p.id} className="va-full va-person" disabled={busy} onClick={()=>go("Profile",p)}>
            <strong>{p.name} · {p.kind==="staff"?"Staff":"Unit "+p.unit}</strong><span>{p.email}</span><small>{p.status}</small>
          </button>)}
        </>}
        {tab==="Residents"&&<>
          <div className="va-full"><strong>Import residents</strong></div>
          <p className="va-note">One person per row, up to 500. Preserve leading zeros. Saving does not send email.</p>
          <label className="va-import">Choose CSV<input type="file" accept=".csv,text/csv" disabled={busy} onChange={async e=>{
            const f=e.target.files?.[0];e.target.value="";if(!f)return;
            if(!f.name.toLowerCase().endsWith(".csv")||f.size>110000){warn("Use a CSV under 110 KB.");return}
            stage([]);wait(true);
            try{change(await f.text());warn("")}catch{warn("Could not read file.")}finally{wait(false)}
          }}/></label>
          <a className="va-import" download="Vilar-residents.csv" href="data:text/csv;charset=utf-8,Unit%2CName%2CEmail%0A101%2CAlex%20Sample%2Calex%40example.invalid">Template</a>
          <label className="va-full">CSV rows<textarea rows={5} value={raw} placeholder={"Unit,Name,Email\n101,Alex Sample,alex@example.invalid"} onChange={e=>{change(e.target.value);stage([]);warn("")}}/></label>
          {drafts.length?<><div className="va-request va-list"><strong>{drafts.length} {drafts.length===1?"resident":"residents"} ready</strong>{drafts.map(d=><p key={d.email}>{d.unit} · {d.name} · {d.email}</p>)}</div>
            <button className="va-full va-btn primary" disabled={busy} onClick={()=>void run("import",drafts)}>Save {drafts.length} {drafts.length===1?"resident":"residents"}</button></>:
          <button className="va-full va-btn primary" disabled={busy} onClick={()=>{try{stage(residentRows(raw,data.units,data.people));warn("")}catch(e){warn((e as Error).message)}}}>Validate and review</button>}
        </>}
        {tab==="Staff"&&<form className="va-full va-staff" onSubmit={e=>{
          e.preventDefault();const f=new FormData(e.currentTarget);
          void run("import",[{kind:"staff",name:String(f.get("name")).trim(),email:String(f.get("email")).trim().toLowerCase(),modules:mods}]);
        }}>
          <label className="va-full">Employee name<input required maxLength={100} name="name"/></label>
          <label className="va-full">Email<input required maxLength={254} type="email" name="email"/></label>
          <p className="va-note">Choose which building records this employee can view and update. Invite them separately after saving.</p>
          {permissions}<button className="va-full va-btn primary" disabled={busy}>Save employee</button>
        </form>}
        {tab==="Modules"&&<>
          <p className="va-note">Changes apply immediately to the building. Removing a module also removes it from employee permissions. Billing is separate.</p>
          {permissions}
          <p className="va-note">Manual workflows only for inspections, call triage, visitor logs and ledger. No connected AI, intercom, phone line or ERP.</p>
          <button className="va-full va-btn primary" disabled={busy} onClick={()=>void run("modules",{modules:mods})}>Save building modules</button>
        </>}
        {editing&&<><div className="va-request"><strong>{editing.name}</strong><p>{editing.email}</p><p>{editing.kind==="staff"?"Employee":"Unit "+editing.unit} · {editing.status}</p></div>
          {editing.kind==="staff"?<>{permissions}<button disabled={busy} className="va-btn va-full" onClick={()=>void run("permissions",{id:editing.id,modules:mods},editing.id)}>Save permissions</button></>:<p className="va-note">Residents can submit and view their own requests. They cannot access other units or staff records.</p>}
          {confirm?<div className="va-request"><p>{confirm==="revoke"?"Revoke access now for ":"Send a private invitation to "}{editing.email}?</p>
            <div className="va-access-tabs"><button disabled={busy} className="va-btn" onClick={()=>ask(null)}>Cancel</button>
            <button disabled={busy} className="va-btn primary" onClick={()=>void run(confirm,{id:editing.id},editing.id)}>{confirm==="revoke"?"Revoke now":preview?"Simulate":"Send invitation"}</button></div></div>:<>
            {editing.status!=="active"&&<button disabled={busy} className="va-btn primary" onClick={()=>ask("invite")}>{editing.status==="draft"?"Invite":"Resend"}</button>}
            <button disabled={busy} className="va-btn" onClick={()=>ask("revoke")}>Revoke access</button></>}
        </>}
      </>}
    </div>
    {(message||busy)&&<div role="status" className="va-dfoot">{busy?"Working…":message}</div>}
  </Drawer>;
}
