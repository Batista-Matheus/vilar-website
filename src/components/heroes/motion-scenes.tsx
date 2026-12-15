"use client";
import { useState, type ReactNode } from "react";

import {
  ArrowRight, ArrowUpRight, BadgeCheck,  Building2, CalendarDays, Check, 
  ClipboardCheck,  Database, Delete, DoorOpen, FileCheck2, Fingerprint, HardHat,
    Layers, LockKeyhole, Mail, MessageCircle, Package,  Phone,
  PhoneCall,  RefreshCcw, ShieldCheck,  TrendingUp, Wrench, X
} from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";

function EntryPanel(){
  const [pin,enter]=useState("");
  const success=pin==="4826", complete=pin.length===4;
  function digit(key:string){
    enter(prev=>key==="clear"?"":key==="delete"?prev.slice(0,-1):prev.length===4?key:prev+key);
  }
  return <div className="entry-dock" role="group" aria-label="Sample intercom" onKeyDown={e=>{
    if (/^[0-9]$/.test(e.key)||e.key==="Backspace"||e.key==="Escape"){
      e.preventDefault(); digit(e.key==="Backspace"?"delete":e.key==="Escape"?"clear":e.key);
    }
  }}>
    <div className="entry-brand"><span/>Vilar Access<i/></div>
    <div className="entry-display" data-status={success?"open":complete?"retry":"idle"} aria-live="polite">
      {complete?<div key={pin} className="in-pop">{success?<DoorOpen/>:<LockKeyhole/>}
      <strong>{success?"Door unlocked":"PIN not recognized"}</strong>
      <small>{success?"Unit 604 · Delivery logged":"Try the sample PIN 4826"}</small></div>:
      <><small>Courier · Sample PIN 4826</small>
        <div className="pin-box" aria-label={pin.length+" digits entered"}>{[0,1,2,3].map(k=><b key={k} className={pin.length===k?"pin-next":""}>{pin[k]||"·"}</b>)}</div></>}
    </div>
    <div className="entry-keys">
    {["1","2","3","4","5","6","7","8","9","clear","0","delete"].map(k=><button key={k} onClick={()=>digit(k)} aria-label={k==="delete"?"Delete last digit":k==="clear"?"Reset PIN":k}>{k==="delete"?<Delete size={19}/>:k==="clear"?<RefreshCcw size={17}/>:k}</button>)}
    </div>
    <div className="entry-footer"><Package size={16}/> Delivery window · 9–11 AM</div>
  </div>
}

const calls=[
  ["Português","A água está entrando pelo teto.","Water is coming through the ceiling.","On-call team","Emergency"],
  ["Français","Le robinet de la cuisine goutte.","The kitchen faucet is dripping.","Maintenance","Work order"],
  ["Español","¿Puedo reservar el ascensor?","Can I book the elevator?","Front desk","Booking"]
];
function CallTrace(){
  const [i,choose]=useState(0);
  const [label,original,translated,destination,result]=calls[i];
  return <div className="call-trace">
    <div className="call-options" role="group" aria-label="Sample calls">{calls.map(([name],k)=><button aria-pressed={k===i} key={name} onClick={()=>choose(k)}>{name}</button>)}</div>
    <div className="call-log" key={i}>
      <div className="call-wave" aria-hidden="true">
        {Array.from({length:81},(_,j)=>{
          const amp= (.18+.82*Math.sin(Math.PI*j/80))*(.36+.64*Math.cos(j*.22+i)**2)*(.44+.56*Math.sin(j*6.98+1)**2);
          return <i key={j} style={{height:Math.round(5+95*amp)+"%",animationDelay:(j*.018)+"s"}}/>;
        })}
      </div>
      <div className="call-copy" aria-live="polite">
        <small><PhoneCall size={15}/> {label} <ArrowRight size={14}/> English</small>
        <q lang={["pt","fr","es"][i]}>{original}</q>
        <strong>{translated}</strong>
      </div>
      <div className="call-outcome" data-priority={["urgent","routine","info"][i]}><i className={i===0?"urgent":""}/>{result}<ArrowRight size={16}/><b>{destination}</b></div>
    </div>
  </div>
}

