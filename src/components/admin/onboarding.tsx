import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Upload, Download } from "lucide-react";
import { dateLabel, plus, pilotDays, type Lead } from "./model";
import { consecutive, parseUnits } from "./units";

import {features,bundled} from "./directory";
const steps=["Building","Units","Review"];
export function Onboarding({lead,busy,today,preview,back,submit,error}:{lead:Lead;busy:boolean;today:string;preview:boolean;back:()=>void;submit:(l:Lead)=>Promise<void>;error:string}){
  const [step,go]=useState(0),[modules,choose]=useState(bundled(lead.plan));
  const [building,name]=useState(""),[address,locate]=useState(""),[email,contact]=useState("");
  const [raw,change]=useState(""),[first,start]=useState("101"),[problem,warn]=useState("");
  const [reading,read]=useState(false);
  let units:string[]=[],issue="";
  try{units=parseUnits(raw,lead.units)}catch(e){issue=(e as Error).message}
  async function next(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(busy||reading)return;
    if(!step&&(building.trim().length<2||address.trim().length<4)){warn("Check the building name and street address.");return}
    if(step&&issue){warn(issue);return}
    warn("");
    if(step<2){go(step+1);return}
    await submit({...lead,approval:{lead_id:lead.id,modules,building:building.trim(),address:address.trim(),
      manager_email:email.trim().toLowerCase(),starts:today,ends:plus(today,pilotDays),unit_numbers:units}});
  }
  return <form onSubmit={next}>
    <div className="va-fields" key={step}>
      <div className="va-steps va-full">{steps.map((s,i)=><span key={s} aria-current={step===i?"step":undefined} className={i<=step?"reached":""}>{i<step?<Check size={15}/>:i+1} {s}</span>)}</div>
      <div className="va-request va-grant"><strong>{lead.company} · {lead.units} units</strong>
        <p>{preview?"Simulation only · No emails sent":"30-day pilot · One building"}</p>
        <p>{dateLabel(today,true)} – {dateLabel(plus(today,pilotDays),true)}</p></div>
      {step===0?<><label className="va-full">Building name<input required minLength={2} maxLength={140} value={building} onChange={e=>name(e.target.value)} placeholder="Maple Court"/></label>
      <label className="va-full">Street address and city<input required minLength={4} maxLength={240} value={address} onChange={e=>locate(e.target.value)} placeholder="100 Example St, Toronto"/></label>
      <label className="va-full">Manager email<input required type="email" maxLength={254} value={email} onChange={e=>contact(e.target.value)} placeholder="manager@example.ca"/></label>
      <p className="va-note">A new manager will receive a private setup link. An existing, verified manager without another assignment can sign in directly.</p>
      <div className="va-full"><strong>Building modules · {lead.plan}</strong></div>
      <p className="va-note">Adjust access for this building. Inspections, call triage, visitor logs and ledger entries are manual. AI, door hardware, phone lines and ERP sync require separate connections.</p>
      {features.map(([id,label])=><button type="button" className="va-option" key={id} disabled={id==="work_orders"} aria-pressed={modules.includes(id)} onClick={()=>choose(prev=>prev.includes(id)?prev.filter(v=>v!==id):[...prev,id])}>
          <span>{modules.includes(id)?"✓":"+"}</span>{label}</button>)}</>:step===1?<><div className="va-full"><strong>Import unit numbers</strong></div>
        <p className="va-note">Use one column with a Unit header. Leave out resident names, rent and contact information. You can also paste a list below.</p>
        <label className="va-import"><Upload size={17}/>Choose CSV<input type="file" accept=".csv,text/csv" disabled={reading} onChange={async e=>{
          const file=e.target.files?.[0];e.target.value="";if(!file)return;
          if(!/\.csv$/i.test(file.name)||file.size>180000){warn("Use a CSV file under 180 KB.");return}
          read(true);warn("");
          try{const value=await file.text();change(value)}catch{warn("Unable to read this CSV. Paste the unit list below.")}finally{read(false)}
        }}/></label>
        <a className="va-import" download="Vilar-units.csv" href="data:text/csv;charset=utf-8,Unit%0A101%0A102%0APH1%0A"><Download size={17}/>Template</a>
        <label>First number<input inputMode="numeric" maxLength={8} value={first} onChange={e=>start(e.target.value)}/></label>
        <button className="va-btn" style={{alignSelf:"end"}} type="button" disabled={reading||!consecutive(first,lead.units)} onClick={()=>{change(consecutive(first,lead.units));warn("")}}>Generate list</button>
        <label className="va-full">Unit list<textarea rows={6} spellCheck={false} value={raw} disabled={reading} placeholder={"101\n102\nPH1"} onChange={e=>{change(e.target.value);warn("")}}/></label>
        <p role="status" className="va-note">{problem||issue||"✓ "+units.length+" unique units ready"}</p>
      </>:<>
        <div className="va-request"><strong>{building}</strong><p>{address}</p><p>{email}</p>
          <p>{features.filter(([id])=>modules.includes(id)).map(([,label])=>label).join(" · ")}</p></div>
        <details className="va-full"><summary>{units.length} verified unit numbers</summary><p className="va-list">{units.join(" · ")}</p></details>
        <p className="va-note">Review on day 15. Access ends on day 30 unless converted to a customer. No automatic billing.</p>
        <label className="va-full va-consent"><input type="checkbox" required/><span>{preview?"Simulate this setup with fictional data only.":"Create this building, grant manager access and send the email to "+email+"."}</span></label>
      </>}
    </div>
    <div className="va-dfoot">{(error||(problem&&step!==1))&&<p role="alert">{error||problem}</p>}
      <button type="button" className="va-btn" disabled={busy||reading} onClick={()=>{warn("");if(step)go(step-1);else back()}}>Back</button>
      <button className="va-btn primary" type="submit" disabled={busy||reading||(step===1&&!!issue)}>{busy?"Saving…":step===2?preview?"Simulate pilot":"Create & invite":step===1?"Review":"Continue"}{step<2&&<ArrowRight size={15}/>}</button>
    </div>
  </form>;
}
