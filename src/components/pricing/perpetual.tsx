"use client";
import {useState,useEffect} from "react";
import {ArrowRight,CheckCircle2,Download,Server,PhoneCall} from "lucide-react";
import {useBooking} from "../booking/booking-context";
import {useFrench} from "../layout/language";
import {estimate,licence,servicePlans} from "@/lib/permanent";
import {total,tiers} from "@/lib/rates";
import {UnitsInput} from "./units-input";

export function Perpetual({units,change}:{units:number;change:(n:number)=>void}){
 const fr=useFrench(), t=(en:string,frText:string)=>fr?frText:en;
 const fmt=new Intl.NumberFormat(fr?"fr-CA":"en-CA",{style:"currency",currency:"CAD"});
 const cash=(cents:number)=>fmt.format(cents/100);
 const {openBooking}=useBooking();
 const [count,pay]=useState<1|3|6>(1),[founding,apply]=useState(false),[plan,select]=useState<0|1|2>(1);
 const [draft,edit]=useState(String(units)),[hosting,host]=useState("200"),[migration,move]=useState("0");
 useEffect(()=>edit(String(units)),[units]);
 const invalid=draft!==String(units);
 const self=plan===2;
 const {upfront,payment,last,monthly,fiveYears}=estimate(units,founding,plan,count);
 const name=self?t("Self-hosted","Autohébergement"):servicePlans[plan].name;
 const valid=!self||[hosting,migration].every(v=>/^\d{1,7}(\.\d{1,2})?$/.test(v));
 const compare=plan===1?3:2;
 const subscription=60*Math.round(total(units,compare)*100);
 const cost=fiveYears+(self?48*Math.round(+hosting*100)+Math.round(+migration*100):0);
 const mo=t("/mo","/mois");
 const schedule=count===1?t("Single payment","Paiement unique"):(count-1)+" × "+cash(payment)+" + "+t("final payment of ","dernier versement de ")+cash(last);
 function request(){
  const notes=[name+(founding?" · Founding Partner":""),units+" "+t("units","logements")+" · CAD "+cash(upfront),schedule,
  t("Vilar from month 13","Vilar dès le 13ᵉ mois")+" · "+cash(monthly)+mo,
  t("Five-year estimate before tax","Estimation sur cinq ans avant taxes")+" · "+cash(cost)].join("\n");
  window.dispatchEvent(new CustomEvent("vilarQuote",{detail:{units,notes}}));
  openBooking("licence");
 }
 return <section id="licence" className="perp"><div className="perp-grid">
 <div className="perp-copy">
 <span className="eyeline">{t("Perpetual licence · CAD","Licence perpétuelle · CAD")}</span>
 <h2>{t("One licence per building.","Une licence par immeuble.")}</h2>
 <p>{t("Pay $59.95 per unit once, with a $5,995 minimum per building. Your first 12 months of selected services are included after activation.","Payez une seule fois 59,95 $ par logement, avec un minimum de 5 995 $ par immeuble. Les services choisis sont inclus pendant les 12 premiers mois suivant l’activation.")}</p>
 <div className="perp-feature"><CheckCircle2/><div><strong>Permanent</strong><p>{t("Vilar Cloud hosting and backups, Lya chat and translation, support and updates.","Hébergement et sauvegardes Vilar Cloud, clavardage et traduction avec Lya, soutien et mises à jour.")}</p></div></div>
 <div className="perp-feature"><PhoneCall/><div><strong>Permanent Plus</strong><p>{t("Add AI phone triage and the OpenLobby smart intercom for $0.30 more per unit per month before minimums.","Ajoutez le triage téléphonique par IA et l’interphone OpenLobby pour 0,30 $ de plus par logement par mois avant les minimums.")}</p></div></div>
 <div className="perp-feature"><Server/><div><strong>{t("Keep your installed version","Conservez la version installée")}</strong><p>{t("After payment in full, run both portals, work requests, bookings, manual inspections, parking and lockers on a compatible server, even if you end paid services.","Une fois la licence payée, les deux portails, les demandes, les réservations, les inspections manuelles, le stationnement et les casiers restent accessibles sur votre serveur compatible, même sans services payants.")}</p></div></div>
 <details><summary>{t("How do activation and hosting work?","Comment fonctionnent l’activation et l’hébergement?")}</summary>
 <p>{t("The first payment is due at activation after the free 60-day pilot. The licence stays with one building through management changes. Ending services does not cancel unpaid instalments. Additional units require licensing.","Le premier paiement est exigible à l’activation après l’essai gratuit de 60 jours. La licence reste liée à l’immeuble même si la gestion change. Les versements impayés restent dus à l’arrêt des services. Il faut une licence pour les logements supplémentaires.")}</p>
 <p>{t("Choose individual services by quote. Before ending hosting, migrate and test your installation and backups. You manage security and recovery on your server. We propose 36 months of critical application fixes independent of support.","Vous pouvez demander un devis à la carte. Migrez et testez l’installation et les sauvegardes avant de quitter notre hébergement. Vous gérez la sécurité et la restauration sur votre serveur. Nous proposons 36 mois de correctifs critiques, même sans soutien payant.")}</p></details>
 <a download href={fr?"/Vilar-Operations-FR.pdf":"/Vilar-Operations-EN.pdf"}><Download size={17}/>{t("Download the proposal (PDF)","Télécharger la proposition (PDF)")}</a>
 </div>
 <div className="perp-panel">
 <div className="perp-row"><label htmlFor="lic-count">{t("Units in one building","Logements dans un immeuble")}</label><UnitsInput id="lic-count" units={units} draft={draft} edit={edit} change={change}/></div>
 <input type="range" min={1} max={Math.max(2000,units)} value={units} aria-label={t("Licence units","Logements à inclure")} onChange={e=>{edit(e.target.value);change(+e.target.value)}}/>
 {invalid&&<small role="alert">{t("Enter 1 to 10,000 whole units. Showing ","Entrez de 1 à 10 000 logements. Calcul pour ")}{units}.</small>}
 <label className="perp-service"><input type="checkbox" checked={founding} onChange={e=>apply(e.target.checked)}/><span>Founding Partner<small>{t("First three companies, subject to approval. Licence discount only. The $5,995 minimum still applies.","Trois premières entreprises, sous réserve d’approbation. Réduction sur la licence seulement. Minimum de 5 995 $.")}</small></span><span>{cash(licence.founding)}<small>/{t("unit","logement")}</small></span></label>
 <div className="perp-methods">{([1,3,6] as const).map(n=><button key={n} aria-pressed={n===count} onClick={()=>pay(n)}>{n===1?t("Pay in full","En entier"):n+t(" months"," mois")}</button>)}</div>
 <div className="perp-bill" aria-live="polite"><small>{t("Licence total","Total de la licence")} · {units} {t("units","logements")} {upfront===licence.floor&&t("· Building minimum","· Minimum par immeuble")}</small><b data-testid="licence">{cash(upfront)}</b>{schedule}</div>
 <strong>{t("Choose your service package","Choisissez vos services")}</strong>
 <small>{t("Included for year one. Monthly pricing from month 13.","Inclus la première année. Tarifs mensuels dès le 13ᵉ mois.")}</small>
 {servicePlans.map((p,i)=><button className="service-choice" key={p.name} aria-pressed={plan===i} onClick={()=>select(i===0?0:1)}><strong>{p.name}</strong><span>{cash(Math.max(p.min,p.rate*units))}{mo}</span><small>{cash(p.rate)} / {t("unit","logement")} · {t("Minimum ","Minimum ")}{cash(p.min)}{mo}</small></button>)}
 <button className="service-choice" aria-pressed={self} onClick={()=>select(2)}>{t("Self-host without paid services after year one","Autohébergement sans services payants après un an")}</button>
 {self&&<div className="perp-self">
 <label className="perp-row">{t("Monthly hosting estimate","Hébergement mensuel estimé")}<input type="number" min="0" step=".01" value={hosting} onChange={e=>host(e.target.value)}/></label>
 <label className="perp-row">{t("One-time migration","Migration unique")}<input type="number" min="0" step=".01" value={migration} onChange={e=>move(e.target.value)}/></label>
 {!valid&&<small role="alert">{t("Enter a non-negative cost with up to two decimals.","Entrez un montant positif ou nul à deux décimales au maximum.")}</small>}</div>}
 <div className="perp-row perp-month" aria-live="polite"><strong>{t("Vilar from month 13","Vilar dès le 13ᵉ mois")}</strong><b data-testid="monthly">{cash(monthly)}{mo}</b></div>
 <details open><summary>{t("Five-year comparison","Comparaison sur cinq ans")}</summary>
 <div className="perp-row"><span>{t("Licence and services","Licence et services")}</span><strong data-testid="five">{valid?cash(cost):"—"}</strong></div>
 <div className="perp-row"><span>{tiers[compare].name}</span><strong>{cash(subscription)}</strong></div>
 {valid&&<div className="perp-row"><span>{cost<=subscription?t("Estimated savings","Économies estimées"):t("Additional cost","Coût supplémentaire")}</span><strong>{cash(Math.abs(subscription-cost))}</strong></div>}
 <small>{t("Licence plus 48 months of services or your hosting and migration estimates, compared with 60 subscription months at today’s rates. Features may differ.","Licence et 48 mois de services ou vos frais estimés d’hébergement et de migration, comparés à 60 mois d’abonnement aux tarifs actuels. Les fonctions peuvent varier.")}</small></details>
 <button className="v-btn" onClick={request} disabled={invalid||!valid}>{t("Request a licence review","Demander une proposition")} <ArrowRight size={17}/></button>
 <small>{t("CAD before tax. Subject to technical review and a signed quote confirming annual adjustments, storage, AI and voice allowances, overages and renewal terms. Hardware, installation and custom work are quoted separately.","CAD avant taxes. Sous réserve d’une vérification technique et d’un devis signé précisant les ajustements annuels, le stockage, les quotas d’IA et de téléphonie, les dépassements et le renouvellement. Matériel, installation et travaux sur mesure en sus.")}</small>
 </div></div></section>;
}
