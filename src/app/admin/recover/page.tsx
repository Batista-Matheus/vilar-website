"use client";
import { useState } from "react";
import "../admin.css";
export default function Recover(){
  const [mode,set]=useState("initial");
  return <main className="va va-gate"><div><span className="va-logo"><span/>Account</span>
    <h1>Reset your password</h1>
    {mode==="done"?<p className="join-copy" role="status">If the email belongs to an eligible account, check your inbox. Allow five minutes before trying again.</p>:
      <form onSubmit={async e=>{
        e.preventDefault();const email=new FormData(e.currentTarget).get("email");
        set("busy");
        try{
          const res=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"recover",email})});
          set(res.ok?"done":"failed");
        }catch{set("failed")}
      }}>
        <label>Account email<input type="email" name="email" required autoComplete="email"/></label>
        {mode==="failed"&&<p role="alert">Unable to connect. Try again.</p>}
        <button className="va-btn primary" disabled={mode==="busy"||process.env.NEXT_PUBLIC_SHOWCASE==="1"}>{process.env.NEXT_PUBLIC_SHOWCASE==="1"?"Unavailable in preview":"Send reset link"}</button>
      </form>}
    <p className="join-copy"><a href="/admin">Vilar Admin</a> · <a href="https://app.vilar.ca/">Vilar OS</a></p>
  </div></main>
}
