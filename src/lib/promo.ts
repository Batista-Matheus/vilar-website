/** Drop in a Loom / Screen Studio / .mp4 URL later to replace the animated reel. */
export const PROMO_VIDEO_URL: string | null = null;

export const PROMO_SCENE_DURATION_MS = 5000;
export const PROMO_TOTAL_MS = 20_000;

export const promoScenes = [
  {
    id: "translation",
    label: "Translation",
    title: "Zero-Friction Translation",
    durationMs: PROMO_SCENE_DURATION_MS,
  },
  {
    id: "turnovers",
    label: "Turnovers",
    title: "Drag-and-Drop Turnovers",
    durationMs: PROMO_SCENE_DURATION_MS,
  },
  {
    id: "vilar-access",
    label: "Vilar Access",
    title: "Vilar Access & Expedibox",
    durationMs: PROMO_SCENE_DURATION_MS,
  },
  {
    id: "accounting",
    label: "ERP Sync",
    title: "Cheques, Slips & ERP Sync",
    durationMs: PROMO_SCENE_DURATION_MS,
  },
] as const;

export type PromoSceneId = (typeof promoScenes)[number]["id"];
