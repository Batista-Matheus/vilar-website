"use client";
import {useEffect,useState,useRef,type FormEvent} from "react";
import {ArrowUpRight,MailCheck} from "lucide-react";
import {LyaOrb} from "@/components/brand/lya-orb";
import {consent} from "@/lib/demo-copy";
import "./demo-gate.css";

async function post(body:object){
  const res=await fetch("/api/demo",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(18000)});
  if(!res.ok)throw new Error(String(res.status));
  return res.json();
}
function enter(data:{desk:string;analytics:boolean},lang:string){
  if(!/^[a-f0-9]{64}$/.test(data.desk))throw new Error();
  try{localStorage.setItem("vilar-demo-stats",data.analytics?"1":"0")}catch{}
  // Submit the isolated demo credential in the body so it never appears in URLs or referrers.
  const form=document.createElement("form"),ticket=document.createElement("input");
  form.method="post";form.action="https://demo.vilar.ca/_demo/open";
  ticket.type="hidden";ticket.name="ticket";ticket.value=data.desk;
  const locale=document.createElement("input");locale.type="hidden";locale.name="lang";locale.value=lang;
  form.append(ticket,locale);document.body.append(form);form.submit();form.remove();
}
type Step="request"|"confirm"|"sent"|"resume";
export function DemoPage({fr=false,preview=false}:{fr?:boolean;preview?:boolean}){
  const t=(en:string,frText:string)=>fr?frText:en;
  const [step,set]=useState<Step>("request"),[error,fail]=useState(""),[busy,wait]=useState(false);
  const [address,setAddress]=useState(""),[privateMode,protect]=useState(true),[until,expires]=useState("");
  const code=useRef(""),changed=useRef(false);
  useEffect(()=>{
    let active=true;
    const hash=new URLSearchParams(location.hash.slice(1));
    const key=hash.get("access");
    if(key!==null){code.current=key;history.replaceState(history.state,"",location.pathname+location.search)}
    protect(navigator.doNotTrack==="1"||!!(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl);
    if(code.current){
      set("confirm");
      fetch("/api/demo",{cache:"no-store"}).then(r=>r.json()).then(r=>{if(active&&r.address)setAddress(r.address)}).catch(()=>{});
    }else if(!preview)post({op:"check"}).then(d=>{if(active&&!changed.current&&d.expires){expires(d.expires);set("resume")}}).catch(()=>{});
    return ()=>{active=false};
  },[preview]);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(busy)return;
    wait(true);fail("");changed.current=true;
    const form=new FormData(e.currentTarget),lang=fr?"fr":"en";
    if(form.get("plan")==="Lya Voice" && Number(form.get("units"))>80){
      wait(false);fail(t("Voice covers up to 80 units per building. Choose Assist or select Undecided.","Voice couvre jusqu’à 80 logements par immeuble. Choisissez Assist ou À déterminer."));return;
    }
    try{
      if(preview){
        if(step==="request"){
          try{sessionStorage.setItem("vilar-review-request",JSON.stringify({units:Number(form.get("units")),plan:String(form.get("plan")||""),company:String(form.get("company"))}))}catch{}
          set("confirm");
        }else{
          try{
            const draft=JSON.parse(sessionStorage.getItem("vilar-review-request")||"{}");
            sessionStorage.setItem("vilar-review-verified",JSON.stringify({...draft,verified:new Date().toISOString(),analytics:form.has("stats"),mail:form.has("mail")}));
          }catch{}
          set("sent");
        }
        return;
      }
      if(step==="request"){
        await post({...Object.fromEntries(form),op:"request",lang});set("sent");
      }else if(step==="confirm"){
        enter(await post({op:"verify",code:code.current,mail:!!address&&form.has("mail"),stats:!privateMode&&form.has("stats"),lang}),lang);
      }else if(step==="resume")enter(await post({op:"launch"}),lang);
    }catch(err){
      const status=err instanceof Error?err.message:"";
      if(status==="401"||(step==="confirm"&&status==="400")){
        set("request");fail(t("That link or session has expired. Request a new link below.","Ce lien ou cet accès a expiré. Demandez un nouveau lien."));
      }else fail(status==="400"?t("Check your contact details and unit count.","Vérifiez vos coordonnées et le nombre de logements."):t("Demo access is temporarily unavailable. Please try again or contact support@vilar.ca.","Accès temporairement indisponible. Réessayez ou écrivez à support@vilar.ca."));
    }finally{wait(false)}
  }
  const field=(name:string,label:string,auto:string,max:number,type="text",required=true)=><label>{label}<input name={name} type={type} defaultValue={preview?({name:"Alex Smith",company:"Alder House Demo",email:"alex@example.invalid"} as Record<string,string>)[name]:undefined} required={required} autoComplete={auto} maxLength={max} pattern={type==="tel"?"[0-9 ()+.#xX\\-]{6,40}":undefined}/></label>;
  return <section className="vd-entry" lang={fr?"fr-CA":"en-CA"}>
    <div className="vd-frame">
      <div className="vd-story">
        <div className="vd-eyebrow"><i/>Vilar OS · {t("Interactive demo","Démo interactive")}</div>
        <h1>{t("Run a building with ","Gérez un immeuble avec ")}<em>Lya.</em></h1>
        <p>{t("Take a guided tour with Lya in English or French. Follow a repair from the resident’s first message to your decision and the final check.","Suivez la visite guidée de Lya en français ou en anglais. Découvrez une réparation, du premier message à la vérification finale.")}</p>
        <div className="vd-sample"><LyaOrb size={48} decorative/><div><b>{t("Alderwynn Place · Sample data","Alderwynn Place · Données fictives")}</b><span>{t("4 perspectives · 7 days of access","4 points de vue · 7 jours d’accès")}</span></div></div>
      </div>
      <form className="vd-form" key={step} onSubmit={submit} onChange={()=>{changed.current=true}}>
        {step==="request"&&<>
          {preview&&<small>{t("Preview · Use fictional details. Only the company, unit count, plan and choices stay in this tab. No email is sent.","Aperçu · Utilisez des données fictives. Seuls l’entreprise, le nombre de logements, le forfait et les préférences restent dans cet onglet. Aucun envoi.")}</small>}
          <h2>{t("Get your demo link","Recevez votre lien")}</h2>
          <p>{t("Use your work email. No password or credit card required.","Utilisez votre courriel professionnel. Aucun mot de passe ni carte de crédit requis.")}</p>
          <div className="vd-fields">
            {field("name",t("Full name","Nom complet"),"name",120)}
            {field("email",t("Work email","Courriel professionnel"),"email",254,"email")}
            {field("company",t("Company","Entreprise"),"organization",160)}
            <label>{t("Units in one building","Logements par immeuble")}<input required name="units" min={1} max={1000000} step={1} type="number" inputMode="numeric" placeholder="150" defaultValue={preview?200:undefined}/></label>
            <input hidden tabIndex={-1} name="fax" autoComplete="off"/>
          </div>
          <details><summary>{t("Role, phone and plan (optional)","Poste, téléphone et forfait (facultatifs)")}</summary>
            <div className="vd-fields">{field("title",t("Job title","Poste"),"organization-title",90,"text",false)}
            {field("phone",t("Phone","Téléphone"),"tel",40,"tel",false)}
            <label>{t("Plan of interest","Forfait envisagé")}<select name="plan"><option value="">{t("Undecided","À déterminer")}</option><option>Lya Voice</option><option>Lya Assist</option><option>Lya Pro</option><option>Vilar OS</option></select></label></div>
          </details>
          <small>{t("We send a one-time access link and register your confirmed details in Vilar’s CRM. Optional preferences come next.","Nous envoyons un lien à usage unique et enregistrons vos coordonnées confirmées dans le CRM de Vilar. Vos préférences suivront.")}</small>
        </>}
        {step==="sent"&&preview&&<>
          <h2>{t("Demo ready","Démo prête")}</h2>
          <p>{t("This preview uses sample data and simulates email verification. Open the demo, then use the Demo menu to review the lead.","Cette simulation utilise des données fictives. Ouvrez la démo, puis le menu Demo pour voir la fiche.")}</p>
          <a className="vd-go" style={{width:"100%",textDecoration:"none"}} href={"https://vilar-os-git-feat-lya-guided-demo-batista-matheus.vercel.app/?design=1"+(fr?"&lang=fr":"")}>{t("Open Vilar OS","Ouvrir Vilar OS")} <ArrowUpRight size={19}/></a>
          <a href="/admin#demos">{t("View demo leads","Voir les fiches de démo")} →</a>
        </>}
        {step==="sent"&&!preview&&<><MailCheck size={38}/><h2>{t("Check your inbox","Vérifiez vos courriels")}</h2><p>{t("Open the link within 30 minutes. Your seven days start when you confirm. If you don’t see it, check spam or request another link after 90 seconds.","Ouvrez le lien dans les 30 minutes. Les sept jours commencent à la confirmation. Vérifiez vos indésirables ou réessayez après 90 secondes.")}</p></>}
        {step==="confirm"&&<>
          <h2>{t("Confirm your access","Confirmez votre accès")}</h2>
          <p>{t("Explore Vilar OS in English using sample data only. All preferences are optional.","Explorez Vilar OS en anglais avec des données fictives uniquement. Toutes les préférences sont facultatives.")}</p>
          {!privateMode&&<label className="vd-choice"><input type="checkbox" name="stats"/>{t("Link my demo sessions, active time, roles, tools, pricing visits, guided tour progress, choices, saved topics and pilot clicks to my contact record. I can turn this off in the demo.","Associer mes sessions, mon temps actif, mes rôles, mes outils, mes visites des tarifs, ma progression dans la visite guidée, mes choix, mes sujets enregistrés et mes clics vers le projet pilote à ma fiche. Je peux arrêter ce suivi dans la démo.")}</label>}
          {preview&&<label className="vd-choice"><input type="checkbox" name="mail"/>{t("Simulate permission for a single follow-up after seven days. No email will be sent.","Simuler le consentement à un suivi après sept jours. Aucun courriel ne sera envoyé.")}</label>}
          {address&&!preview&&<><label className="vd-choice"><input type="checkbox" name="mail"/>{consent(fr)}</label><small>Vilar Technologies Inc. · {address} · support@vilar.ca</small></>}
        </>}
        {step==="resume"&&<><h2>{t("Welcome back","Bon retour")}</h2><p>{t("Access ends on ","Accès jusqu’au ")}{new Date(until).toLocaleString(fr?"fr-CA":"en-CA")}.</p></>}
        {error&&<p role="alert">{error}</p>}
        {step!=="sent"&&<button className="vd-go" disabled={busy} type="submit">{busy?t("Please wait…","Un instant…"):preview?(step==="request"?t("Simulate email link","Simuler le lien"):t("Confirm test access","Confirmer le test")):step==="request"?t("Email my access link","Envoyer mon lien"):step==="confirm"?t("Confirm & open demo","Confirmer et ouvrir"):t("Resume demo","Reprendre la démo")}<ArrowUpRight size={19}/></button>}
        {step!=="request"&&<button type="button" className="vd-back" disabled={busy} onClick={async()=>{if(step==="resume"){try{await post({op:"logout"})}catch{fail(t("Could not sign out.","Déconnexion impossible."));return}}code.current="";fail("");set("request")}}>{step==="resume"?t("Sign out everywhere","Déconnexion de tous les appareils"):t("Request another link","Demander un autre lien")}</button>}
        <a href={fr?"/fr/privacy":"/privacy"}>{t("Privacy policy","Politique de confidentialité")}</a>
      </form>
    </div></section>;
}
