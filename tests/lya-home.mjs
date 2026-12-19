import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const read = path => readFileSync(new URL("../" + path, import.meta.url),"utf8");
for (const path of ["src/app/page.tsx", "src/app/fr/page.tsx"]) {
  assert.match(read(path),/<HomePage\b/);
}
const home = read("src/components/home/home-page.tsx");
const scene = read("public/experience/building.html");
const ride = read("src/components/home/building-ride.tsx");
for (const route of ["ResidentStory","BuildingMonitor","Decision","BuildingRide"]) {
  assert.ok(home.includes("<" + route + " "));
}
assert.ok(home.includes("planOrder.map("));
assert.match(home,/\/fr\/demo/);
assert.match(scene,/drawing/);
assert.match(scene,/opening\.js/);
assert.match(scene,/Start a 30-day pilot/);
assert.match(scene,/Essai de 30 jours/);
assert.match(scene,/action:'tour'/);
assert.match(ride,/Building Manager/);
assert.doesNotMatch(home + scene + ride, /60.day|60 jours|Permanent Plus/);
const hash = createHash("sha256");
for (let i=0;i<4;i++) hash.update(readFileSync(new URL(`../assets/ride/ride.part${i}`,import.meta.url)));
assert.equal(hash.digest("hex"),"3498b1455a1842cd9774833859d76eb57dd1d01a8fb4d2cc95c916405500983e");
console.log("PASS bilingual home, opening, tour assets and pilot copy");
for (const lang of ["en","fr"]) {
 const relative="../public/film/how-it-works-"+lang;
 const data=readFileSync(new URL(relative+".mp4",import.meta.url));
 assert.equal(data.toString("ascii",4,8),"ftyp");
 assert.ok(data.indexOf("moov")<data.indexOf("mdat"));
 const track=read("public/film/how-it-works-"+lang+".vtt");
 assert.equal(track.split("-->").length,25);
 for (const key of ["604","804","280","150","Alex"]) assert.ok(track.includes(key));
 assert.match(track, lang==="en" ? /manager on call/ : /gestionnaire de garde/);
 assert.match(track, lang==="en" ? /job only/ : /uniquement cette intervention/);
 assert.match(track, lang==="en" ? /or 2 and I’ll call Head Office/ : /ou le 2 pour que j’appelle le siège social/);
 assert.match(track, lang==="en" ? /Head Office approves/ : /Le siège social approuve/);
 assert.doesNotMatch(track + ride + home, /\$480|480 \$/);
 assert.match(home, lang==="en" ? /Approve \$280/ : /Autoriser 280 \$/);
 assert.match(track, lang==="en" ? /dishwasher/ : /lave-vaisselle/);
 for (const line of track.split("\n")) {
   if (line && line!=="WEBVTT" && !line.includes("-->")) {
     assert.ok(ride.includes(line.split(" · ").pop()), "Transcript matches spoken line "+line);
   }
 }
 assert.ok(readFileSync(new URL("../public/film/cover-"+lang+".webp",import.meta.url)).length>1000);
}
assert.doesNotMatch(ride,/entrance\.mp4|ride\.mp4/);
