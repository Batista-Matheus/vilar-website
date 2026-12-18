"use client";
import {useState,useEffect} from "react";
import {ArrowRight,CheckCircle2,Download,Server,PhoneCall} from "lucide-react";
import {useBooking} from "../booking/booking-context";
import {useFrench} from "../layout/language";
import {estimate,licence,servicePlans,selfHosted,selfOptions,compareHosting,parseCost} from "@/lib/permanent";
import {total,tiers} from "@/lib/rates";
import {UnitsInput} from "./units-input";

export function Perpetual({units,change}:{units:number;change:(n:number)=>void}){
 const fr=useFrench(), t=(en:string,frText:string)=>fr?frText:en;
 const fmt=new Intl.NumberFormat(fr?"fr-CA":"en-CA",{style:"currency",currency:"CAD"});
 const cash=(cents:number)=>fmt.format(cents/100);
 const {openBooking}=useBooking();
 const [count,pay]=useState<1|3|6>(1),[founding,apply]=useState(false),[plan,select]=useState<0|1|2>(1);
 useEffect(()=>{
   const sync=()=>{if(location.hash==="#self-hosting") select(2)};
   sync();
   window.addEventListener("hashchange",sync);
   return ()=>window.removeEventListener("hashchange",sync);
 },[]);
 const [typed,setTyped]=useState<string|null>(null),[hosting,host]=useState("200"),[migration,move]=useState("0");
 // Keep only incomplete input locally. Valid counts come from the shared calculator.
 const draft=typed??String(units);
 const edit=(value:string)=>setTyped(value===String(units)?null:value);
 const setUnits=(value:number)=>{setTyped(null);change(value)};
 const invalid=typed!==null;
 const self=plan===2;
 const {upfront,rate,floor,payment,last,monthly,fiveYears}=estimate(units,founding,plan,count);
 const name=self?t("Self-Hosting","Autohébergement"):servicePlans[plan].name;
 const service=plan===2?null:servicePlans[plan];
 const minimumApplies=service!==null && units*service.rate<service.min;
 const rateNote=service && (cash(service.rate)+" / "+t("unit","logement")+" · "+
   t("Monthly minimum","Minimum mensuel")+" "+cash(service.min)+(minimumApplies?t(" (applied)"," (appliqué)"):""));
 const mo=t("/mo","/mois");
 const unit=t("unit","logement");
 const hostingCost=parseCost(hosting),migrationCost=parseCost(migration);
 const valid=!self||(hostingCost!==null&&migrationCost!==null);
 const compare=2;
 const subMonthly=Math.round(total(units,compare)*100);
 const subscription=60*subMonthly;
 const options=selfOptions(units,upfront);
 type Extra=keyof typeof options;
 const [added,setAdded]=useState<Extra[]>([]);
 const labels:Record<Extra,string>={
   support:t("Technical support","Soutien technique"),
   lya:"Lya AI",
   voice:t("AI Phone Triage + Vilar Access","Triage par IA + Vilar Access"),
   updates:t("Annual updates","Mises à jour annuelles"),
 };
 const monthlyExtras=self?added.reduce((sum,k)=>sum+(k==="updates"?0:options[k]),0):0;
 const annual=self&&added.includes("updates")?options.updates:0;
 const hosted=compareHosting(upfront,subMonthly,hostingCost??0,migrationCost??0,monthlyExtras,annual);
 const cost=self?hosted.fiveYears:fiveYears;
 const savings=subscription-cost;
 const percent=new Intl.NumberFormat(fr?"fr-CA":"en-CA",{style:"percent",maximumFractionDigits:1}).format(Math.abs(savings)/subscription);
 const when=hosted.breakEven===null?t("No break-even at these costs","Aucune économie à ces coûts"):
   t("Month ","Mois ")+hosted.breakEven.toLocaleString(fr?"fr-CA":"en-CA");
 const schedule=count===1?t("Single payment","Paiement unique"):(count-1)+" × "+cash(payment)+" + "+t("final payment of ","dernier versement de ")+cash(last);
 function summary(){
  const notes=[name+(founding?" · Founding Partner":self?t(" · Launch"," · Lancement"):""),
    units+" "+t("units","logements")+" × "+cash(rate)+" · "+t("Minimum ","Minimum ")+cash(floor),
    t("Licence total","Total de la licence")+" · CAD "+cash(upfront)+" · "+schedule,
    t("Vilar from month 13","Vilar dès le 13ᵉ mois")+" · "+cash(monthly+monthlyExtras)+mo,
    ...(rateNote?[rateNote]:[]),
    ...(self?[
      t("Hosting estimate","Hébergement estimé")+" · "+cash(hostingCost!)+mo,
      t("Migration","Migration")+" · "+cash(migrationCost!),
      ...added.map(k=>labels[k]+" · "+cash(options[k])+(k==="updates"?t("/yr","/an"):mo)),
      t("Savings vs Vilar OS","Économies par rapport à Vilar OS")+" · "+when,
    ]:[]),
    t("Five-year estimate before tax","Estimation sur cinq ans avant taxes")+" · "+cash(cost)
  ].join("\n");
  return notes;
 }
 function request(){
  if(invalid||!valid)return;
  window.dispatchEvent(new CustomEvent("vilarQuote",{detail:{units,notes:summary()}}));
  openBooking("licence");
 }
 return <section id="licence" className="perp"><div className="perp-grid">
 <div className="perp-copy">
 <span className="eyeline">{t("Perpetual licence · CAD","Licence perpétuelle · CAD")}</span>
 <h2>{t("One licence per building.","Une licence par immeuble.")}</h2>
 <p>{t("Permanent and Permanent Pro cost $59.95 per unit, with a $5,995 building minimum. All three licences include the first 12 months of service after activation.","Les licences Permanent et Permanent Pro coûtent 59,95 $ par logement, avec un minimum de 5 995 $ par immeuble. Les trois licences incluent les 12 premiers mois de service après l’activation.")}</p>
 <div className="perp-feature"><CheckCircle2/><div><strong>Permanent</strong><p>{t("Vilar Cloud hosting and backups, Lya chat and translation, support and updates.","Hébergement et sauvegardes Vilar Cloud, clavardage et traduction avec Lya, soutien et mises à jour.")}</p></div></div>
 <div className="perp-feature"><PhoneCall/><div><strong>Permanent Pro</strong><p>{t("Includes the managed services above plus AI phone triage, Vilar Access and Vilar OS automations. The service rate is an estimate, subject to a written quote.","Ajoute le triage téléphonique par IA, Vilar Access et les automatisations Vilar OS aux services gérés. Tarif estimatif à confirmer par devis.")}</p></div></div>
 <div className="perp-feature"><Server/><div><strong>{t("Self-Hosting","Autohébergement")}</strong>
 <p>{t("Pay $74.95 per unit at launch (regularly $89.95), with a $7,495 minimum. From month 13, run the paid-up version on your own compatible server with no required monthly Vilar fees.","Payez 74,95 $ par logement au lancement (tarif courant de 89,95 $), avec un minimum de 7 495 $. Dès le 13ᵉ mois, utilisez la version acquise sur votre serveur compatible sans mensualité obligatoire à Vilar.")}</p></div></div>
 <details><summary>{t("How do activation and hosting work?","Comment fonctionnent l’activation et l’hébergement?")}</summary>
 <p>{t("The first payment is due at activation after the free 30-day pilot. The licence stays with one building through management changes. Ending services does not cancel unpaid instalments. Additional units require licensing.","Le premier paiement est exigible à l’activation après l’essai gratuit de 30 jours. La licence reste liée à l’immeuble même si la gestion change. Les versements impayés restent dus à l’arrêt des services. Il faut une licence pour les logements supplémentaires.")}</p>
 <p>{t("Self-Hosting keeps both portals, work requests, bookings, manual inspections, parking and lockers available. Before ending hosting, migrate and test your installation and backups. You manage security and recovery on your server. We propose 36 months of critical application fixes independent of support.","L’autohébergement conserve les deux portails, les demandes, les réservations, les inspections manuelles, le stationnement et les casiers. Migrez et testez l’installation et les sauvegardes avant de quitter notre hébergement. Vous gérez la sécurité et la restauration sur votre serveur. Nous proposons 36 mois de correctifs critiques, même sans soutien payant.")}</p></details>
 <button type="button" className="perp-save" onClick={()=>window.print()} disabled={invalid||!valid}><Download size={17}/>{t("Print or save this estimate as PDF","Imprimer ou enregistrer l’estimation en PDF")}</button>
 <div className="perp-print">
   <strong>Vilar · {t("Building licence estimate","Estimation de licence par immeuble")}</strong>
   <h2>{name}</h2>
   <p>{t("Your first 12 months of service are included. The first payment is due after the free 30-day pilot.","Les 12 premiers mois de service sont inclus. Le premier paiement est exigible après l’essai gratuit de 30 jours.")}</p>
   <p style={{whiteSpace:"pre-line"}}>{invalid||!valid?"":summary()}</p>
   <p>{t("Five years of Vilar OS","Vilar OS sur cinq ans")} · {cash(subscription)}</p>
   <p>{t("Estimates in CAD before tax. Prices, allowances, hardware and integrations are subject to a signed quote.","Montants estimatifs en CAD avant taxes. Les prix, les quotas, le matériel et les intégrations sont à confirmer par devis signé.")}</p>
   <p>Vilar Technologies Inc. · support@vilar.ca</p>
 </div>
 </div>
 <div className="perp-panel" id="self-hosting">
 <div className="perp-row"><label htmlFor="lic-count">{t("Units in one building","Logements dans un immeuble")}</label><UnitsInput id="lic-count" units={units} draft={draft} edit={edit} change={setUnits}/></div>
 <input type="range" min={1} max={Math.max(2000,units)} value={units} aria-label={t("Licence units","Logements à inclure")} onChange={e=>setUnits(+e.target.value)}/>
 {invalid&&<small role="alert">{t("Enter 1 to 10,000 whole units. Showing ","Entrez de 1 à 10 000 logements. Calcul pour ")}{units}.</small>}
 <div className="perp-options">
 <strong>{t("Choose a licence","Choisissez une licence")}</strong>
 <small>{t("First year included. Monthly prices start in month 13.","Première année incluse. Tarifs mensuels dès le 13ᵉ mois.")}</small>
 {servicePlans.map((p,i)=><button className="service-choice" key={p.name} aria-pressed={plan===i} onClick={()=>select(i===0?0:1)}><strong>{p.name}{i===1&&<em className="perp-est">{t("Estimate","Estimation")}</em>}</strong><span>{cash(Math.max(p.min,p.rate*units))}{mo}</span><small>{cash(p.rate)} / {unit} · Minimum {cash(p.min)}{mo}</small></button>)}
 <button className="service-choice" aria-pressed={self} onClick={()=>select(2)}>
 <strong>{t("Self-Hosting","Autohébergement")}</strong><span>{cash(0)}{mo} {t("required","obligatoire")}</span>
 <small>{t("Launch","Lancement")} · <s>{cash(selfHosted.standard)}</s> {cash(selfHosted.launch)} / {unit} · Minimum {cash(selfHosted.floor)}</small>
 </button></div>
 <label className="perp-service"><input type="checkbox" checked={founding} onChange={e=>apply(e.target.checked)}/><span>Founding Partner<small>{t("First three approved companies. The building minimum still applies.","Trois premières entreprises approuvées. Le minimum par immeuble reste en vigueur.")}</small></span><span>{cash(self?selfHosted.founding:licence.founding)}<small>/{unit}</small></span></label>
 <div className="perp-methods">{([1,3,6] as const).map(n=><button key={n} aria-pressed={n===count} onClick={()=>pay(n)}>{n===1?t("Pay in full","En entier"):n+t(" months"," mois")}</button>)}</div>
 <div className="perp-bill" aria-live="polite">
   <small>{name} · {founding?"Founding Partner":self?t("Launch","Lancement"):t("Standard","Tarif courant")}</small>
   <small>
     {t("Licence total","Total de la licence")} · {units} × {cash(rate)}
     {upfront===floor && <> <span className="inline-block">· {t("Building minimum","Minimum par immeuble")} {cash(floor)}</span></>}
   </small>
   <b data-testid="licence">{cash(upfront)}</b>{schedule}
 </div>
 {self&&<>
 <div className="perp-self">
 <strong>{t("Your costs from month 13","Vos frais dès le 13ᵉ mois")}</strong>
 <small>{t("Enter your own estimates in CAD. These are not Vilar fees.","Indiquez vos estimations en dollars canadiens. Vilar ne facture pas ces montants.")}</small>
 <label className="perp-row">{t("Monthly hosting estimate","Hébergement mensuel estimé")}<input inputMode="decimal" type="text" value={hosting} aria-invalid={hostingCost===null} onChange={e=>host(e.target.value)}/></label>
 <label className="perp-row">{t("One-time migration","Migration unique")}<input inputMode="decimal" type="text" value={migration} aria-invalid={migrationCost===null} onChange={e=>move(e.target.value)}/></label>
 {!valid&&<small role="alert">{t("Enter $0 to $9,999,999.99 with no thousands separators and up to two decimals.","Entrez de 0 à 9 999 999,99 $ sans séparateurs de milliers, avec deux décimales au maximum.")}</small>}
 </div>
 <details className="optional-services"><summary>{t("Optional Vilar services","Services Vilar facultatifs")} {added.length>0&&"("+added.length+")"}</summary>
 <small>{t("Select extras to include them from month 13. Support uses its starting price.","Sélectionnez les options à inclure dès le 13ᵉ mois. Le soutien est calculé au tarif de départ.")}</small>
 {(Object.keys(options) as Extra[]).map(k=><label className="perp-service" key={k}>
 <input type="checkbox" checked={added.includes(k)} onChange={()=>setAdded(prev=>prev.includes(k)?prev.filter(v=>v!==k):[...prev,k])}/>
 <span>{labels[k]}<small>{k==="updates"?t("10% of your licence per year","10 % de la licence par an"):k==="support"?t("Starting price","À partir de"):k==="voice"?t("$0.30/unit · Minutes limited by quote","0,30 $/logement · Minutes selon le devis"):t("$0.50/unit per month","0,50 $/logement par mois")}</small></span>
 <span>{cash(options[k])}{k==="updates"?t("/yr","/an"):mo}</span></label>)}
 <small>{t("Additional training is $150/hour. Installation, migration, equipment and custom development are quoted separately. Include migration once in your estimate. Other one-time work and usage overages are excluded.","Formation supplémentaire à 150 $/h. Installation, migration, matériel et développement sur mesure sur devis. Comptez la migration une seule fois. Les autres travaux ponctuels et les dépassements sont exclus.")}</small>
 </details>
 </>}
 <div className="perp-row perp-month" aria-live="polite"><strong>{t("Vilar from month 13","Vilar dès le 13ᵉ mois")}</strong><b data-testid="monthly">{cash(monthly+monthlyExtras)}{mo}</b>
 {minimumApplies&&<small className="w-full">{t("The monthly minimum applies. Effective rate per unit","Le minimum mensuel s’applique. Tarif effectif par logement")} · {cash(monthly/units)}{mo}</small>}
 {annual>0&&<small className="w-full">+ {cash(annual)} {t("billed annually for updates","par an pour les mises à jour")}</small>}</div>
 {self&&<div className="payback" aria-live="polite">
 <small>{t("Estimated break-even vs Vilar OS","Seuil de rentabilité estimé par rapport à Vilar OS")}</small>
 <strong data-testid="break-even">{valid?when:"—"}</strong>
 <small>{t("First month your total stays below the subscription, including migration, hosting and selected extras.","Premier mois où votre coût total reste inférieur à celui de l’abonnement, migration, hébergement et options compris.")}</small>
 </div>}
 <details open><summary>{t("Five-year comparison","Comparaison sur cinq ans")}</summary>
 <div className="perp-row"><span>{self?t("Total self-hosted cost","Coût total en autohébergement"):t("Licence and services","Licence et services")}</span><strong data-testid="five">{valid?cash(cost):"—"}</strong></div>
 <div className="perp-row"><span>{tiers[compare].name}</span><strong>{cash(subscription)}</strong></div>
 {valid&&<div className="perp-row"><span>{cost<=subscription?t("Estimated savings","Économies estimées"):t("Additional cost","Coût supplémentaire")}</span><strong>{cash(Math.abs(savings))}{self&&" · "+percent}</strong></div>}
 <small>{t("We compare the licence and 48 months of service with 60 months of Vilar OS. The estimate includes any migration cost you entered. Rates are held flat. Features may differ.","Licence, 48 mois de coûts récurrents et frais de migration éventuels, comparés à 60 mois d’abonnement à tarifs constants. Les fonctions peuvent varier.")}</small></details>
 <button className="v-btn" onClick={request} disabled={invalid||!valid}>{t("Request a licence review","Demander une proposition")} <ArrowRight size={17}/></button>
 <small>{t("CAD before tax. Subject to technical review and a signed quote confirming annual adjustments, storage, AI and voice allowances, overages and renewal terms. Hardware, installation and custom work are quoted separately.","CAD avant taxes. Sous réserve d’une vérification technique et d’un devis signé précisant les ajustements annuels, le stockage, les quotas d’IA et de téléphonie, les dépassements et le renouvellement. Matériel, installation et travaux sur mesure en sus.")}</small>
 </div></div></section>;
}
