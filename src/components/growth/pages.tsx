"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { CalendarDays, ClipboardCheck, DoorOpen, Wrench } from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";


function Hero({label,title,body,children,actions}:{label:string;title:string;body:string;children:ReactNode;actions:ReactNode}){
 return <section className="g-hero"><div className="g-wrap g-grid"><div><span className="g-tag">{label}</span><h1>{title}</h1><p>{body}</p><div className="g-acts">{actions}</div></div>{children}</div></section>
}
function Start({fr=false}:{fr?:boolean}){
 const { openBooking, openWalkthrough }=useBooking();
 return <div className="g-acts"><button className="g-fill" onClick={()=>openBooking(fr?"fr":"pilot")}>{fr?"Demander un essai gratuit":"Request a 30-day pilot"}</button><button onClick={openWalkthrough}>{fr?"Planifier une visite guidée":"Schedule a walkthrough"}</button></div>
}
const moments=[
 ["Resident","7:10 am","The light is out.","A resident reports a burnt-out ceiling light in their own language. The request stays attached to the suite.","resident","/residents"],
 ["Site team","8:35 am","A repair gets an owner.","Lya Pro checks the spending limit, contacts an approved technician and offers the resident two time slots.","lobby","/platform"],
 ["Head office","2:20 pm","The loop closes.","The technician records the replacement. Lya asks the resident to confirm the light works and closes the ticket.","office","/platform#head-office"]
];
export function About(){
 const [i,set]=useState(0), m=moments[i];
 return <div className="growth">
 <Hero label="About Vilar · Ontario, Canada" title="Built for the people who keep buildings running." body="Vilar builds Lya, an AI employee for Canadian rental teams. See how she coordinates a repair across shifts, from the first call to the resident’s confirmation." actions={<><a className="g-fill" href="#shift">Follow a repair</a><Link href="/demo">Open the demo</Link></>}>
 <div className="g-facade"><Image width={1536} height={1024} src="/experience/apartments.webp" alt="A residential building with warm light spilling from its apartments at dusk" /><div className="g-lit" /></div>
 </Hero>
 <section className="g-piece" id="shift"><div className="g-wrap g-grid"><div><span className="g-tag">A day on site · Example</span><h2>One light bulb. Three points of view.</h2>
 <div className="g-switch">{moments.map(([role],j)=><button key={role} aria-pressed={j===i} onClick={()=>set(j)}>{role}</button>)}</div>
 <div aria-live="polite" key={i} className="g-pop"><h3>{m[1]} · {m[2]}</h3><p>{m[3]}</p><Link className="g-text" href={m[5]}>Explore {m[0].toLowerCase()} tools</Link></div></div>
 <Image width={1200} height={960} className="g-model g-pop" key={i} src={"/models/"+m[4]+".webp"} alt={m[0]+" workspace illustration"} /></div></section>
 <section className="g-piece g-paper"><div className="g-wrap g-grid"><h2>Start with the way your building works.</h2><div><p>Vilar Technologies Inc. builds software in Ontario for Canadian multifamily teams. Some operators already have a rent ledger. Others still run the building from a spreadsheet. Both need to know who owns the next step.</p><p>Keep your existing property system where it fits. Bring one building and one recurring problem to a walkthrough, and we’ll trace it together.</p><div className="g-acts"><Link className="g-fill" href="/security">Explore security</Link><a href="mailto:support@vilar.ca">Contact Vilar</a></div></div></div></section></div>
}

const milestones=[
 ["Start","Prepare your building","Choose one site lead, a building and a workflow. Agree on what a good result looks like and capture the previous 30 days of activity."],
 ["Day 7","Close the first request","Invite your team and test a resident request from intake to completion. Confirm who can see the record."],
 ["Day 15","Check progress with your manager","Review response times, pending repairs and vendor follow-ups. Adjust the rules for Lya before the second half of the pilot."],
 ["Day 25","Review a written quote","Confirm your unit count, selected modules and any voice, integration or equipment costs before deciding."],
 ["Day 30","Decide what to keep","Choose a paid agreement or stop. Review the return or deletion of your data under the agreed terms."] 
];
const trials=[
 ["Work requests","Compare the median time to a first human reply in the 30 days before activation and the 30 days of the pilot.",Wrench],
 ["Turnovers","Track days from key return to move-in readiness. Identify which trade caused each delay and compare similar units.",ClipboardCheck],
 ["Entry and calls","Review after-hours calls routed to the right person and count access issues that needed staff help. Confirm intercom compatibility before testing.",DoorOpen]
] as const;
export function Pilot(){
 const [i,set]=useState(0),[j,choose]=useState(0),m=milestones[i];
 return <div className="growth"><Hero label="Lya · One building" title="Try Lya in one building for 30 days." body="Your free pilot starts at activation. Choose one workflow, track it with your team and review the results before you commit." actions={<Start/>}>
 <div className="g-panel"><span className="g-tag"><CalendarDays size={18}/> Pilot timeline</span><div className="g-track">{milestones.map(([day],k)=><button key={day} aria-pressed={k===i} onClick={()=>set(k)}>{day}</button>)}</div>
 <div className="g-pop" key={i} aria-live="polite"><h3>{m[1]}</h3><p>{m[2]}</p></div><button className="g-text" onClick={()=>set((i+1)%5)}>{i===4?"Back to start":"Next milestone"}</button></div>
 </Hero>
 <section className="g-piece"><div className="g-wrap g-grid"><div><span className="g-tag">Your evaluation</span><h2>What would make a difference?</h2><p>Select a workflow to see how to measure it. Set a target with your team before activation.</p></div><div>{trials.map(([name,detail,Icon],idx)=><div className="g-option" key={name}><button aria-expanded={idx===j} onClick={()=>choose(idx===j?-1:idx)}><Icon size={22}/>{name}<span>{idx===j?"−":"+"}</span></button>{idx===j&&<p className="g-pop">{detail}</p>}</div>)}</div></div></section>
 <section className="g-piece g-paper"><div className="g-wrap g-grid"><div><span className="g-tag">Before you start</span><h2>Bring your team. Keep your options open.</h2><Link href="/pricing" className="g-text">See pricing after the pilot</Link></div><div>
 <p>Choose the Lya workflows to test. We’ll review your escalation contacts, spending limits, approved vendors and phone or PMS compatibility before activation.</p><p>Confirm voice allowances, hardware and any external costs in writing. Continuing after day 30 requires a paid agreement. See our <Link className="underline" href="/terms">terms</Link> for data return and deletion.</p><Link href="/ask-lya#sales-guide" className="g-text">Ask Lya about plans and fees →</Link></div></div></section>
 </div>
}
