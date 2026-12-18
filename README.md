# Vilar Website

Multi-page B2B PropTech marketing site for **Vilar** — *The Operating System for Modern Residential Buildings — Built in Canada*.

The commercial preview includes a sample workspace at /demo/. See README-design.md for hosting and form settings.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home — hero showcase, benchmarks, role pillars |
| `/platform` | Modules — turnovers, WOs, OpenLobby, calendar, accounting |
| `/automations` | Translation, Outlook triage, AI Central Call, ERP sync |
| `/compliance` | Ontario LTB forms, inspections, Fire/AODA, tax & offline |
| `/residents` | Resident App mobile experience |
| `/pricing` | Unit calculator, tiers, 60-day pilot, FAQ |
| `/about` | Company and interactive work request journey |
| `/security` | Security controls, data hosting and access policies |
| `/pilot` | Timeline and Lya sales guide |
| `/fr` | French commercial overview and pricing |

See [LAUNCH.md](LAUNCH.md) for validation and pilot operations.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion (scroll reveals, promo reel, interactive demos)
- Inter + Vilar Graphite (`#09090B`) / Lime (`#84CC16`) design system

## Motion and digital artwork

The site ships with eight illustrations, an interactive animation of three workspaces and a 15-second chaptered film in public/models. These assets are ready to use. The product walkthrough is available in the second tab of the tour. The Lya sphere responds to the pointer and changes state during speech.

In the separate design archive, artwork/model.py builds the stills and artwork/movie.py builds the moving camera scenes. The workspaces animation uses artwork/rooms.py. The resident.webp and cleaning.webp illustrations are included separately. Run bash artwork/render.sh with Blender, ImageMagick and FFmpeg installed to regenerate the images and MP4. This overwrites the assets in public/models.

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
