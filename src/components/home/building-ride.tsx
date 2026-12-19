"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, Play, RotateCcw, Volume2 } from "lucide-react";

export type Choice = "approve" | "replace" | null;

const chapters = [
  [0, "No heat", "Urgence"],
  [10.83, "Briefing", "En privé"],
  [19.6, "Transfer", "Transfert"],
  [24.92, "Dishwasher", "Lave-vaisselle"],
  [37.83, "Approval", "Approbation"],
] as const;

const transcript = {
  en: [
    "Toronto in January · Sunday, 9 pm",
    "Resident · Hi, I’m in Unit 604. We have no heat. It’s 14 degrees in here.",
    "Lya · That’s below the legal minimum, so I’m treating this as an emergency. I’m calling the manager on call now.",
    "Lya, privately to the building manager · Emergency in 604. No heat, 14 degrees. The resident is on hold. Press 1 to take the call, or 2 and I’ll call Head Office.",
    "Alex presses 1 and takes the call.",
    "Alex, Building Manager · Hi, this is Alex, your building manager. Maintenance is on the way tonight.",
    "Monday, 8 am",
    "Narrator · Not every call is an emergency. In Unit 804, the dishwasher won’t drain.",
    "A technician quotes $280 for the visit. That’s over the $150 limit, so Lya sends it to Head Office.",
    "Head Office approves this job only. The limit doesn’t change.",
    "Lya sends the resident two times. They pick Tuesday at 10, and the visit is confirmed.",
    "Emergencies reach your team right away. Spending waits for Head Office. Everything else, Lya handles.",
    "With Vilar, you decide when to step in.",
    "Start a 30-day pilot · vilar.ca",
  ],
  fr: [
    "Toronto en janvier · Dimanche, 21 h",
    "Locataire · Bonsoir, je suis au 604. On n’a plus de chauffage. Il fait 14 degrés ici.",
    "Lya · C’est sous le minimum légal. Je signale une urgence. J’appelle le gestionnaire de garde.",
    "Lya, en privé au gestionnaire · Urgence au 604. Plus de chauffage, 14 degrés. Le locataire est en attente. Faites le 1 pour répondre, ou le 2 pour que j’appelle le siège social.",
    "Alex fait le 1 et prend l’appel.",
    "Alex, gestionnaire · Bonsoir, ici Alex, le gestionnaire de l’immeuble. L’équipe d’entretien arrive ce soir.",
    "Lundi, 8 h",
    "Narration · Tout n’est pas urgent. Au 804, le lave-vaisselle ne se vide plus.",
    "Un technicien demande 280 $ pour la visite. C’est plus que la limite de 150 $. Lya transmet le devis au siège social.",
    "Le siège social approuve uniquement cette intervention. La limite ne change pas.",
    "Lya propose deux créneaux au locataire. Il choisit mardi à 10 h. La visite est confirmée.",
    "Votre équipe est aussitôt alertée en cas d’urgence. Le siège social valide les dépenses. Lya s’occupe du reste.",
    "Avec Vilar, vous décidez quand intervenir.",
    "Essai de 30 jours · vilar.ca",
  ],
};

