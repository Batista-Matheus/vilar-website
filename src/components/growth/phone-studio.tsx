"use client";
import {useEffect,useState} from "react";
import {Check,Clock3,Headphones,Moon,PhoneCall,PhoneForwarded,PhoneIncoming,RotateCcw,Sun} from "lucide-react";
import {LyaOrb} from "@/components/brand/lya-orb";
import { ModelDiorama, towerPins } from "@/components/shared/model-diorama";
import s from "./phone-studio.module.css";

const choices=[
 {icon:Headphones,en:"Lya First",fr:"Lya d’abord",body:"Keep your office number. Lya answers first, asks what happened and privately briefs the right person.",bodyFr:"Gardez votre numéro. Lya prend l’appel, cerne la demande et en informe la bonne personne en privé."},
 {icon:PhoneForwarded,en:"Overflow",fr:"En cas de débordement",body:"Your team gets the first ring. If no one takes the call within 15 seconds in this example, Lya steps in.",bodyFr:"Votre équipe répond en premier. Dans cet exemple, Lya prend le relais après 15 secondes sans réponse."},
 {icon:Clock3,en:"After Hours",fr:"Hors des heures",body:"The office handles calls during your schedule. Lya covers evenings, weekends and the closures you set.",bodyFr:"Le bureau répond pendant les heures d’ouverture. Lya prend le relais le soir, la fin de semaine et les jours de fermeture."},
 {icon:PhoneIncoming,en:"Dedicated Line",fr:"Ligne dédiée",body:"Give residents a direct number for Lya. The office keeps its existing line and calls.",bodyFr:"Donnez aux locataires un numéro direct pour joindre Lya. Le bureau conserve sa ligne et ses appels."}
];

// The tower marks fixed locations. The person answering can change during a handoff.
const towerRoles = {
  en: ["Resident", "Head office", "Building manager"],
  fr: ["Locataire", "Siège social", "Gestionnaire"],
} as const;

function RoutingTower({ fr, desk, connected, callback, direct, inspect, setInspect }: {
  fr: boolean;
  desk: boolean;
  connected: boolean;
  callback: boolean;
  direct: boolean;
  inspect: number | null;
  setInspect: (index: number | null) => void;
}) {
  const labels = towerRoles[fr ? "fr" : "en"];
  const target = desk ? 1 : 2;
  const active = inspect ?? (connected ? 0 : target);
  const destination = active === 0 ? target : active;
  const [x1, y1] = towerPins[0], [x2, y2] = towerPins[destination];
  const route = destination === 1
    ? `M${x1} ${y1} C 81 52, 82 23, ${x2} ${y2}`
    : `M${x1} ${y1} C 24 43, 19 63, ${x2} ${y2}`;
  const line = direct ? (fr ? "Ligne dédiée" : "Direct line") : (fr ? "Ligne du bureau" : "Office line");
  return (
    <div className={s.scene} role="group" aria-label={fr ? "Trajet de l’appel" : "Call route"}>
      <ModelDiorama model="tower" labels={labels} active={active}
        onSelect={i => setInspect(i === inspect ? null : i)}>
        <svg className={s.signal} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={route} />
          {!callback && !connected && destination === target && <path d={route} pathLength="1" className={s.pulse} />}
        </svg>
      </ModelDiorama>
      <div className={s.pin} aria-live="polite">
        <span/>{inspect === null ? line : labels[inspect]}
      </div>
    </div>
  );
}

