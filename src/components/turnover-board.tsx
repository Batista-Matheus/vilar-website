"use client";
import {useState, useRef, useEffect, type PointerEvent} from "react";
import {Columns3, GripHorizontal, MousePointer2, RotateCcw, Play, Check, X} from "lucide-react";

const phases = ["Notice given", "Move-out inspection", "Repairs & cleaning", "Ready for move-in"];
const units = [
  {unit:1508, size:"2 bed", floor:15, rent:2840, stage:0},
  {unit:1204, size:"1 bed", floor:12, rent:2370, stage:1},
  {unit:402, size:"Studio", floor:4, rent:1980, stage:2},
  {unit:711, size:"1 bed", floor:7, rent:2320, stage:3},
  {unit:906, size:"2 bed", floor:9, rent:2650, stage:2}
];
const initial = units.map(u=>u.stage);
const example = units.length-1;
type Drag = {index:number; x:number; y:number; moved:boolean; id:number; button:HTMLButtonElement};

export function TurnoverBoard(){
  const root=useRef<HTMLDivElement>(null);
  const drag=useRef<Drag|null>(null);
  const stop=useRef(()=>{});
  const [run,replay]=useState(0);
  const [stages,update]=useState(initial);
  const [over,highlight]=useState(-1);
  const [selected,select]=useState(-1);
  const [message,say]=useState("");
  const [playing,play]=useState(false);
  const amount=units.reduce((sum,u,k)=>sum+(stages[k]===3?0:u.rent),0);
  function move(index:number,phase:number) {
    update(list=>list.map((v,k)=>index===k?phase:v));
    say("Unit "+units[index].unit+" · "+phases[phase]);
    select(-1);
  }
  function reset(){
    stop.current();
    update(initial);
    select(-1);
    say("");
    highlight(-1);
  }
  useEffect(()=>{
    // Measure both slots after layout so the example also works on a two-column phone.
    const el=root.current!;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    if(reduced.matches && run===0)return;
    let timer=0;
    let observer:IntersectionObserver|undefined;
    let stopped=false;
    let motion:Animation|undefined;
    let card:HTMLElement|null=null;
    function cancel(){
      stopped=true;
      observer?.disconnect();
      window.clearTimeout(timer);
      motion?.cancel();
      card?.removeAttribute("data-demo");
      play(false);
      highlight(-1);
    }
    stop.current=cancel;
    function demonstrate(){
      if(stopped)return;
      if(reduced.matches){move(example,3);return;}
      card=el.querySelector<HTMLElement>('[data-unit="906"]');
      const target=el.querySelector<HTMLElement>('[data-unit="711"]');
      if(!card||!target)return;
      const a=card.getBoundingClientRect(),b=target.getBoundingClientRect();
      const dx=b.left-a.left, dy=b.bottom+8-a.top;
      card.dataset.demo="true";
      play(true);
      highlight(3);
      motion=card.animate([
        {transform:"translate(0,0)",offset:0},
        {transform:"translateY(-9px) rotate(-4deg) scale(1.05)",offset:.2},
        {transform:"translate("+dx*.55+"px,"+(dy*.55-28)+"px) rotate(3deg) scale(1.06)",offset:.55},
        {transform:"translate("+dx+"px,"+(dy-8)+"px) rotate(1deg) scale(1.02)",offset:.85},
        {transform:"translate("+dx+"px,"+dy+"px)",offset:1}
      ],{duration:1850,fill:"forwards",easing:"ease-in-out"});
      motion.onfinish=()=>{cancel();move(example,3);};
    }
    if(run>0 || !("IntersectionObserver" in window)){
      timer=window.setTimeout(demonstrate,run===0?950:300);
    }else{
      observer=new IntersectionObserver(([entry])=>{
        if(stopped||motion)return;
        window.clearTimeout(timer);
        if(entry.intersectionRatio>=.6)timer=window.setTimeout(demonstrate,950);
      },{threshold:.6});
      observer.observe(el);
    }
    return ()=>{
      stopped=true;
      observer?.disconnect();
      window.clearTimeout(timer);
      motion?.cancel();
      card?.removeAttribute("data-demo");
    };
  },[run]);

  function targetAt(e:PointerEvent){
    const lanes=root.current!.querySelectorAll<HTMLElement>("[data-lane]");
    return Array.from(lanes).findIndex(lane=>{
      const r=lane.getBoundingClientRect();
      return e.clientX>=r.left-3 && e.clientX<=r.right+3 && e.clientY>=r.top-3 && e.clientY<=r.bottom+3;
    });
  }
  useEffect(()=>{
    if(selected!==-1)root.current?.querySelector<HTMLButtonElement>(".unit-picker button:not(:disabled):not([aria-label])")?.focus({preventScroll:true});
  },[selected]);

  function start(e:PointerEvent<HTMLButtonElement>,index:number){
    if(!e.isPrimary||e.button!==0||drag.current)return;
    stop.current();
    const button=e.currentTarget;
    button.setPointerCapture(e.pointerId);
    drag.current={index,button,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  }
  function slide(e:PointerEvent<HTMLButtonElement>){
    const d=drag.current;
    if(!d||d.id!==e.pointerId)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.moved && Math.hypot(dx,dy)<5)return;
    d.moved=true;
    d.button.dataset.drag="true";
    d.button.style.transform="translate("+dx+"px,"+dy+"px) rotate(-3deg)";
    highlight(targetAt(e));
  }
  function end(e:PointerEvent<HTMLButtonElement>,cancel=false){
    const d=drag.current;
    if(!d||d.id!==e.pointerId)return;
    drag.current=null;
    d.button.removeAttribute("data-drag");
    d.button.style.removeProperty("transform");
    highlight(-1);
    if(cancel)return;
    if(!d.moved){select(selected===d.index?-1:d.index);return;}
    const dest=targetAt(e);
    if(dest>=0)move(d.index,dest);
  }
  return <div id="turnover-board" ref={root} className="unit-board" role="group" aria-label="Interactive turnover board"
    onKeyDown={e=>{if(e.key==="Escape"){stop.current();select(-1)}}}>
    <div className="unit-head">
      <strong><Columns3 size={19}/> Turnovers</strong>
      <button aria-label="Reset turnover board" title="Reset board" onClick={reset}><RotateCcw size={15}/></button>
      <button className="unit-play" onClick={()=>{reset();replay(v=>v+1)}}><Play size={13} fill="currentColor"/> Replay</button>
    </div>
    <div className="unit-total">Monthly rent at risk <strong key={amount}>${amount.toLocaleString("en-CA")}</strong></div>
    <div className="unit-grid">
    {phases.map((phase,i)=><div key={phase} data-lane={i} data-over={over===i} className="unit-lane">
      <div className="unit-title"><i/>{phase}</div>
      {units.map((u,k)=>stages[k]!==i?null:
        <button key={u.unit} className="unit-tile" data-unit={u.unit}
          aria-label={"Move unit "+u.unit+" · "+phase}
          aria-expanded={selected===k}
          onPointerDown={e=>start(e,k)} onPointerMove={slide} onPointerUp={e=>end(e)}
          onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}
          onClick={e=>{if(e.detail===0){stop.current();select(selected===k?-1:k)}}}>
          <span>{i===3?<Check size={15}/>:<GripHorizontal size={15}/>}Unit {u.unit}</span>
          <small>{u.size} · L{u.floor}</small>
          <MousePointer2 className="unit-cursor" aria-hidden="true"/>
        </button>)}
      {!stages.includes(i)&&<div className="unit-empty">Drop here</div>}
    </div>)}
    </div>
    {selected>=0?<div className="unit-picker">
      <div>Move unit {units[selected].unit} to<button onClick={()=>select(-1)} aria-label="Cancel move"><X size={16}/></button></div>
      <div>{phases.map((name,i)=><button key={i} disabled={stages[selected]===i} onClick={()=>move(selected,i)}>{name}</button>)}</div>
    </div>:<div className="unit-note" aria-live="polite">
      {playing?"Moving unit 906 to Ready for move-in…":<>
        {message&&<span>{message}</span>}
        Drag a card or tap it to choose a stage.
      </>}
    </div>}
  </div>
}