export function BuildingRide({fr, choice, onExit, onPilot}:{
  fr:boolean; choice:Choice; onExit:()=>void; onPilot:()=>void
}) {
  const t=(en:string, french:string)=>fr?french:en;
  const lang=fr?"fr":"en";
  const player=useRef<HTMLVideoElement>(null);
  const [position,setPosition]=useState(0);
  const [muted,setMuted]=useState(false);
  const [subtitle,setSubtitle]=useState("");
  const [ended,setEnded]=useState(false);
  const [compact,setCompact]=useState(false);
  const [error,setError]=useState(false);
  const [blocked,setBlocked]=useState(false);
  const src="/film/how-it-works-"+lang;
  const title=t("No heat and a $280 quote","Une urgence et un devis de 280 $");

  useEffect(()=>{
    // The player only mounts after the visitor chooses to watch.
    const v=player.current;
    if(!v)return;
    let active=true;
    // Small screens need a caption line outside the picture so that native
    // playback controls do not push captions over the work order.
    const track=v.textTracks[0];
    const mobile=window.matchMedia("(max-width: 620px)");
    const caption=()=>{
      const cue=track?.activeCues?.[0] as VTTCue|undefined;
      setSubtitle(track?.mode==="hidden" ? cue?.text??"" : "");
    };
    const arrange=()=>{
      const small=mobile.matches && !document.fullscreenElement;
      setCompact(small);
      if(!track || track.mode==="disabled")return;
      track.mode=small ? "hidden" : "showing";
      caption();
    };
    if(track)track.mode="showing";
    arrange();
    track?.addEventListener("cuechange",caption);
    v.textTracks.addEventListener("change",caption);
    mobile.addEventListener("change",arrange);
    document.addEventListener("fullscreenchange",arrange);
    v.play().catch((reason)=>{
      if(!active || reason.name!=="NotAllowedError")return;
      v.muted=true;
      arrange();
      v.play().catch(()=>{if(active)setBlocked(true)});
    });
    const pause=()=>{if(document.hidden)v.pause()};
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting && !document.pictureInPictureElement)v.pause();
    });
    observer.observe(v);
    document.addEventListener("visibilitychange",pause);
    return ()=>{
      active=false;
      observer.disconnect();
      track?.removeEventListener("cuechange",caption);
      v.textTracks.removeEventListener("change",caption);
      mobile.removeEventListener("change",arrange);
      document.removeEventListener("fullscreenchange",arrange);
      document.removeEventListener("visibilitychange",pause);
      v.pause();
    };
  },[lang]);

  function playAt(time:number){
    const v=player.current;
    if(!v)return;
    v.currentTime=time;
    setPosition(time);
    setEnded(false);
    v.play().catch((e)=>{if(e.name==="NotAllowedError")setBlocked(true)});
  }
  return (
    <section className="how-film" id="building-tour" aria-labelledby="film-title">
      <div className="how-wrap">
        <div className="how-top">
          <button type="button" onClick={onExit}><ArrowLeft size={18}/>{t("Back to home","Retour à l’accueil")}</button>
          <span>{t("How it works","Fonctionnement")} · 0:58</span>
        </div>
        <div className="how-main">
          <div className="how-picture">
          <div className="how-screen">
            <video key={lang} src={src+".mp4"} ref={player} aria-label={title}
              controls={!compact || !ended} playsInline preload="auto" poster={"/film/cover-"+lang+".webp"}
              onPlay={()=>{setBlocked(false);setEnded(false)}}
              onEnded={()=>setEnded(true)}
              onError={()=>setError(true)}
              onVolumeChange={e=>setMuted(e.currentTarget.muted)}
              onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)}>
              <track kind="captions" src={src+".vtt"} srcLang={lang} label={t("English","Français")} default />
            </video>
            {/* The last frame contains the pilot button at these coordinates. */}
            {!error && (ended || (!compact && position>=55.1)) && (
              <button type="button" className="how-pilot" style={compact?undefined:{width:fr?"44.875%":"42%"}}
                aria-label={t("Start a 30-day pilot","Essai de 30 jours")}
                onClick={()=>{player.current?.pause();onPilot()}}>
                {compact && t("Start a 30-day pilot · vilar.ca","Essai de 30 jours · vilar.ca")}
              </button>
            )}
            {error?<a className="how-overlay" href={src+".mp4"}>{t("Open video","Ouvrir la vidéo")}</a>:
             (blocked||ended)?<button className="how-overlay" type="button" onClick={()=>playAt(0)}>
               {ended?<RotateCcw size={18}/>:<Play size={18}/>}
               {ended?t("Replay","Revoir"):t("Play","Lire")}
             </button>:muted?<button className="how-overlay" type="button" onClick={()=>{if(player.current)player.current.muted=false}}>
               <Volume2 size={18}/>{t("Sound on","Activer le son")}
             </button>:null}
          </div>
          <div className="how-caption">{subtitle}</div>
          </div>
          <div className="how-chapters">
            <div className="ly-kicker">Lya Pro</div>
            <h1 id="film-title">{title}</h1>
            <nav aria-label={t("Video chapters","Chapitres de la vidéo")}>
            {chapters.map(([at,en,frTitle],i)=>(
              <button key={at} type="button" disabled={error}
                aria-current={position>=at && position<(chapters[i+1]?.[0]??Infinity)?"step":undefined}
                onClick={()=>playAt(at)}>
                <span>0:{String(Math.round(at)).padStart(2,"0")}</span>
                {t(en,frTitle)}<Play size={14} fill="currentColor"/>
              </button>
            ))}
            </nav>
            <a className="how-cta" href="#decisions" onClick={()=>player.current?.pause()}>
              {choice?t("Review your decision","Revoir votre décision"):t("Try the $280 decision","Décider pour les 280 $")}<ArrowDown size={17}/>
            </a>
          </div>
        </div>
        <div className="how-notes">
          <details open={error||undefined}>
            <summary>{t("Read the transcript","Lire la transcription")}</summary>
            {transcript[lang].map((line,i)=><p key={i}>{line}</p>)}
          </details>
          <details>
            <summary>{t("What if the repair stalls?","Et si la réparation tarde ?")}</summary>
            <p><b>204</b> · {t("When the first carpenter doesn’t respond, Lya follows up after 24 hours. At 48 hours she finds an eligible backup. The resident chooses a time and confirms the cabinet repair.","Sans réponse du menuisier, Lya le relance après 24 h. Après 48 h, elle trouve une relève. Le locataire choisit une heure et confirme la réparation de l’armoire.")}</p>
            <p><b>402</b> · {t("The tap still drips. Lya reopens the work order, checks the previous repair and requests a no-charge return from the plumber. The resident picks a time.","Le robinet fuit toujours. Lya rouvre le dossier, vérifie les travaux et demande au plombier de revenir sans frais. Le locataire choisit une heure.")}</p>
          </details>
        </div>
      </div>
    </section>
  );
}
