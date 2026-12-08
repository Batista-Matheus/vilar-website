// Lightweight, client-side phrasebook used by the landing-page translation demo.
// It detects the resident's language and the type of building issue, then
// returns a clean English ticket line and a reply in the resident's language.

export type Lang =
  | "en"
  | "zh"
  | "hi"
  | "es"
  | "fr"
  | "ar"
  | "bn"
  | "pt"
  | "ru"
  | "ur";

export const langNames: Record<Lang, string> = {
  en: "English",
  zh: "Chinese",
  hi: "Hindi",
  es: "Spanish",
  fr: "French",
  ar: "Arabic",
  bn: "Bengali",
  pt: "Portuguese",
  ru: "Russian",
  ur: "Urdu",
};

type Issue = {
  id: string;
  english: string;
  kind: "work-order" | "parcel";
  keywords: string[];
};

// Order matters: more specific issues come first.
const issues: Issue[] = [
  {
    id: "parcel",
    english: "Resident is asking about a parcel / delivery pickup.",
    kind: "parcel",
    keywords: [
      "package", "parcel", "delivery", "locker", "expedibox",
      "pacote", "encomenda", "entrega",
      "paquete",
      "colis", "livraison",
      "包裹", "快递", "取件",
      "पार्सल", "पैकेज",
      "পার্সেল", "প্যাকেজ",
      "посылк", "доставк",
      "طرد", "شحنة",
      "پارسل", "پیکج",
    ],
  },
  {
    id: "hot-water",
    english: "No hot water in the unit.",
    kind: "work-order",
    keywords: [
      "hot water",
      "água quente", "agua quente",
      "agua caliente",
      "eau chaude",
      "热水",
      "गर्म पानी", "गरम पानी",
      "গরম পানি",
      "горяч",
      "ماء ساخن", "مياه ساخنة", "الماء الساخن",
      "گرم پانی",
    ],
  },
  {
    id: "elevator",
    english: "The elevator is not working properly.",
    kind: "work-order",
    keywords: [
      "elevator", "lift",
      "elevador",
      "ascensor",
      "ascenseur",
      "电梯",
      "लिफ्ट",
      "লিফট",
      "лифт",
      "مصعد", "المصعد",
      "لفٹ",
    ],
  },
  {
    id: "light",
    english: "A light / bulb is burned out.",
    kind: "work-order",
    keywords: [
      "light", "bulb", "lamp",
      "luz", "lâmpada", "lampada", "queimad",
      "bombilla", "bombillo", "foco", "fundid",
      "lumière", "lumiere", "ampoule", "lampe",
      "灯",
      "बत्ती", "लाइट", "बल्ब",
      "আলো", "লাইট", "বাল্ব", "বাতি",
      "свет", "ламп",
      "ضوء", "مصباح", "لمبة", "النور",
      "لائٹ", "بلب", "بتی", "روشنی",
    ],
  },
  {
    id: "toilet",
    english: "The toilet / drain is clogged.",
    kind: "work-order",
    keywords: [
      "toilet", "clogged", "drain",
      "vaso", "privada", "entupid", "ralo",
      "inodoro", "atascad", "tapad", "desagüe",
      "toilette", "bouché", "bouche", "évier",
      "马桶", "堵",
      "शौचालय", "टॉयलेट", "जाम",
      "টয়লেট", "আটকে",
      "унитаз", "засор",
      "مرحاض", "انسداد", "مسدود",
      "ٹوائلٹ", "بند ہے",
    ],
  },
  {
    id: "leak",
    english: "There is a leak — water dripping in the unit.",
    kind: "work-order",
    keywords: [
      "leak", "drip", "faucet", "tap",
      "vazament", "vazando", "pingando", "torneira", "goteira", "infiltra",
      "fuga", "gotea", "grifo", "gotera",
      "fuit", "fuite", "goutte", "robinet",
      "漏", "滴", "水龙头",
      "टपक", "लीक", "नल",
      "লিক", "কল", "পানি পড়",
      "теч", "кран", "протек", "капа",
      "تسرب", "يقطر", "صنبور", "حنفية",
      "ٹپک", "لیک", "نل",
    ],
  },
  {
    id: "heat",
    english: "No heat in the unit — it is cold.",
    kind: "work-order",
    keywords: [
      "heat", "heating", "radiator", "furnace", "boiler",
      "aquecimento", "aquecedor", "calefação", "frio",
      "calefacción", "calefaccion", "calentador", "frío",
      "chauffage", "radiateur", "froid",
      "暖气", "供暖", "冷",
      "हीटर", "हीटिंग", "ठंड",
      "হিটার", "ঠান্ডা",
      "отоплен", "батаре", "холодно",
      "تدفئة", "مدفأة", "برد",
      "ہیٹر", "ہیٹنگ", "ٹھنڈ",
    ],
  },
  {
    id: "ac",
    english: "The air conditioning is not working.",
    kind: "work-order",
    keywords: [
      "air conditioning", "air conditioner", "a/c",
      "ar condicionado",
      "aire acondicionado",
      "climatisation", "clim",
      "空调",
      "एसी", "एयर कंडीशनर",
      "এসি",
      "кондиционер",
      "مكيف", "تكييف",
      "اے سی",
    ],
  },
  {
    id: "noise",
    english: "Noise complaint — loud noise from a neighbouring unit.",
    kind: "work-order",
    keywords: [
      "noise", "noisy", "loud",
      "barulho", "ruído", "ruido",
      "ruidoso",
      "bruit",
      "噪音", "吵",
      "शोर",
      "শব্দ", "আওয়াজ",
      "шум",
      "ضوضاء", "إزعاج", "ازعاج",
      "شور",
    ],
  },
  {
    id: "pests",
    english: "Pest issue reported (insects / rodents).",
    kind: "work-order",
    keywords: [
      "cockroach", "roach", "mice", "mouse", "pest", "bugs",
      "barata", "rato", "inseto",
      "cucaracha", "ratón", "raton", "plaga",
      "cafard", "souris", "insecte",
      "蟑螂", "老鼠",
      "कॉकरोच", "चूहा", "चूहे",
      "তেলাপোকা", "ইঁদুর",
      "таракан", "мыш",
      "صراصير", "صرصور", "فئران",
      "کاکروچ", "چوہ",
    ],
  },
  {
    id: "gas",
    english: "Strange smell / possible gas odour reported.",
    kind: "work-order",
    keywords: [
      "smell", "odor", "odour", "gas",
      "cheiro", "gás",
      "olor",
      "odeur", "gaz",
      "气味", "煤气", "味道",
      "गंध", "बदबू", "गैस",
      "গন্ধ", "গ্যাস",
      "запах", "газ",
      "رائحة", "غاز",
      "بدبو", "گیس",
    ],
  },
  {
    id: "appliance",
    english: "An appliance in the unit is not working.",
    kind: "work-order",
    keywords: [
      "fridge", "refrigerator", "washer", "dryer", "stove", "oven", "dishwasher",
      "geladeira", "máquina de lavar", "fogão", "forno", "secadora",
      "nevera", "refrigerador", "lavadora", "estufa", "horno",
      "frigo", "réfrigérateur", "lave-linge", "four",
      "冰箱", "洗衣机", "炉",
      "फ्रिज", "वॉशिंग",
      "ফ্রিজ",
      "холодильник", "стиральн", "плит",
      "ثلاجة", "غسالة", "فرن",
      "فریج", "واشنگ",
    ],
  },
  {
    id: "lock",
    english: "Door / lock / key issue — resident needs access help.",
    kind: "work-order",
    keywords: [
      "lock", "key", "door",
      "fechadura", "chave", "porta",
      "cerradura", "llave", "puerta",
      "serrure", "clé", "porte",
      "锁", "钥匙", "门",
      "ताला", "चाबी", "दरवाज",
      "তালা", "চাবি", "দরজা",
      "замок", "ключ", "двер",
      "قفل", "مفتاح", "باب",
      "تالا", "چابی", "دروازہ",
    ],
  },
];

