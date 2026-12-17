// The original 60 fps film is stored in four pieces for source transfer.
// Publish one fast-start MP4 so browsers can request byte ranges and seek.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const parts = [0, 1, 2, 3].map(i =>
  readFileSync(new URL(`../assets/ride/ride.part${i}`, import.meta.url))
);
const film = Buffer.concat(parts);
const signature = createHash("sha256").update(film).digest("hex");
if (signature !== "3498b1455a1842cd9774833859d76eb57dd1d01a8fb4d2cc95c916405500983e") {
  throw new Error("The Vilar tour is incomplete. Check the files in assets/ride before building.");
}
const dir = new URL("../public/film/", import.meta.url);
mkdirSync(dir, {recursive:true});
writeFileSync(new URL("ride.mp4",dir),film);

await import("./prepare-lya.mjs");