export function PhoneStudio({fr=false}:{fr?:boolean}){
 const [mode,select]=useState(0),[night,after]=useState(false),[step,setStep]=useState(0);
 const [inspect,setInspect]=useState<number|null>(null);
 function go(next:number){setInspect(null);setStep(next)}
 const t=(en:string,french:string)=>fr?french:en;
 const choice=choices[mode]!;
 // The voice demo above this section measures itself after the first render.
 // Keep deep links aligned until that measurement settles or the visitor moves.
 useEffect(()=>{
   const el=document.getElementById("phone-routing");
   if(!el||location.hash!=="#phone-routing")return;
   const align=()=>{if(location.hash==="#phone-routing")el.scrollIntoView({block:"start",behavior:"instant"})};
   const observer=new ResizeObserver(align);
   const voice=document.getElementById("voice");
   if(voice)observer.observe(voice);
   const frame=requestAnimationFrame(align);
   const stop=()=>{
     cancelAnimationFrame(frame);observer.disconnect();
     for(const type of events)window.removeEventListener(type,stop);
   };
   const events=["wheel","pointerdown","touchstart","keydown"];
   for(const type of events)window.addEventListener(type,stop,{passive:true});
   const timer=window.setTimeout(stop,3800);
   return ()=>{stop();window.clearTimeout(timer)};
 },[]);
 const desk=mode===1||mode===2&&!night;
 const deskOnly=mode===2&&!night;
 const [,headOffice,manager]=towerRoles[fr?"fr":"en"];
 const onCall=t("On-call staff","Équipe de garde"),backup=t("Backup manager","Gestionnaire de relève");
 const roles=night?[onCall,manager,backup]:[manager,backup,onCall];
 const people=desk?[headOffice,...(deskOnly?[]:roles)]:roles;
 const accepted=step<0,index=accepted?-step-1:step,ended=accepted||index===people.length,atDesk=desk&&index===0;
 const person=people[index];
 const intro=t("A resident in Unit 604 needs a repair.","Un locataire du 604 demande une réparation.");
 const info=accepted?t("The resident is now speaking with the person who accepted the call.","Le locataire parle maintenant à la personne qui a accepté l’appel."):
   ended?t("No one accepted. The manager sees a request to call back.","Personne n’a accepté. Le gestionnaire voit une demande de rappel."):
   atDesk?t("Head office rings first. Take the call or let it ring out.","Le téléphone du siège social sonne. Répondez ou laissez sonner."):
   t("“Unit 604 needs a repair. Press 1 to take the call or 2 to pass it on.”","« Le logement 604 a besoin d’une réparation. Faites le 1 pour accepter ou le 2 pour passer au suivant. »");
 return <section className={s.studio} id="phone-routing" aria-label={t("Phone routing","Acheminement des appels")}>
  <div className={s.wrap}>
   <div className={s.setup}>
    <span className={s.kicker}><PhoneCall size={16}/> {t("Lya · Phone & routing","Lya · Appels")}</span>
    <h2>{t("Who answers your building’s calls?","Qui répond aux appels de votre immeuble?")}</h2>
    <p>{t("Set the rules for each building. Try a routine repair call and see how a private handoff works.","Choisissez les règles de chaque immeuble. Simulez un appel d’entretien et testez un transfert en privé.")}</p>
    <div className={s.choices} role="group" aria-label={t("Answering mode","Mode de réponse")}>
     {choices.map(({icon:Icon,en,fr:label},i)=><button type="button" key={en} onClick={()=>{select(i);go(0)}} aria-pressed={mode===i}><Icon size={19}/>{t(en,label)}</button>)}
    </div>
    <p className={s.explain} aria-live="polite">{fr?choice.bodyFr:choice.body}</p>
    <small>{t("Requires a verified line. Office forwarding depends on your carrier. Urgent building issues go to on-call staff first when Lya answers.","Une ligne vérifiée est requise. Le renvoi dépend de votre fournisseur. Lya dirige les urgences de l’immeuble vers l’équipe de garde en priorité.")}</small>
   </div>
   <div className={s.stage} data-night={night}>
    <div className={s.top}>
     <span>{t("Simulation","Simulation")}</span>
     <div role="group" aria-label={t("Time of call","Heure de l’appel")}>
      {[false,true].map(n=><button type="button" key={String(n)} aria-pressed={night===n} onClick={()=>{after(n);go(0)}}>{n?<Moon size={15}/>:<Sun size={15}/>}{n?t("9 pm","21 h"):t("10 am","10 h")}</button>)}
     </div>
    </div>
    <RoutingTower fr={fr} desk={atDesk} connected={accepted} inspect={inspect} setInspect={setInspect}
      callback={ended && !accepted} direct={mode===3} />
    <div className={s.actor}>
     <div className={s.id}>{ended?<Check size={22}/>:atDesk?<PhoneIncoming size={19}/>:<LyaOrb size={39} state="speaking"/>}
      <div><b>{accepted?t("Connected","En ligne"):ended?t("Callback requested","Rappel demandé"):person}</b>
       <small>{ended?person||intro:atDesk?intro:t("Private briefing · Caller on hold","Message privé · Appel en attente")}</small></div>
     </div>
     <div role="status" className={s.copy}>{info}</div>
     <div className={s.actions}>{ended?<button type="button" onClick={()=>go(0)}><RotateCcw size={15}/>{t("Try again","Recommencer")}</button>:<>
      <button type="button" onClick={()=>go(-step-1)}>{atDesk?t("Answer","Répondre"):t("1 · Accept","1 · Accepter")}</button>
      <button type="button" onClick={()=>go(step+1)}>{atDesk?t("No answer","Sans réponse"):t("2 · Pass","2 · Transférer")}</button>
     </>}</div>
    </div>
   </div>
  </div>
 </section>
}
