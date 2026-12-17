"use client";
import {enterpriseNotes,enterpriseOptions} from "@/lib/enterprise";
import {useFrench} from "../layout/language";
import {useState,useEffect,useRef} from "react";
import {useBooking} from "./booking-context";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {CheckCircle2} from "lucide-react";

const labels = {
 pilot:["Request your 30-day pilot","Try Lya with Vilar OS free in one building. We’ll contact you to plan activation.","Request pilot access"],
 walkthrough:["Schedule a walkthrough","Choose a preferred time for a 30-minute call. Our team will confirm availability by email.","Request this time"],
 quote:["Request a quote","Select the modules and services you need. You can also describe your priorities below.","Request a custom quote"],
 licence:["Request a licence review","We’ll review hosting, optional services and the payment schedule with you.","Request a review"],
 fr:["Demander un essai de 30 jours","Essayez Lya avec Vilar OS gratuitement dans un immeuble. Nous vous contacterons pour organiser le démarrage.","Demander un essai"]
};
const showcase=process.env.NEXT_PUBLIC_SHOWCASE==="1";
function dateOptions(fr:boolean){
 const label=new Intl.DateTimeFormat("en-CA",{weekday:"short",month:"short",day:"numeric",timeZone:"America/Toronto"});
 const iso=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Toronto"});
 const days=[];
 for(let n=1;days.length<10;n++){
  const date=new Date(Date.now()+n*86400000),text=label.format(date);
  if(!/^(Sat|Sun)/.test(text)&&!["12-25","01-01"].includes(iso.format(date).slice(5)))days.push({id:iso.format(date),text:fr?date.toLocaleDateString("fr-CA",{weekday:"short",month:"short",day:"numeric",timeZone:"America/Toronto"}):text});
 }
 return days;
}
export function BookingModal(){
 const {intent,open,setOpen}=useBooking();
 const [quote,save]=useState<{units:number;notes:string}>(), [draft,setDraft]=useState(""), [ok,done]=useState(false),[busy,wait]=useState(false),[error,warn]=useState("");
 const [day,time]=useState(""),[slot,pick]=useState(""),[days,setDays]=useState<ReturnType<typeof dateOptions>>([]);
 const key=useRef(""),previous=useRef(""),session=useRef(0);
 const fr=useFrench()||intent==="fr",meet=intent==="walkthrough";
 const [title,desc,submit]=!fr?labels[intent]:meet?["Planifier une visite guidée","Choisissez un créneau de 30 minutes. Nous confirmerons la disponibilité par courriel.","Demander ce créneau"]:intent==="licence"?["Demander une proposition","Nous vérifierons l’hébergement, les services et le calendrier de paiement avec vous.","Envoyer la demande"]:intent==="quote"?["Demander un devis","Choisissez les modules et services souhaités. Vous pouvez aussi décrire vos priorités ci-dessous.","Demander un devis sur mesure"]:labels.fr;
 useEffect(()=>{const fill=(e:Event)=>save((e as CustomEvent).detail);window.addEventListener("vilarQuote",fill);return ()=>window.removeEventListener("vilarQuote",fill)},[]);
 useEffect(()=>{if(open&&meet)setDays(dateOptions(fr))},[open,meet,fr]);
 function toggle(value:boolean){
  if(!value){session.current++;time("");pick("");warn("");setDraft("");done(false);wait(false);save(undefined);if(ok){key.current="";previous.current=""}}
  setOpen(value);
 }
 async function send(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy)return;
  const form=new FormData(event.currentTarget);
  if(intent==="quote"){
   form.set("notes",enterpriseNotes(form,fr));
   form.delete("buildings");
   enterpriseOptions.forEach((_,i)=>form.delete("option-"+i));
  }
  const data=Object.fromEntries(form);
  const preferred=meet?day+" "+slot+" America/Toronto":"";
  const request={...data,intent,preferred};
  if(showcase){
   setDraft([title,preferred,data.name,data.company,data.email,(fr?"Logements":"Units")+" • "+data.units,data.notes].filter(Boolean).join("\n"));return;
  }
  const current=session.current;wait(true);warn("");
  try{
   const signature=JSON.stringify(request);
   if(previous.current!==signature||!key.current){key.current=crypto.randomUUID();previous.current=signature}
   const res=await fetch("/api/pilot-request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...request,submission:key.current})});
   if(!res.ok||!(await res.json()).ok)throw Error();
   if(current===session.current)done(true);
  }catch{if(current===session.current)warn(fr?"Vérifiez vos renseignements et réessayez ou écrivez à":"Check your details and try again, or contact")}
  finally{if(current===session.current)wait(false)}
 }
 return <Dialog open={open} onOpenChange={toggle}><DialogContent lang={fr?"fr-CA":"en"} className="v-booking max-h-[92dvh] overflow-y-auto sm:max-w-lg" showCloseButton>
 {draft?<><DialogHeader><DialogTitle>{fr?"Vérifiez votre courriel":"Review your email"}</DialogTitle><DialogDescription>{fr?"Aucun message envoyé. Envoyez le brouillon à support@vilar.ca.":"Preview only. Send the draft in your email app. Nothing has been sent or reserved."}</DialogDescription></DialogHeader>
 <textarea rows={7} aria-label={fr?"Courriel":"Email"} value={draft} onChange={e=>setDraft(e.target.value)}/>
 <a className="v-btn" href={"mailto:support@vilar.ca?subject="+encodeURIComponent(title)+"&body="+encodeURIComponent(draft)}>{fr?"Ouvrir la messagerie":"Open email app"}</a></>:ok?<><CheckCircle2 size={38}/><DialogHeader><DialogTitle>{fr?"Demande reçue":"Request received"}</DialogTitle><DialogDescription>{fr?(meet?"Nous vérifierons votre disponibilité. Le rendez-vous reste à confirmer par courriel.":"Notre équipe vous contactera par courriel."):meet?"We’ll check your preferred time and email you. The meeting is not confirmed yet.":"Our team will follow up by email with the next steps."}</DialogDescription></DialogHeader><Button onClick={()=>toggle(false)}>{fr?"Fermer":"Close"}</Button></>:<>
 <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{desc}</DialogDescription></DialogHeader>
 <form className="g-form" onSubmit={send}>
 {meet&&<fieldset><legend>{fr?"Jour souhaité · Heure de l’Est":"Preferred day · Eastern time"}</legend><div className="g-days">{days.map(d=><button key={d.id} type="button" aria-pressed={d.id===day} onClick={()=>time(d.id)}>{d.text}</button>)}</div>
 <div className="g-hours">{["09:30","11:00","13:30","15:00","16:00"].map(v=><button type="button" key={v} aria-pressed={slot===v} onClick={()=>pick(v)}>{v}</button>)}</div></fieldset>}
 <div className="g-fields">
 <label>{fr?"Nom complet":"Full name"}<input name="name" autoComplete="name" maxLength={120} required/></label>
 <label>{fr?"Courriel professionnel":"Work email"}<input name="email" autoComplete="email" type="email" maxLength={254} required/></label>
 <label>{fr?"Entreprise":"Company"}<input name="company" autoComplete="organization" maxLength={160} required/></label>
 <label>{intent==="quote"?(fr?"Total des logements":"Total units"):(fr?"Nombre de logements":"Number of units")}<input name="units" type="number" min={1} max={1000000} defaultValue={quote?.units} required/></label></div>
 {intent==="quote"&&<>
  <label>{fr?"Nombre d’immeubles (facultatif)":"Number of buildings (optional)"}<input type="number" name="buildings" min={1} max={1000000}/></label>
  <fieldset><legend>{fr?"Modules et services (facultatif)":"Modules and services (optional)"}</legend>
   <div className="enterprise-options">
    {enterpriseOptions.map(([en,french],i)=><label key={en}><input type="checkbox" name={"option-"+i}/>{fr?french:en}</label>)}
   </div>
  </fieldset>
 </>}
 <label>{fr?"Précisions (facultatif)":"What would you like to explore? (optional)"}<textarea name="notes" rows={2} maxLength={intent==="quote"?1300:1750} defaultValue={quote?.notes}/></label>
 <div className="sr-only" aria-hidden="true"><input tabIndex={-1} name="website" autoComplete="off"/></div>
 <small>{fr?"Utilisez uniquement vos coordonnées professionnelles.":"Use business contact details only. Leave out resident information."} <a href={fr?"/fr/privacy":"/privacy"} className="underline" target="_blank" rel="noopener">{fr?"Confidentialité":"Privacy"}</a></small>
 {error&&<p role="alert">{error} <a href="mailto:support@vilar.ca">support@vilar.ca</a>.</p>}
 <Button type="submit" disabled={busy||(meet&&(!day||!slot))}>{busy?"…":showcase?fr?"Préparer le courriel":"Prepare email":submit}</Button>
 </form></>}
 </DialogContent></Dialog>
}
