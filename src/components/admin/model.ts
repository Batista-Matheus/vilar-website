import { bundled } from "./directory";
import { tiers,total } from "@/lib/rates";
export const stages = ["New","Contacted","Walkthrough","Pilot","Customer","Lost"] as const;
export type Stage = typeof stages[number];
export const colors = ["#4c85ed","#8a70e5","#f6ae42","#0bb6a2","#83bd29","#86949f"];
const demoRates:Record<string,number>={"Lya":149,"Lya Pro":295,"Vilar OS":495};
export const plans = [...tiers.map(t=>t.name),...Object.keys(demoRates),"Custom"];
export type Demo={
 id:string;inquiry:string;job_title:string|null;phone:string|null;plan:string|null;
 verified:string;expires:string;analytics:boolean;sessions:number;seconds:number;last_seen:string|null;
 tools:Record<string,number>;roles:Record<string,number>;pricing_at:string|null;
 follow_state:string;consent_at:string|null;sent:string|null;unsubscribed_at:string|null
};
export type Pilot = {units_loaded?:number;mail_state?:string;mailed_at?:string;valid_until?:string;activated_at?:string;lead_id:string;building:string;manager_email:string;modules:string[];starts:string;ends:string};
export type Lead = {
  pilot?:Pilot; resend?:boolean; approval?:Pilot & {address:string;unit_numbers:string[]};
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
export const daysLeft=(l:Lead,today:string)=>l.start?60-Math.floor((Date.parse(today)-Date.parse(l.start))/86400000):0;
export function price(plan:string,units:number) {
  if(Object.prototype.hasOwnProperty.call(demoRates,plan))return demoRates[plan]*units/100;
  const i=tiers.findIndex(t=>t.name===plan);
  return i<0?0:total(units,i);
}
export function blank():Lead{
  return {id:"",kind:"lead",revision:0,company:"",name:"",email:"",units:1,plan:"Complete",amount:price("Complete",1),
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
  const verified=new Map((demos||[]).map(d=>[d.inquiry,d]));
  for(const p of inbox){
    const id="in-"+p.id, r=imported.get(id);
    const d=verified.get(p.id);
    const plan=d?(d.plan||"Custom"):"Complete";
    leads.push({...blank(),plan,amount:price(plan,p.units),...r?.body,kind:"lead",id,revision:r?.revision||0,
      name:p.name,company:p.company,units:p.units,email:p.email,created:asDay(new Date(p.received)),request:p.notes||"Website inquiry"});
  }
  const grants=new Map(pilots.map(p=>[p.lead_id,p]));
  for(const l of leads)l.pilot=grants.get(l.id);
  return {email,demos,followupEnabled,leads:leads.sort((a,b)=>b.created.localeCompare(a.created)),costs,traffic};
}
export function sample():Data {
  const now=asDay();
  const firms=["Alder House","Northline Living","Lakeside Rentals","Cedar & Co.","Parkview Group","Harbour Lofts","Union Flats","Brookfield Row","Oak & Elm","Summit Place","Riverside Homes","Greenway Living","Westgate Court","Aurora Estates","Bayfront Towers","Stonebridge Homes","Pinecrest Place","Meadow Court","Fairview House","Birch Hill","Willow Park","Orchard Square","Canal House","Lakeview Court","The Wellington","Granite Living","Beacon Hill","Forest Avenue","Cobalt Court","Market Lane","The Regent","Bayview Flats"];
  const contacts=["Alex Martin","Jordan Lee","Lou Chen","Camille Gagnon","Sam Wilson","Dominique Roy","Taylor Stone","Casey Morgan"];
  const leads=firms.map((company,i)=>{
    const stage:Stage = i<6?"New":i<11?"Contacted":i<15?"Walkthrough":i<20?"Pilot":i<29?"Customer":"Lost";
    const units=[180,240,115,325,405,155,212,265,190][i%9];
    const plan=plans[[4,3,2,4,1][i%5]];
    const start=stage==="Pilot"?plus(now,-[12,56,28,37,48][i-15]):"";
    const follow=i<2?now:i===7?plus(now,-1):stage==="Pilot"?plus(start,55):i<15?plus(now,1+i%6):"";
    return {...blank(),id:"sample-"+i,company,name:contacts[i%8],email:"inquiries"+i+"@example.invalid",units,stage,plan,amount:price(plan,units),
      ...(i===15?{pilot:{lead_id:"sample-15",building:company,manager_email:"manager@example.invalid",modules:bundled(plan),starts:start,ends:plus(start,60),units_loaded:units,unit_numbers:Array.from({length:units},(_,i)=>String(i+101))}}:{}),
      created:plus(now,-(i<6?i:i<15?i*2:i<20?62:i*4)),start,follow,won:stage==="Customer"?plus(now,-(i-19)*5):"",
      meeting:stage==="Walkthrough"?follow+"T"+["09:30","11:00","15:00","13:30"][i-11]:"",
      next:stage==="Pilot"?"Review pilot results":stage==="Walkthrough"?"Present the resident app":stage==="New"?"Reply to inquiry":stage==="Contacted"?"Schedule a walkthrough":"",
      owner:i<2?"":"Sales team",request:i<3?"60-day pilot\nWe’d like to try Vilar in one building.":""};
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
      analytics:i!==4,sessions:[3,1,2,1,0][i],seconds:[660,53,179,320,0][i],last_seen:i===4?null:l.created,
      tools:i===4?{}:{"Work orders":2,"Ask Lya":3},roles:i===4?{}:{"Building Manager":2,Resident:1},
      pricing_at:i===0?today:null,follow_state:i<2?"waiting":"off",consent_at:i<2?today:null,sent:null,unsubscribed_at:null};
  });
  return {leads,costs,traffic,email:"Preview",demos,followupEnabled:false};
}

