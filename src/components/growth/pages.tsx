"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, Check, Printer, CircleCheck, ClipboardCheck, DoorOpen, Wrench } from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import { EnterpriseButton } from "../pricing/enterprise";
import { tiers, total, enterprise } from "@/lib/rates";
import { SalesGuide } from "./sales-guide";

function Hero({label,title,body,children,actions}:{label:string;title:string;body:string;children:ReactNode;actions:ReactNode}){
 return <section className="g-hero"><div className="g-wrap g-grid"><div><span className="g-tag">{label}</span><h1>{title}</h1><p>{body}</p><div className="g-acts">{actions}</div></div>{children}</div></section>
}
function Start({fr=false}:{fr?:boolean}){
 const { openBooking, openWalkthrough }=useBooking();
 return <div className="g-acts"><button className="g-fill" onClick={()=>openBooking(fr?"fr":"pilot")}>{fr?"Demander un essai gratuit":"Request a 60-day pilot"}</button><button onClick={openWalkthrough}>{fr?"Planifier une visite guidée":"Schedule a walkthrough"}</button></div>
}
const moments=[
 ["Resident","7:10 am","The light is out.","A resident reports a burnt-out ceiling light in their own language. The request stays attached to the suite.","resident","/residents"],
 ["Site team","8:35 am","A repair gets an owner.","The building manager reviews the translated ticket, assigns a technician and shares the visit window with the resident.","lobby","/platform"],
 ["Head office","2:20 pm","The loop closes.","The technician records the replacement. The resident gets an update and the property team can see when the job closed.","office","/platform#head-office"]
];
export function About(){
 const [i,set]=useState(0), m=moments[i];
 return <div className="growth">
 <Hero label="About Vilar · Ontario, Canada" title="Built for the people who keep buildings running." body="A repair can start with a phone call, move to a staff chat and disappear at shift change. Vilar gives everyone who touches that repair a shared record of what happens next." actions={<><a className="g-fill" href="#shift">Follow a repair</a><Link href="/demo">Open the demo</Link></>}>
 <div className="g-facade"><img src="/experience/apartments.webp" alt="A residential building with warm light spilling from its apartments at dusk" /><div className="g-lit" /></div>
 </Hero>
 <section className="g-piece" id="shift"><div className="g-wrap g-grid"><div><span className="g-tag">A day on site · Example</span><h2>One light bulb. Three points of view.</h2>
 <div className="g-switch">{moments.map(([role],j)=><button key={role} aria-pressed={j===i} onClick={()=>set(j)}>{role}</button>)}</div>
 <div aria-live="polite" key={i} className="g-pop"><h3>{m[1]} · {m[2]}</h3><p>{m[3]}</p><Link className="g-text" href={m[5]}>Explore {m[0].toLowerCase()} tools</Link></div></div>
 <img className="g-model g-pop" key={i} src={"/models/"+m[4]+".webp"} alt={m[0]+" workspace illustration"} /></div></section>
 <section className="g-piece g-paper"><div className="g-wrap g-grid"><h2>Start with the way your building works.</h2><div><p>Vilar Technologies Inc. builds software in Ontario for Canadian multifamily teams. Some operators already have a rent ledger. Others still run the building from a spreadsheet. Both need to know who owns the next step.</p><p>Keep your existing property system where it fits. Bring one building and one recurring problem to a walkthrough, and we’ll trace it together.</p><div className="g-acts"><Link className="g-fill" href="/compare">Compare platforms</Link><a href="mailto:support@vilar.ca">Contact Vilar</a></div></div></div></section></div>
}

