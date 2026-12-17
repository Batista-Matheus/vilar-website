'use strict';
const hero=$('.hero'), scene=$('.building-scene'),canvas=$('#blueprint'),ctx=canvas.getContext('2d'),voice=$('#voice'),audioCtx=voice.getContext('2d');
let W,H,offsetX,offsetY,scale,pixel,near=false,seeHero=false,seeVoice=false,raf=0,px=0,py=0,x=0,y=0,trail=0,tx=0,ty=0,depth=0,side=0;
const wire=document.createElement('canvas'),pen=wire.getContext('2d');
wire.width=1774;wire.height=887;
// The opening uses the same paths as the interactive mouse highlight.
const framework=[];
function recordEdge(a,b){
 if(pen.lineWidth>1)framework.push([a,b,pen.globalAlpha]);
}
function line(a,b){recordEdge(a,b);pen.beginPath();pen.moveTo(...a);pen.lineTo(...b);pen.stroke()}
// Trace the architectural edges in the photograph's intrinsic coordinates.
function facade(){
 pen.lineWidth=1.25;pen.strokeStyle='#d7ff94';
 pen.lineJoin='round';pen.lineCap='round';
 function trace(...points){
  pen.beginPath();
  points.forEach(([x,y],i)=>{
   if(i){recordEdge(points[i-1], points[i]);pen.lineTo(x,y)}
   else pen.moveTo(x,y)
  });
  pen.stroke();
 }
 // Each column has one x coordinate from its top to the bottom of the frame.
 function post(x,y,end=wire.height){line([x,y],[x,end])}
 function glazing(x1,y1,x2,y2,h1,h2,divisions){
  pen.globalAlpha=.64;
  line([x1,y1],[x2,y2]);
  pen.globalAlpha=.42;
  for(let i=0;i<=divisions;i++){
   const f=i/divisions;
   post(x1+f*(x2-x1),y1+f*(y2-y1),h1+f*(h2-h1));
  }
 }
 pen.globalAlpha=.96;
 post(1291,51);post(1330,6);post(1374,22);
 trace([925,510],[1330,6],[1774,162]);
 trace([925,541],[1330,64],[1774,210]);
 // The two balcony runs are offset in depth and end on opposite sides of the pier.
 for(const [top,bottom,rail,farRail] of [
  [305,408,226,336],[548,625,467,547],[796,846,713,770]
 ]){
  pen.globalAlpha=.94;
  line([1374,top],[1774,bottom]);
  line([1374,top+25],[1774,bottom+23]);
  glazing(1374,rail,1774,farRail,top,bottom,5);
 }
 for(const [low,high,railLow,railHigh,cap] of [
  [637,298,578,227,313],[766,538,709,460,550],[908,788,846,707,795]
 ]){
  pen.globalAlpha=.94;
  trace([925,low],[1237,high],[1291,cap]);
  trace([925,low+15],[1237,high+25],[1291,cap+26]);
  glazing(925,railLow,1237,railHigh,low,high,8);
  glazing(1237,railHigh,1291,railHigh+11,high,cap,2);
 }
 pen.globalAlpha=.75;
 post(915,502);post(925,494);post(800,654);post(809,642);
 for(const [y1,y2] of [[708,605],[746,642],[805,731],[840,770]]){
  line([814,y1],[915,y2]);
 }
 pen.globalAlpha=.48;
 for(const [top,bottom] of [[78,305],[330,548],[573,796],[821,887]]){
  for(const x of [1426,1505,1586,1672,1748]){
   const f=(x-1374)/400;
   const slope=top===78?132:top===330?101:top===573?76:48;
   const rise=bottom===305?103:bottom===548?77:bottom===796?50:0;
   const y=top+slope*f+Math.max(0,1-f)*60;
   if(y<bottom+rise*f)post(x,y,bottom+rise*f);
  }
 }
 pen.globalAlpha=.36;pen.lineWidth=.9;pen.strokeStyle='#d6ff9c';
 for(let i=0;i<1800;i+=56)line([i,0],[i,887]);
 for(let i=0;i<900;i+=56)line([0,i],[1774,i]);
 pen.globalAlpha=.8;pen.fillStyle='#c4ff62';
 for(let i=0;i<1800;i+=56)for(let j=0;j<900;j+=56)pen.fillRect(i-1,j-1,2.4,2.4);
}
facade();
function resize(){
 pixel=Math.min(2,devicePixelRatio||1);
 W=scene.clientWidth;H=scene.clientHeight;
 canvas.width=W*pixel;canvas.height=H*pixel;ctx.setTransform(pixel,0,0,pixel,0,0);
 const [alignX,alignY]=getComputedStyle(scene.querySelector('img')).objectPosition.split(' ').map(v=>parseFloat(v)/100);
 scale=Math.max(W/wire.width,H/wire.height);
 offsetX=(W-wire.width*scale)*alignX;offsetY=(H-wire.height*scale)*alignY;
 const coords=[[1495,715],[1150,542],[1460,215]];
 const short=mobile.matches;
 const mobileFeet=Math.min(410,Math.max(295,innerWidth*.78));
 coords.forEach(([bx,by],k)=>{
  const left=short?W*[.64,.36,.74][k]:Math.min(W*.85,Math.max(W*(k===1?.625:.73),bx*scale+offsetX));
  const top=short?hero.clientHeight-mobileFeet*[.17,.47,.76][k]:Math.min(H*[.87,.64,.32][k],Math.max(H*[.767,.51,.23][k],by*scale+offsetY));
  spots[k].style.left=left+'px';spots[k].style.top=top+'px'
 });
 voice.width=voice.clientWidth*pixel;voice.height=voice.clientHeight*pixel;audioCtx.setTransform(pixel,0,0,pixel,0,0);
 px=x=W*.72;py=y=H*.5;draw(performance.now())
}
function point(e){
 if(reduce.matches||buildingOpening)return;
 const r=hero.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top-scene.offsetTop;near=true;
 if(!raf)raf=requestAnimationFrame(draw);
 if(e.pointerType==='touch') {clearTimeout(point.timeout);point.timeout=setTimeout(()=>near=false,1100)}
}
hero.addEventListener('pointermove',point,{passive:true});
hero.addEventListener('pointerdown',point,{passive:true});
hero.onpointerleave=()=>near=false;
let previousPaint=0;
function paint(t){
 if(buildingOpening)return;
 const dt=Math.min(.06,Math.max(0,t-previousPaint))||1/60;previousPaint=t;
 const ease=1-Math.exp(-dt*6.5),drift=1-Math.exp(-dt*3.4);
 x+=(px-x)*ease;y+=(py-y)*ease;trail+=((near?1:0)-trail)*ease;
 const amp=mobile.matches?5:14;
 tx+=((.5-x/W)*amp*2*trail-tx)*drift;ty+=((.5-y/H)*amp*1.5*trail-ty)*drift;
 depth=reduce.matches?1:1+.035*trail;
 side=0;
 scene.style.transform='translate3d('+tx+'px,'+(ty+side)+'px,0) scale('+depth+')';
 signals.style.transformOrigin='50% '+(scene.offsetTop+H/2)+'px';
 signals.style.transform=scene.style.transform;
 hero.style.setProperty('--mx',x+'px');hero.style.setProperty('--my',(y+scene.offsetTop)+'px');
 if(trail<.008){if(canvas.style.visibility!=='hidden')canvas.style.visibility='hidden';return}
 canvas.style.visibility='visible';ctx.clearRect(0,0,W,H);
 const radius=mobile.matches?142:Math.max(215,W*.212);
 ctx.globalAlpha=.94*trail;
 ctx.drawImage(wire,offsetX,offsetY,wire.width*scale,wire.height*scale);
 ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in';
 const light=ctx.createRadialGradient(x,y,0,x,y,radius);
 light.addColorStop(0,'#fff');light.addColorStop(.48,'#ffffffb5');light.addColorStop(1,'#ffffff00');
 ctx.fillStyle=light;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'
}
let swing=0;
$('.assistant').onpointermove=e=>{const r=voice.getBoundingClientRect();swing=(e.clientX-r.x)/r.width-.5};
$('.assistant').onpointerleave=()=>swing=0;
function waves(t){
 const w=voice.clientWidth,h=voice.clientHeight,c=audioCtx;
 c.clearRect(0,0,w,h);burst*=.955;
 const shade=c.createLinearGradient(0,0,w,0);shade.addColorStop(0,'#b0fa3000');shade.addColorStop(.4,'#abfd4d');shade.addColorStop(.6,'#d4fc91');shade.addColorStop(1,'#adf44900');
 c.strokeStyle=shade;c.lineWidth=.85;
 for(let j=0;j<45;j++){
 c.beginPath();c.globalAlpha=.2+.5*Math.pow(Math.cos(j*.037),2);
 for(let a=0;a<=w;a+=3){
 const u=a/w,v=u-.5-(reduce.matches?0:swing*.28),f=j*.045;
 const env=Math.exp(-v*v*15),p=Math.cos(11*v+t+f*1.7)*.72+Math.sin(18*v-t*1.5+f)*.27;
 c.lineTo(a,h*(.5+env*(p*(.30+burst*.12)+.08*Math.cos(8*v-t+f*2))))}
 c.stroke()
 }
}
function draw(now){
 cancelAnimationFrame(raf);raf=0;
 const t=reduce.matches?0:now*.001;
 if(seeHero&&!hero.classList.contains("inspecting"))paint(t);if(seeVoice)waves(t);
 if(((seeHero&&!hero.classList.contains("inspecting")&&(near||trail>.001))||seeVoice)&&!document.hidden&&!reduce.matches)raf=requestAnimationFrame(draw)
}
const views=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===hero)seeHero=e.isIntersecting;else seeVoice=e.isIntersecting}draw(performance.now())});
views.observe(hero);views.observe(voice);
new ResizeObserver(resize).observe(hero);new ResizeObserver(resize).observe(voice);
document.addEventListener('visibilitychange',()=>draw(performance.now()));
reduce.onchange=()=>{near=false;trail=0;tx=ty=0;resize()};resize()