const workflow=[
  ["Email",Mail,"Kitchen sink leak","Maintenance","Draft work order",Wrench],
  ["Phone",Phone,"Service elevator","Move-in request","Draft booking",CalendarDays],
  ["Resident app",MessageCircle,"Guest parking","Building rules","Draft reply",MessageCircle]
] as const;
function FlowMap(){
 const [i,pick]=useState(0);
 const [,Icon,input,type,output,End]=workflow[i];
 return <div className="flow-map">
    <div className="flow-source" role="group" aria-label="Request channel">
      {workflow.map(([label,Mark],k)=><button key={label} aria-pressed={i===k} onClick={()=>pick(k)}><Mark size={20}/>{label}</button>)}
    </div>
    <div className="flow-wire" aria-hidden="true">
      <svg viewBox="0 0 100 200" preserveAspectRatio="none">{[31,100,169].map((y,k)=><path key={k} className={i===k?"chosen":""} d={'M0 '+y+' C55 '+y+' 45 100 100 100'}/>)}</svg>
    </div>
    <div className="flow-core"><LyaOrb size={82} decorative/><strong>Lya</strong></div>
    <div className="flow-wire flow-wire-last" aria-hidden="true"><svg viewBox="0 0 100 200" preserveAspectRatio="none"><path d="M0 100 H100" className="chosen"/></svg></div>
    <div className="flow-ticket" key={i} aria-live="polite">
      <div><End size={22}/><span>{output}</span></div>
      <strong>{input}</strong>
      <small><Icon size={14}/> {type}</small>
      <a href="#example">Review queue <ArrowUpRight size={16}/></a>
    </div>
 </div>
}

function Report(){
  const areas=["Kitchen & appliances","Walls & flooring","Doors & windows","Keys & fobs"];
  const [checks,mark]=useState([true,true,false,false]);
  const count=checks.filter(Boolean).length;
  return <div className="paper-desk">
    <div className="paper">
      <div className="paper-meta"><b>Vilar</b> Sample report · 0604</div>
      <strong>Move-in inspection</strong>
      <div className="paper-unit"><Building2 size={15}/> Unit 604 <i/> Maple House</div>
      <div className="paper-tasks">
      {areas.map((area,k)=><button key={area} aria-pressed={checks[k]} onClick={()=>mark(a=>a.map((v,j)=>k===j?!v:v))}>
        <i>{checks[k]&&<Check size={16} strokeWidth={3}/>}</i>{area}
        <span>{checks[k]?"Checked":"Review"}</span>
      </button>)}
      </div>
      <div className="paper-result" aria-live="polite">
        {count===4?<b className="paper-stamp"><FileCheck2 size={17}/> Ready to sign</b>:<b>{count} of 4 checked</b>}
        <button onClick={()=>mark([false,false,false,false])}><RefreshCcw size={14}/> Reset</button>
      </div>
      <div className="paper-progress"><i style={{width:count*25+"%"}}/></div>
    </div>
  </div>
}

const balance=[
 ["Jul",438200,467500],["Aug",454400,471000],["Sep",432500,478000],
 ["Oct",461350,487000],["Nov",474200,491600],["Dec",451080,493275]
] as const;
const cad=(n:number)=>'$'+n.toLocaleString("en-CA");
function RentGraph(){
 const [i,select]=useState(5);
 const [month,received,billed]=balance[i];
 const y=(n:number)=>168-(n-422000)/540;
 const path=balance.map(([,n],k)=> (k?'L':'M')+(k*90+15)+' '+y(n)).join(' ');
 return <div className="rent-graph">
  <div className="graph-head"><span><TrendingUp size={19}/> Rent collected</span><small>Sample · CAD</small></div>
  <div className="graph-value" aria-live="polite"><b key={month}>{cad(received)}</b><span>{(100*received/billed).toFixed(1)}% of rent</span></div>
  <div className="graph-chart" role="group" aria-label="Monthly rent collected">
   <svg viewBox="0 0 480 180" aria-hidden="true" preserveAspectRatio="none">
    <defs><linearGradient id="rent-fill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#abf543" stopOpacity=".36"/><stop offset="1" stopColor="#abf543" stopOpacity="0"/></linearGradient></defs>
    {[24,68,112,156].map(v=><path key={v} d={"M0 "+v+"h480"} stroke="#ffffff26" strokeDasharray="3 5"/>)}
    <path d={path+" L465 180H15Z"} fill="url(#rent-fill)"/>
    <path d={path} stroke="#b1f33d" strokeWidth="3" strokeLinejoin="round" fill="none" pathLength="1" className="graph-draw"/>
   </svg>
   {balance.map(([label,n],k)=><button key={label} aria-label={label+" "+cad(n)} aria-pressed={i===k} onFocus={()=>select(k)} onPointerEnter={e=>{if(e.pointerType==='mouse')select(k)}} onClick={()=>select(k)} style={{left:(k*90+15)/4.8+'%'}}>
      <i style={{top:y(n)/1.8+'%'}}/><span>{label}</span>
   </button>)}
  </div>
  <div className="graph-bottom"><span>{month} billed <b>{cad(billed)}</b></span><span>Unpaid <b>{cad(billed-received)}</b></span></div>
 </div>
}

