"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Volume2, Square } from "lucide-react";
import { LyaOrb } from "@/components/brand/lya-orb";
import { total, tiers } from "@/lib/rates";
import {useBooking} from "@/components/booking/booking-context";
import Link from "next/link";

type Recognition={lang:string;start():void;abort():void;onresult:(e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void;onend:()=>void;onerror:()=>void};
type SpeechWindow=Window & {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
function reply(q:string){
 const t=q.toLowerCase(), match=t.replace(/,(?=\d{3})/g,"").match(/\b(\d{1,6})\s*(units?|suites?|apartments?|homes?|doors?)\b/);
 if(/enterprise|custom (plan|pricing|quote)/.test(t))return ["Enterprise is priced by quote. Choose the modules, integrations and support you need for your portfolio. You can request individual features without buying Complete.","/pricing#enterprise","Customize Enterprise"];
 if(/licen[cs]|perpetual|self.host/.test(t))return ["Permanent starts at $59.95 per unit ($5,995 minimum). Self-Hosting is $74.95 per unit at launch ($7,495 minimum). With Self-Hosting you run both portals on your own server after year one. No monthly Vilar fee is required.","/pricing/#licence","Review the proposal"];
 if(/pilot|trial|start|free|60 day/.test(t))return ["Try Complete free for 60 days in one building. You choose a workflow and review the results before deciding on a paid agreement.","/pilot","See the timeline"];
 if(match||/pric|cost|how much|plan|intercom|triage|monthly/.test(t)){
 const index= /complete/.test(t)?4:/plus|intercom|triage/.test(t)?3:/professional/.test(t)?2:/essential/.test(t)?1:/core/.test(t)?0:4;
 const plan=tiers[index], units=Number(match?.[1]);
 const amount=units?("For one "+units+"-unit building, "+plan.name+" is CAD $"+total(units,index).toFixed(2)+" per month before tax. "):"";
 return [amount+plan.name+" costs CAD $"+(plan.rate/100).toFixed(2)+" per unit per month, with a CAD $"+plan.min+" building minimum."+(index===3||index===4?" This launch price includes AI Phone Triage and Vilar Access. Confirm voice allowances in your quote.":""),"/pricing","Compare all plans"];
 }
 if(/compare|condo control|rentcafe|building stack/.test(t))return ["Bring one work request to both demos. Follow who receives it, who can see its status and how the resident hears back.","/compare","Open comparison"];
 if(/demo|booking|meeting|walkthrough/.test(t))return ["You can try the sample workspace without signing in or request a walkthrough with our team.","/demo","Try the demo"];
 return ["I can answer common sales questions about plans, pricing, the pilot and licensing. Try asking how much Complete costs for 200 units.","/pricing","Explore pricing"];
}
export function SalesGuide(){
 const [question,set]=useState(""), [answer,show]=useState(reply("pilot")), [asked,ask]=useState("What’s included in the pilot?"),[state,mode]=useState<"idle"|"listening"|"speaking">("idle"), [error,warn]=useState(""),[voice,enable]=useState(false),[read,allow]=useState(false);
 const {openWalkthrough}=useBooking(), mic=useRef<Recognition|null>(null);
 useEffect(()=>{const w=window as SpeechWindow;enable(!!(w.SpeechRecognition||w.webkitSpeechRecognition));allow("speechSynthesis" in window);return ()=>{mic.current?.abort();window.speechSynthesis?.cancel()}},[]);
 function stop(){mic.current?.abort();mic.current=null;window.speechSynthesis?.cancel();mode("idle")}
 function speak(text:string){
  if(!window.speechSynthesis)return;
  const u=new SpeechSynthesisUtterance(text);u.lang="en-CA";u.onend=()=>mode("idle");u.onerror=()=>mode("idle");mode("speaking");window.speechSynthesis.speak(u);
 }
 function send(q:string,audio=false){if(!q.trim())return;stop();warn("");ask(q.trim());set("");const r=reply(q);show(r);if(audio)speak(r[0])}
 function listen(){
  if(state!=="idle"){stop();return}
  const w=window as SpeechWindow, Recognizer=w.SpeechRecognition||w.webkitSpeechRecognition;if(!Recognizer)return;
  const r=new Recognizer();r.lang="en-CA";mic.current=r;warn("");mode("listening");
  r.onresult=e=>{if(mic.current===r)send(e.results[0][0].transcript,true)};
  r.onend=()=>{if(mic.current===r){mode("idle");mic.current=null}};
  r.onerror=()=>{if(mic.current===r){warn("Couldn’t hear you. Check microphone access or type your question.");mode("idle")}};
  try{r.start()}catch{r.onerror()}
 }
 return <section className="growth g-piece g-sales" id="sales-guide"><div className="g-wrap g-grid"><div>
 <span className="g-tag">Ask Lya · Sales guide</span><h2>What would it cost for your building?</h2>
 <p>Try a question about plans, pilot access or licensing. This interactive guide uses preset answers and the Vilar calculator.</p>
 <div className="g-switch">{["Complete for 200 units","Which plan has intercom?","Can we self-host?"].map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}</div></div>
 <div className="g-panel"><div className="g-ask"><LyaOrb size={56} state={state}/><strong>{state==="listening"?"Listening…":asked}</strong></div>
 <p aria-live="polite">{answer[0]}</p>
 <div className="g-links"><Link className="g-text" href={answer[1]}>{answer[2]}</Link><button className="g-text" onClick={openWalkthrough}>Meet the team</button></div>
 <form onSubmit={e=>{e.preventDefault();send(question)}}><input aria-label="Ask a sales question" maxLength={200} placeholder="Ask about a plan…" value={question} onChange={e=>set(e.target.value)}/><button className="g-fill">Ask</button></form>
 <div className="g-links">{voice&&state!=="speaking"&&<button onClick={listen}><Mic size={16}/>{state==="listening"?"Stop":"Ask by voice"}</button>}{read&&state!=="listening"&&<button onClick={()=>state==="speaking"?stop():speak(answer[0])}>{state==="speaking"?<Square size={15}/>:<Volume2 size={17}/>}{state==="speaking"?"Stop":"Listen"}</button>}</div>
 <small role="status">{error||(voice?"Your browser may send speech to its recognition service. Keep personal details out of questions.":"Type a question or choose a sample. Voice input is unavailable in this browser.")}</small></div></div></section>
}
