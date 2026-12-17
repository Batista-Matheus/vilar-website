'use strict';
(() => {
  const sheet = $('#drawing'), pen = sheet.getContext('2d');
  const parts = $$('.intro .eyebrow,.intro h1 span,.intro p,.intro .cta,.signals');
  const root = document.documentElement;
  const end = 2200;
  const clamp = v => Math.max(0, Math.min(1, v));
  function ramp(t, start, duration) {
    const x = clamp((t-start)/duration);
    return x*x*(3-2*x);
  }
  const events = new AbortController();
  const options = {signal: events.signal, passive:true};
  let id, start, revealed = false;
  function reveal(kind) {
    root.classList.remove('tracing');
    if (frameOwner) frameOwner.dataset.reveal = kind;
    revealed = true;
  }
  function finish() {
    events.abort();
    cancelAnimationFrame(id);
    if (!revealed || buildingOpening) reveal('instant');
    buildingOpening = false;
    for (const node of parts) {
      node.style.removeProperty('opacity');
      node.style.removeProperty('transform');
    }
    sheet.hidden = true;
    sheet.width = sheet.height = 0;
    draw(performance.now());
  }
  if (!buildingOpening || !pen) {
    finish();
    if (skipOpening) $('#play-tour').focus({preventScroll:true});
    return;
  }

  // Trace the smaller wings and glazing behind the balcony rails in image coordinates.
  const outline = [...framework];
  function run(strength, ...points) {
    for (let i=1;i<points.length;i++) outline.push([points[i-1],points[i],strength]);
  }
  run(.8,[641,887],[735,789],[735,709],[790,635],[807,638],[823,587],[859,592],[865,538],[976,386],[1023,390]);
  run(.58,[641,875],[813,677],[865,611],[925,553]);
  run(.58,[724,887],[800,826],[914,737]);
  run(.62,[864,537],[864,887]);
  run(.55,[724,704],[724,887]);
  run(.58,[769,661],[769,887]);
  for (const [a,b,c,d] of [[544,141,620,311],[665,368,752,551],[798,599,885,791]]) {
    run(.5,[930,a],[1240,b],[1291,b+14]);
    for (let i=1;i<=8;i++) {
      const k = (i/8)**.78, x = 930+310*k;
      run(.44,[x,a+(b-a)*k],[x,c+(d-c)*k]);
    }
  }
  for (const [a,b] of [[143,234],[385,449],[625,682],[863,898]])
    run(.52,[1374,a],[1774,b]);
  // Keep construction lines separate so they never show up during ordinary hover.
  const edges = outline.map(([a,b,weight],index)=>{
    const column = Math.abs(a[0]-b[0])<1 && weight>.57;
    const detail = weight<.57;
    if (column && a[1]<b[1]) [a,b]=[b,a];
    if (!column && Math.abs(a[0]-1330)>Math.abs(b[0]-1330)) [a,b]=[b,a];
    const depth = Math.abs(a[0]-1330)/710;
    const at = column ? 112+depth*330 : detail ? 565+depth*302+(index%7)*24 : 325+depth*296+a[1]*.31;
    const dur = column ? 635 : (detail ? 324 : 468);
    return {a,b,weight,at,dur,column,detail};
  });
  function segment(x,y,dx,dy,k,color,width,alpha,tip=false) {
    if (k<=0 || alpha<=0) return;
    const ex=x+dx*k, ey=y+dy*k;
    pen.globalAlpha=alpha;
    pen.strokeStyle=color;
    pen.lineWidth=width;
    pen.beginPath();
    pen.moveTo(x,y);
    pen.lineTo(ex,ey);
    pen.stroke();
    if (tip && k<1) {
      const f=Math.max(0,k-26/Math.max(1,Math.hypot(dx,dy)));
      pen.globalAlpha=Math.min(1,alpha*1.35);
      pen.lineWidth=width+0.4;
      pen.strokeStyle='#cdff78';
      pen.beginPath();pen.moveTo(x+dx*f,y+dy*f);pen.lineTo(ex,ey);pen.stroke();
      pen.fillStyle='#e2ffac';
      pen.fillRect(ex-1.4,ey-1.4,2.8,2.8);
    }
  }
  function render(now) {
    if(start===undefined)start=now;
    const t=Math.max(0,now-start);
    const w=hero.clientWidth, h=hero.clientHeight;
    if (!w || !h || t>=end || reduce.matches) return finish();
    if(sheet.width!==Math.round(w*pixel)||sheet.height!==Math.round(h*pixel)){
      sheet.width=Math.round(w*pixel);sheet.height=Math.round(h*pixel);
    }
    pen.setTransform(pixel,0,0,pixel,0,0);
    pen.clearRect(0,0,w,h);
    const surface=1-ramp(t,1190,665), lineFade=1-ramp(t,1300,745);
    const ox=offsetX,oy=offsetY+scene.offsetTop;
    const X=x=>ox+x*scale, Y=y=>oy+y*scale;
    const axis=X(1330), mid=Y(548);
    const bg=pen.createRadialGradient(axis,mid,0,axis,mid,Math.max(w,h)*.85);
    bg.addColorStop(0,'#114343');bg.addColorStop(.53,'#0a2226');bg.addColorStop(1,'#060e12');
    pen.globalAlpha=surface;pen.fillStyle=bg;pen.fillRect(0,0,w,h);
    const gap=Math.min(74,Math.max(36,w/24)), mint='#a0dbcf', lime='#b7f14c';
    const grid=(1-ramp(t,1020,690));
    // The square grid grows out from the principal corner of the facade.
    for(let j=-Math.ceil(mid/gap);j<=(h-mid)/gap;j++) {
      const y=mid+j*gap, k=ramp(t+98,Math.abs(j)*16,477);
      const a=(j%4===0?.28:.15)*grid;
      segment(axis,y,-axis,0,k,mint,.7,a);
      segment(axis,y,w-axis,0,k,mint,.7,a);
    }
    for(let i=-Math.ceil(axis/gap);i<=(w-axis)/gap;i++) {
      const x=axis+i*gap, k=ramp(t+75,Math.abs(i)*15,458);
      const a=(i%4===0?.28:.15)*grid;
      segment(x,mid,0,-mid,k,mint,.7,a);
      segment(x,mid,0,h-mid,k,mint,.7,a);
      if (i%2===0) for(let j=-Math.ceil(mid/gap);j<=(h-mid)/gap;j++) {
        if (j%2)continue;
        const y=mid+j*gap;
        const alpha=.56*grid*ramp(t,Math.hypot(i,j)*28,154);
        segment(x-2.2,y,4.4,0,1,mint,.7,alpha);
        segment(x,y-2.2,0,4.4,1,mint,.7,alpha);
      }
    }
    // Fine projection lines run past the edges of the actual structure.
    for(const [ax,ay,bx,by] of [[1330,6,925,510],[1237,298,925,637],[1237,538,925,766],[1237,788,925,908],[1374,548,1774,625],[1330,6,1774,162]]){
      const slope=(by-ay)/(bx-ax), vx=X(ax), vy=Y(ay);
      const k=ramp(t,215+ay*.52,610);
      for(const d of [-vx,w-vx])segment(vx,vy,d,d*slope,k,mint,.8,.28*grid);
    }
    for(const {a,b,at,dur,column,detail,weight} of edges) {
      const k=ramp(t,at,dur);
      const accent=column&&weight>.93;
      segment(X(a[0]),Y(a[1]),(b[0]-a[0])*scale,(b[1]-a[1])*scale,k,
        accent?lime:detail?'#a3d9cc':'#defff1',detail?.8:accent?1.65:1.18,
        weight*lineFade,!detail);
    }
    if(t>=1190 && !revealed) reveal('fade');
    parts.forEach((el,i)=>{
      const k=1-(1-clamp((t-1300-i*74)/520))**3;
      el.style.opacity=String(k);
      if (el!==signals) el.style.transform='translateY('+((1-k)*14)+'px)';
    });
    if(t>1630)sheet.style.pointerEvents='none';
    id=requestAnimationFrame(render);
  }
  sheet.hidden=false;
  sheet.addEventListener('click',finish,options);
  window.addEventListener('keydown',finish,options);
  window.addEventListener('focusin',finish,options);
  if(frameOwner) {
    parent.addEventListener('keydown',finish,options);
    parent.addEventListener('scroll',finish,options);
  }
  reduce.addEventListener('change',finish,options);
  id=requestAnimationFrame(render);
})();
