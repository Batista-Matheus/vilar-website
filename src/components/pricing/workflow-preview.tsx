"use client";
import {useState} from "react";
import {PhoneCall, MessagesSquare, ReceiptText, CalendarDays, ListChecks, RotateCcw} from "lucide-react";
import s from "./workflow-preview.module.css";

type Step=[string,string,...[string,number][]];
export function WorkflowPreview({fr}:{fr:boolean}) {
 const [choice,choose]=useState(0);
 const [step,go]=useState(0);
 const t=(a:string,b:string)=>fr?b:a;
 const flows:{title:string;plan:string;icon:typeof PhoneCall;steps:Step[]}[]=[
  {title:t("Urgent call","Appel urgent"),plan:"Lya Voice",icon:PhoneCall,steps:[
   [t("Unit 604 · No heat at 9 pm","Logement 604 · Panne de chauffage à 21 h"),t("It’s 14 °C inside. Lya keeps the resident on hold and briefs Alex, the on-call building manager, in private.","Il fait 14 °C. Lya met le résident en attente et informe Alex, le gestionnaire de garde, en privé."),[t("Alex accepts","Alex accepte"),1],[t("No answer","Sans réponse"),2]],
   [t("Alex takes the call","Alex prend l’appel"),t("The resident is connected. The call log identifies Alex as the person handling the emergency.","Le résident est en ligne avec Alex. Le journal indique qui prend en charge l’urgence.")],
   [t("Head Office is next","Relais au siège social"),t("The resident stays on hold. The emergency stays open until someone accepts.","Le résident reste en attente. L’urgence reste ouverte jusqu’à sa prise en charge."),[t("Accept at Head Office","Accepter au siège social"),3]],
   [t("Head Office takes the call","Le siège social prend l’appel"),t("The handoff is recorded. Further alerts stop.","Le transfert est consigné. Les alertes cessent.")]]},
  {title:t("Shared issue","Incident commun"),plan:"Lya Assist",icon:MessagesSquare,steps:[
   [t("Two reports of a broken elevator","Deux signalements de panne d’ascenseur"),t("604 texts the team. 804 emails about the same elevator. Staff can review both reports together.","Le 604 écrit par texto et le 804 par courriel. L’équipe peut examiner les deux signalements ensemble."),[t("Review together","Examiner ensemble"),1]],
   [t("One issue, two private records","Un incident, deux dossiers privés"),t("Staff see both reports. Each resident sees only their own request.","L’équipe voit les deux dossiers. Chaque résident voit seulement sa demande.")]]},
  {title:t("Quote","Devis"),plan:"Lya Pro",icon:ReceiptText,steps:[
   [t("$280 dishwasher repair","Réparation du lave-vaisselle de 280 $"),t("The building limit is $150. Head Office must decide before the visit can be booked.","La limite est de 150 $. Le siège social doit se prononcer avant la réservation."),[t("Approve this job","Approuver ce travail"),1],[t("Request revision","Demander une révision"),2]],
   [t("Approved for Unit 804","Approbation pour le 804"),t("The limit stays at $150. The resident chooses an appointment.","La limite reste à 150 $. Le résident choisit un rendez-vous."),[t("Tuesday at 10","Mardi à 10 h"),3],[t("Wednesday at 2","Mercredi à 14 h"),4]],
   [t("Revision requested","Révision demandée"),t("Booking stays on hold until a new quote is reviewed.","Le rendez-vous reste en attente d’un nouveau devis.")],
   ...[t("Tuesday at 10 am","Mardi à 10 h"),t("Wednesday at 2 pm","Mercredi à 14 h")].map(time=>[time,t("After the visit, Lya asks the resident if the dishwasher drains again.","Après la visite, Lya demande au résident si le lave-vaisselle se vide bien."),[t("Yes","Oui"),5],[t("Still broken","Toujours en panne"),6]] as Step),
   [t("Fix confirmed","Réparation confirmée"),t("Unit 804 confirmed the repair. The case is closed.","Le 804 confirme la réparation. Le dossier est fermé.")],
   [t("Case reopened","Dossier rouvert"),t("The original quote and visit stay on file for the team.","L’équipe conserve le devis et le rendez-vous d’origine.")]]},
  {title:t("Booking","Réservation"),plan:"Lya Pro",icon:CalendarDays,steps:[
   [t("Party room · Saturday at 5 pm","Salle commune · Samedi à 17 h"),t("A resident requests the room. Try booking the same time twice.","Un résident demande la salle. Essayez de réserver deux fois le même créneau."),[t("Request time","Demander ce créneau"),1]],
   [t("Awaiting staff confirmation","En attente de confirmation"),t("The slot is held for the first resident.","Le créneau est réservé au premier résident."),[t("Try a second request","Essayer une autre demande"),2],[t("Confirm","Confirmer"),3]],
   [t("Time unavailable","Créneau indisponible"),t("The second resident sees no personal details. Staff can confirm or release the first request.","Le second résident ne voit aucun renseignement personnel. L’équipe peut confirmer ou libérer le créneau."),[t("Confirm","Confirmer"),3],[t("Release","Libérer"),0]],
   [t("Booking confirmed","Réservation confirmée"),t("The slot stays unavailable until staff release it.","Le créneau reste indisponible jusqu’à sa libération.")]]},
  {title:t("Weekly review","Suivi hebdomadaire"),plan:"Vilar OS",icon:ListChecks,steps:[
   [t("Friday · Open repairs","Vendredi · Travaux en cours"),t("Review priority work before following up with vendors. Two urgent jobs are open and one is closed.","Vérifiez les priorités avant de relancer les fournisseurs. Deux urgences sont ouvertes et une est réglée."),[t("Preview follow-up","Voir le suivi"),1]],
   [t("Two jobs need an update","Deux travaux à suivre"),t("The closed job is excluded. Staff review the list before contacting anyone.","Le dossier fermé est exclu. L’équipe vérifie la liste avant de contacter les fournisseurs.")]]}
 ];
 const flow=flows[choice], [heading,copy,...options]=flow.steps[step];
 return <section className={s.panel} id="workflows" aria-label={t("Interactive examples","Exemples interactifs")}>
  <div><small>{t("INTERACTIVE EXAMPLES","EXEMPLES INTERACTIFS")}</small>
  <h2>{t("Try a decision.","À vous de décider.")}</h2>
  <div className={s.tabs}>{flows.map(({title,icon:Icon},i)=><button key={title} aria-pressed={choice===i} onClick={()=>{choose(i);go(0)}}><Icon size={18}/>{title}</button>)}</div></div>
  <div className={s.card}>
   <div className={s.top}><strong>{flow.plan}</strong><button onClick={()=>go(0)}><RotateCcw size={15}/>{t("Restart","Recommencer")}</button></div>
   <div aria-live="polite"><div key={choice+"-"+step} className={s.scene}><h3>{heading}</h3><p>{copy}</p></div></div>
   <div className={s.actions}>{options.map(([label,to])=><button key={label} onClick={()=>go(to)}>{label}</button>)}
   {!options.length&&<button onClick={()=>{choose((choice+1)%flows.length);go(0)}}>{t("Next example","Exemple suivant")} →</button>}</div>
  </div>
  <p className={s.hint}>{t("Examples use sample records. No messages or calls are sent. Live routing and integrations depend on your building’s setup.","Ces exemples utilisent des données fictives. Aucun appel ni message n’est envoyé. Le transfert et les intégrations dépendent de la configuration de l’immeuble.")}</p>
 </section>;
}
