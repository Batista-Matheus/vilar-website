"use client";
import {useState} from "react";
import Link from "next/link";
import {PricingHoursVisual,featuresFr} from "../heroes/pricing-hours";
import {tiers,regular,total,enterprise} from "@/lib/rates";
import {Perpetual} from "./perpetual";
const money=(n:number)=>n.toLocaleString("fr-CA",{style:"currency",currency:"CAD"});
export function FrenchPricing(){
 const [units,change]=useState(200),[plan,setPlan]=useState(3),[picks,choose]=useState<number[]>([]);
 return <div lang="fr-CA">
 <div className="growth" lang="fr-CA"><section className="g-hero"><div className="g-wrap g-grid">
 <div><span className="g-tag">Tarifs · CAD avant taxes</span><h1>Quel forfait pour votre immeuble?</h1>
 <p>Comparez les abonnements à partir de 1,95 $ par logement par mois ou composez votre forfait à la carte. Comparez aussi les licences perpétuelles avec hébergement Vilar ou sur votre propre serveur.</p>
 <div className="g-acts"><a className="g-fill" href="#licence">Licence perpétuelle</a><a href="#plans">Abonnements</a></div></div>
 <PricingHoursVisual units={units} onUnitsChange={change} plan={plan} setPlan={setPlan} picks={picks} choose={choose}/>
 </div></section></div>
 <Perpetual units={units} change={change}/>
 <section className="plans" id="plans"><div><span className="eyeline">Abonnements · CAD avant taxes</span><h2>Forfaits pour {units} logements</h2>
 <p>Tarifs mensuels pour un immeuble, minimums compris. <a href="#configure">Modifier le nombre de logements</a></p>
 <div className="tier-grid">{tiers.map((p,i)=><article key={p.name} className={regular(i)?"launch":""}>
 <div><h3>{p.name}{!!regular(i)&&<em>{i===3?"Meilleur choix · Lancement":"Lancement"}</em>}</h3><p>{featuresFr[i]}</p></div>
 <div><strong>{i===enterprise?"Dès ":""}{!!regular(i)&&<s>{money(regular(i)/100)}</s>}{money(p.rate/100)}</strong><small>par logement par mois</small></div>
 <div><b>{i===enterprise?"Dès ":""}{money(total(units,i))} / mois</b><small>Minimum de {money(p.min)}{i===enterprise?" · Sur devis":""}</small></div>
 <a href="#configure" onClick={()=>setPlan(i)}>{plan===i?"Voir le forfait":"Choisir"} →</a></article>)}</div>
 <div className="build-link"><div><h3>Des besoins particuliers?</h3><p>Ajoutez des modules au forfait Core.</p></div><a className="v-btn" href="#configure" onClick={()=>setPlan(-1)}>À la carte →</a></div>
 <p className="mt-6">Les abonnements mensuels sont sans frais d’ouverture. Le devis précise les minutes incluses, le matériel, les dépassements, la durée de l’offre et le renouvellement. <Link href="/fr/pilot">Découvrir l’essai gratuit de 60 jours</Link></p>
 <p><Link href="/fr/faq">Consulter la foire aux questions →</Link></p>
 </div></section></div>
}
