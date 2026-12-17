"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Building2, CreditCard, Layers, Plus, Search, ShieldCheck, Sprout, X } from "lucide-react";
import { useBooking } from "@/components/booking/booking-context";
import { topics } from "./answers";
import "./faq.css";

const icons = [Layers, Sprout, CreditCard, Building2, ShieldCheck];
const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function Floors() {
  return <svg aria-hidden="true" className="faq-floors" viewBox="0 0 520 360" fill="none">
    <defs>
      <pattern id="faq-grid" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 0L40 20M0 20L40 0" stroke="#bcddd7" strokeOpacity=".14" strokeWidth=".7"/></pattern>
      <linearGradient id="faq-glass" x2="1" y2="1"><stop stopColor="#487579"/><stop offset="1" stopColor="#10262b"/></linearGradient>
      <linearGradient id="faq-roof" x2="1" y2="1"><stop stopColor="#dcff88"/><stop offset="1" stopColor="#94db24"/></linearGradient>
    </defs>
    <path fill="url(#faq-grid)" d="M0 0H520V360H0z"/>
    <g transform="translate(260 90)" strokeLinejoin="round">
      <path d="M-136 -60V210M136 -60V210M0 -120V290" stroke="#c7faaa" opacity=".6" strokeDasharray="3 6"/>
      {[2,1,0].map(i=><g key={i} transform={`translate(0 ${i*72})`}>
        <g className="faq-floor">
          <path d="M-136 0v12L0 80l136-68V0" fill={i?"#17353a":"#609d17"} stroke={i?"#709797":"#cffe76"}/>
          <path d="M0 68v12L-136 12V0" fill="#fff" opacity=".18"/>
          <path d="M0 -68 136 0 0 68 -136 0Z" fill={i?"url(#faq-glass)":"url(#faq-roof)"} stroke={i?"#abd8d4":"#efffbd"} />
          <path d="M0 -58 116 0 0 58 -116 0Z M-58 -29 58 29 M-65 25.5 51 -32.5 M-30 43 7 24.5 M-35 -40.5 -10 -28" stroke={i?"#c2e2df":"#4b770d"} opacity=".5"/>
        </g>
      </g>)}
    </g>
  </svg>;
}

export function FAQ({fr = false}:{fr?: boolean}) {
  const { openBooking } = useBooking();
  const [query, setQuery] = useState("");
  const [category, select] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  const lang = fr ? 1 : 0;
  const words = normalize(query).split(" ");
  const matches = topics.map(({items, label}) => ({
    label:label[lang],
    items:items.filter(({q,a}) => {
      const text = normalize([label[lang], q[lang], a[lang]].join(" "));
      return words.every(word => text.includes(word));
    })
  }));
  const total = matches.reduce((n,t)=>n+t.items.length,0);
  const counts = [total,...matches.map(t=>t.items.length)];
  const placeholder = fr ? "Rechercher dans la FAQ" : "Search questions and answers";
  function clear() { setQuery(""); select(0); field.current?.focus(); }

  return <div className="growth faq-page" lang={fr?"fr-CA":"en-CA"}>
    <section className="g-hero">
      <div className="g-wrap">
        <Floors/>
        <div className="faq-heading">
          <span className="g-tag">Vilar &nbsp;/&nbsp; FAQ</span>
          <h1>{fr?"Foire aux questions":"Frequently asked questions"}<span>.</span></h1>
          <div className="faq-find" role="search">
            <Search size={21} aria-hidden />
            <input ref={field} type="search" value={query} aria-label={placeholder} placeholder={placeholder}
              onChange={e=>{setQuery(e.target.value);select(0)}} />
            {query && <button onClick={clear} aria-label={fr?"Effacer la recherche":"Clear search"}><X size={19}/></button>}
          </div>
        </div>
      </div>
    </section>
    <div className="g-wrap faq-body">
      <div className="faq-topics" role="group" aria-label={fr?"Sujets":"Topics"}>
        {[fr?"Toutes les questions":"All questions",...matches.map(t=>t.label)].map((label,i)=>{
          const Icon=icons[i];
          return <button key={i} onClick={()=>select(i)} aria-pressed={category===i}>
            <Icon size={18} aria-hidden/>{label}<small>{counts[i]}</small>
          </button>
        })}
      </div>
      <div className="faq-list">
        <span className="sr-only" role="status">{counts[category]} {fr
          ? counts[category] === 1 ? "question trouvée" : "questions trouvées"
          : counts[category] === 1 ? "question found" : "questions found"}</span>
        {matches.map(({label,items},i)=> (!category || category===i+1) && items.length>0 &&
          <section key={label}>
            <h2>{label}</h2>
            {items.map(({q,a})=><details key={q[lang]}>
              <summary>{q[lang]}<Plus aria-hidden size={19}/></summary>
              <p>{a[lang]}</p>
            </details>)}
          </section>
        )}
        {!counts[category] && <section><h2>{fr?"Aucun résultat":"No matching questions"}</h2>
          <p>{fr?"Essayez un autre mot ou consultez tous les sujets.":"Try a different search or browse all topics."}</p>
          <button className="faq-more" onClick={clear}>{fr?"Voir toutes les questions":"Show all questions"}</button>
        </section>}
      </div>
    </div>
    <section className="g-piece g-paper">
      <div className="g-wrap">
        <h2>{fr?"Une autre question?":"Still have a question?"}</h2>
        <p>{fr?"Parlez-nous de votre immeuble et des outils que vous utilisez.":"Tell us about your building and the tools your team uses today."}</p>
        <div className="g-acts">
          <a href="mailto:support@vilar.ca">support@vilar.ca <ArrowUpRight size={16}/></a>
          <button className="g-fill" onClick={()=>openBooking(fr?"fr":"pilot")}>{fr?"Demander un essai de 30 jours":"Request a 30-day pilot"}</button>
        </div>
      </div>
    </section>
  </div>;
}

