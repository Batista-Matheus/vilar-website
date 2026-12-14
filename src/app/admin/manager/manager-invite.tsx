"use client";
import { useEffect, useState, type FormEvent } from "react";
export function ManagerInvite({preview}:{preview:boolean}){
  const [token,setToken]=useState<string|null>(null),[error,warn]=useState("");
  const [busy,wait]=useState(false),[done,finish]=useState(false);
  useEffect(()=>{
    const init=setTimeout(()=>{
      const secret=location.hash.match(/^#join=([a-f0-9]{64})$/)?.[1]||"";
      history.replaceState(null,"",location.pathname);
      setToken(preview?"":secret);
    },0);
    return ()=>clearTimeout(init);
  },[preview]);
  async function activate(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!token||busy)return;
    const form=new FormData(e.currentTarget),password=String(form.get("password"));
    if(password!==form.get("repeat")||new TextEncoder().encode(password).length>72){warn("Passwords must match and fit within 72 bytes.");return}
    wait(true);warn("");
    try{
      const res=await fetch("/api/admin",{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action:"accept-manager",token,password})});
      const data=await res.json();
      if(!res.ok||!data.ok)throw Error(data.error||"Unable to activate.");
      finish(true);setToken("");
    }catch(e){warn(e instanceof Error?e.message:"Unable to activate. Please retry.")}
    finally{wait(false)}
  }
  return <main className="va va-gate"><div>
    <span className="va-logo"><span/>Manager OS</span>
    <h1>{done?"Account ready":token?"Join your building":"Manager access"}</h1>
    {token===null?<p>Opening invitation…</p>:done||!token?<>
      <p className="join-copy">{done?"Sign in with the email that received your invitation and the password you just set.":"Open your personal invitation to create an account. Already set up?"}</p>
      <a className="va-btn primary" href="https://app.vilar.ca/">Sign in to Vilar OS →</a></>:<>
      <p className="join-copy">Set your password to access your building in Vilar OS.</p>
      <form onSubmit={activate}>
        <label>New password · 12 characters minimum<input type="password" required minLength={12} name="password" autoComplete="new-password"/></label>
        <label>Confirm password<input type="password" required minLength={12} name="repeat" autoComplete="new-password"/></label>
        {error&&<p role="alert">{error}</p>}
        <button className="va-btn primary" disabled={busy}>{busy?"Setting up…":"Activate manager account"}</button>
      </form></>}
  </div></main>
}

