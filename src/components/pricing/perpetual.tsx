"use client";
import {useState,useEffect} from "react";
import {ArrowRight,CheckCircle2,Download,Server,PhoneCall} from "lucide-react";
import {useBooking} from "../booking/booking-context";
import {useFrench} from "../layout/language";
import {estimate,licence,servicePlans,selfHosted,selfOptions,compareHosting,parseCost,selfPricing,serviceMonths,breakEvenYear} from "@/lib/permanent";
import {BillingSwitch} from "./billing-switch";
import {bill,tiers} from "@/lib/rates";
import {UnitsInput} from "./units-input";

export function Perpetual({units,change,annual:cycle,setAnnual:onCycle}:{units:number;change:(n:number)=>void;annual?:boolean;setAnnual?:(annual:boolean)=>void}){
 const [local,setLocal]=useState(true);
 const prepaid=cycle??local;
 const setPrepaid=onCycle??setLocal;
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
 const [typed,setTyped]=useState<string|null>(null),[hosting,host]=useState(""),[migration,move]=useState("");
 // Keep only incomplete input locally. Valid counts come from the shared calculator.
 const draft=typed??String(units);
 const edit=(value:string)=>setTyped(value===String(units)?null:value);
 const setUnits=(value:number)=>{setTyped(null);change(value)};
 const invalid=typed!==null;
 const self=plan===2;
 const {upfront,rate,floor,payment,last,monthly,yearly,fiveYears}=estimate(units,founding,plan,count,prepaid);
 const name=self?t("Self-Hosting","Autohébergement"):servicePlans[plan].name;
 const service=plan===2?null:servicePlans[plan];
 const minimumApplies=service!==null && units*service.rate<service.min;
 const serviceFactor=prepaid?serviceMonths:1;
 const rateNote=service && (cash(service.rate*serviceFactor)+" / "+t("unit","logement")+" · "+
   (prepaid?t("Annual minimum","Minimum annuel"):t("Monthly minimum","Minimum mensuel"))+" "+cash(service.min*serviceFactor)+(minimumApplies?t(" (applied)"," (appliqué)"):""));
 const mo=t("/mo","/mois");
 const cycleLabel=prepaid?t("/yr prepaid","/an à l’avance"):mo;
 const serviceLabel=self?mo:cycleLabel;
 const unit=t("unit","logement");
 const hostingCost=parseCost(hosting),migrationCost=parseCost(migration);
 const valid=!self||(hostingCost!==null&&migrationCost!==null);
 const compare=2;
 const subMonthly=bill(units,compare);
 const subYear=prepaid?bill(units,compare,0,true):12*subMonthly;
 const subscription=5*subYear;
 const baseline=tiers[compare].name+" · "+(prepaid?t("yearly","annuel"):t("monthly","mensuel"));
 const canRequest=!invalid&&(!self||((!hosting||hostingCost!==null)&&(!migration||migrationCost!==null)));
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
 const ongoing=self?monthlyExtras:prepaid?yearly:monthly;
 const annualBreak=breakEvenYear(upfront+(migrationCost??0),subYear,12*((hostingCost??0)+monthlyExtras)+annual);
 const percent=new Intl.NumberFormat(fr?"fr-CA":"en-CA",{style:"percent",maximumFractionDigits:1}).format(Math.abs(savings)/subscription);
 const noBreak=t("No break-even at these costs","Aucune économie à ces coûts");
 const when=prepaid?(annualBreak===null?noBreak:t("End of year ","Fin de l’année ")+annualBreak):
  hosted.breakEven===null?noBreak:t("Month ","Mois ")+hosted.breakEven.toLocaleString(fr?"fr-CA":"en-CA");
 const schedule=count===1?t("Single payment","Paiement unique"):(count-1)+" × "+cash(payment)+" + "+t("final payment of ","dernier versement de ")+cash(last);
 function summary(){
  const notes=[name+(!self&&founding?" · Founding Partner":""),
    units+" "+t("units","logements")+" × "+cash(rate)+" · "+t("Minimum ","Minimum ")+cash(floor),
    t("Licence total","Total de la licence")+" · CAD "+cash(upfront)+" · "+schedule,
    t("Vilar from month 13","Vilar dès le 13ᵉ mois")+" · "+cash(ongoing)+serviceLabel,
    ...(rateNote?[rateNote]:[]),
    ...(self?[
      t("Operating costs","Frais d’exploitation")+" · "+(hostingCost===null?"—":cash(hostingCost)+mo),
      t("Migration","Migration")+" · "+(migrationCost===null?"—":cash(migrationCost)),
      ...added.map(k=>labels[k]+" · "+cash(options[k])+(k==="updates"?t("/yr","/an"):mo)),
      ...(valid?[t("Break-even vs ","Seuil de rentabilité par rapport à ")+baseline+" · "+when]:[]),
    ]:[]),
    ...(valid?[t("Five-year estimate before tax","Estimation sur cinq ans avant taxes")+" · "+cash(cost),
    baseline+" · "+cash(subscription)+" · "+(savings>=0?t("Savings","Économies"):t("Additional cost","Coût supplémentaire"))+" "+cash(Math.abs(savings))]:[])
  ].join("\n");
  return notes;
 }
 function request(){
  if(!canRequest)return;
  window.dispatchEvent(new CustomEvent("vilarQuote",{detail:{units,notes:summary()}}));
  openBooking("licence");
 }
 return <section id="licence" className="perp"><div className="perp-grid">
 <div className="perp-copy">
 <span className="eyeline">{t("Perpetual licence · CAD","Licence perpétuelle · CAD")}</span>
 <h2>{t("One licence per building.","Une licence par immeuble.")}</h2>
 <p>{t("Permanent and Permanent Pro cost $59.95 per unit, with a $5,995 building minimum. All licences include your first 12 months of service. After that, prepay nine months for a full year of managed services.","Les licences Permanent et Permanent Pro coûtent 59,95 $ par logement, avec un minimum de 5 995 $ par immeuble. Les 12 premiers mois de service sont inclus. Ensuite, payez 9 mois à l’avance pour une année complète de services gérés.")}</p>
 <div className="perp-feature"><CheckCircle2/><div><strong>Permanent</strong><p>{t("Vilar Cloud hosting and backups, Lya chat and translation, support and updates.","Hébergement et sauvegardes Vilar Cloud, clavardage et traduction avec Lya, soutien et mises à jour.")}</p></div></div>
 <div className="perp-feature"><PhoneCall/><div><strong>Permanent Pro</strong><p>{t("Includes the managed services above plus AI phone triage, Vilar Access and Vilar OS automations. The service rate is an estimate, subject to a written quote.","Ajoute le triage téléphonique par IA, Vilar Access et les automatisations Vilar OS aux services gérés. Tarif estimatif à confirmer par devis.")}</p></div></div>
 <div className="perp-feature"><Server/><div><strong>{t("Self-Hosting","Autohébergement")}</strong>
 <p>{selfPricing(fr)}</p></div></div>
 <details><summary>{t("How do activation and hosting work?","Comment fonctionnent l’activation et l’hébergement?")}</summary>
 <p>{t("Pay in full or in 3 or 6 monthly instalments at the same total price. The first payment is due at activation after the free 30-day pilot. The licence stays with one building through management changes. Ending services does not cancel unpaid instalments. Additional units require licensing.","Payez en entier ou en 3 ou 6 mensualités au même prix total. Le premier paiement est exigible à l’activation après l’essai gratuit de 30 jours. La licence reste liée à l’immeuble même si la gestion change. Les versements impayés restent dus à l’arrêt des services. Il faut une licence pour les logements supplémentaires.")}</p>
 <p>{t("Self-Hosting keeps both portals, work requests, bookings, manual inspections, parking and lockers available. Before ending hosting, migrate and test your installation and backups. You manage security and recovery on your server. We propose 36 months of critical application fixes independent of support.","L’autohébergement conserve les deux portails, les demandes, les réservations, les inspections manuelles, le stationnement et les casiers. Migrez et testez l’installation et les sauvegardes avant de quitter notre hébergement. Vous gérez la sécurité et la restauration sur votre serveur. Nous proposons 36 mois de correctifs critiques, même sans soutien payant.")}</p></details>
 <button type="button" className="perp-save" onClick={()=>window.print()} disabled={invalid||!valid}><Download size={17}/>{t("Print or save this estimate as PDF","Imprimer ou enregistrer l’estimation en PDF")}</button>
 <div className="perp-print">
   <strong>Vilar · {t("Building licence estimate","Estimation de licence par immeuble")}</strong>
   <h2>{name}</h2>
   <p>{t("Your first 12 months of service are included. The first payment is due after the free 30-day pilot.","Les 12 premiers mois de service sont inclus. Le premier paiement est exigible après l’essai gratuit de 30 jours.")}</p>
   <p style={{whiteSpace:"pre-line"}}>{invalid||!valid?"":summary()}</p>
   <p>{t("Estimates in CAD before tax. Prices, allowances, hardware and integrations are subject to a signed quote.","Montants estimatifs en CAD avant taxes. Les prix, les quotas, le matériel et les intégrations sont à confirmer par devis signé.")}</p>
   <p>Vilar Technologies Inc. · support@vilar.ca</p>
 </div>
 </div>
 <div className="perp-panel" id="self-hosting">
 <div className="perp-row"><label htmlFor="lic-count">{t("Units in one building","Logements dans un immeuble")}</label><UnitsInput id="lic-count" units={units} draft={draft} edit={edit} change={setUnits}/></div>
 <input type="range" min={1} max={Math.max(2000,units)} value={units} aria-label={t("Licence units","Logements à inclure")} onChange={e=>setUnits(+e.target.value)}/>
 {invalid&&<small role="alert">{t("Enter 1 to 10,000 whole units. Showing ","Entrez de 1 à 10 000 logements. Calcul pour ")}{units}.</small>}
 <BillingSwitch annual={prepaid} setAnnual={setPrepaid} fr={fr} managed/>
 <div className="perp-options">
 <strong>{t("Choose a licence","Choisissez une licence")}</strong>
 <small>{t("First year included. Service charges begin in month 13.","Première année incluse. Frais de service dès le 13ᵉ mois.")}</small>
 {servicePlans.map((p,i)=><button className="service-choice" key={p.name} aria-pressed={plan===i} onClick={()=>select(i===0?0:1)}><strong>{p.name}{i===1&&<em className="perp-est">{t("Estimate","Estimation")}</em>}</strong><span>{cash(Math.max(p.min,p.rate*units)*serviceFactor)}{cycleLabel}</span><small>{cash(p.rate*serviceFactor)} / {unit} · Minimum {cash(p.min*serviceFactor)}{cycleLabel}</small></button>)}
 <button className="service-choice" aria-pressed={self} onClick={()=>select(2)}>
 <strong>{t("Self-Hosting","Autohébergement")}</strong><span>{cash(0)}{mo} {t("required","obligatoire")}</span>
 <small>{cash(selfHosted.standard)} / {unit} · Minimum {cash(selfHosted.floor)}</small>
 </button></div>
 {!self&&<label className="perp-service"><input type="checkbox" checked={founding} onChange={e=>apply(e.target.checked)}/><span>Founding Partner<small>{t("First three approved companies. The building minimum still applies.","Trois premières entreprises approuvées. Le minimum par immeuble reste en vigueur.")}</small></span><span>{cash(licence.founding)}<small>/{unit}</small></span></label>}
 <div className="perp-methods">{([1,3,6] as const).map(n=><button key={n} aria-pressed={n===count} onClick={()=>pay(n)}>{n===1?t("Pay in full","En entier"):n+t(" months"," mois")}</button>)}</div>
 <div className="perp-bill" aria-live="polite">
   <small>{name} · {!self&&founding?"Founding Partner":t("Standard","Tarif courant")}</small>
   <small>
     {t("Licence total","Total de la licence")} · {units} × {cash(rate)}
     {upfront===floor && <> <span className="inline-block">· {t("Building minimum","Minimum par immeuble")} {cash(floor)}</span></>}
   </small>
   <b data-testid="licence">{cash(upfront)}</b>{schedule}
 </div>
 {self&&<>
 <div className="perp-self">
 <strong>{t("Your costs from month 13","Vos frais dès le 13ᵉ mois")}</strong>
 <small>{t("Include servers, backups, administration, third-party phone and AI charges. Enter zero only if you have no additional cost. Exclude Vilar options selected below.","Comptez serveurs, sauvegardes, gestion, téléphonie et IA externes. Entrez zéro uniquement en l’absence de frais. Excluez les options Vilar ci-dessous.")}</small>
 <label className="perp-row">{t("Monthly operating costs","Frais mensuels d’exploitation")}<input inputMode="decimal" type="text" value={hosting} placeholder="CAD" aria-invalid={hosting!==""&&hostingCost===null} onChange={e=>host(e.target.value)}/></label>
 <label className="perp-row">{t("One-time migration","Migration unique")}<input inputMode="decimal" type="text" value={migration} placeholder="CAD" aria-invalid={migration!==""&&migrationCost===null} onChange={e=>move(e.target.value)}/></label>
 {!valid&&(!hosting||!migration)&&<small>{t("Enter both costs to see your comparison.","Indiquez les deux coûts pour comparer.")}</small>}
 {!valid&&hosting&&migration&&<small role="alert">{t("Enter $0 to $9,999,999.99 with no thousands separators and up to two decimals.","Entrez de 0 à 9 999 999,99 $ sans séparateurs de milliers, avec deux décimales au maximum.")}</small>}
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
 <div className="perp-row perp-month" aria-live="polite"><strong>{t("Vilar from month 13","Vilar dès le 13ᵉ mois")}</strong><b data-testid="monthly">{cash(ongoing)}{serviceLabel}</b>
 {minimumApplies&&<small className="w-full">{t("The service minimum applies. Effective rate per unit","Le minimum s’applique. Tarif effectif par logement")} · {cash(ongoing/units)}{serviceLabel}</small>}
 {!self&&prepaid&&<small className="w-full">{t("Equivalent per unit per month","Équivalent par logement par mois")} · {cash(yearly/(12*units))}</small>}
 {annual>0&&<small className="w-full">+ {cash(annual)} {t("billed annually for updates","par an pour les mises à jour")}</small>}</div>
 {self&&<div className="payback" aria-live="polite">
 <small>{t("Estimated break-even vs Vilar OS","Seuil de rentabilité estimé par rapport à Vilar OS")}</small>
 <strong data-testid="break-even">{valid?when:"—"}</strong>
 <small>{prepaid?t("First year-end when total costs stay below the prepaid subscription.","Première fin d’année où le total demeure inférieur à l’abonnement annuel."):t("First month your total stays below the monthly subscription.","Premier mois où vos dépenses restent inférieures à l’abonnement mensuel.")}</small>
 </div>}
 <details open><summary>{t("Five-year comparison","Comparaison sur cinq ans")}</summary>
 <div className="perp-row"><span>{self?t("Total self-hosted cost","Coût total en autohébergement"):t("Licence and services","Licence et services")}</span><strong data-testid="five">{valid?cash(cost):"—"}</strong></div>
 {valid&&<div className="perp-row"><span>{t("Average per unit per month","Moyenne par logement par mois")}</span><strong>{cash(cost/(60*units))}</strong></div>}
 <div className="perp-row"><span>{baseline}</span><strong>{cash(subscription)}</strong></div>
 {valid&&<div className="perp-row"><span>{cost<=subscription?t("Estimated savings","Économies estimées"):t("Additional cost","Coût supplémentaire")}</span><strong>{cash(Math.abs(savings))}{!self&&savings>0&&" · "+percent}</strong></div>}
 {valid&&savings<0&&<small>{t("For this building, the Vilar OS subscription costs less over five years.","Pour cet immeuble, l’abonnement à Vilar OS coûte moins cher sur cinq ans.")}</small>}
 <small>{t("Five years at today’s prices, including migration costs entered. Year one is included with the licence. From year two, services depend on your selection. Permanent excludes Pro phone and automation features.","Cinq ans à prix constants, frais de migration saisis compris. La première année est incluse dans la licence. Les services choisis suivent dès la deuxième année. Permanent exclut la téléphonie et les automatisations Pro.")}</small></details>
 <button className="v-btn" onClick={request} disabled={!canRequest}>{t("Request a licence review","Demander une proposition")} <ArrowRight size={17}/></button>
 <small>{t("CAD before tax. Subject to technical review and a signed quote confirming annual adjustments, storage, AI and voice allowances, overages and renewal terms. Hardware, installation and custom work are quoted separately.","CAD avant taxes. Sous réserve d’une vérification technique et d’un devis signé précisant les ajustements annuels, le stockage, les quotas d’IA et de téléphonie, les dépassements et le renouvellement. Matériel, installation et travaux sur mesure en sus.")}</small>
 </div></div></section>;
}
