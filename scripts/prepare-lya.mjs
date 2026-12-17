// Copy pre-recorded public Lya audio as same-origin media, pinned by checksum.
// No API key or paid generation in builds. Local builds can supply files offline.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const folder = new URL("../public/lya-audio/",import.meta.url);
const clips = JSON.parse(await readFile(new URL("./lya-clips.json",import.meta.url),"utf8"));
const pending = Object.keys(clips);
await mkdir(folder,{recursive:true});
async function copy(){
  while(pending.length){
    const id = pending.shift();
    if(!/^[a-z0-9-]+$/.test(id)) throw Error("Invalid recording name");
    const output = new URL(id+".mp3",folder);
    const valid = b => b?.length===clips[id].bytes && createHash("sha256").update(b).digest("hex")===clips[id].sha256;
    if(valid(await readFile(output).catch(()=>null)))continue;
    let ok = false;
    for(let attempt=0;attempt<3;attempt++){
      const data=await fetch("https://app.vilar.ca/lya-audio/"+id+".mp3",{
        redirect:"error",signal:AbortSignal.timeout(10000)
      }).then(async r=>r.ok?Buffer.from(await r.arrayBuffer()):null).catch(()=>null);
      if(valid(data)){await writeFile(output,data);ok=true;break}
    }
    if(!ok){
      if(process.env.VERCEL)throw Error("Cannot verify Lya recording "+id);
      console.warn("No local audio for "+id);
    }
  }
}
await Promise.all(Array.from({length:4},copy));
await writeFile(new URL("clips.json",folder),JSON.stringify(clips));
