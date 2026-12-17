'use strict';
(()=>{
 const units=[
  {floor:6,unit:604,face:1,texture:4,icon:'key',title:'Move-in inspection',status:'Scheduled'},
  {floor:7,unit:703,face:-1,texture:0,icon:'users',title:'Elevator booking',status:'Confirmed'},
  {floor:8,unit:804,face:0,texture:3,icon:'tools',title:'Kitchen faucet leak',status:'Completed'}
 ];
 const tower=$('.tower'),panel=$('.request-panel'),exit=$('#exit-tour'),tabs=$$('.unit-switch button');
 if(french) {
  const labels=[['Inspection d’entrée','Planifiée'],['Réservation de l’ascenseur','Confirmée'],['Fuite du robinet de cuisine','Réparée']];
  units.forEach((u,i)=>{
   [u.title,u.status]=labels[i];
   spots[i].title=u.title;
   spots[i].setAttribute('aria-label','Logement '+u.unit+' en 3D, '+u.title);
   spots[i].querySelector('small').lastChild.nodeValue=i===0?'Voir en 3D':u.title;
   tabs[i].textContent='Log. '+u.unit;
  });
 }
 const turn=36, radius=300/Math.tan(Math.PI/10), height=275;
 let current=-1,zoom=1,pose={yaw:0,pitch:0,y:0,distance:0},run=0,ready=false,glide=0,dx=0,dy=0;
 let releaseTimer;
 const make=(parent,cls)=>{const el=document.createElement('div');el.className=cls;parent.append(el);return el};
 function construct(){
  if(ready)return;
  // Keep only the nearby floors and facades composited on small screens.
  const compact=mobile.matches;
  const sides=compact?1:2;
  for(let face=-sides;face<=sides;face++){
   const bay=make(tower,'bay');
   bay.style.transform='rotateY('+face*turn+'deg) translateZ('+radius+'px)';
   for(let floor=compact?4:2;floor<=(compact?10:11);floor++){
    const match=units.find(u=>u.floor===floor&&u.face===face);
    const suite=make(bay,'suite dim');
    suite.style.transform='translateY('+(7-floor)*height+'px)';
    const sample=(floor*5+face*7+31)%6;
    const glass=make(suite,'window'),n=match?match.texture:sample;
    glass.style.backgroundPosition=(n%2?-604:0)+'px '+(-274*Math.floor(n/2))+'px';
    if(!match&&floor%2===1)glass.style.transform+=' translateZ(-76px) scaleX(-1)';
    for(const cls of ['wall left','wall right','ceiling','floor','deck','balustrade','post']) make(suite,cls);
    if(match){match.el=suite;make(suite,'focus-box')}
   }
  }
  ready=true
 }
 function setPose(p){
  pose=p;
  tower.style.transform='translateZ('+(-radius*zoom-p.distance*zoom)+'px) scale3d('+zoom+','+zoom+','+zoom+') rotateX('+p.pitch+'deg) rotateY('+p.yaw+'deg) translateY('+p.y+'px)';
 }
 function layout(){
  const width=hero.clientWidth,h=hero.clientHeight,small=mobile.matches;
  if(!width||!h)return;
  const bottom=h-$('.cta').getBoundingClientRect().bottom+hero.getBoundingClientRect().top;
  const size=small?Math.min(width*.9,(bottom-131)*2.1):Math.min(width*.455,h*1.02);
  zoom=size/600;
  const cx=width*(small?.5:.755),cy=small?bottom+59-138-.23*size:h*.444;
  const panelY=small?h-135:Math.min(h-184,cy+size*.242+22);
  hero.style.setProperty('--cx',cx+'px');
  hero.style.setProperty('--cy',cy+'px');
  hero.style.setProperty('--bottom-room',(bottom+59)+'px');
  hero.style.setProperty('--panel-y',panelY+'px');
  hero.style.setProperty('--pd',size*1.83+'px');
  if(current!==-1)setPose(pose)
 }
 function highlight(k){
  units.forEach((u,i)=>{u.el.classList.toggle('dim',i!==k);u.el.classList.toggle('active',i===k)})
 }
 function move(k,enter){
  cancelAnimationFrame(run);cancelAnimationFrame(glide);
  const u=units[k],end={yaw:-u.face*turn,y:(u.floor-7)*height,pitch:0,distance:0};
  const start=enter?{yaw:-19,pitch:-12,y:height*.45,distance:650}:pose;
  if(reduce.matches){setPose(end);highlight(k);return}
  highlight(-1);setPose(start);
  const duration=enter?1150:Math.min(1330,900+Math.abs(end.yaw-start.yaw)*5);
  const began=performance.now();
  function frame(t){
   const progress=Math.min(1,Math.max(0,(t-began)/duration));
   const ease=progress*progress*progress*(10+progress*(-15+6*progress));
   const lerp=(a,b)=>start[a]+(end[a]-start[a])*ease+(b||0);
   const lift=Math.sin(Math.PI*ease);
   setPose({yaw:lerp('yaw'),y:lerp('y'),pitch:lerp('pitch',lift*-3),distance:lerp('distance',lift*142)});
   if(progress<1)run=requestAnimationFrame(frame);else{run=0;highlight(k)}
  }
  run=requestAnimationFrame(frame)
 }
 function openUnit(k){
  const enter=current===-1;if(current===k)return;
  if(enter){clearTimeout(releaseTimer);construct();layout();hero.classList.add('inspecting');signals.inert=true;panel.hidden=false}
  current=k;
  const u=units[k];tabs.forEach((b,i)=>b.setAttribute('aria-pressed',k===i));
  $('.request-head .status-icon').innerHTML=icon(u.icon);
  $('.request-copy small').textContent=(french?'Étage ':'Floor ')+u.floor+' · '+u.status;
  $('.request-copy b').textContent=u.title;
  move(k,enter);
  if(enter){
   tabs[k].focus({preventScroll:true});
   if(parent!==window){
    parent.postMessage({action:'show-unit'},location.origin);
    return;
   }
   const r=hero.getBoundingClientRect();
   const topLimit=mobile.matches?$('.cta').getBoundingClientRect().bottom:r.top+r.height*.444-zoom*128;
   const offset=panel.getBoundingClientRect().bottom-innerHeight+18;
   if(offset>0||topLimit<85){
    const shift=offset>0?offset:topLimit-90;
    window.scrollBy({top:shift,behavior:reduce.matches?'instant':'smooth'});
   }
  }
 }
 function closeTour(){
  if(current===-1)return;
  const k=current;current=-1;cancelAnimationFrame(run);cancelAnimationFrame(glide);run=0;
  hero.classList.remove('inspecting');signals.inert=false;panel.hidden=true;near=false;draw(performance.now());
  spots[k].focus({preventScroll:true});
  releaseTimer=setTimeout(()=>{
   if(current!==-1)return;
   tower.replaceChildren();
   tower.style.transform='';
   units.forEach(u=>delete u.el);
   ready=false;
  },reduce.matches?0:620)
 }
 function hover(){
  if(current<0||reduce.matches||run)return;
  const u=units[current],target=-u.face*turn+dx;
  setPose({...pose,yaw:pose.yaw+(target-pose.yaw)*.085,pitch:pose.pitch+(dy-pose.pitch)*.085});
  if(Math.abs(pose.yaw-target)+Math.abs(pose.pitch-dy)>.025)glide=requestAnimationFrame(hover)
 }
 hero.addEventListener('pointermove',e=>{
  if(current<0||run||e.pointerType!=='mouse'||reduce.matches)return;
  const r=hero.getBoundingClientRect();
  dx=(e.clientX/r.width-.755)*6;dy=(.45-(e.clientY-r.top)/r.height)*4;
  cancelAnimationFrame(glide);hover()
 });
 hero.addEventListener('pointerleave',()=>{dx=dy=0;cancelAnimationFrame(glide);hover()});
 spots.forEach((spot,i)=>{spot.onclick=()=>openUnit(i);spot.setAttribute('aria-controls','unit-tour')});
 panel.id='unit-tour';
 tabs.forEach((b,i)=>{b.onclick=()=>openUnit(i);b.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();const k=Math.min(2,Math.max(0,i+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)));openUnit(k);tabs[k].focus({preventScroll:true})
 }});
 exit.onclick=closeTour;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')&&hero.contains(document.activeElement))closeTour()});
 new ResizeObserver(layout).observe(hero);
 reduce.addEventListener('change',()=>{if(current>=0)move(current,false)});
 layout()
})();
