import {managedPricing,selfPricing,optionalServices} from "@/lib/permanent";
import {tiers,billingTerms,allowance,planOrder} from "@/lib/rates";
import Link from "next/link";
export const metadata={title:"Conditions d’utilisation",alternates:{canonical:"/fr/terms"}};
export default function Page(){return <article lang="fr-CA" className="growth fr-legal"><div className="g-wrap">
<span className="g-tag">Décembre 2026 · Ontario, Canada</span><h1>Conditions d’utilisation</h1>
<h2>Abonnements et licences</h2>
<p>Vilar fournit des licences aux entreprises en fonction du nombre de logements prévu au contrat. Les prix sont en dollars canadiens avant les taxes applicables. La durée, le nombre de logements et les montants exacts figurent au bon de commande ou au contrat.</p>
<p>Tarifs mensuels par immeuble avant taxes et options.</p>
<ul>{planOrder.map(i=><li key={tiers[i].name}>{tiers[i].name} · {tiers[i].min/100} $ CA par mois. {allowance(i,true)}</li>)}<li>Enterprise · Sur devis</li></ul>
<p>{billingTerms(true)} Le bon de commande précise les services, le renouvellement, les minutes incluses et les frais de dépassement.</p>
<p>{managedPricing(true)} Le tarif Founding Partner de 44,95 $ par logement est réservé aux trois premières entreprises approuvées, avec le même minimum.</p>
<p>{selfPricing(true)} {optionalServices(true)} Les ententes existantes conservent leurs conditions. Tout changement de licence doit être confirmé par devis écrit.</p>
<p>Les <Link href="/fr/pricing#licence">estimations</Link> sont indicatives et soumises à une vérification technique. Une entente signée précise la version, les versements, l’hébergement, la migration et les services facultatifs. Le devis précise les quotas et dépassements, les ajustements annuels, les logements supplémentaires, le matériel, l’installation et les travaux sur mesure.</p>
<h2>Essai de 30 jours</h2>
<p>Les essais déjà en cours conservent leur date de fin convenue. L’essai offert pour un immeuble convenu permet un usage limité en production et l’importation des logements, comptes du personnel et dossiers nécessaires. Sans bon de commande signé avant la fin de l’essai, l’accès peut être suspendu ou résilié. Les données restent accessibles lors du passage à un abonnement. Sinon, Vilar les restitue ou les supprime conformément à sa politique de confidentialité, sauf obligation légale de conservation.</p>
<h2>Propriété des données et utilisation acceptable</h2>
<p>Le client conserve tous les droits de propriété intellectuelle sur ses dossiers, notamment ceux des logements, des résidents et des finances. Vilar reçoit uniquement les droits nécessaires pour héberger, traiter et afficher les données afin de fournir le service.</p>
<p>Il est interdit de contourner la séparation des clients, d’examiner les données d’autres organisations, d’abuser des fonctions vocales ou de l’IA, de harceler ou de pratiquer une discrimination illégale. Vilar peut suspendre l’accès en cas de manquement important, après préavis lorsque possible.</p>
<h2>Avis et documents</h2><p>Les modèles, notamment les avis d’entrée et les documents destinés à la Commission de la location immobilière, servent à automatiser des tâches administratives. Ils ne constituent pas des conseils juridiques. L’exploitant doit vérifier leur conformité aux lois, aux baux et à la situation de chaque immeuble avec son conseiller juridique ou son service de conformité avant utilisation.</p>
<h2>Disponibilité, responsabilité et droit applicable</h2>
<p>Vilar vise une disponibilité élevée. La saisie hors ligne et la synchronisation ultérieure ne garantissent pas un service continu.</p>
<p>Dans la mesure permise par la loi, la responsabilité totale de Vilar se limite aux frais versés par le client pendant les douze mois précédant la réclamation. Aucune partie ne répond des dommages indirects, accessoires, spéciaux ou consécutifs ni des pertes de profits, sauf lorsque la loi interdit cette limitation, notamment en cas de fraude ou de faute intentionnelle.</p>
<p>Les lois de l’Ontario et les lois fédérales du Canada applicables régissent les présentes conditions. Les tribunaux ontariens ont compétence exclusive sous réserve de toute clause d’arbitrage du contrat. Adressez les avis juridiques à <a href="mailto:legal@vilar.ca">legal@vilar.ca</a>.</p>
<p>Les démonstrations peuvent utiliser des données fictives. En cas de divergence avec les tarifs publiés, les conditions commerciales du bon de commande signé prévalent. <Link href="/fr/privacy">Politique de confidentialité</Link></p>
</div></article>}