const replies: Record<"work-order" | "parcel", Record<Lang, string>> = {
  "work-order": {
    en: "Thanks — we've opened work order WO-1843. A technician will follow up.",
    zh: "谢谢 — 已创建工单 WO-1843，技术人员会尽快跟进。",
    hi: "धन्यवाद — हमने वर्क ऑर्डर WO-1843 खोल दिया है। तकनीशियन जल्द संपर्क करेगा।",
    es: "Gracias — abrimos la orden de trabajo WO-1843. Un técnico le dará seguimiento.",
    fr: "Merci — l'ordre de travail WO-1843 est ouvert. Un technicien vous recontactera.",
    ar: "شكرًا — تم فتح أمر العمل WO-1843 وسيتواصل معك فني قريبًا.",
    bn: "ধন্যবাদ — ওয়ার্ক অর্ডার WO-1843 খোলা হয়েছে। একজন টেকনিশিয়ান শীঘ্রই যোগাযোগ করবেন।",
    pt: "Obrigado — abrimos a ordem de serviço OS-1843. Um técnico entrará em contato.",
    ru: "Спасибо — мы открыли заявку WO-1843. Техник скоро свяжется с вами.",
    ur: "شکریہ — ہم نے ورک آرڈر WO-1843 کھول دیا ہے۔ ٹیکنیشن جلد رابطہ کرے گا۔",
  },
  parcel: {
    en: "Parcel logged — pickup code sent to your Vilar app.",
    zh: "包裹已登记 — 取件码已发送到您的 Vilar 应用。",
    hi: "पार्सल दर्ज हो गया — पिकअप कोड आपके Vilar ऐप पर भेज दिया गया है।",
    es: "Paquete registrado — el código de retiro fue enviado a su app Vilar.",
    fr: "Colis enregistré — le code de retrait a été envoyé dans votre app Vilar.",
    ar: "تم تسجيل الطرد — أُرسل رمز الاستلام إلى تطبيق Vilar.",
    bn: "পার্সেল নথিভুক্ত হয়েছে — পিকআপ কোড আপনার Vilar অ্যাপে পাঠানো হয়েছে।",
    pt: "Encomenda registrada — o código de retirada foi enviado para o seu app Vilar.",
    ru: "Посылка зарегистрирована — код получения отправлен в приложение Vilar.",
    ur: "پارسل درج ہو گیا — پک اپ کوڈ آپ کی Vilar ایپ پر بھیج دیا گیا ہے۔",
  },
};

