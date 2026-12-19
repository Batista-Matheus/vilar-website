import { bundled } from "./directory";
import { tiers,total,eligible } from "@/lib/rates";
export const stages = ["New","Contacted","Walkthrough","Pilot","Customer","Lost"] as const;
export type Stage = typeof stages[number];
export const colors = ["#4c85ed","#8a70e5","#f6ae42","#0bb6a2","#83bd29","#86949f"];
// Continue to recognize past agreements without offering them as new plans.
const prior:Record<string,[number,number]>={Lya:[179,219],Core:[195,299],Essential:[295,399],Professional:[395,499],"Professional Plus":[425,499],Complete:[495,649]};
export const plans = [...tiers.map(t=>t.name),"Custom"];
export type Tour={
  started?:string; completed?:string; updated?:string; state?:"started"|"completed"|"skipped";
  interests?:Record<string,boolean>; step?:number; decision?:"approve"|"requote";
  lang?:"en"|"fr"; pilot_click?:string;
};
export type Demo={
 tour?:Tour;pilotFormAt?:string;
 id:string;inquiry:string;job_title:string|null;phone:string|null;plan:string|null;
 verified:string;expires:string;analytics:boolean;sessions:number;seconds:number;last_seen:string|null;
 tools:Record<string,number>;roles:Record<string,number>;pricing_at:string|null;
 follow_state:string;consent_at:string|null;sent:string|null;unsubscribed_at:string|null
};
export type Pilot = {units_loaded?:number;mail_state?:string;mailed_at?:string;valid_until?:string;activated_at?:string;lead_id:string;building:string;manager_email:string;modules:string[];starts:string;ends:string};
export type Lead = {
  pilotDays?:number; pilot?:Pilot; resend?:boolean; approval?:Pilot & {address:string;unit_numbers:string[]};
  id:string; revision:number; kind:"lead";company:string; name:string; email:string; units:number;
  stage:Stage; plan:string;amount:number; start:string;won:string;meeting:string;follow:string;
  next:string; owner:string; notes:string; created:string; request:string;
};
export type Cost = {id:string; revision:number; kind:"cost"; name:string; amount:number; notes:string};
export type RecordItem = Lead|Cost;
export type Day = {day:string; visits:number; demos:number};
export type Data = {demos?:Demo[]|null;followupEnabled?:boolean;leads:Lead[];costs:Cost[];traffic:Day[];email:string};
export const cad=(n:number)=>n.toLocaleString("en-CA",{style:"currency",currency:"CAD",maximumFractionDigits:n%1?2:0,minimumFractionDigits:n%1?2:0});
export const asDay=(d=new Date())=>new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Toronto"}).format(d);
export const plus=(d:string,n:number)=>new Date(Date.parse(d+"T12:00:00Z")+n*86400000).toISOString().slice(0,10);
export const dateLabel=(d:string,long=false)=>d?new Date(d.slice(0,10)+"T12:00:00Z").toLocaleDateString("en-CA",{timeZone:"UTC",month:"short",day:"numeric",...(long?{year:"numeric"}:{})}):"—";
export const pilotDays=30;
export const checkpoint=15;
export const pilotEnd=(l:Lead)=>l.pilot?.ends||(l.start?plus(l.start,l.pilotDays||pilotDays):"");
export const duration=(l:Lead)=>l.pilot?Math.round((Date.parse(l.pilot.ends)-Date.parse(l.pilot.starts))/86400000):l.pilotDays||pilotDays;
export const daysLeft=(l:Lead,today:string)=>pilotEnd(l)?Math.round((Date.parse(pilotEnd(l))-Date.parse(today))/86400000):0;
export function price(plan:string,units:number) {
  const index=tiers.findIndex(t=>t.name===plan);
  if(index>=0)return eligible(units,index)?total(units,index):0;
  if(!Object.prototype.hasOwnProperty.call(prior,plan))return 0;
  const [cents,min]=prior[plan];
  return Math.max(cents*units/100,min);
}
export function blank():Lead{
  return {id:"",kind:"lead",revision:0,company:"",name:"",email:"",units:1,plan:"Vilar OS",amount:price("Vilar OS",1),
    owner:"",stage:"New",next:"",follow:"",meeting:"",start:"",won:"",notes:"",created:asDay(),request:""};
}
type Inbox = Pick<Lead,"company"|"email"|"units"|"name"|"id">&{received:string;notes:string|null};
type Row = {id:string;revision:number;kind:"cost"|"lead";body:RecordItem;created_at:string};
export function fromAPI({inbox,records,traffic,email,pilots=[],demos=null,followupEnabled=false}:{demos?:Demo[]|null;followupEnabled?:boolean;pilots?:Pilot[];inbox:Inbox[];records:Row[];traffic:Day[];email:string}):Data {
  const leads:Lead[]=[],costs:Cost[]=[];
  const imported = new Map(records.map(r=>[r.id,r]));
  for(const r of records) {
    const {id,revision,body}=r;
    if(body.kind==="cost" || r.kind==="cost")costs.push({...body,kind:"cost",id,revision});
    else if(!id.startsWith("in-"))leads.push({...blank(),...body,kind:"lead",id,revision,created:asDay(new Date(r.created_at))});
  }
  // Match only a later, submitted pilot form to the verified demo email.
  // The form itself isn't verified and is not proof of pilot activation.
  const forms=new Map<string,string>();
  for(const p of inbox) {
    if(p.notes?.split("\n",1)[0]!=="30-day pilot")continue;
    const key=p.email.trim().toLowerCase(), last=forms.get(key);
    if(!last||Date.parse(p.received)>Date.parse(last))forms.set(key,p.received);
  }
  const deskEmail=new Map(inbox.map(p=>[p.id,p.email.trim().toLowerCase()]));
  demos=demos?.map(d=>{
    if(!d.analytics||!d.tour?.started)return {...d,tour:undefined,pilotFormAt:undefined};
    const at=forms.get(deskEmail.get(d.inquiry)||"");
    return {...d,pilotFormAt:at&&Date.parse(at)>=Date.parse(d.tour.started)?at:undefined};
  })??null;
  const verified=new Map((demos||[]).map(d=>[d.inquiry,d]));
  for(const p of inbox){
    const id="in-"+p.id, r=imported.get(id);
    const d=verified.get(p.id);
    const plan=d?(d.plan||"Custom"):"Vilar OS";
    leads.push({...blank(),plan,amount:price(plan,p.units),...r?.body,kind:"lead",id,revision:r?.revision||0,
      name:p.name,company:p.company,units:p.units,email:p.email,created:asDay(new Date(p.received)),request:p.notes||"Website inquiry"});
  }
  const grants=new Map(pilots.map(p=>[p.lead_id,p]));
  for(const l of leads){
    l.pilot=grants.get(l.id);
    // Pre-existing tracking-only pilots have no grant or stored duration.
    if(!l.pilot&&l.stage==="Pilot"&&!l.pilotDays)l.pilotDays=60;
  }
  return {email,demos,followupEnabled,leads:leads.sort((a,b)=>b.created.localeCompare(a.created)),costs,traffic};
}
export function sample():Data {
  const now=asDay();
  const firms=["Alder House","Northline Living","Lakeside Rentals","Cedar & Co.","Parkview Group","Harbour Lofts","Union Flats","Brookfield Row","Oak & Elm","Summit Place","Riverside Homes","Greenway Living","Westgate Court","Aurora Estates","Bayfront Towers","Stonebridge Homes","Pinecrest Place","Meadow Court","Fairview House","Birch Hill","Willow Park","Orchard Square","Canal House","Lakeview Court","The Wellington","Granite Living","Beacon Hill","Forest Avenue","Cobalt Court","Market Lane","The Regent","Bayview Flats"];
  const contacts=["Alex Martin","Jordan Lee","Lou Chen","Camille Gagnon","Sam Wilson","Dominique Roy","Taylor Stone","Casey Morgan"];
  const leads=firms.map((company,i)=>{
    const stage:Stage = i<6?"New":i<11?"Contacted":i<15?"Walkthrough":i<20?"Pilot":i<29?"Customer":"Lost";
    const units=[180,240,115,325,405,155,212,265,190][i%9];
    const plan=plans[[2,1,0,2,1][i%5]];
    const start=stage==="Pilot"?plus(now,-[12,26,5,16,21][i-15]):"";
    const follow=i<2?now:i===7?plus(now,-1):stage==="Pilot"?plus(start,checkpoint):i<15?plus(now,1+i%6):"";
    return {...blank(),id:"sample-"+i,company,name:contacts[i%8],email:"inquiries"+i+"@example.invalid",units,stage,plan,amount:price(plan,units),
      ...(i===15?{pilot:{lead_id:"sample-15",building:company,manager_email:"manager@example.invalid",modules:bundled(plan),starts:start,ends:plus(start,pilotDays),units_loaded:units,unit_numbers:Array.from({length:units},(_,i)=>String(i+101))}}:{}),
      created:plus(now,-(i<6?i:i<15?i*2:i<20?62:i*4)),start,follow,won:stage==="Customer"?plus(now,-(i-19)*5):"",
      meeting:stage==="Walkthrough"?follow+"T"+["09:30","11:00","15:00","13:30"][i-11]:"",
      next:stage==="Pilot"?"Mid-pilot review":stage==="Walkthrough"?"Present the resident app":stage==="New"?"Reply to inquiry":stage==="Contacted"?"Schedule a walkthrough":"",
      owner:i<2?"":"Sales team",request:i<3?"30-day pilot\nWe’d like to try Vilar in one building.":""};
  });
  const costs=["Cloud & storage","AI & voice","Support","Insurance","Other software"].map((name,i):Cost=>({id:"expense-"+i,revision:0,kind:"cost",name,notes:"",amount:[490,825,1350,185,260][i]}));
  const traffic=Array.from({length:90},(_,i)=>{
    const visits=Math.round(58+1.55*i+Math.sin(i*.62)*30+Math.sin(i*.215)*27+Math.cos(i*1.45)*18);
    return {day:plus(now,i-89),visits,demos:Math.round(visits*(.28+.08*Math.cos(i*.68)))};
  });
  const demos=leads.slice(0,5).map((l,i):Demo=>{
    const plan=["Lya Pro","Vilar OS","Lya","Lya Pro",null][i];
    l.plan=plan||"Custom";l.amount=price(l.plan,l.units);
    return {id:l.id,inquiry:l.id,job_title:"Property Manager",phone:null,plan,verified:l.created,expires:plus(l.created,7),
      tour:i<3?{started:l.created,updated:l.created,state:i===1?"skipped":"completed",
        lang:i===1?"fr":"en",step:i===1?3:7,interests:{[i===1?"3":"7"]:true},
        completed:i===1?undefined:l.created,decision:i===1?undefined:"approve",pilot_click:i===0?l.created:undefined}:undefined,
      pilotFormAt:i===0?l.created:undefined,
      analytics:i!==4,sessions:[3,1,2,1,0][i],seconds:[660,53,179,320,0][i],last_seen:i===4?null:l.created,
      tools:i===4?{}:{"Work orders":2,"Ask Lya":3,...(i<2?{"guide:access:start":1}:{}),...(i===0?{"guide:access:finish":1,"guide:rent:start":1}:{})},roles:i===4?{}:{"Building Manager":2,Resident:1},
      pricing_at:i===0?now:null,follow_state:i<2?"waiting":"off",consent_at:i<2?now:null,sent:null,unsubscribed_at:null};
  });
  return {leads,costs,traffic,email:"Preview",demos,followupEnabled:false};
}

