// Compare specific documented workflows. A missing access reference is not a negative claim.
type Translation = [en: string, fr: string];
type Provider = {
  name: string;
  category: "reception" | "coordination" | "operations";
  overview: Translation;
  url: string;
  access: Translation;
  evidence?: { name: string; url: string };
};

export const providers: Provider[] = [
  {
    name: "Weblo AI",
    category: "reception",
    overview: [
      "Takes resident calls and creates repair tickets with the unit, urgency and next steps.",
      "Répond aux appels et crée des billets de réparation avec le logement, la priorité et les prochaines étapes.",
    ],
    url: "https://weblo.ai/",
    access: [
      "Can a courier use a temporary PIN at the intercom without calling the resident?",
      "Un livreur peut-il utiliser un NIP temporaire à l’interphone sans appeler le résident?",
    ],
  },
  {
    name: "STAN AI",
    category: "reception",
    overview: [
      "Answers residents around the clock by phone, text, email and chat.",
      "Répond aux résidents jour et nuit par téléphone, texto, courriel et clavardage.",
    ],
    url: "https://www.stan.ai/",
    access: [
      "Can residents issue a one-time guest pass and see when it expires?",
      "Les résidents peuvent-ils créer un laissez-passer à usage unique et voir son heure d’expiration?",
    ],
  },
  {
    name: "Latchel",
    category: "coordination",
    overview: [
      "Coordinates vendor scheduling, reminders, completion checks and invoice requests.",
      "Coordonne les rendez-vous avec les fournisseurs, les rappels, la confirmation des travaux et les demandes de factures.",
    ],
    url: "https://latchel.com/",
    access: [
      "Can a scheduled visit include an entry code that expires when the visit ends?",
      "Peut-on associer à un rendez-vous un code d’entrée qui expire à la fin de la visite?",
    ],
  },
  {
    name: "EliseAI",
    category: "coordination",
    overview: [
      "Schedules work orders based on technician skills, availability and the type of repair.",
      "Planifie les travaux selon le type de réparation, les compétences et les disponibilités des techniciens.",
    ],
    url: "https://eliseai.com/maintenance-app",
    access: [
      "Supports time-limited entry for self-guided tours with partners including Brivo and DOOR.",
      "Propose des accès temporaires pour les visites autonomes avec des partenaires comme Brivo et DOOR.",
    ],
    evidence: {
      name: "Brivo & DOOR",
      url: "https://eliseai.com/blog/ai-self-guided-apartment-tour-software",
    },
  },
  {
    name: "AppFolio",
    category: "operations",
    overview: [
      "Realm-X Maintenance Performer triages requests, assigns work and follows up with vendors.",
      "Realm-X Maintenance Performer trie les demandes, attribue les travaux et assure le suivi auprès des fournisseurs.",
    ],
    url: "https://www.appfolio.com/property-manager/maintenance",
    access: [
      "Integrates with ButterflyMX for building entry and self-guided tours.",
      "S’intègre à ButterflyMX pour l’accès à l’immeuble et les visites autonomes.",
    ],
    evidence: { name: "ButterflyMX", url: "https://www.appfolio.com/partners/butterflymx" },
  },
  {
    name: "Yardi",
    category: "operations",
    overview: [
      "Requests from RentCafe flow into Maintenance IQ, which connects work orders to accounting.",
      "Les demandes de RentCafe sont transmises à Maintenance IQ, qui relie les bons de travail à la comptabilité.",
    ],
    url: "https://www.yardi.com/product/maintenance-iq/",
    access: [
      "RentCafe Home IQ supports smart locks, visitor access and self-guided tours.",
      "RentCafe Home IQ prend en charge les serrures intelligentes, les accès des visiteurs et les visites autonomes.",
    ],
    evidence: { name: "RentCafe Home IQ", url: "https://www.yardi.com/product/rentcafe-home-iq/" },
  },
  {
    name: "Condo Control",
    category: "operations",
    overview: [
      "Residents can attach photos to requests, book amenities and pay deposits in the app.",
      "Les résidents peuvent joindre des photos, réserver des espaces communs et payer les dépôts dans l’application.",
    ],
    url: "https://www.condocontrol.com/mobile-app/",
    access: [
      "The ButterflyMX integration lets residents manage entry for guests, couriers and service providers.",
      "L’intégration à ButterflyMX permet aux résidents de gérer l’accès des invités, livreurs et prestataires.",
    ],
    evidence: { name: "ButterflyMX", url: "https://www.condocontrol.com/integrations/" },
  },
  {
    name: "Building Stack",
    category: "operations",
    overview: [
      "Assigns maintenance requests automatically and tracks work order progress and costs.",
      "Attribue les demandes d’entretien automatiquement et suit l’avancement et le coût des travaux.",
    ],
    url: "https://www.buildingstack.com/features",
    access: [
      "Can managers review both approved and denied entries for a particular unit?",
      "Les gestionnaires peuvent-ils consulter les accès acceptés et refusés pour un logement donné?",
    ],
  },
];

export const checklist: Translation[] = [
  ["Check how a multilingual request appears on the staff ticket.", "Vérifier la traduction de la demande et l’accès au message d’origine."],
  ["Identify who takes over if an urgent call goes unanswered.", "Identifier la personne qui prend le relais si un appel urgent reste sans réponse."],
  ["Find the task delaying a move-in.", "Repérer la tâche qui retarde un emménagement."],
  ["Confirm which intercoms work, who sets entry permissions and where refused attempts are logged.", "Vérifier les interphones compatibles, qui autorise les entrées et où les refus sont consignés."],
  ["Compare quotes for the same unit count including minimums, voice usage, hardware and setup.", "Comparer les devis pour le même nombre de logements, y compris les minimums, les appels, le matériel et l’installation."],
  ["Confirm export formats, fees and access to records after cancellation.", "Confirmer les formats d’exportation, les frais et l’accès aux dossiers après la résiliation."],
];