const latinHints: Record<"en" | "es" | "fr" | "pt", string[]> = {
  pt: [
    "não", "nao", "meu", "minha", "da", "do", "uma", "com", "tem", "está",
    "queimada", "queimou", "vazando", "pingando", "torneira", "cozinha",
    "banheiro", "apartamento", "obrigado", "olá", "ola", "lâmpada", "geladeira",
    "barulho", "chuveiro", "porta", "chave", "encomenda", "funciona",
  ],
  es: [
    "el", "mi", "hay", "tiene", "con", "del", "los", "las", "una", "está",
    "funciona", "cocina", "baño", "gracias", "hola", "fundida", "bombilla",
    "ruido", "ascensor", "llave", "puerta", "paquete", "nevera", "fuga",
  ],
  fr: [
    "le", "la", "les", "ne", "pas", "est", "mon", "ma", "il", "du", "des",
    "une", "dans", "cuisine", "merci", "bonjour", "robinet", "ampoule",
    "lumière", "chauffage", "bruit", "porte", "colis", "marche",
  ],
  en: [
    "the", "is", "my", "not", "isn't", "in", "and", "broken", "out", "please",
    "hi", "hello", "thanks", "kitchen", "bathroom", "light", "leak", "door",
    "working", "there", "it", "has", "been",
  ],
};

export function detectLanguage(phrase: string): Lang {
  if (/[一-鿿]/.test(phrase)) return "zh";
  if (/[ऀ-ॿ]/.test(phrase)) return "hi";
  if (/[ঀ-৿]/.test(phrase)) return "bn";
  if (/[Ѐ-ӿ]/.test(phrase)) return "ru";
  if (/[؀-ۿ]/.test(phrase)) {
    // Letters used in Urdu but not in Arabic (ٹ ڈ ڑ ں ھ ہ ے ک ی گ).
    return /[ٹڈڑںھہےکیگ]/.test(
      phrase,
    )
      ? "ur"
      : "ar";
  }

  const lower = phrase.toLowerCase();
  const words = lower.split(/[^\p{L}']+/u).filter(Boolean);
  const scores = { pt: 0, es: 0, fr: 0, en: 0 };

  if (/[ãõ]/.test(lower)) scores.pt += 3;
  if (/ç/.test(lower)) {
    scores.pt += 1;
    scores.fr += 1;
  }
  if (/[ñ¿¡]/.test(lower)) scores.es += 3;
  if (/[èùœë]/.test(lower)) scores.fr += 3;

  for (const lang of Object.keys(latinHints) as (keyof typeof latinHints)[]) {
    for (const word of words) {
      if (latinHints[lang].includes(word)) scores[lang] += 1;
    }
  }

  const best = (Object.entries(scores) as [Lang, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0];
  return best[1] > 0 ? best[0] : "en";
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesKeyword(lower: string, keyword: string) {
  // Latin / Cyrillic keywords must start at a word boundary so that, e.g.,
  // "tap" does not match inside "stapler". Other scripts match as substrings.
  if (/^[\p{Script=Latin}\p{Script=Cyrillic}\s/'-]+$/u.test(keyword)) {
    return new RegExp(`(^|[^\\p{L}])${escapeRegex(keyword)}`, "u").test(lower);
  }
  return lower.includes(keyword);
}

export function detectIssue(phrase: string) {
  const lower = phrase.toLowerCase();
  return (
    issues.find((issue) =>
      issue.keywords.some((keyword) => matchesKeyword(lower, keyword)),
    ) ?? null
  );
}

export function translateResidentMessage(phrase: string) {
  const lang = detectLanguage(phrase);
  const issue = detectIssue(phrase);
  const kind = issue?.kind ?? "work-order";

  const english = issue
    ? issue.english
    : lang === "en"
      ? phrase.trim()
      : `General request from resident (${langNames[lang]}) — flagged for review.`;

  return {
    lang,
    langName: langNames[lang],
    english,
    replyEn: replies[kind].en,
    replyNative: replies[kind][lang],
  };
}