const providers=[
 {name:"Condo Control",offer:"Residents can attach photos to service requests, book amenities and pay applicable deposits in the app.",test:"Reserve a move-in elevator, change the date and check who can see the deposit.",url:"https://www.condocontrol.com/mobile-app/",vilar:"Follow the reservation from the resident app to the building calendar. Then review guest access and delivery PINs.",page:"/residents"},
 {name:"Yardi RentCafe",offer:"The Resident Portal supports rent payments, lease renewals and repair requests. Work orders sync with Yardi Voyager.",test:"File a repair by phone and follow it into Voyager. What does the resident see when it closes?",url:"https://www.yardi.com/product/rentcafe-resident-portal/",vilar:"Follow a translated request into the staff queue. Confirm which records your existing ERP will keep and how they can be exchanged.",page:"/automations"},
 {name:"Building Stack",offer:"Teams can automate maintenance assignments, track work order costs and manage lease renewals.",test:"Assign a repair, add labour and materials, then look up the cost for that suite.",url:"https://www.buildingstack.com/features",vilar:"Track a suite through repairs, painting, cleaning and inspection. Check how a delay affects the rent at risk.",page:"/turnovers"}
];
const checks=["Open a request in a second language. Show the original message and the staff ticket.","Route an urgent after-hours call. Who takes over if the first person is unavailable?","Move a suite through painting and cleaning. Find the task holding up move-in.","Get a written quote for the same unit count, including minimums, voice usage, hardware and onboarding.","Export the building’s records. Confirm the format, cost and access after cancellation."];
export function Compare(){
 const [i,set]=useState(0),p=providers[i], [records,mark]=useState<Record<number,boolean[]>>({}),{openWalkthrough}=useBooking();
 const done=records[i]||[];
 return <div className="growth g-compare"><Hero label="Compare platforms" title="Bring the same job to every demo." body="Choose a platform you’re considering. See what its provider documents and pick a real building task to test side by side." actions={<><a className="g-fill" href="#checklist">Use the checklist</a><Link href="/pricing">Calculate Vilar pricing</Link></>}>
 <div className="g-panel"><div className="g-switch">{providers.map(({name},j)=><button key={name} aria-pressed={i===j} onClick={()=>set(j)}>{name}</button>)}</div>
 <div key={p.name} aria-live="polite" className="g-pop"><h3>{p.name}</h3><p>{p.offer}</p><a href={p.url} target="_blank" rel="noopener noreferrer" className="g-text">View provider source</a>
 <hr/><span className="g-tag">Vilar</span><p>{["Connect resident bookings with work orders, turnover schedules and a shared suite history.","Keep your existing rent ledger while the site team handles new requests and translations in Vilar.","See active repairs alongside vacancy days, contractor checks and upcoming move-ins."][i]}</p></div></div>
 </Hero>
 <section className="g-piece"><div className="g-wrap"><span className="g-tag">What to look for</span><h2>Vilar and {p.name}</h2>
 <div className="g-grid g-versus" key={i}><div><h3>Try in Vilar</h3><p>{p.vilar}</p><Link href={p.page} className="g-text">Try this example</Link></div><div><h3>Ask {p.name}</h3><p>{p.test}</p><a className="g-text" href={p.url} target="_blank" rel="noopener noreferrer">Read the product overview</a></div></div>
 <small>Provider descriptions reviewed December 14, 2026. These examples cover selected workflows. Verify availability, integrations and pricing directly with each provider.</small></div></section>
 <section className="g-piece g-paper" id="checklist"><div className="g-wrap g-grid"><div><span className="g-tag">Walkthrough checklist</span><h2>Five things to verify.</h2><p aria-live="polite">{p.name} · {done.filter(Boolean).length} of 5 reviewed</p><div className="g-acts"><button className="g-fill" onClick={()=>window.print()}><Printer size={17}/>Print comparison</button><button onClick={openWalkthrough}>Schedule a walkthrough</button></div></div>
 <div>{checks.map((line,j)=><label className="g-check" key={line}><input type="checkbox" checked={!!done[j]} onChange={e=>{const next=[...done];next[j]=e.target.checked;mark({...records,[i]:next})}}/><span><Check size={16}/></span>{line}</label>)}</div></div></section></div>
}
const milestones=[
 ["Start","Prepare your building","Choose one site lead, a building and a workflow. Agree on what a good result looks like and capture the previous 30 days of activity."],
 ["Day 7","Close the first request","Invite your team and test a resident request from intake to completion. Confirm who can see the record."],
 ["Day 30","Review the first month","Look at adoption and handoffs with your site lead. Adjust routing, assignments and training where work still stalls."],
 ["Day 55","Review a written quote","Confirm your unit count, building minimum and any voice, integration or equipment costs before deciding."],
 ["Day 60","Decide what to keep","Choose a paid agreement or stop. Review the return or deletion of your data under the agreed terms."] 
];
const trials=[
 ["Work requests","Compare the median time to a first human reply in the 30 days before activation and the final 30 days of the pilot.",Wrench],
 ["Turnovers","Track days from key return to move-in readiness. Identify which trade caused each delay and compare similar units.",ClipboardCheck],
 ["Entry and calls","Review after-hours calls routed to the right person and count access issues that needed staff help. Confirm intercom compatibility before testing.",DoorOpen]
] as const;
export function Pilot(){
 const [i,set]=useState(0),[j,choose]=useState(0),m=milestones[i];
 return <div className="growth"><Hero label="Complete · One building" title="Try Vilar in one building for 60 days." body="Your free Complete pilot starts at activation. Choose one workflow, track it with your team and review the results before you commit." actions={<Start/>}>
 <div className="g-panel"><span className="g-tag"><CalendarDays size={18}/> Pilot timeline</span><div className="g-track">{milestones.map(([day],k)=><button key={day} aria-pressed={k===i} onClick={()=>set(k)}>{day}</button>)}</div>
 <div className="g-pop" key={i} aria-live="polite"><h3>{m[1]}</h3><p>{m[2]}</p></div><button className="g-text" onClick={()=>set((i+1)%5)}>{i===4?"Back to start":"Next milestone"}</button></div>
 </Hero>
 <section className="g-piece"><div className="g-wrap g-grid"><div><span className="g-tag">Your evaluation</span><h2>What would make a difference?</h2><p>Select a workflow to see how to measure it. Set a target with your team before activation.</p></div><div>{trials.map(([name,detail,Icon],idx)=><div className="g-option" key={name}><button aria-expanded={idx===j} onClick={()=>choose(idx===j?-1:idx)}><Icon size={22}/>{name}<span>{idx===j?"−":"+"}</span></button>{idx===j&&<p className="g-pop">{detail}</p>}</div>)}</div></div></section>
 <section className="g-piece g-paper"><div className="g-wrap g-grid"><div><span className="g-tag">Before you start</span><h2>Bring your team. Keep your options open.</h2><Link href="/pricing" className="g-text">See pricing after the pilot</Link></div><div>
 <p>Complete includes the resident and staff portals, work orders, turnovers and reporting. We’ll review CSV import or ERP compatibility with you before activation.</p><p>Confirm voice allowances, hardware and any external costs in writing. Continuing after day 60 requires a paid agreement. See our <Link className="underline" href="/terms">terms</Link> for data return and deletion.</p><Start/></div></div></section>
 <SalesGuide/></div>
}
export function French(){
 const [n,change]=useState("200"),[idx,pick]=useState(3);
 const valid=/^[1-9]\d{0,5}$/.test(n);
 const format=(value:number)=>value.toLocaleString("fr-CA",{style:"currency",currency:"CAD"});
 return <div className="growth" lang="fr-CA"><Hero label="Vilar · Canada" title="Un seul endroit pour gérer votre immeuble." body="Du premier appel à la fin des travaux, les résidents, le personnel sur place et le siège social suivent la même demande. Essayez le forfait Complete gratuitement pendant 60 jours dans un immeuble." actions={<Start fr/>}>
 <div className="g-panel"><span className="g-tag">Tarifs de lancement · CAD</span><h3>Votre budget mensuel</h3><label className="g-number">Nombre de logements<input inputMode="numeric" value={n} onChange={e=>change(e.target.value)} /></label><div className="g-switch">{tiers.map((t,i)=><button key={t.name} aria-pressed={idx===i} onClick={()=>pick(i)}>{t.name}</button>)}<button aria-pressed={idx===enterprise} onClick={()=>pick(enterprise)}>Enterprise</button></div>
 {idx===enterprise?<><h3>Tarif sur devis</h3><p>Choisissez vos modules et vos services pour un ou plusieurs immeubles.</p><EnterpriseButton units={valid?+n:undefined} className="g-fill"/></>:<>
 <h3 aria-live="polite">{valid?format(total(+n,idx))+" / mois":"Vérifiez le nombre de logements."}</h3><p>{format(tiers[idx].rate/100)} par logement, minimum de {format(tiers[idx].min)} par immeuble. Taxes en sus.</p></>}</div>
 </Hero><section className="g-piece"><div className="g-wrap g-grid"><h2>Un essai adapté à votre équipe.</h2><div>{["Choisissez un immeuble et une priorité, comme le délai de réponse aux demandes.","Importez vos logements et invitez le personnel. Nous vérifierons la compatibilité avec vos outils.","Après 60 jours, évaluez les résultats et décidez de la suite. La poursuite du service exige une entente payante."].map(t=><div key={t} className="g-fr"><CircleCheck size={22}/><p>{t}</p></div>)}<Start fr/><Link className="faq-more" href="/fr/faq">Consulter la foire aux questions →</Link><br/><Link className="faq-more" href="/fr/pricing#licence">Comparer les licences perpétuelles →</Link></div></div></section></div>
}
