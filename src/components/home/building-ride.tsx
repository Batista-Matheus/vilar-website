"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, Play, RotateCcw, Volume2 } from "lucide-react";

export type Choice = "approve" | "replace" | null;

const chapters = [
  [0, "No heat", "Urgence"],
  [11.42, "Briefing", "En privé"],
  [18.8, "Transfer", "Transfert"],
  [25.48, "Dishwasher", "Lave-vaisselle"],
  [38.7, "Approval", "Approbation"],
] as const;

const transcript = {
  en: [
    "Resident · Hi, I’m in Unit 604. We have no heat. It’s down to 14 degrees in here.",
    "Lya · I’m treating this as an emergency. I’ll connect you to the building manager on call.",
    "Lya, privately to the building manager · No heat in Unit 604. The resident is on hold. Press 1 to take the call, or 2 to pass.",
    "Alex, building manager · Hi, this is Alex, your building manager. I’ll get maintenance on this right away.",
    "The next morning, the dishwasher in Unit 804 won’t drain. A technician quotes $480 for the repair. That’s over your $150 limit, so Lya waits for your approval.",
    "You approve $480 for this job only. Your usual limit stays the same.",
    "Lya offers two times. The resident picks Tuesday at 10. Lya confirms the visit.",
    "With Vilar, you decide when to step in.",
  ],
  fr: [
    "Locataire · Bonsoir, je suis au 604. On n’a plus de chauffage. Il fait 14 degrés chez nous.",
    "Lya · Je signale une urgence. Je vous passe le gestionnaire de garde.",
    "Lya, en privé au gestionnaire · Panne de chauffage au 604. La personne est en attente. Faites le 1 pour répondre, ou le 2 pour transférer.",
    "Alex, gestionnaire · Bonsoir, ici Alex, le gestionnaire de l’immeuble. J’appelle le service d’entretien tout de suite.",
    "Le lendemain matin, le lave-vaisselle du 804 ne se vide plus. Un technicien propose de le réparer pour 480 $. C’est plus que votre limite de 150 $. Lya attend votre accord.",
    "Vous autorisez les 480 $ pour cette réparation seulement. Votre limite reste la même.",
    "Lya propose deux créneaux. Le locataire choisit mardi à 10 h. Lya confirme le rendez-vous.",
    "Avec Vilar, vous décidez quand intervenir.",
  ],
};

export function BuildingRide({fr, choice, onExit}:{
  fr:boolean; choice:Choice; onExit:()=>void
}) {
  const t=(en:string, french:string)=>fr?french:en;
  const lang=fr?"fr":"en";
  const player=useRef<HTMLVideoElement>(null);
  const [position,setPosition]=useState(0);
  const [muted,setMuted]=useState(false);
  const [subtitle,setSubtitle]=useState("");
  const [ended,setEnded]=useState(false);
  const [error,setError]=useState(false);
  const [blocked,setBlocked]=useState(false);
  const src="/film/how-it-works-"+lang;
  const title=t("No heat and a $480 quote","Une urgence et un devis de 480 $");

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
      if(!track || track.mode==="disabled")return;
      track.mode=mobile.matches && !document.fullscreenElement ? "hidden" : "showing";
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
              controls playsInline preload="auto" poster={"/film/cover-"+lang+".webp"}
              onPlay={()=>{setBlocked(false);setEnded(false)}}
              onEnded={()=>setEnded(true)}
              onError={()=>setError(true)}
              onVolumeChange={e=>setMuted(e.currentTarget.muted)}
              onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)}>
              <track kind="captions" src={src+".vtt"} srcLang={lang} label={t("English","Français")} default />
            </video>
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
            <div className="ly-kicker">{t("Building Manager","Gestionnaire d’immeuble")}</div>
            <h1 id="film-title">{title}</h1>
            <nav aria-label={t("Video chapters","Chapitres de la vidéo")}>
            {chapters.map(([at,en,frTitle],i)=>(
              <button key={at} type="button" disabled={error}
                aria-current={position>=at && position<(chapters[i+1]?.[0]??Infinity)?"step":undefined}
                onClick={()=>playAt(at)}>
                <span>0:{String(Math.floor(at)).padStart(2,"0")}</span>
                {t(en,frTitle)}<Play size={14} fill="currentColor"/>
              </button>
            ))}
            </nav>
            <a className="how-cta" href="#decisions" onClick={()=>player.current?.pause()}>
              {choice?t("Review your decision","Revoir votre décision"):t("Try the $480 decision","Décider pour les 480 $")}<ArrowDown size={17}/>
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
