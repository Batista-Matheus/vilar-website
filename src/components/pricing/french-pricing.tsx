"use client";
import {useState} from "react";
import Link from "next/link";
import {PricingHoursVisual,featuresFr} from "../heroes/pricing-hours";
import {EnterpriseRow} from "./enterprise";
import {tiers,total} from "@/lib/rates";
import {Perpetual} from "./perpetual";
const money=(n:number)=>n.toLocaleString("fr-CA",{style:"currency",currency:"CAD"});
export function FrenchPricing(){
 const [units,change]=useState(200),[plan,setPlan]=useState(1),[picks,choose]=useState<number[]>([]);
 return <div lang="fr-CA">
 <div className="growth" lang="fr-CA"><section className="g-hero"><div className="g-wrap g-grid">
 <div><span className="g-tag">Tarifs · CAD avant taxes</span><h1>Quel forfait pour votre immeuble?</h1>
 <p>Lya commence à 1,79 $ CA par logement par mois, minimum de 49 $ par immeuble. Comparez les abonnements ou achetez une licence par immeuble. Essayez Vilar gratuitement pendant 30 jours.</p>
 <div className="g-acts"><a className="g-fill" href="#licence">Licence perpétuelle</a><a href="#plans">Abonnements</a></div></div>
 <PricingHoursVisual units={units} onUnitsChange={change} plan={plan} setPlan={setPlan} picks={picks} choose={choose}/>
 </div></section></div>
 <section className="plans" id="plans"><div><span className="eyeline">Abonnements · CAD avant taxes</span><h2>Forfaits pour {units} logements</h2>
 <p>Tarifs mensuels pour un immeuble, avant taxes. <a href="#configure">Modifier le nombre de logements</a></p>
 <div className="tier-grid">{tiers.map((p,i)=><article key={p.name} className={plan===i?"launch":""}>
 <div><h3>{p.name}</h3><p>{featuresFr[i]}</p></div>
 <div><strong>{money(p.rate/100)}</strong><small>par logement par mois</small></div>
 <div><b>{money(total(units,i))} / mois</b><small>{units} logements</small></div>
 <a href="#configure" onClick={()=>setPlan(i)}>{plan===i?"Voir le forfait":"Choisir"} →</a></article>)}<EnterpriseRow units={units}/></div>
 <div className="build-link"><div><h3>Personnalisez Lya Pro</h3><p>Choisissez parmi quatre options. L’appli des résidents est déjà incluse.</p></div><a className="v-btn" href="#configure" onClick={()=>setPlan(-1)}>À la carte →</a></div>
 <p className="mt-6">Les abonnements mensuels sont sans frais d’ouverture. Le devis précise les minutes incluses, le matériel, les dépassements, la durée de l’offre et le renouvellement. <Link href="/fr/pilot">Découvrir l’essai gratuit de 30 jours</Link></p>
 <p><Link href="/fr/faq">Consulter la foire aux questions →</Link></p>
 </div></section><Perpetual units={units} change={change}/></div>
}
