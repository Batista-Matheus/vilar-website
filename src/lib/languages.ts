/** Top 10 most spoken languages — used across Residents + translation demos. */
export const TOP_LANGUAGES = [
  {
    id: "en",
    short: "EN",
    label: "English",
    nativeLabel: "English",
  },
  {
    id: "zh",
    short: "ZH",
    label: "Mandarin Chinese",
    nativeLabel: "中文",
  },
  {
    id: "hi",
    short: "HI",
    label: "Hindi",
    nativeLabel: "हिन्दी",
  },
  {
    id: "es",
    short: "ES",
    label: "Spanish",
    nativeLabel: "Español",
  },
  {
    id: "fr",
    short: "FR",
    label: "French",
    nativeLabel: "Français",
  },
  {
    id: "ar",
    short: "AR",
    label: "Arabic",
    nativeLabel: "العربية",
  },
  {
    id: "bn",
    short: "BN",
    label: "Bengali",
    nativeLabel: "বাংলা",
  },
  {
    id: "pt",
    short: "PT",
    label: "Portuguese",
    nativeLabel: "Português",
  },
  {
    id: "ru",
    short: "RU",
    label: "Russian",
    nativeLabel: "Русский",
  },
  {
    id: "ur",
    short: "UR",
    label: "Urdu",
    nativeLabel: "اردو",
  },
] as const;

export type LanguageId = (typeof TOP_LANGUAGES)[number]["id"];

/** Official 24h Notice of Entry samples for the Residents hero animation. */
export const NOTICE_OF_ENTRY_BY_LANG: Record<
  LanguageId,
  { title: string; detail: string; acknowledged: string }
> = {
  en: {
    title: "24h Notice of Entry",
    detail: "Annual HVAC & Filter Service • Tomorrow, 10:00 AM",
    acknowledged: "Acknowledged by Resident",
  },
  zh: {
    title: "24小时进入通知",
    detail: "年度暖通空调与滤网服务 • 明天上午 10:00",
    acknowledged: "住户已确认",
  },
  hi: {
    title: "24 घंटे प्रवेश सूचना",
    detail: "वार्षिक HVAC और फ़िल्टर सेवा • कल, सुबह 10:00",
    acknowledged: "निवासी द्वारा स्वीकार किया गया",
  },
  es: {
    title: "Aviso de Entrada 24h",
    detail: "Servicio anual de HVAC y filtros • Mañana, 10:00 a.m.",
    acknowledged: "Confirmado por el residente",
  },
  fr: {
    title: "Avis d'entrée 24 h",
    detail: "Entretien annuel CVC et filtres • Demain, 10 h",
    acknowledged: "Accusé réception par le résident",
  },
  ar: {
    title: "إشعار دخول قبل 24 ساعة",
    detail: "صيانة التكييف والفلاتر السنوية • غدًا، 10:00 صباحًا",
    acknowledged: "تم التأكيد من قبل الساكن",
  },
  bn: {
    title: "২৪ ঘণ্টার প্রবেশ নোটিশ",
    detail: "বার্ষিক HVAC ও ফিল্টার সার্ভিস • আগামীকাল, সকাল ১০:০০",
    acknowledged: "বাসিন্দা স্বীকার করেছেন",
  },
  pt: {
    title: "Aviso de Entrada 24h",
    detail: "Manutenção anual de HVAC e filtros • Amanhã, 10:00",
    acknowledged: "Confirmado pelo morador",
  },
  ru: {
    title: "Уведомление о входе за 24 часа",
    detail: "Ежегодное обслуживание HVAC и фильтров • Завтра, 10:00",
    acknowledged: "Подтверждено жильцом",
  },
  ur: {
    title: "24 گھنٹے کی داخلے کی نوٹس",
    detail: "سالانہ HVAC اور فلٹر سروس • کل، صبح 10:00",
    acknowledged: "رہائشی نے تصدیق کی",
  },
};
