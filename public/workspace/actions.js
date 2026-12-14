'use strict';
function show(title,content,cls=''){
 document.body.classList.remove('menu');
 drawer.className=cls;drawer.innerHTML='<div class="drawerHead"><h2 id="d-title">'+title+'</h2>'+round('close','close','Close')+'</div><div class="inside">'+content+'</div>';
 if(!drawer.open)drawer.showModal();
 drawer.scrollTop=0;drawer.querySelector('[autofocus]')?.focus()
}
function choice(act,k,title,note,on=false){return button(act,(act.startsWith('property:')?propertyPhoto(props[Number(act.split(':')[1])],'propertyPreview'):tile(k,on?'mint':'grey'))+'<span class="stretch"><b>'+esc(title)+'</b><small>'+esc(note)+'</small></span>'+icon(on?'done':'next',18),'','line choice')}
function chooseRole(){show('Switch demo view','<p class="hint">Follow the same request across four workspaces. Changes stay in this browser.</p>'+roles.map((x,i)=>choice('roleSet:'+i,['building','home','tool','layers'][i],x,['Manage daily operations','Submit requests from Unit '+resident(),'Northline Services · Assigned jobs','Compare both properties'][i],i===role)).join(''),'compact')}
function properties(){show('Choose property',props.map((p,i)=>choice('property:'+i,'building',p.name,'London, ON · '+p.count+' units',i===building)).join(''),'compact')}
function info(label,value){return '<div class="info"><span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>'}
function unitSelect(u){return role===1?'<input name="unit" value="'+resident()+'" readonly>':'<select name="unit">'+listUnits().map(v=>'<option '+(v===u?'selected':'')+'>'+v+'</option>').join('')+'</select>'}
const submit=label=>'<button type="submit" class="primary block">'+label+'</button>';
function newOrder(unit=resident()){
 const staff=role===0;
 show(staff?'New work order':'New maintenance request','<form id="newJob"><label>Title<input autofocus required name="title" maxlength="75" pattern=".*\\S.*" placeholder="e.g. Bathroom fan rattling"></label><div class="fieldRow"><label>Unit'+unitSelect(unit)+'</label><label>Category<select name="type">'+opt(Object.keys(types),0)+'</select></label></div><label>Description<textarea name="note" rows="4" maxlength="900" placeholder="Where is the issue? What needs attention?"></textarea></label><label>Priority<select name="priority"><option>Normal</option><option>Urgent</option><option>Low</option></select></label>'+(staff?'<label>Assign to<select name="owner">'+opt(teams,0)+'</select></label>':'')+submit(staff?'Create work order':'Submit request')+'</form>')
}
function job(id){
 const j=jobs().find(v=>v.id===id);if(!j)return;
 const editable=role===0||role===2;
 show('Work order #'+j.id,'<div class="orderTitle">'+tile(...types[j.type])+'<h3>'+esc(j.title)+'</h3></div><div class="summaryTags">'+tag(states[j.status],['sky','amber','green'][j.status])+tag(j.priority,j.priority==='Urgent'?'rose':'grey')+'</div><p class="desc">'+esc(j.note||'No description added.')+'</p>'+
 info('Property',prop().name)+info('Unit',j.unit)+info('Category',j.type)+
 (role===0&&j.status!==2?'<form id="assign" data-id="'+j.id+'"><label>Assigned to<select name="owner" id="owner">'+opt(teams,j.owner)+'</select></label><button type="submit" class="primary block" hidden>Save assignment</button></form>':info('Assigned to',teams[j.owner]))+
 (editable&&!j.owner&&!j.status?'<p class="hint">Choose who will handle this request before starting work.</p>':editable?button('step:'+j.id,['Start work','Mark completed','Reopen work order'][j.status],['tool','done','turn'][j.status],'primary block'):'')+
 '<h4>Activity</h4>'+j.history.slice().reverse().map(h=>'<p class="history">'+icon('done',16)+esc(h)+'</p>').join(''))
}
function unitView(u){
 const work=jobs().filter(j=>j.unit===u),t=db().turns.find(t=>t.unit===u);
 show('Unit '+u,info('Building',prop().name)+info('Status',vacancy().includes(u)?'Vacant':'Occupied')+(t?info('Turnover',floors[t.stage]):'')+'<h4>Work orders</h4>'+work.map(jobRow).join('')+(!work.length?empty('No work orders for this unit.'):'')+(role===0?button('new:'+u,'New work order','plus','primary block'):''))
}
function addEvent(book){
 const rooms=['Service elevator','Resident lounge','Guest suite','Fitness studio'];
 show(book?'New amenity booking':'Add calendar event','<form id="newEvent" data-type="'+(book?'Amenity':'Service')+'">'+
 (book?'<label>Amenity<select name="title">'+rooms.map(r=>'<option>'+r+'</option>').join('')+'</select></label>':'<label>Event title<input name="title" maxlength="65" autofocus required pattern=".*\\S.*" placeholder="e.g. Key collection"></label>')+
 '<label>Unit'+unitSelect(resident())+'</label><div class="fieldRow"><label>Date<input type="date" required name="date" min="'+today+'" value="'+(day>=today?day:today)+'"></label><label>Time<input type="time" name="at" value="14:00" required></label></div><p class="error" role="alert"></p>'+submit(book?'Confirm demo booking':'Add to calendar')+'</form>')
}
function viewEvent(id){
 const e=events().find(e=>e.id===id);if(!e)return;
 show('Schedule details','<div class="orderTitle">'+tile('cal','purple')+'<h3>'+esc(e.title)+'</h3></div>'+info('Unit',e.unit)+info('Date',fmt(e.date,true))+info('Time',time(e.at))+info('Type',e.type)+button('cancel:'+id,'Cancel '+(e.type==='Amenity'?'booking':'event'),'','outline block'))
}
function search(){
 show('Search '+prop().name,'<label class="searchField">'+icon('search')+'<input id="query" type="search" placeholder="Search by unit, task or service" aria-label="Search building" autocomplete="off" autofocus></label><div id="results"></div>','compact');query('')
}
function query(value){
 const q=value.toLowerCase().trim();
 const match=x=>x.toLowerCase().includes(q);
 let work=jobs().filter(j=>match([j.title,'Unit '+j.unit,j.type,j.id,states[j.status]].join(' ')));
 let ev=role>1?[]:events().filter(e=>match(e.title+' Unit '+e.unit));
 let units=role===0||role===3?listUnits().filter(u=>q&&match('Unit '+u)).slice(0,5):[];
 $('#results').innerHTML=units.map(u=>choice('unit:'+u,'home','Unit '+u,prop().name)).join('')+work.slice(0,8).map(jobRow).join('')+ev.map(e=>choice('event:'+e.id,'cal',e.title,fmt(e.date)+' · Unit '+e.unit)).join('')+(!(work.length+ev.length+units.length)?empty('No matches found.'):'')
}
function brief(){
 const count=active().length;
 if(role===1)return count+' active maintenance requests for Unit '+resident()+'. You also have '+events().filter(e=>e.type==='Amenity').length+' amenity bookings.';
 if(role===2)return count+' active jobs are assigned to Northline Services. '+urgent().length+' urgent.';
 return 'You have '+count+' open work orders, including '+urgent().length+' urgent. '+turns().length+' units are in turnover, and '+events().filter(e=>e.date===today).length+' events are scheduled today.'
}
function lya(){
 let prompts=['What needs attention?','Which repairs are in progress?'];
 if(role===0||role===3)prompts.push('Which suites are vacant?');
 if(role<2)prompts.push('What’s on today’s schedule?');
 show('Ask Lya','<div class="assistant"><canvas class="lya-aura" data-state="speaking" width="94" height="94" style="--orb:94px" aria-label="Lya"></canvas><p>'+brief()+'</p></div><p class="hint">Demo answers are based on this workspace’s sample records.</p><div class="questions">'+prompts.map(p=>button('ask:'+p,p,'','outline')).join('')+'</div><div id="response" aria-live="polite"></div><form id="ask"><label>Ask about this building<input name="prompt" maxlength="110" placeholder="Try a unit number" required></label>'+submit('Ask Lya')+'</form>')
}
function answer(q){
 const n=q.match(/\d{3,4}/)?.[0],v=q.toLowerCase();let out='';
 if(/vacan|occup|turnover/.test(v)&&(role===0||role===3))out=info('Occupancy',(prop().occupied*100/prop().count).toFixed(1)+'%')+'<p>Vacant units · '+vacancy().join(', ')+'</p>';
 else if(/schedule|calendar|booking/.test(v)&&role!==2)out=events().filter(e=>e.date===today).map(e=>role===3?info(time(e.at),e.title):choice('event:'+e.id,'cal',e.title,time(e.at)+' · Unit '+e.unit)).join('')||empty('No events today.');
 else if(n||/repair|urgent|attention|work|order|leak|priority|progress|complete|open|maintenance/.test(v)){
  const matched=n?jobs().filter(j=>j.unit===+n):/progress/.test(v)?jobs().filter(j=>j.status===1):/attention|urgent|priority/.test(v)?urgent():/complete/.test(v)?jobs().filter(j=>j.status===2):/leak/.test(v)?active().filter(j=>j.title.toLowerCase().includes('leak')):active();
  out=matched.map(jobRow).join('')||empty('No matching work orders.')
 }else out='<p>This preview can show work orders by unit, urgency or status. Try one of the questions above.</p>';
 $('#response').innerHTML='<h4>'+esc(q)+'</h4>'+out;$('#response').scrollIntoView({block:'nearest'})
}
function notify(){
 db().unread=false;save();$('#top [data-act="notifications"]').classList.remove('unread');
 show('Notifications',(urgent().length?'<h4>Urgent work</h4>'+urgent().map(jobRow).join(''):'')+(role<2?'<h4>Today</h4>'+events().filter(e=>e.date===today).map(e=>choice('event:'+e.id,'cal',e.title,time(e.at)+' · Unit '+e.unit)).join(''):'')+(role===0||role===3?'<h4>Latest changes</h4>'+log():!urgent().length?empty('No urgent requests.'):''))
}
function settings(){
 show('Demo settings',info('Workspace',roles[role])+info('Building',prop().name)+info('Time zone','Toronto')+'<p class="hint">This interactive sample uses fictional records and illustrative trend lines. Changes are saved in this browser. No messages, payments or dispatches are sent.</p>'+button('role','Switch view','layers','outline block')+button('reset','Reset demo data','turn','outline block'),'compact')
}
drawer.addEventListener('click',e=>{if(e.target===drawer){const b=drawer.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)drawer.close()}});
document.addEventListener('input',e=>{
 if(e.target.id==='query')query(e.target.value);
 if(e.target.id==='owner'){
  const f=e.target.form;f.querySelector('button').hidden=+e.target.value===jobs().find(j=>j.id===+f.dataset.id).owner;
  const next=f.nextElementSibling; if(next)next.hidden=!f.querySelector('button').hidden
 }
});
document.addEventListener('change',e=>{if(e.target.id==='calDay'&&e.target.value){day=e.target.value;render()}});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,o=Object.fromEntries(new FormData(f));
 if(f.id==='ask'){answer(o.prompt);f.reset();return}
 if(f.id==='newJob'){
  const owner=Number(o.owner||0),item={id:Math.max(...db().jobs.map(j=>j.id))+1,unit:+o.unit,title:o.title.trim(),type:Object.keys(types)[+o.type],priority:o.priority,note:o.note.trim(),status:0,owner,history:['Created by '+roles[role]]};
  if(owner)item.history.push('Assigned to '+teams[owner]);
  db().jobs.unshift(item);finish('Work order #'+item.id+' created for Unit '+item.unit);return
 }
 if(f.id==='assign'){
  const j=jobs().find(j=>j.id===+f.dataset.id);j.owner=+o.owner;if(!j.owner)j.status=0;
  const msg=j.owner?'Assigned to '+teams[j.owner]:'Assignment cleared';j.history.push(msg);finish('Unit '+j.unit+' · '+msg);return
 }
 if(f.id==='newEvent'){
  if(db().calendar.some(e=>e.title===o.title&&e.date===o.date&&e.at===o.at)){$('.error').textContent='That time is already booked. Choose another time.';return}
  day=o.date;db().calendar.push({...o,unit:+o.unit,id:Date.now(),type:f.dataset.type});finish(o.title+' · Added for '+fmt(day))
 }
});
function menu(){document.body.classList.toggle('menu');if(document.body.classList.contains('menu'))$('#side .round').focus()}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('menu'))menu();
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!drawer.open)search()}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const [act,v]=b.dataset.act.split(':'),n=Number(v);
 switch(act){
 case 'menu':menu();break;
 case 'close':drawer.close();break;
 case 'role':chooseRole();break;
 case 'roleSet':role=n;go('dash');break;
 case 'properties':properties();break;
 case 'property':building=n;go(page==='turns'?'turns':'dash');break;
 case 'settings':settings();break;
 case 'notifications':notify();break;
 case 'go':go(v);break;
 case 'new':newOrder(n||resident());break;
 case 'job':job(n);break;
 case 'event':viewEvent(n);break;
 case 'unit':unitView(n);break;
 case 'filter':filter=v;render();break;
 case 'search':search();break;
 case 'lya':lya();break;
 case 'ask':answer(v);break;
 case 'book':addEvent(true);break;
 case 'addEvent':addEvent(false);break;
 case 'next':case 'prev':case 'today':day=act==='today'?today:shift(day,act==='next'?1:-1);render();break;
 case 'step':{
  const j=jobs().find(j=>j.id===n);if(!j||role!==0&&role!==2)return;
  if(!j.owner&&!j.status)return;
  j.status=(j.status+1)%3;
  const action=['Work reopened','Work started','Work completed'][j.status];j.history.push(action+' · '+roles[role]);finish('Unit '+j.unit+' · '+action);break
 }
 case 'move':{
  const t=db().turns.find(t=>t.unit===n);if(!t)return;
  show('Move Unit '+n,'<p class="hint">Current stage · '+floors[t.stage]+'</p>'+floors.map((stage,i)=>i===t.stage?'':button('stage:'+n+':'+i,stage,['work','tool','spark','done'][i],'line choice')).join(''),'compact');break
 }
 case 'stage':moveUnit(n,Number(b.dataset.act.split(':')[2]));break;
 case 'advance':case 'undo':{
  const t=db().turns.find(t=>t.unit===n);if(t)moveUnit(n,t.stage+(act==='advance'?1:-1));break
 }
 case 'cancel':show('Cancel this event?','<p class="desc">This removes the event from the demo calendar.</p>'+button('remove:'+v,'Confirm cancellation','','primary block')+button('event:'+v,'Keep event','','outline block'),'compact');break;
 case 'remove':db().calendar=db().calendar.filter(t=>t.id!==n);finish('Event cancelled');break;
 case 'reset':show('Reset demo?','<p class="desc">This will clear your changes for both demo buildings on this device.</p>'+button('confirmReset','Reset both buildings','','primary block')+button('close','Keep changes','','outline block'),'compact');break;
 case 'confirmReset':data=[seed(0),seed(1)];save();role=0;building=0;go('dash');toast('Demo reset');break
 }
});
render()

