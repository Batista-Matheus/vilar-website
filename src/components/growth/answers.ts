import { tiers, total } from "@/lib/rates";

type Text = [string, string];
type Topic = { label: Text; items: { q: Text; a: Text }[] };
const [core, , , plus, complete] = tiers;
const rate = (cents: number, fr = false) => (cents / 100).toFixed(2).replace(".", fr ? "," : ".");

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
        a: ["The interactive demo uses sample data and a limited set of tools. A walkthrough is a guided conversation with our team. The free 60-day pilot lets your staff use Complete in one of your own buildings.",
            "La démo interactive présente quelques outils avec des données fictives. Vous pouvez aussi demander une présentation guidée. L’essai gratuit de 60 jours permet à votre équipe d’utiliser le forfait Complete dans un de vos immeubles."],
      },
      {
        q: ["How do we start the 60-day pilot?", "Comment lancer l’essai de 60 jours?"],
        a: ["Choose one building and a goal, such as reducing the time it takes to assign repairs. Send a pilot request with your unit count. We’ll confirm the scope, import method and start date with you.",
            "Choisissez un immeuble et un objectif, comme réduire le délai d’attribution des réparations. Indiquez le nombre de logements dans votre demande. Nous confirmerons ensemble la portée de l’essai, la méthode d’importation et la date de début."],
      },
      {
        q: ["What happens after 60 days?", "Que se passe-t-il après les 60 jours?"],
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
        a: [`Yes. Core starts at CAD $${rate(core.rate)} per unit per month, with a $${core.min} minimum per building before add-ons. Choose modules such as turnovers or parking. Each one applies to every unit in that building. Prices exclude tax.`,
            `Oui. Core coûte ${rate(core.rate,true)} $ CA par logement par mois, avec un minimum de ${core.min} $ par immeuble avant les ajouts. Chaque module choisi, comme le stationnement, s’applique à tous les logements de l’immeuble. Taxes en sus.`],
      },
      {
        q: ["How does the building minimum work?", "Comment le minimum par immeuble est-il calculé?"],
        a: [`For each building, multiply the number of units by the monthly rate and compare it with the plan minimum. You pay the higher amount. At the Complete launch rate, 100 units cost CAD $${total(100,4)} and 200 units cost CAD $${total(200,4)} per month before tax.`,
            `Pour chaque immeuble, multipliez le nombre de logements par le tarif mensuel. Vous payez le plus élevé de ce montant et du minimum prévu. Au tarif de lancement de Complete, 100 logements coûtent ${total(100,4)} $ CA et 200 logements coûtent ${total(200,4)} $ CA par mois, avant taxes.`],
      },
      {
        q: ["How do Professional Plus and Complete compare?", "Quelle est la différence entre Professional Plus et Complete?"],
        a: [`Professional Plus includes AI Phone Triage and the Vilar Access smart intercom. Complete adds finance, the rent ledger and ERP sync. Launch rates are CAD $${rate(plus.rate)} and $${rate(complete.rate)} per unit per month, with respective building minimums of $${plus.min} and $${complete.min} before tax. Your quote confirms renewal terms, voice minutes and equipment.`,
            `Professional Plus comprend le triage téléphonique par IA et l’interphone intelligent Vilar Access. Complete ajoute les finances, le registre des loyers et la synchronisation avec votre ERP. Les tarifs de lancement sont de ${rate(plus.rate,true)} $ et de ${rate(complete.rate,true)} $ CA par logement par mois, avec des minimums respectifs de ${plus.min} $ et de ${complete.min} $ par immeuble avant taxes. Votre devis précise les conditions de renouvellement, les minutes incluses et le matériel requis.`],
      },
      {
        q: ["What does Self-Hosting cost?", "Combien coûte l’autohébergement?"],
        a: ["Self-Hosting is a separate licence at CAD $74.95 per unit at launch (regularly $89.95) or $69.95 for the first three approved Founding Partner companies. A $7,495 minimum applies per building at every rate. Year one is included. From month 13, you run the paid-up version on your compatible server with no mandatory monthly Vilar fee. You cover your own hosting and migration.", "La licence distincte d’autohébergement coûte 74,95 $ CA par logement au lancement (tarif courant de 89,95 $) ou 69,95 $ pour les trois premières entreprises approuvées au programme Founding Partner. Le minimum de 7 495 $ par immeuble s’applique à tous les tarifs. La première année est incluse. Dès le 13ᵉ mois, vous exploitez la version acquise sur votre serveur compatible sans mensualité obligatoire à Vilar. Vous assumez les frais d’hébergement et de migration."],
      },
      {
        q: ["Which Self-Hosting services are optional?", "Quels services sont facultatifs en autohébergement?"],
        a: ["Optional services include annual updates at 10% of the licence paid, technical support from $299 per month, Lya AI at $0.50 per unit per month and AI Phone Triage with Vilar Access at $0.30 per unit per month with a voice allowance. Additional training costs $150 per hour. Installation, migration, equipment and custom work require a separate quote.", "Les options comprennent les mises à jour annuelles à 10 % du prix payé pour la licence, le soutien technique dès 299 $ par mois, Lya AI à 0,50 $ par logement par mois et le triage téléphonique par IA avec Vilar Access à 0,30 $ par logement par mois avec un quota de minutes. La formation supplémentaire coûte 150 $ l’heure. Installation, migration, équipement et travaux sur mesure sur devis."],
      },
      {
        q: ["Is there a perpetual licence?", "Offrez-vous une licence perpétuelle?"],
        a: ["A Permanent or Permanent Plus licence costs CAD $59.95 per unit ($44.95 for the first three approved Founding Partner companies), with a $5,995 minimum per building. After 12 included months, Permanent is $1.95 per unit monthly ($349 minimum) and Permanent Plus is $2.25 ($379 minimum). Self-Hosting has a separate licence.",
            "La licence Permanent ou Permanent Plus coûte 59,95 $ CA par logement (44,95 $ pour les trois premières entreprises approuvées au programme Founding Partner), avec un minimum de 5 995 $ par immeuble. Après les 12 mois inclus, Permanent coûte 1,95 $ par logement par mois (minimum de 349 $) et Permanent Plus, 2,25 $ (minimum de 379 $). L’autohébergement fait l’objet d’une licence distincte."],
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

