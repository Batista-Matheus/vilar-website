'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const props=[{name:'Alderwynn Place',image:'residence.webp',count:220,occupied:213},{name:'Corvath Heights',image:'corvath.webp',count:185,occupied:173}];
const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts().map(p=>[p.type,p.value]));
const today=[parts.year,parts.month,parts.day].join('-');
function shift(d,n){let v=new Date(d+'T12:00:00Z');v.setUTCDate(v.getUTCDate()+n);return v.toISOString().slice(0,10)}
function fmt(d,full=false){return new Date(d+'T12:00:00Z').toLocaleDateString('en-US',full?{weekday:'long',month:'long',day:'numeric',year:'numeric'}:{month:'short',day:'numeric'})}
function time(t){let [h,m]=t.split(':');return (+h%12||12)+':'+m+(+h<12?' AM':' PM')}
const teams=['Unassigned','Daniel Park','Amelia Reed','Jordan Lee','Northline Services'];
const types={Plumbing:['water','blue'],HVAC:['wind','purple'],Electrical:['power','gold'],General:['tool','mint'],Access:['key','rose']};
const states=['Open','In progress','Completed'];
const roles=['Manager OS','Resident','Vendor','Head Office'];
const floors=['Inspection','Repairs','Cleaning','Ready'];
const names={dash:['grid','Overview'],orders:['tool','Work orders'],turns:['turn','Turnovers'],calendar:['cal','Calendar'],units:['building','Unit directory'],amenities:['lounge','Amenities'],activity:['clock','Activity log'],lya:['spark','Ask Lya'],settings:['settings','Settings']};
function seed(i){
 const list=[
 [804,'Kitchen faucet leak','Plumbing','Urgent',0,0,'Water is pooling in the cabinet under the kitchen sink.'],
 [1206,'Heating not working','HVAC','Urgent',1,4,'The thermostat reads 17°C despite the heat being on.'],
 [305,'Hallway light flickering','Electrical','Normal',1,2,'The light outside the suite flickers every few minutes.'],
 [703,'Balcony door sticks','General','Normal',0,0,'The sliding door catches on the bottom track.'],
 [1504,'Key fob replacement','Access','Normal',1,3,'The resident requested a replacement fob.'],
 [408,'Bathroom fan rattling','HVAC','Low',0,1,'Fan rattles when running.'],
 [1002,'Loose cabinet hinge','General','Low',0,4,'The pantry door needs a hinge adjustment.'],
 [506,'Slow bathtub drain','Plumbing','Normal',0,0,'Water takes several minutes to drain.'],
 [602,'Replace entry light','Electrical','Normal',2,1,'New fixture fitted.'],
 [404,'Adjust door closer','General','Normal',2,4,'Door closer adjusted.']
 ];
 const jobs=list.slice(i?1:0).map(([unit,title,type,priority,status,owner,note],j)=>({unit:i?unit+1:unit,id:4821-j-100*i,title,type,priority,status,owner,note,history:[status===2?'Work completed':owner?'Assigned to '+teams[owner]:'Request received']}));
 const turns=[604,907,1105,1702,308,507].slice(0,i?3:5).map((unit,n)=>({unit:unit+i,stage:[1,2,0,1,0][n],date:shift(today,n+2)}));
 const calendar=[['09:00','Move-in inspection',604,'Inspection'],['11:30','Service elevator',703,'Amenity'],['13:00','HVAC service',1206,'Service'],['15:30','Suite walkthrough',907,'Inspection'],['18:00','Resident lounge',804,'Amenity'],['09:15','Key handover',502,'Move-in'],['14:30','Fire panel review',100,'Service'],['16:00','Guest suite',305,'Amenity']].map(([at,title,u,type],j)=>({id:j+1,at,title,unit:u+i,type,date:shift(today,j<5?0:j<7?1:2)}));
 return {jobs,turns,calendar,log:[],unread:true}
}
const key='vilar-concept-3';let data;
try{data=JSON.parse(localStorage.getItem(key))}catch{}
if(!data)data=[seed(0),seed(1)];
let building=0,role=0,page='dash',filter='All open',day=today,timer;
const drawer=$('#drawer'),db=()=>data[building],prop=()=>props[building],resident=()=>804+building;
const jobs=()=>db().jobs.filter(j=>role===1?j.unit===resident():role===2?j.owner===4:true);
const active=()=>jobs().filter(j=>j.status!==2),urgent=()=>active().filter(j=>j.priority==='Urgent');
const events=()=>db().calendar.filter(e=>role!==1||e.unit===resident()).sort((a,b)=>(a.date+a.at).localeCompare(b.date+b.at));
const turns=()=>db().turns.filter(t=>t.stage<3);
const listUnits=()=>Array.from({length:prop().count},(_,i)=>(1+Math.floor(i/10))*100+1+i%10);
const vacancy=()=>[...db().turns.map(t=>t.unit),...listUnits().reverse().filter(u=>!db().turns.some(t=>t.unit===u))].slice(0,prop().count-prop().occupied);
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function save(msg){if(msg){db().log.unshift({msg,date:today,role:roles[role]});db().unread=true}try{localStorage.setItem(key,JSON.stringify(data))}catch{toast('Changes are available for this session only.')}}
function finish(msg){save(msg);drawer.close();filter='All open';render();toast(msg)}
function button(act,label,ico='',cls='',title=''){return '<button type="button" class="'+cls+'" data-act="'+act+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+(act==='lya'?'<canvas width="21" height="21" class="lya-aura" aria-hidden="true"></canvas>':ico?icon(ico):'')+label+'</button>'}
const round=(act,k,s)=>button(act,'',k,'round',s);
const tag=(s,c='grey')=>'<span class="tag '+c+'">'+esc(s)+'</span>';
const tile=(name,c)=>'<span class="tile '+c+'">'+icon(name,19)+'</span>';
const empty=s=>'<p class="empty">'+esc(s)+'</p>';
const opt=(list,val)=>list.map((v,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+esc(v)+'</option>').join('');
function navList(){return [['dash','orders','turns','calendar','units','amenities','activity'],['dash','orders','amenities'],['dash','orders'],['dash','orders','turns','units','activity']][role]}
const propertyPhoto=(p,style)=>'<img class="'+style+'" src="'+p.image+'" alt="">';
function bar(){
 document.documentElement.style.setProperty('--facade','url("'+prop().image+'")');
 const links=navList().map(id=>(id==='units'||(id==='amenities'&&role===1)?'<p class="group">Building</p>':'')+button('go:'+id,names[id][1]+(id==='orders'?'<span class="counter">'+active().length+'</span>':''),names[id][0],'navItem '+(page===id?'selected':''))).join('');
 $('#side').innerHTML='<div class="brand"><img src="logo.png" alt="Vilar">'+round('menu','close','Close menu')+'</div>'+
 button('role','<span>'+roles[role]+'</span>'+icon('switch',16),'layers','role')+
 '<nav><p class="group">Workspace</p>'+links+'<p class="group">Assistant</p>'+button('lya','Ask Lya','spark','navItem lya')+'</nav>'+
 '<div class="railFoot">'+button('settings','Settings','settings','navItem')+button('role','<span class="demoDot"></span>Demo mode','','demoBtn')+'</div>';
 $('#top').innerHTML=round('menu','menu','Open menu')+button('properties',propertyPhoto(prop(),'propThumb')+'<span>'+prop().name+'<small>London, ON · '+prop().count+' units</small></span>'+icon('down',16),'','prop')+
 '<div class="tools">'+button('search','<span>Search</span><kbd>⌘ K</kbd>','search','search','Search demo')+
 round('notifications','bell','Notifications')+'<span class="sep"></span>'+button('role','<span class="avatar">'+['BM','RE','NS','HO'][role]+'</span><span class="who">'+['Building Manager','Resident','Northline Services','Head Office'][role]+'<small>'+['Demo account','Unit '+resident(),'Service vendor','Portfolio manager'][role]+'</small></span>'+icon('down',16),'','account','Switch demo role')+'</div>';
 if(db().unread&&role!==1&&role!==2)$('#top [data-act="notifications"]').classList.add('unread')
}
function chart(k){
 const paths=['M0 32Q8 31 13 24T24 21T35 24T48 13T61 14T74 12T84 9T98 4','M0 26L11 18L23 22L36 9L48 14L58 12L70 22L84 11L98 6','M0 30L12 27L25 17L38 23L48 14L59 18L72 11L85 13L98 5','M0 29Q10 31 17 20T32 19T50 17T65 14T77 12T98 3'];
 return '<svg class="sparkline" aria-hidden="true" viewBox="0 0 100 40"><title>Illustrative trend</title><defs><linearGradient id="g'+k+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path fill="url(#g'+k+')" d="'+paths[k]+'V40H0Z"/><path fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" d="'+paths[k]+'"/></svg>'
}
function stats(){
 const p=prop(),complete=jobs().filter(j=>j.status===2).length;
 const cards=[['building','Occupancy',(p.occupied/p.count*100).toFixed(1)+'%',p.occupied+' of '+p.count+' units','units','green'],['tool','Open work orders',active().length,urgent().length+' urgent','orders','orange'],['turn','Active turnovers',turns().length,db().turns.filter(t=>t.stage===2).length+' in cleaning','turns','purple'],['done','Completed orders',complete,'of '+jobs().length+' total orders','done','blue']];
 return '<div class="stats">'+cards.map(([ico,label,n,desc,id,c],k)=>button('go:'+id,'<span class="stat-label">'+icon(ico,18)+label+'</span><strong>'+n+'</strong><small>'+desc+'</small>'+chart(k),'','stat card '+c)).join('')+'</div>'
}
function banner(){
 const salutation=+parts.hour<12?'Good morning':+parts.hour<18?'Good afternoon':'Good evening';
 const title=[salutation,'Welcome home','Northline Services','Portfolio overview'][role];
 const line=[fmt(today,true),'Resident · Unit '+resident(),fmt(today,true),'Vexora Residential Group'][role];
 return '<section class="banner"><div><span class="date">'+icon(role===1?'home':role===3?'building':'cal',16)+line+'</span><h1>'+title+'<em>.</em></h1><div class="actions">'+(role<2?button('new',role?'New request':'New work order','plus','primary'):button('go:orders',role===2?'Assigned work':'Work orders','work','primary'))+button('lya','Ask Lya','spark','glass')+'</div></div></section>'
}
function tabs(options){
 return '<div class="tabs">'+options.map(x=>button('filter:'+x,x,'',filter===x?'active':'')).join('')+'</div>'
}
function jobRow(j){
 const [ico,c]=types[j.type];
 return button('job:'+j.id,tile(ico,c)+'<span class="stretch"><b>'+esc(j.title)+'</b><small>Unit '+j.unit+' · '+j.type+'</small></span><span class="priority '+j.priority+'">'+j.priority+'</span>'+tag(states[j.status],['sky','amber','green'][j.status])+icon('next',15),'','line job')
}
function orders(brief=false){
 const all=jobs(),todo=active(),filtered=filter==='All open'?todo:filter==='Urgent'?urgent():filter==='Completed'?all.filter(j=>j.status===2):filter==='In progress'?todo.filter(j=>j.status===1):all;
 const options=['All open','Urgent','In progress','Completed'];
 return '<section class="card orders">'+(brief?'<div class="cardTitle"><h2>'+(role===2?'Assigned work':'Work orders')+'</h2>'+button('go:orders','View all','','subtle')+'</div>':'')+
 tabs(options)+'<div class="orderlist">'+(filtered.length?filtered.slice(0,brief?5:undefined).map(jobRow).join(''):empty('No matching work orders.'))+'</div></section>'
}
function schedule(brief=false){
 const rows=events().filter(e=>e.date===day);
 return '<section class="card schedule"><div class="cardTitle"><h2>'+(day===today?'Today’s schedule':fmt(day,true).split(', 20')[0])+'</h2><div class="arrows">'+round('prev','prev','Previous day')+round('next','next','Next day')+'</div></div>'+
 (!brief?'<div class="timeNav"><input aria-label="Choose date" id="calDay" type="date" value="'+day+'">'+button('today','Today','','subtle')+'</div>':'')+
 '<div class="events">'+(rows.length?rows.map(e=>button('event:'+e.id,'<span class="time">'+time(e.at)+'</span><span class="track '+({Inspection:'purple',Amenity:'blue',Service:'orange','Move-in':'mint'}[e.type])+'"></span><span class="stretch"><b>'+esc(e.title)+'</b><small>Unit '+e.unit+' · '+e.type+'</small></span>','','event')).join(''):empty('No events scheduled for this day.'))+'</div>'+
 (brief?button('go:calendar','Open calendar','cal','block outline'):'')+'</section>'
}
function turnover(){
 const symbols=['work','tool','spark','done'];
 const cols=floors.map((stage,i)=>{
  const entries=db().turns.filter(t=>t.stage===i);
  const cards=entries.map(t=>{
   const handle=button('move:'+t.unit,'','grip','grip','Move Unit '+t.unit);
   const advance=i<3?button('advance:'+t.unit,i===2?'Mark ready':'Move to '+floors[i+1].toLowerCase(),'','outline block'):tag('Ready','green');
   const undo=i?button('undo:'+t.unit,'Back to '+floors[i-1].toLowerCase(),'','subtle'):'';
   return `<article class="card turnCard" data-unit="${t.unit}">
    <div class="turnTitle"><b>Unit ${t.unit}</b>${handle}</div>
    <small>Move-in · ${fmt(t.date)}</small>
    <div class="progress" aria-hidden="true"><i style="width:${(i+1)*25}%"></i></div>
    ${advance}${undo}</article>`;
  }).join('');
  return `<section class="lane" data-stage="${i}" aria-label="${stage}">
   <h3>${icon(symbols[i],18)}${stage}<small>${entries.length}</small></h3>
   ${cards||'<div class="dropSlot">Drop a unit here</div>'}</section>`;
 });
 return '<p class="turnHelp">'+icon('grip',18)+'Drag a unit between stages or tap its handle to choose a stage.</p><div class="board">'+cols.join('')+'</div>';
}
function suiteList(){
 const vacant=vacancy(),pending=active().map(j=>j.unit);
 return '<section class="card units">'+tabs(['All units','Occupied','Vacant','Open repairs'])+'<div class="suites">'+listUnits().filter(u=>filter==='Occupied'?!vacant.includes(u):filter==='Vacant'?vacant.includes(u):filter==='Open repairs'?pending.includes(u):true).map(u=>button('unit:'+u,u+(pending.includes(u)?'<i></i>':''),'',vacant.includes(u)?'vacant':'')).join('')+'</div><p class="legend">Green · Occupied &nbsp; / &nbsp; Grey · Vacant &nbsp; / &nbsp; Amber dot · Open repair</p></section>'
}
function eventList(){
 return '<div class="card list">'+(events().filter(e=>e.type==='Amenity').map(e=>button('event:'+e.id,tile('lounge','purple')+'<span class="stretch"><b>'+esc(e.title)+'</b><small>Unit '+e.unit+' · '+fmt(e.date)+' · '+time(e.at)+'</small></span>'+tag('Confirmed','green'),'','line')).join('')||empty('No reservations yet.'))+'</div>'
}
function log(){
 return '<div class="card list">'+(db().log.map(l=>'<div class="line">'+tile('done','mint')+'<span class="stretch"><b>'+esc(l.msg)+'</b><small>'+esc(l.role)+' · '+fmt(l.date)+'</small></span></div>').join('')||empty('Changes you make in this demo will appear here.'))+'</div>'
}
function portfolio(){return '<div class="portfolio">'+props.map((v,i)=>button('property:'+i,propertyPhoto(v,'photo')+'<div class="propertyInfo"><h2>'+v.name+'</h2><p>'+v.occupied+' of '+v.count+' units occupied · '+data[i].jobs.filter(j=>j.status!==2).length+' open orders</p>'+tag(i===building?'Selected':'View property',i===building?'green':'grey')+'</div>','','card')).join('')+'</div>'}
function render(){
 bar();let html='';
 if(page==='dash'){
  html=banner()+(role===0?stats():role===3?portfolio():'')+'<div class="panels '+(role===2?'single':'')+'">'+orders(true)+(role===0?schedule(true):role===1?'<section><div class="cardTitle"><h2>My bookings</h2>'+button('book','Book','plus','subtle')+'</div>'+eventList()+'</section>':role===3?'<section><div class="cardTitle"><h2>Activity log</h2></div>'+log()+'</section>':'')+'</div>'
 }else{
  let action=page==='orders'&&role<2?button('new',role?'New request':'New work order','plus','primary'):page==='calendar'?button('addEvent','Add event','plus','primary'):page==='amenities'?button('book','New booking','plus','primary'):'';
  html='<div class="pageTitle"><h1>'+names[page][1]+'</h1>'+action+'</div>'+({orders:()=>orders(),turns:turnover,calendar:()=>schedule(),units:suiteList,amenities:eventList,activity:log}[page])()
 }
 $('#main').innerHTML=html;
 document.title='Vilar | '+roles[role]+' · '+names[page][1]
}
function go(to){
 drawer.close();document.body.classList.remove('menu');page=to==='done'?'orders':to;
 filter=to==='done'?'Completed':to==='units'?'All units':'All open';if(page==='dash')day=today;
 render();window.scrollTo(0,0);$('#main').focus({preventScroll:true})
}
