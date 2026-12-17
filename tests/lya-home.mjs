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
assert.ok(home.includes("tiers.map("));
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
