export function interest(event:string){
 if(process.env.NEXT_PUBLIC_SHOWCASE==="1" || navigator.doNotTrack==="1")return;
 void fetch("/api/interest",{method:"POST",body:event,keepalive:true,credentials:"omit",referrerPolicy:"no-referrer"}).catch(()=>{});
}
