// One renderer for the marketing pages, the voice demo and the app preview.
(() => {
  const visible = new Set(), states = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2, {cos,sin} = Math;
  function sphere(canvas, s, delta) {
    const d = Math.min(600, Math.round(canvas.clientWidth * Math.min(2,devicePixelRatio)));
    if (!d) return;
    if (canvas.width !== d) canvas.width = canvas.height = d;
    const c=s.ctx, state=canvas.dataset.state;
    const power=state === 'speaking' ? 1 : state === 'listening' ? 0.67 : 0;
    const ease=1-Math.exp(-Math.max(0,delta)*5.65);
    s.energy+=(power-s.energy)*ease;
    s.x+=(s.tx-s.x)*ease; s.y+=(s.ty-s.y)*ease;
    s.time+=delta*(.55+s.energy*.65);
    let t=s.time, a=s.energy, x=s.x, y=s.y;
    c.setTransform(d/2,0,0,d/2,d/2,d/2);
    c.clearRect(-1,-1,2,2);
    c.save();
    c.beginPath(); c.arc(0,0,.998,0,tau); c.clip();
    function haze(u,v,r,colour){
      const g=c.createRadialGradient(u,v,0,u,v,r);
      g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');
      c.fillStyle=g;c.fillRect(-1,-1,2,2);
    }
    c.fillStyle='#05121e';c.fillRect(-1,-1,2,2);
    c.globalCompositeOperation='lighter';
    haze(-.4+.24*sin(t),-.61,1.1,'#046876bb');
    haze(.6,.42*cos(t),1.02,'#1546afc0');
    haze(-.3, .73, .93,'#55a32288');
    haze(x*.44+.15*sin(t),y*.4+.12*cos(t),.65,'#2bc8cc7f');
    // Rotating translucent sheets with a bright caustic edge.
    const colors=['#28dffa','#96ff38','#7956fa','#26feb1','#cafb50','#0fc7eb'];
    const steps=d<140?12:32;
    for (let k=0;k<6;k++){
      c.save();
      let p=t*(1+k*.046)+k*1.84;
      c.rotate(k*1.062+t*.31+.17*sin(p)+x*.5);
      c.translate(.13*cos(t*.82+k)+y*.14,.06*sin(p)+x*.09);
      c.strokeStyle=colors[k];
      const pulse=sin(p*4.3)*a*.12;
      for(let h=steps;h>=0;h--){
        const v=h/steps,bend=.37*sin(p)+.48+v*.23+pulse;
        const lift=.43*cos(p*.87)+.1*sin(t*2)+v*.48;
        c.beginPath();c.moveTo(-1.18,.12+.21*sin(p));
        c.bezierCurveTo(-.73,-1.34*bend-v*.28,-.22,lift-.45*bend,.06,lift);
        c.bezierCurveTo(.52,lift+.82*bend,.81,-.33+.78*sin(p+1)+v*.56,1.16,-.18);
        c.lineWidth=h === 0 ? 0.009 : 0.020+v*.062;
        c.globalAlpha=(h === 0 ? 0.64 : (.034+.18*Math.pow(1-v,5))*32/steps)*(.8+.18*sin(p));
        c.stroke();
      }
      c.restore();
    }
    c.globalAlpha=1;
    haze(x*.25,.02+y*.25,.2+.06*sin(t*3.8)+a*.11,'#beffdd88');
    const rim=c.createRadialGradient(0,0,0,0,0,1);
    for(const [offset,color] of [[0,'#00101900'],[.74,'#00101900'],[.933,'#010a2390'],[.985,'#62f3d56b'],[1,'#d0fffaab']])rim.addColorStop(offset,color);
    c.globalCompositeOperation='source-over';c.fillStyle=rim;c.fillRect(-1,-1,2,2);
    c.globalCompositeOperation='screen';
    haze(-.48+x*.16,-.75+y*.15,.51,'#b7ffff81');
    haze(.48,-.82,.18,'#eefffe6b');
    haze(.37,.92,.39,'#beff6f88');
    c.rotate(.23*sin(t*.6)+x*.18);
    c.beginPath();c.ellipse(0,-.015,.964,.951,0,3.64,4.91);
    const shine=c.createLinearGradient(-.85,0,.22,0);
    shine.addColorStop(0,'#ffffff00');shine.addColorStop(.4,'#f5ffffef');shine.addColorStop(1,'#ffffff00');
    c.strokeStyle=shine;c.lineWidth=.012;c.stroke();
    c.restore();
  }
  let frame=0;
  function loop(now){
    frame=0;let active=false;
    for(const orb of visible){
      const s=states.get(orb);
      const go=orb.dataset.paused==='false'||(!reduced.matches&&orb.dataset.paused!=='true');
      active ||= go;
      if(s.dirty || go){
        sphere(orb,s,go?Math.min(.06,(now-s.last)*.001):0);
        s.last=now;s.dirty=false;
      }
    }
    if(active) wake();
  }
  function wake(){ if(!frame&&!document.hidden)frame=requestAnimationFrame(loop); }
  const io=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&states.has(e.target)) visible.add(e.target);
      else visible.delete(e.target);
    }wake();
  });
  const size=new ResizeObserver(entries=>{for(const e of entries)if(states.has(e.target))states.get(e.target).dirty=true;wake()});
  const scan=()=>{
    for(const [orb,s] of states)if(!orb.isConnected){
      visible.delete(orb);io.unobserve(orb);size.unobserve(orb);states.delete(orb);
    }
    for(const orb of document.querySelectorAll('canvas.lya-aura')){
      if(states.has(orb))continue;
      const s={ctx:orb.getContext('2d'),x:0,y:0,tx:0,ty:0,time:.7,energy:0,last:0,dirty:true};
      if(!s.ctx) continue;
      orb.onpointermove=e=>{const r=orb.getBoundingClientRect();s.tx=2*(e.clientX-r.left)/r.width-1;s.ty=2*(e.clientY-r.top)/r.height-1};
      orb.onpointerleave=()=>s.tx=s.ty=0;
      states.set(orb,s);io.observe(orb);size.observe(orb);
    }
    wake();
  };
  new MutationObserver(m=>{if(m.some(i=>i.type==='childList'&&[...i.addedNodes,...i.removedNodes].some(n=>n.nodeType===1&&(n.matches('.lya-aura')||n.querySelector('.lya-aura')))))scan();else if(m.some(i=>i.type==='attributes'))wake()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-paused','data-state']});
  reduced.addEventListener('change',wake);document.addEventListener('visibilitychange',wake);scan();
})();
