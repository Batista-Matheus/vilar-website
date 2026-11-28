# Vilar Website

Multi-page B2B PropTech marketing site for **Vilar** — *The Operating System for Modern Residential Buildings — Built in Canada*.

Live product demo: [vilar-os.vercel.app](https://vilar-os.vercel.app)

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home — hero showcase, benchmarks, role pillars |
| `/platform` | Modules — turnovers, WOs, OpenLobby, calendar, accounting |
| `/automations` | Translation, Outlook triage, AI Central Call, ERP sync |
| `/compliance` | Ontario LTB forms, inspections, Fire/AODA, tax & offline |
| `/residents` | Resident App mobile experience |
| `/pricing` | Unit calculator, tiers, 30-day pilot, FAQ |

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion (scroll reveals, promo reel, interactive demos)
- Inter + Vilar Graphite (`#09090B`) / Lime (`#84CC16`) design system

## Motion & promo

- Scroll-triggered reveals, lime spotlight cards, spring CTAs, and metric count-ups
- Interactive translation demo on `/` and `/automations` (language pills + typed phrases)
- 20-second animated product promo reel in the home hero and via **Watch Promo** in the navbar
- Optional custom video: set `PROMO_VIDEO_URL` in `src/lib/promo.ts` to a Loom / Screen Studio / `.mp4` URL

## Local development

```sh
npm install
npm run dev
```

Open [http://localhost:3847](http://localhost:3847).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server on port 3847 |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |
