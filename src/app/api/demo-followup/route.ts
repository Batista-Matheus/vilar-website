import {config,database,deliver,json,matches,preference,setting,web} from "@/lib/demo-server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=60;
type Due={demo_id:string;recipient:string;language_code:string;try_number:number};
async function send(d:Due,address:string){
  const fr=d.language_code==="fr",id=d.demo_id;
  const path="vilar_demo_leads?id=eq."+id+"&follow_state=eq.sending&unsubscribed_at=is.null&consent_at=not.is.null";
  const fresh=await database(path+"&select=id",undefined,"GET");
  if(!fresh?.length)return false;
  const code=preference(id),url=web+"/demo/unsubscribe#stop="+code;
  const letter=fr?
    "Bonjour,\n\nVotre démo de sept jours est terminée. Quelle tâche aimeriez-vous confier à Lya en premier ? Répondez à ce courriel pour en discuter ou demandez un essai de 30 jours dans un immeuble.\n\n"+web+"/fr/pilot":
    "Hi,\n\nYour seven-day Vilar demo has ended. Which task would you like Lya to handle first? Reply to this email to talk it through, or request a 30-day pilot in one building.\n\n"+web+"/pilot";
  const text=letter+"\n\nVilar Technologies Inc.\n"+address+"\nsupport@vilar.ca\n\n"+(fr?"Se désabonner":"Unsubscribe")+"\n"+url;
  const provider=await deliver(d.recipient,fr?"Votre démo Vilar · Quelle tâche pour Lya ?":"Your Vilar demo · What would you hand over to Lya?",text,"demo-followup-"+id,web+"/api/demo/stop?code="+code);
  await database(path,{sent:new Date().toISOString(),follow_state:"sent",provider_id:provider},"PATCH");return true;
}
export async function GET(req:Request){
  const secret=setting("CRON_SECRET");
  if(!secret||!matches(req.headers.get("authorization")||"","Bearer "+secret))return json({error:"denied"},401);
  const {address,enabled}=config();
  try{
    if(!enabled){
      const now=new Date(),yesterday=new Date(now.getTime()-86400000);
      await database("vilar_demo_links?issued=lt."+yesterday.toISOString(),undefined,"DELETE");
      await database("vilar_demo_sessions?expires=lt."+now.toISOString(),undefined,"DELETE");
      await database("vilar_demo_leads?expires=lt."+new Date(now.getTime()-90*86400000).toISOString(),{analytics:false,tools:{},roles:{},seconds:0,sessions:0,last_seen:null,pricing_at:null},"PATCH");
      return json({enabled:false});
    }
    const rows:Due[]=await database("rpc/vilar_demo_claim",{});
    const pause=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
    const started=Date.now();
    let accepted=0,errors=0;
    // Pace the batch and keep retries inside the same idempotency window.
    for(const row of rows){
      if(Date.now()-started>39000)break;
      if(row!==rows[0])await pause(650);
      try{if(await send(row,address))accepted++}
      catch{
        if(Date.now()-started>34000){errors++;continue}
        await pause(1400);
        try{if(await send(row,address))accepted++}
        catch{
          errors++;
          await database("vilar_demo_leads?id=eq."+row.demo_id+"&follow_state=eq.sending",{attempts:row.try_number+1,follow_state:"failed"},"PATCH").catch(()=>{});
        }
      }
    }
    return json({claimed:rows.length,accepted,errors});
  }catch{return json({error:"unavailable"},503)}
}
