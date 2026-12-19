import { lyaStartingPrice, total, billingTerms } from "@/lib/rates";

import { managedPricing, selfPricing, optionalServices } from "@/lib/permanent";

type Text = [string, string];
type Topic = { label: Text; items: { q: Text; a: Text }[] };
export const topics: Topic[] = [
  {
    label: ["Getting started", "Premiers pas"],
    items: [
      {
        q: ["Who is Vilar for?", "À qui s’adresse Vilar?"],
        a: ["Vilar helps Canadian rental housing teams manage one building or a portfolio. Residents submit requests, on-site staff coordinate repairs and head office can follow progress across properties.",
            "Vilar s’adresse aux équipes qui gèrent un ou plusieurs immeubles locatifs au Canada. Les résidents soumettent leurs demandes, le personnel sur place organise les réparations et le siège social suit les travaux dans chaque immeuble."],
      },
      {
        q: ["What’s the difference between the demo and the pilot?", "Quelle est la différence entre la démo et l’essai?"],
        a: ["Use the seven-day demo with sample data after confirming your email. A walkthrough is a guided conversation with us. The 30-day pilot starts at activation in one of your buildings, with a review on day 15.",
            "La démo de sept jours utilise des données fictives après confirmation du courriel. Vous pouvez aussi demander une présentation guidée. L’essai de 30 jours commence à l’activation dans un de vos immeubles, avec un bilan au jour 15."],
      },
      {
        q: ["How do we start the 30-day pilot?", "Comment lancer l’essai de 30 jours?"],
        a: ["Choose one building and a goal, such as reducing the time it takes to assign repairs. Send a pilot request with your unit count. We’ll confirm the scope, import method and start date with you.",
            "Choisissez un immeuble et un objectif, comme réduire le délai d’attribution des réparations. Indiquez le nombre de logements dans votre demande. Nous confirmerons ensemble la portée de l’essai, la méthode d’importation et la date de début."],
      },
      {
        q: ["What happens after 30 days?", "Que se passe-t-il après les 30 jours?"],
        a: ["Review the results with your team and decide whether to continue. Continuing requires a paid agreement. Before the pilot ends, confirm the export and retention arrangements for your building’s records.",
            "Évaluez les résultats avec votre équipe et décidez de la suite. Une entente payante est requise pour continuer. Avant la fin de l’essai, confirmez les modalités d’exportation et de conservation de vos données."],
      },
    ],
  },
  {
    label: ["Pricing & plans", "Tarifs et forfaits"],
    items: [
      {
        q: ["Can we pay only for the modules we need?", "Peut-on choisir les modules à la carte?"],
        a: ["Lya Pro already includes the full Resident App. Add Turnovers, Compliance, Vilar Access or Parking & Lockers as needed. Vilar OS includes all four.",
            "L’appli complète des résidents est incluse dans Lya Pro. Ajoutez la remise en état, la conformité, Vilar Access ou le stationnement et les casiers. Vilar OS inclut les quatre options."],
      },
      {
        q: ["How is the monthly subscription calculated?", "Comment calcule-t-on l’abonnement mensuel?"],
        a: [billingTerms()+" For 100 units, Lya Assist costs CAD $"+total(100,0)+", Lya Pro $"+total(100,1)+" and Vilar OS $"+total(100,2)+" per month before tax.",
            billingTerms(true)+" Pour 100 logements, Lya Assist coûte "+total(100,0)+" $, Lya Pro "+total(100,1)+" $ et Vilar OS "+total(100,2)+" $ CA par mois avant taxes."],
      },
      {
        q: ["How do the plans compare?", "Quel forfait choisir?"],
        a: [lyaStartingPrice()+" Connect answers leasing and general building questions. Assist includes both channels and adds maintenance requests, urgent handoffs, two-way messages and tickets in a compatible PMS. Pro coordinates repairs and includes the Resident App. Vilar OS adds portfolio reporting and all four modules.",
            lyaStartingPrice(true)+" Connect répond aux questions sur la location et l’immeuble. Assist comprend les deux canaux et ajoute les demandes d’entretien, le transfert des urgences, les échanges écrits et les billets dans un PMS compatible. Pro coordonne les travaux et inclut l’appli des résidents. Vilar OS ajoute les rapports du parc et les quatre modules."],
      },
      {
        q: ["Can Lya call someone back after a chat?", "Lya peut-elle rappeler une personne après un clavardage?"],
        a: ["With Chat + Voice, visitors can request a call now or pick a time. Lya can continue the conversation, explain the unit and suggest a tour using your approved availability. Chat alone keeps the exchange on your website. Your quote confirms usage limits and calendar integration.",
            "Avec le forfait combiné, les visiteurs peuvent demander un rappel immédiat ou choisir une heure. Lya reprend la conversation, décrit le logement et propose une visite selon vos disponibilités. Le clavardage seul reste sur votre site. Le devis confirme les volumes et la connexion au calendrier."],
      },
      {
        q: ["What does Self-Hosting cost?", "Combien coûte l’autohébergement?"],
        a: [selfPricing(),selfPricing(true)],
      },
      {
        q: ["Which Self-Hosting services are optional?", "Quels services sont facultatifs en autohébergement?"],
        a: [optionalServices(),optionalServices(true)],
      },
      {
        q: ["Is there a perpetual licence?", "Offrez-vous une licence perpétuelle?"],
        a: [managedPricing(),managedPricing(true)],
      },
    ],
  },
  {
    label: ["Daily operations", "Gestion quotidienne"],
    items: [
      {
        q: ["How does a resident track a repair?", "Comment un résident peut-il suivre une réparation?"],
        a: ["The resident reports the issue in the app. The manager assigns the work order to a technician, who records the repair. The resident receives an update, and the work stays in the unit history.",
            "Le résident signale le problème dans l’application. Le gestionnaire attribue le bon de travail à un technicien, qui consigne la réparation. Le résident reçoit une mise à jour et les travaux restent dans l’historique du logement."],
      },
      {
        q: ["Can residents send requests in their own language?", "Les résidents peuvent-ils écrire dans leur langue?"],
        a: ["Yes. With translation enabled, the manager can read the request in English and the resident can receive a translated reply. Staff can refer to the original message for context.",
            "Oui. Lorsque la traduction est activée, le gestionnaire peut lire la demande en anglais et le résident reçoit une réponse traduite. Le personnel peut consulter le message d’origine au besoin."],
      },
      {
        q: ["How do we coordinate unit turnovers?", "Comment organiser la remise en état des logements?"],
        a: ["Move each unit’s card as work progresses from inspection to repairs, painting, cleaning and final checks. The board shows which suites are ready and where the next team needs to step in.",
            "Déplacez la fiche de chaque logement au fil des étapes, de l’inspection aux réparations, puis à la peinture, au nettoyage et à la vérification finale. Le tableau indique les logements prêts et les tâches qui restent à faire."],
      },
      {
        q: ["Can we use our parking and locker floor plan?", "Peut-on utiliser notre plan de stationnement et de rangement?"],
        a: ["Upload your plan and review the parking stalls and storage lockers identified by AI. Add assignments and vehicle details to see which spaces are occupied or available.",
            "Téléversez votre plan et vérifiez les places de stationnement et les casiers repérés par l’IA. Ajoutez les attributions et les renseignements sur les véhicules pour voir les espaces libres et occupés."],
      },
    ],
  },
  {
    label: ["Data & AI", "Données et IA"],
    items: [
      {
        q: ["Do we have to replace our ERP?", "Faut-il remplacer notre ERP?"],
        a: ["No. Start with a CSV import and keep your existing accounting system. For an ongoing connection, we’ll review your ERP, available interfaces and which records should sync before rollout.",
            "Non. Vous pouvez importer un fichier CSV et conserver votre système comptable. Pour une connexion continue, nous vérifierons votre ERP, les interfaces disponibles et les données à synchroniser avant le déploiement."],
      },
      {
        q: ["Where is building data hosted?", "Où sont hébergées les données de l’immeuble?"],
        a: ["Vilar Cloud offers hosting in Montréal, Canada. Ask our team to review your data residency requirements, including any external services you choose for voice, AI or integrations.",
            "Vilar Cloud propose un hébergement à Montréal, au Canada. Notre équipe peut examiner vos exigences de résidence des données, y compris pour les services externes de téléphonie, d’IA et d’intégration que vous choisissez."],
      },
      {
        q: ["Can our team turn off AI triage?", "Peut-on désactiver le triage par IA?"],
        a: ["Yes. The AI switch pauses automated triage and voice routing. Staff can review and assign requests manually. Agree on an alternative call procedure with your on-call team before switching.",
            "Oui. Vous pouvez suspendre le triage automatisé et l’acheminement vocal. Le personnel peut examiner et attribuer les demandes manuellement. Prévoyez une autre procédure de traitement des appels avec l’équipe de garde avant la désactivation."],
      },
      {
        q: ["What happens if staff lose their connection?", "Que se passe-t-il si le personnel perd sa connexion?"],
        a: ["Offline mode queues work order updates locally. When the device reconnects, it syncs those updates. Staff can check the queue before leaving the building.",
            "En mode hors ligne, les mises à jour des bons de travail restent en attente sur l’appareil. Elles se synchronisent au retour de la connexion. Le personnel peut vérifier la file d’attente avant de quitter l’immeuble."],
      },
    ],
  },
];

