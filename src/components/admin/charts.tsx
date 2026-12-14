import { useState } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { dateLabel, plus, stages, colors, type Day, type Lead, type Stage } from "./model";

export function Metric({label,value,hint,icon:Icon,color,action}:{label:string;value:string;hint:string;icon:LucideIcon;color:string;action?:()=>void}) {
  const content=<><span><i style={{color,background:color+"15"}}><Icon size={18}/></i>{label}</span><strong className={value.length>8?"va-money":""}>{value}</strong><small>{hint}</small></>;
  return action?<button className="va-panel va-stat" onClick={action}>{content}</button>:<div className="va-panel va-stat">{content}</div>;
}

export function Traffic({rows,today}:{rows:Day[];today:string}){
  const [days,range]=useState(30);
  const [hover,point]=useState<number|null>(null);
  const data=Array.from({length:days},(_,i)=>{
    const day=plus(today,1-days+i);
    return rows.find(v=>v.day===day)??{day,visits:0,demos:0};
  });
  const max=Math.max(4,...data.flatMap(d=>[d.visits,d.demos]));
  const unit=10**Math.max(0,Math.floor(Math.log10(max))-1);
  const cap=Math.ceil(max/4/unit)*4*unit;
  const x=(i:number)=>i*600/(days-1), y=(n:number)=>160-n*160/cap;
  const keys=["visits","demos"] as const;
  const names=["Website visits","Demo sessions"];
  function line(k:typeof keys[number]){
    return data.map((d,i)=>i?`C${x(i-.54)} ${y(data[i-1][k])} ${x(i-.46)} ${y(d[k])} ${x(i)} ${y(d[k])}`:`M0 ${y(d[k])}`).join(" ");
  }
  const chosen=hover===null?null:data[hover];
  return <div className="va-panel va-traffic">
    <div className="va-flex"><h2>Website activity</h2>
      <label className="va-select"><select aria-label="Activity period" value={days} onChange={e=>{range(+e.target.value);point(null)}}>
        {[7,30,90].map(d=><option key={d} value={d}>Last {d} days</option>)}
      </select><ChevronDown size={15}/></label>
    </div>
    <div className="va-legend">{keys.map((k,i)=><span key={k}><i/>{names[i]} <b>{data.reduce((a,d)=>a+d[k],0).toLocaleString("en-CA")}</b></span>)}</div>
    <div className="va-plot">
      {[0,1,2,3,4].map(n=><div key={n} style={{top:n*25+"%"}} className="va-gridline"><span>{(cap*(4-n)/4).toLocaleString("en-CA",{notation:"compact"})}</span></div>)}
      <svg aria-hidden viewBox="0 0 600 160" preserveAspectRatio="none">
        {keys.map((k,i)=><g key={k} color={i?"#8273de":"#6caa19"}>
          <defs><linearGradient id={k} x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".21"/><stop offset="1" stopColor="currentColor" stopOpacity=".015"/></linearGradient></defs>
          <path d={line(k)+" L600 160 L0 160Z"} fill={"url(#"+k+")"}/>
          <path d={line(k)} stroke="currentColor" strokeWidth="2.4" fill="none" vectorEffect="non-scaling-stroke"/>
        </g>)}
      </svg>
      <input aria-label="Inspect activity by day" aria-valuetext={chosen?dateLabel(chosen.day)+", "+chosen.visits+" visits, "+chosen.demos+" demos":undefined}
        type="range" min="0" max={days-1} value={hover??days-1} onFocus={()=>point(hover??days-1)}
        onChange={e=>point(+e.target.value)} onBlur={()=>point(null)} onPointerLeave={()=>point(null)}
        onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();point(Math.max(0,Math.min(days-1,Math.round((e.clientX-r.x)*(days-1)/r.width))))}}/>
      {chosen&&hover!==null&&<div className="va-marker" style={{left:x(hover)/6+"%"}}><div style={hover>days/2?{right:4}:{left:4}}>{dateLabel(chosen.day)}<b>{chosen.visits} visits</b>{chosen.demos} demos</div></div>}
      {!rows.length&&<span className="va-no-traffic">Waiting for the first visit</span>}
      <div className="va-ticks">{[0,1,2,3,4].map(n=><span key={n}>{dateLabel(data[Math.round((days-1)*n/4)].day)}</span>)}</div>
    </div>
  </div>;
}
export function Pipeline({leads,show}:{leads:Lead[];show:(s:Stage)=>void}){
  const groups=stages.slice(0,4).map(s=>({s,n:leads.filter(l=>l.stage===s).length}));
  const count=groups.reduce((a,g)=>a+g.n,0);

  return <div className="va-panel va-pipeline"><h2>Sales pipeline</h2>
    <div className="va-ringrow"><div className="va-ring">
      <svg viewBox="0 0 120 120" aria-hidden>
        <circle cx="60" cy="60" r="50" stroke="#f0f2f3" strokeWidth="14" fill="none"/>
        {groups.map(({s,n},i)=>{
          const p=n*100/(count||1),start=groups.slice(0,i).reduce((a,g)=>a+g.n,0)*100/(count||1);
          return <circle key={s} cx="60" cy="60" r="50" pathLength="100" transform="rotate(-90 60 60)" strokeWidth="14" stroke={colors[i]} fill="none" strokeDasharray={Math.max(0,p-Math.min(p*.1,1))+" 100"} strokeDashoffset={-start}/>;
        })}
      </svg><div><b>{count}</b>Open leads</div>
    </div>
    <div className="va-ringkeys">{groups.map(({s,n},i)=><button key={s} onClick={()=>show(s)}><i style={{background:colors[i]}}/>{s}<b>{n}</b></button>)}</div></div>
  </div>;
}