function moveUnit(unit,stage){
 const t=db().turns.find(t=>t.unit===unit);
 if(page!=='turns'||!t||!Number.isInteger(stage)||!floors[stage]||stage===t.stage)return;
 t.stage=stage;
 finish('Unit '+unit+' moved to '+floors[stage]);
 const card=$('.turnCard[data-unit="'+unit+'"]');
 card.classList.add('arrived');
 card.querySelector('.grip').focus({preventScroll:true});
 const box=card.getBoundingClientRect();
 if(box.top<$('#top').offsetHeight||box.bottom>innerHeight)card.scrollIntoView({block:'center'});
}

// Pointer capture keeps the card attached to a finger even outside its column.
let drag=null;
document.addEventListener('pointerdown',e=>{
 const card=e.target.closest('.turnCard');
 if(!card||!e.isPrimary||e.button!==0||drag)return;
 const grip=e.target.closest('.grip');
 if(!grip&&(e.pointerType!=='mouse'||e.target.closest('button')))return;
 const rect=card.getBoundingClientRect();
 drag={id:e.pointerId,card,origin:building,x:e.clientX,y:e.clientY,rect,holder:grip||card,unit:Number(card.dataset.unit)};
 drag.holder.setPointerCapture(e.pointerId);
});
function paintDrag(){
 const d=drag;
 if(!d?.ghost)return;
 if(!d.card.isConnected)return endDrag();
 const limit=$('#top').offsetHeight;
 const speed=d.py>innerHeight-64?Math.min(16,(d.py-innerHeight+64)/3):d.py<limit+54?-Math.min(16,(limit+54-d.py)/3):0;
 if(speed)window.scrollBy(0,speed);
 const lane=document.elementFromPoint(d.px,d.py)?.closest('.lane');
 if(lane!==d.lane){
  d.lane?.classList.remove('target');
  d.lane=lane;
  if(lane&&!lane.contains(d.card))lane.classList.add('target');
 }
 d.ghost.style.transform='translate3d('+(d.px-d.x+d.rect.left)+'px,'+(d.py-d.y+d.rect.top)+'px,0) rotate(1.5deg)';
 d.frame=requestAnimationFrame(paintDrag);
}
document.addEventListener('pointermove',e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;
 d.px=e.clientX;d.py=e.clientY;
 if(d.ghost||Math.hypot(d.px-d.x,d.py-d.y)<6)return;
 d.ghost=d.card.cloneNode(true);
 d.ghost.removeAttribute('data-unit');
 d.ghost.inert=true;
 d.ghost.classList.add('floating');
 d.ghost.style.width=d.rect.width+'px';
 d.ghost.style.setProperty('--stage',getComputedStyle(d.card).getPropertyValue('--stage'));
 document.body.append(d.ghost);
 d.card.classList.add('moving');
 document.body.classList.add('dragging');
 paintDrag();
});
function endDrag(e,drop=false){
 const d=drag;if(!d||e&&e.pointerId!==d.id)return;
 drag=null;
 if(d.holder.hasPointerCapture(d.id))d.holder.releasePointerCapture(d.id);
 if(!d.ghost)return;
 const lane=drop?document.elementFromPoint(e.clientX,e.clientY)?.closest('.lane'):null;
 cancelAnimationFrame(d.frame);
 d.ghost.remove();d.card.classList.remove('moving');
 d.lane?.classList.remove('target');
 document.body.classList.remove('dragging');
 // Ignore only the click synthesized by this drag.
 const swallow=ev=>{if(ev.detail&&d.card.contains(ev.target)){ev.stopImmediatePropagation();ev.preventDefault()}};
 document.addEventListener('click',swallow,true);
 setTimeout(()=>document.removeEventListener('click',swallow,true),300);
 if(lane&&d.origin===building&&d.card.isConnected)moveUnit(d.unit,Number(lane.dataset.stage));
}
document.addEventListener('pointerup',e=>endDrag(e,true));
for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,e=>endDrag(e));
document.addEventListener('keydown',e=>{if(e.key==='Escape')endDrag()});
window.addEventListener('blur',()=>endDrag());

const entry=new URLSearchParams(location.search).get('view');
const entryRole={resident:1,vendor:2,portfolio:3};
if(Object.hasOwn(entryRole,entry)){role=entryRole[entry];go('dash')}
else if(entry==='orders'||entry==='turns')go(entry);
if (window.parent !== window) document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!drawer.open&&!document.body.classList.contains('menu'))window.parent.postMessage('exit-vilar',location.origin)
},true)
