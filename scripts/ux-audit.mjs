// UX audit: opens every page at phone, tablet and desktop widths, scrolls
// through it, reports any element wider than the viewport, and saves
// full-page screenshots. Used by .github/workflows/ux-audit.yml.
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3847";
const pages = ["/", "/platform", "/automations", "/compliance", "/residents", "/pricing", "/security", "/demo", "/privacy", "/terms"];
const viewports = [
  { name: "phone", width: 375, height: 812 },
  { name: "phone-sm", width: 320, height: 640 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

fs.mkdirSync("ux-audit/shots", { recursive: true });
const report = [];
const browser = await chromium.launch();

for (const vp of viewports) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.width < 768,
    hasTouch: vp.width < 768,
  });
  const page = await context.newPage();
  for (const path of pages) {
    const errors = [];
    page.removeAllListeners("console");
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    // scroll through so whileInView animations settle
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.7;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 600));
    });
    const result = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const docW = document.documentElement.scrollWidth;
      const bodyW = document.body.scrollWidth;
      const offenders = [];
      const all = [...document.querySelectorAll("body *")];
      for (const el of all) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const style = getComputedStyle(el);
        if (style.position === "fixed") continue;
        if (r.right > vw + 1 || r.left < -1) {
          // skip if clipped by an ancestor with overflow hidden/clip/auto
          let p = el.parentElement, clipped = false;
          while (p && p !== document.body) {
            const ps = getComputedStyle(p);
            if (/(hidden|clip|auto|scroll)/.test(ps.overflowX)) {
              const pr = p.getBoundingClientRect();
              if (pr.right <= vw + 1 && pr.left >= -1) { clipped = true; break; }
            }
            p = p.parentElement;
          }
          if (clipped) continue;
          // keep only the outermost offender
          const parent = el.parentElement;
          if (parent) {
            const pr = parent.getBoundingClientRect();
            if (pr.right > vw + 1 || pr.left < -1) continue;
          }
          const cls = (el.getAttribute("class") || "").slice(0, 140);
          const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 70);
          offenders.push({ tag: el.tagName.toLowerCase(), cls, text, left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) });
        }
      }
      // text that is too small to read on phones
      const tiny = [];
      if (vw < 768) {
        for (const el of all) {
          if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (fs < 10) tiny.push(`${fs}px: ${(el.textContent || "").trim().slice(0, 40)}`);
        }
      }
      // tap targets smaller than 40px on phones
      const smallTaps = [];
      if (vw < 768) {
        for (const el of document.querySelectorAll("a, button, [role=switch]")) {
          const r = el.getBoundingClientRect();
          if (r.width === 0) continue;
          if (r.height < 32 || r.width < 32) smallTaps.push(`${Math.round(r.width)}x${Math.round(r.height)} ${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 40)}`);
        }
      }
      return { vw, docW, bodyW, offenders: offenders.slice(0, 25), tiny: [...new Set(tiny)].slice(0, 15), smallTaps: [...new Set(smallTaps)].slice(0, 20) };
    });
    const file = `ux-audit/shots/${vp.name}${path === "/" ? "-home" : path.replace(/\//g, "-")}.png`;
    await page.screenshot({ path: file.replace(".png", ".jpg"), fullPage: true, type: "jpeg", quality: 55 });
    report.push({ viewport: vp.name, path, errors: errors.slice(0, 5), ...result });
    console.log(`${vp.name} ${path} docW=${result.docW} vw=${result.vw} offenders=${result.offenders.length}`);
  }
  await context.close();
}
await browser.close();
fs.writeFileSync("ux-audit/report.json", JSON.stringify(report, null, 2));
