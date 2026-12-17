"use client";
import {useEffect,useRef,useState} from "react";
import "@/components/demo/demo-gate.css";
export default function Stop(){
 const code=useRef("");
 const [state,set]=useState("ready");
 useEffect(()=>{
   if(location.hash){code.current=new URLSearchParams(location.hash.slice(1)).get("stop")||"";history.replaceState(history.state,"",location.pathname)}
 },[]);
 async function stop(){
   set("busy");
   try{
     const r=await fetch("/api/demo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"unsubscribe",code:code.current})});
     set(r.ok?"done":"error");
   }catch{set("error")}
 }
 return <section className="vd-entry"><div className="vd-form vd-frame" style={{maxWidth:610}}>
   <h2>Vilar · Demo emails</h2>
   {state==="done"?<p role="status">Unsubscribed. Vous êtes désabonné.</p>:<>
   <p>Stop demo follow-up emails. Ne plus recevoir de courriels de suivi.</p>
   <button type="button" className="vd-go" disabled={state==="busy"} onClick={stop}>Unsubscribe · Me désabonner</button>
   {state==="error"&&<p role="alert">Please try again or contact support@vilar.ca. Réessayez ou écrivez à support@vilar.ca.</p>}</>}
 </div></section>
}