function VendorPass(){
 const [step,set]=useState(0);
 const [status,time,action]=[
   ["Cleared for visit","Scheduled · 9 AM","Check in"],
   ["On site","Arrived · 9 AM","Check out"],
   ["Visit complete","9 AM – 10:30 AM · 1h 30m","Replay visit"]
 ][step];
 return <div className="pass-hanger">
   <div className="pass-card">
     <div className="pass-strip"><i/></div>
     <div className="pass-title"><span>Contractor pass</span><b>0148</b></div>
     <div className="pass-person"><span><HardHat size={34}/></span><div><strong>Alex Chen</strong><small>Forest City Mechanical</small></div></div>
     <div className="pass-tags"><span><BadgeCheck size={16}/> Insurance</span><span><BadgeCheck size={16}/> WSIB</span></div>
     <div className="pass-time" key={step} aria-live="polite"><small>{status}</small><strong>{time}</strong></div>
     <div className="pass-barcode" aria-hidden="true" key={"scan"+step}><i/></div>
     <button onClick={()=>set((step+1)%3)}>{action} {step===2?<RefreshCcw size={16}/>:<ArrowRight size={17}/>}</button>
   </div>
 </div>
}

const trust=[
  ["Hosting","Montréal · ca-central-1","residency",Database],
  ["Isolation","Organization · Building · Unit","isolation",Fingerprint],
  ["Encryption","AES-256 · TLS 1.3","encryption",LockKeyhole],
  ["Audit","Operational activity log","audit",ClipboardCheck]
] as const;
function TrustOrbit(){
  const [active,select]=useState(0);
  const [name,text,id,Icon]=trust[active];
  return <div className="trust-orbit">
    <div className="trust-dial">
      <svg className="trust-rings" viewBox="0 0 400 400" aria-hidden="true">
        {[172,149,122,90].map((r,i)=><circle key={r} cx="200" cy="200" r={r} fill="none" stroke={i===active?"#b6fa57":"#86b8be77"} strokeWidth={i===active?2:1} strokeDasharray={["2 7","52 11","1 6","110 13"][i]}/>)}
        {Array.from({length:60},(_,i)=><path key={i} d={i%5===0?"M200 14v12":"M200 14v4"} transform={"rotate("+i*6+" 200 200)"} stroke="#b5dddf70"/>)}
      </svg>
      <div className="trust-hub" key={name}><ShieldCheck strokeWidth={1.4}/><strong>{name}</strong></div>
      {trust.map(([label,,,Mark],k)=><button key={label} aria-label={label} aria-pressed={k===active} onClick={()=>select(k)}><Mark size={22}/></button>)}
    </div>
    <a href={"#"+id} key={name} className="trust-link"><Icon size={18}/>{text}<ArrowUpRight size={16}/></a>
  </div>
}

const scenes = {
  "vilar-access":[EntryPanel,"Intercom","Delivery options"],
  "ai-triage":[CallTrace,"Sample calls","Triage queue"],
  compliance:[Report,"Inspection","Compliance status"],
  finance:[RentGraph,"Collection chart","View ledger"],
  vendors:[VendorPass,"Contractor pass","Vendor list"],
  security:[TrustOrbit,"Security controls","Hosting details"],
  automations:[FlowMap,"Workflow map","Work order timeline"]
} as const;
export function hasScene(page:string){return Object.hasOwn(scenes,page)}
export function MotionScene({page,children}:{page:string;children?:ReactNode}){
 const [other,toggle]=useState(false);
 const [Visual,back,label]=scenes[page as keyof typeof scenes];
 return <div className={"motion-scene scene-"+page}>
   {page==="automations" ? (
     <div className="automation-views">
       <div aria-hidden={other} inert={other}><Visual/></div>
       {other && children}
     </div>
   ) : other?<div className="model-ui">{children}</div>:<Visual/>}
   {children&&<button className="scene-change" aria-pressed={other} onClick={()=>toggle(!other)}>{other?<X size={15}/>:<Layers size={15}/>}{other?back:label}</button>}
 </div>
}
