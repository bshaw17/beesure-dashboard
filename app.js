{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Math.round(+n||0).toLocaleString();
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=ymd(new Date());
const uid=()=>Math.random().toString(36).slice(2,10);
const fmtDate=s=>{if(!s)return'';const[y,m,d]=s.split('-');return new Date(y,m-1,d).toLocaleDateString(undefined,{month:'short',day:'numeric'})};

const QUOTES=[
['She is clothed with strength and honour; and she shall rejoice in time to come.','Proverbs 31:25 (KJV)'],
['Commit thy works unto the Lord, and thy thoughts shall be established.','Proverbs 16:3 (KJV)'],
['We give thee thanks, O Lord God Almighty, which art, and wast, and art to come.','Revelation 11:17 (KJV)'],
['Well-kept, well-educated, well-mannered. Show up as all three today.','BeeSure'],
['Your experience is the selling point. Lead with it.','BeeSure'],
['One partner, one proposal, one step closer.','BeeSure'],
['Quiet confidence closes more deals than loud ambition.','BeeSure'],
['The plans of the diligent lead surely to plenty.','Proverbs 21:5 (paraphrase)'],
['Build the room you want to be invited into.','BeeSure'],
['Progress over perfection, every single day.','BeeSure'],
['Write the vision, and make it plain.','Habakkuk 2:2 (KJV)'],
['A gracious woman retaineth honour.','Proverbs 11:16 (KJV)']];
const PIE=['var(--acc)','var(--gold)','#7d5ba6','#4f6d8f','#c9a0a8','#8a8f6a','#d08c60','#9aa5b8'];


const PALS={navy:{name:'Navy & brass',c:['#0A1F44','#A8864A','#F6F2EA']},hunter:{name:'Hunter & cream',c:['#1F3A2E','#C6A463','#F6F2EA']},burgundy:{name:'Burgundy & ivory',c:['#4A1420','#D9B77A','#F6F2EA']},charcoal:{name:'Charcoal & gold',c:['#24262B','#C6A463','#F4F2EE']}};
function applyPal(k){if(k==='navy')delete document.documentElement.dataset.pal;else document.documentElement.dataset.pal=k}
let db=null,user=null,cal=null,me=null,admin=false;
let sample=null,lim=null,aiFiles=[],aiCtl=null,aiState={q:'',text:'',sources:[],status:'',busy:false},folderOpen=null,docShown=null,embedApi=null,embedHandle=null;
const S={contacts:[],folders:[],clients:[],tasks:[],progress:[],budget:[],goals:[],services:[],staff:[],settings:{},events:[],calErr:''};
const loaded=new Set();
let viewAs='all',clientTab='overview',currentClient=null,leadFilter='all';
let pal='navy';try{viewAs=localStorage.getItem('bs-view')||'all';pal=localStorage.getItem('bs-pal')||'navy'}catch(e){}
if(!PALS[pal])pal='navy';applyPal(pal);

const route=()=>(location.hash||'#home').slice(1);
function render(){
  const qi=document.getElementById('aiQ');if(qi)aiState.q=qi.value;
  const r=route();
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+r||(r.startsWith('c-')&&a.getAttribute('href')===(S.clients.find(x=>x.id===r.slice(2))&&isPartner(S.clients.find(x=>x.id===r.slice(2)))&&!isClientSide(S.clients.find(x=>x.id===r.slice(2)))?'#partners':'#clients'))));
  const m=$('#view');const names={home:'Home',planner:'Planner',strategy:'Strategic plan',proposals:'Proposal library',contacts:'Contacts',partners:'Partners',clients:'Clients',clients:'Clients & partners',leads:'Leads',services:'Services',budget:'Budget',goals:'Purpose & goals',team:'Team',style:'Look & feel'};
  $('#crumb').textContent='Shaw Global Advisory · '+(r.startsWith('c-')?(currentClient?currentClient.name:'Firm profile'):(names[r]||'Home'));
  if(r!=='strategy'&&r!=='proposals')$('#docHost').hidden=true;
  let html='';
  if(!db) html+=`<div class="banner">Shared data is offline in this view. Open BeeSure on claude.ai while signed in to see and save your data.</div>`;
  const views={home,planner,strategy,proposals,contacts,partners,clients,leads,services,budget,goals,team,style};
  html+=r.startsWith('c-')?clientPage(r.slice(2)):(views[r]||home)();
  m.innerHTML='<div class="vh">'+html+'</div>';
  if(r==='proposals'&&($('#docHost').hidden||docShown!==LIB.link))showDoc(LIB,true);
  bindForms();
}
const mine=t=>viewAs==='all'||(t.owner||'').toLowerCase()===viewAs.toLowerCase();
const staffOpts=sel=>`<option value="">Owner</option>`+S.staff.map(s=>`<option ${s.name===sel?'selected':''}>${esc(s.name)}</option>`).join('');

function quoteCard(){const d=new Date();const i=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%QUOTES.length;const[q,a]=QUOTES[i];
  return `<div class="quote"><small>Today's motivation · ${d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</small><p>${esc(q)}</p><small>${esc(a)}</small></div>`}

function home(){
  const open=S.tasks.filter(t=>!t.done&&mine(t));
  const todays=open.filter(t=>t.date<=today).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
  const leadsOpen=S.clients.filter(c=>c.kind==='lead'||c.kind==='prospect');
  const pipe=leadsOpen.reduce((s,c)=>s+(+c.value||0),0);
  const inc=S.budget.filter(b=>b.kind==='income').reduce((s,b)=>s+ +b.amount,0),exp=S.budget.filter(b=>b.kind==='expense').reduce((s,b)=>s+ +b.amount,0);
  const ev=S.events.filter(e=>(e.day||'')===today);
  const goalAvg=S.goals.length?Math.round(S.goals.reduce((s,g)=>s+(+g.pct||0),0)/S.goals.length):0;
  return aiCard()+`<div class="hero"><div class="card lead"><p class="mute">${greet()}, ${esc(viewAs==='all'?'BeeBee':viewAs)}</p><h1>${todays.length?`${todays.length} thing${todays.length>1?'s':''} to move today`:'Your day is clear'}</h1>
  <ul class="list">${todays.slice(0,5).map(taskLi).join('')||'<li class="mute">Nothing due. Add a task in the planner.</li>'}</ul><p><a href="#planner">Open the planner →</a></p></div>${quoteCard()}</div>
  <div class="kpis">
  <div class="kpi"><b>${leadsOpen.length}</b><span>Open leads · ${money(pipe)} pipeline</span></div>
  <div class="kpi"><b>${S.clients.filter(c=>c.kind==='client'&&!['Won','Lost','Completed'].includes(c.stage)).length}</b><span>Active clients · ${S.clients.filter(c=>c.kind==='client'&&['Won','Completed'].includes(c.stage)).length} past</span></div>
  <div class="kpi"><b>${S.clients.filter(c=>c.kind==='partner').length}</b><span>Partners</span></div>
  <div class="kpi"><b>${admin||!db?money(inc-exp):'—'}</b><span>Net this year</span></div>
  <div class="kpi"><b>${goalAvg}%</b><span>Average goal progress</span></div></div>
  <div class="grid">
  <div class="card"><div class="row between"><h3>Today on the calendar</h3><a href="#planner" class="mute">Month view</a></div>${calStatus()}<ul class="list">${ev.map(e=>`<li><span class="pill">${esc(e.time)}</span><span>${esc(e.title)}</span></li>`).join('')||'<li class="mute">No events today.</li>'}</ul></div>
  <div class="card"><div class="row between"><h3>Latest updates</h3><a href="#planner" class="mute">All</a></div><ul class="list">${S.progress.slice(0,5).map(progLi).join('')||'<li class="mute">No updates yet.</li>'}</ul></div>
  <div class="card"><div class="row between"><h3>Next steps with clients</h3><a href="#clients" class="mute">All</a></div><ul class="list">${S.clients.filter(c=>c.nextAction).sort((a,b)=>(a.nextDate||'9').localeCompare(b.nextDate||'9')).slice(0,5).map(c=>`<li><span class="pill">${esc(fmtDate(c.nextDate)||'Open')}</span><span><a href="#c-${esc(c.id)}">${esc(c.name)}</a>: ${esc(c.nextAction)}</span></li>`).join('')||'<li class="mute">None yet.</li>'}</ul></div>
  <div class="card"><div class="row between"><h3>Goals</h3><a href="#goals" class="mute">All</a></div>${S.goals.slice(0,4).map(goalBar).join('')||'<p class="mute">No goals yet.</p>'}</div>
  </div>`;
}
const greet=()=>{const h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening'};
const taskLi=t=>`<li><input type="checkbox" class="chk" data-task="${esc(t.id)}" ${t.done?'checked':''} aria-label="Done"><span style="flex:1">${esc(t.title)}<br><span class="mute">${esc(fmtDate(t.date))}${t.owner?' · '+esc(t.owner):''}${t.project?' · '+esc(t.project):''}</span></span></li>`;
const progLi=p=>`<li><span class="pill">${esc(p.who||'Team')}</span><span>${esc(p.text)}<br><span class="mute">${esc(fmtDate(p.date))}</span></span></li>`;
const goalBar=g=>`<div style="margin-top:12px"><div class="row between"><span>${esc(g.title)}</span><span class="mute">${+g.pct||0}%</span></div><div class="bar"><i style="width:${Math.min(100,+g.pct||0)}%"></i></div></div>`;
function calStatus(){if(S.calErr)return `<p class="note">${esc(S.calErr)}</p>`;if(!cal)return `<p class="note">Calendar connects when you open BeeSure on claude.ai with Google Calendar connected.</p>`;return ''}

let calMonth=new Date();calMonth.setDate(1);
function planner(){
  const y=calMonth.getFullYear(),m=calMonth.getMonth();const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay());
  let cells=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div class="hd">${d}</div>`).join('');
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const k=ymd(d);
    const items=[...S.events.filter(e=>e.day===k).map(e=>e.title),...S.tasks.filter(t=>t.date===k&&mine(t)).map(t=>'✓ '+t.title)];
    cells+=`<div class="${d.getMonth()!==m?'out':''} ${k===today?'today':''} ${items.length?'has':''}">${d.getDate()}${items.slice(0,3).map(x=>`<em title="${esc(x)}">${esc(x)}</em>`).join('')}</div>`}
  const open=S.tasks.filter(t=>mine(t)).sort((a,b)=>(a.done-b.done)||(a.date||'').localeCompare(b.date||''));
  const doneToday=S.tasks.filter(t=>t.done&&t.doneOn===today&&mine(t)).length,dueToday=S.tasks.filter(t=>t.date===today&&mine(t)).length;
  return `<h1>Planner</h1><p class="mute">The master calendar shows SGA's Google Calendar events and BeeSure tasks together, and rolls into each new year automatically.</p>
  <div class="sec card"><div class="row between"><h2>${calMonth.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2><div class="row"><button id="prevM" aria-label="Previous month">‹</button><button id="todayM">Today</button><button id="nextM" aria-label="Next month">›</button></div></div>${calStatus()}<div class="cal" style="margin-top:12px">${cells}</div></div>
  <div class="grid sec">
  <div class="card"><h2>Tasks</h2><p class="mute">Today: ${doneToday} done of ${Math.max(dueToday,doneToday)} due</p><div class="bar"><i style="width:${dueToday?Math.round(doneToday/Math.max(dueToday,doneToday)*100):0}%"></i></div>
  <form class="add" id="fTask"><input name="title" placeholder="New task" required><input name="date" type="date" value="${today}"><select name="owner">${staffOpts(viewAs==='all'?'BeeBee':viewAs)}</select><input name="project" placeholder="Project or client"><button class="pri">Add task</button></form>
  <ul class="list">${open.slice(0,40).map(taskLi).join('')||'<li class="mute">No tasks yet.</li>'}</ul></div>
  <div class="card"><h2>Daily progress</h2><p class="mute">Updates from BeeSure, BeeBee and the SGA team.</p>
  <form class="add" id="fProg"><input name="text" placeholder="What moved forward today?" required><select name="who">${staffOpts(viewAs==='all'?'BeeBee':viewAs)}</select><button class="pri">Post update</button></form>
  <ul class="list">${S.progress.filter(p=>viewAs==='all'||p.who===viewAs||p.who==='BeeSure').slice(0,30).map(progLi).join('')||'<li class="mute">No updates yet.</li>'}</ul></div></div>`;
}

const KIND={client:'Client',partner:'Partner',prospect:'Prospect',lead:'Lead'};
const isPartner=c=>c.kind==='partner'||(c.roles||[]).includes('partner');
const isClientSide=c=>['client','prospect','lead'].includes(c.kind)||(c.roles||[]).some(r=>['client','prospect','lead'].includes(r));
const initials=n=>String(n||'?').replace(/\(.*?\)/g,'').split(/[\s,.&\/-]+/).filter(w=>w&&/^[A-Za-z0-9]/.test(w)&&!/^(llc|inc|the|of|and)$/i.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'?';
const dvs=c=>Array.isArray(c.deliverables)?c.deliverables:[];
const dvPct=c=>{const d=dvs(c);return d.length?Math.round(d.filter(x=>x.status==='Done').length/d.length*100):0};
const roleLabel=c=>{const r=new Set([c.kind,...(c.roles||[])]);return [...r].map(x=>KIND[x]).filter(Boolean).join(' & ')};
function firmList(kind){
  const isP=kind==='partners';
  const all=S.clients.filter(isP?isPartner:isClientSide);
  const groups=isP?[['Partners',all]]:[['Active clients',all.filter(c=>c.kind==='client'&&!['Completed','Won','Lost'].includes(c.stage))],['Prospects',all.filter(c=>c.kind==='prospect'||(c.roles||[]).includes('prospect'))],['Past clients',all.filter(c=>c.kind==='client'&&['Completed','Won'].includes(c.stage))],['Leads',all.filter(c=>c.kind==='lead')]];
  const open=all.reduce((n,c)=>n+dvs(c).filter(d=>d.status!=='Done').length,0);
  return `<h1>${isP?'Partners':'Clients'}</h1><p class="mute">${isP?'The organizations SGA builds with. Open a partner to see its profile, contacts and shared deliverables.':'Every client, prospect and lead, with an executive summary. Open a firm for its full profile and deliverables board.'}</p>
  <div class="kpis"><div class="kpi"><b>${all.length}</b><span>${isP?'Partners':'Firms'}</span></div><div class="kpi"><b>${open}</b><span>Open deliverables</span></div><div class="kpi"><b>${all.filter(c=>c.nextAction).length}</b><span>With a next step</span></div><div class="kpi"><b>${isP?all.filter(c=>c.stage==='Active partner').length:money(all.filter(c=>c.kind==='client').reduce((n,c)=>n+(+c.value||0),0))}</b><span>${isP?'Active partnerships':'Client revenue to date'}</span></div></div>
  ${groups.map(([t,list])=>list.length?`<div class="sec"><h2>${t}</h2><div class="firms">${list.map(firmCard).join('')}</div></div>`:'').join('')}
  ${!all.length?'<p class="mute">None yet.</p>':''}
  <form class="add card sec" id="fClient"><input name="name" placeholder="Firm name" required><select name="kind">${isP?'<option value="partner">Partner</option>':'<option value="client">Client</option><option value="prospect">Prospect</option><option value="lead">Lead</option>'}</select><input name="contact" placeholder="Main contact"><button class="pri">Add ${isP?'partner':'firm'}</button></form>`;
}
const clients=()=>firmList('clients'),partners=()=>firmList('partners');
const firmCard=c=>{const p=dvPct(c),n=dvs(c).length;return `<a href="#c-${esc(c.id)}" class="card firm"><div class="row" style="gap:14px;flex-wrap:nowrap"><span class="mono">${esc(initials(c.name))}</span><div style="flex:1"><h3>${esc(c.name)}</h3><span class="mute">${esc(c.contact||'')}</span></div><span class="pill">${esc(c.stage||roleLabel(c))}</span></div>
  <p style="margin:4px 0 0;font-size:14.5px">${esc((c.summary||'No summary yet.').slice(0,190))}${(c.summary||'').length>190?'…':''}</p>
  ${n?`<div><div class="row between"><span class="mute">Deliverables</span><span class="mute">${p}% · ${n} total</span></div><div class="bar"><i style="width:${p}%"></i></div></div>`:''}
  ${c.nextAction?`<p class="note" style="margin:0">Next: ${esc(c.nextAction)}${c.nextDate?' · '+esc(fmtDate(c.nextDate)):''}</p>`:''}</a>`};
const STATUS=['Not started','In progress','In review','Done'];
function clientPage(id){
  const c=S.clients.find(x=>x.id===id);currentClient=c;
  if(!c)return `<p><a href="#clients">← Clients</a></p><p class="mute">${loaded.has('clients')?'This firm was not found.':'Loading…'}</p>`;
  const P=isPartner(c)&&!isClientSide(c);const sib=S.clients.filter(P?isPartner:isClientSide);
  const T=[['overview','Executive summary'],['deliverables','Deliverables'],['help','How SGA helps'],['notes','Meeting notes'],['contacts','Key contacts'],['feedback','Feedback'],['crm','CRM']];
  const arr=k=>Array.isArray(c[k])?c[k]:[];const d=dvs(c),pct=dvPct(c);
  const dom=(c.email||'').split('@')[1]||'';const word=(c.name||'').split(/[\s(]/)[0].toLowerCase();
  const people=S.contacts.filter(x=>(dom&&(x.email||'').toLowerCase().endsWith('@'+dom.toLowerCase()))||(word.length>3&&(x.company||'').toLowerCase().includes(word)));
  const stPct={Identified:25,Proposed:50,'In progress':75,Delivered:100};
  let body='';
  if(clientTab==='overview'){const fb=arr('feedback').slice(-1)[0];
    body=`<div class="grid"><div class="card sblock sb1"><span class="mute">${P?'Relationship':'Engagement value'}</span><h3 style="font-size:34px;margin-top:6px">${P?esc(c.stage||'Partner'):(c.value?money(c.value):'—')}</h3></div><div class="card sblock sb2"><span class="mute">Deliverables</span><h3 style="font-size:34px;margin-top:6px">${d.filter(x=>x.status==='Done').length} of ${d.length} done</h3></div><div class="card sblock sb3"><span class="mute">Last touched</span><h3 style="font-size:34px;margin-top:6px">${esc(fmtDate(c.touched)||'—')}</h3></div></div>
    <div class="card sec"><div class="row between"><h3>Executive summary</h3><button data-edsum="1" style="min-height:36px">Edit</button></div>${editSum?`<form id="fSum" class="add" style="grid-template-columns:1fr"><textarea name="summary" rows="5">${esc(c.summary||'')}</textarea><button class="pri">Save summary</button></form>`:`<p style="font-size:16.5px;line-height:1.7;margin:12px 0 0">${esc(c.summary||'Add an executive summary for this firm.')}</p>`}</div>
    <div class="card sec"><h3>Where SGA helps, by priority</h3>${arr('assessment').map(a=>`<div class="prio"><span>${esc(a.area)}<br><span class="mute">${esc(a.help||a.need||'')}</span></span><div class="bar"><i style="width:${stPct[a.status]||20}%"></i></div><span class="pill ${a.status==='Delivered'?'ok':'mid'}">${esc(a.status)}</span></div>`).join('')||'<p class="mute">Add needs in “How SGA helps”.</p>'}</div>
    ${fb?`<div class="card sec lead"><h3>Latest feedback</h3><p style="font-family:var(--serif);font-size:22px;font-style:italic;margin:10px 0">“${esc(fb.said)}”</p>${fb.action?`<p class="mute">Our response: ${esc(fb.action)}</p>`:''}</div>`:''}`;}
  if(clientTab==='deliverables')body=`<div class="row between"><h3>Deliverables board</h3><span class="mute">${pct}% complete</span></div><div class="bar" style="margin:10px 0 16px"><i style="width:${pct}%"></i></div>
    <div class="board">${STATUS.map((st,si)=>{const items=d.map((x,i)=>({...x,i})).filter(x=>(x.status||'Not started')===st);return `<div class="col c${si}"><h4><span class="t">${st}</span><span class="mute">${items.length}</span></h4>${items.map(x=>`<div class="dv"><b>${esc(x.title)}</b><span class="mute">${esc(x.owner||'')}${x.due?' · due '+esc(fmtDate(x.due)):''}</span>${x.prio?` <span class="pill ${x.prio==='High'?'no':x.prio==='Medium'?'mid':''}">${esc(x.prio)}</span>`:''}<div class="row">${si>0?`<button data-dmove="${x.i}:-1" aria-label="Move back">←</button>`:''}${si<3?`<button data-dmove="${x.i}:1" aria-label="Move forward">→</button>`:''}<button data-ddel="${x.i}" aria-label="Remove">×</button></div></div>`).join('')||'<p class="mute" style="font-size:13px">Nothing here.</p>'}</div>`}).join('')}</div>
    <form class="add card sec" id="fDeliv"><input name="title" placeholder="New deliverable" required><select name="owner">${staffOpts('BeeBee')}</select><input name="due" type="date"><select name="prio"><option>High</option><option selected>Medium</option><option>Low</option></select><button class="pri">Add deliverable</button></form>`;
  if(clientTab==='help')body=`<div class="card"><h3>Needs assessment</h3><p class="mute">Each need, how SGA helps, and where it stands.</p><div class="scroll"><table><thead><tr><th>Area</th><th>Need</th><th>How SGA helps</th><th>Status</th><th></th></tr></thead><tbody>${arr('assessment').map((a,i)=>`<tr><td>${esc(a.area)}</td><td>${esc(a.need)}</td><td>${esc(a.help)}</td><td><span class="pill">${esc(a.status)}</span></td><td><button data-del="assessment:${i}" aria-label="Remove" style="min-height:32px">×</button></td></tr>`).join('')||'<tr><td colspan="5" class="mute">Nothing assessed yet.</td></tr>'}</tbody></table></div>
    <form class="add" data-push="assessment"><input name="area" placeholder="Area" required><input name="need" placeholder="Their need"><input name="help" placeholder="How SGA helps"><select name="status"><option>Identified</option><option>Proposed</option><option>In progress</option><option>Delivered</option></select><button class="pri">Add</button></form>
    <h3 class="sec">Services</h3><div class="row" style="margin-top:10px">${arr('services').map((s2,i)=>`<span class="pill">${esc(s2)} <button data-del="services:${i}" aria-label="Remove" style="min-height:0;height:20px;padding:0 4px;border:0;background:none">×</button></span>`).join('')||'<span class="mute">No services listed.</span>'}</div>
    <form class="add" data-push="services"><select name="v">${S.services.map(x=>`<option>${esc(x.name)}</option>`).join('')}<option>Other</option></select><button>Add service</button></form></div>`;
  if(clientTab==='notes')body=`<div class="card"><h3>Meeting notes</h3><form class="add" data-push="notes" style="grid-template-columns:1fr"><input name="date" type="date" value="${today}"><textarea name="text" rows="3" placeholder="What was discussed, decided and promised" required></textarea><button class="pri">Save note</button></form><ul class="list">${arr('notes').slice().reverse().map(n=>`<li><span class="pill">${esc(fmtDate(n.date))}</span><span style="white-space:pre-wrap">${esc(n.text)}</span></li>`).join('')||'<li class="mute">No notes yet.</li>'}</ul></div>`;
  if(clientTab==='contacts')body=`<div class="grid">${people.map(x=>`<div class="card"><div class="row" style="flex-wrap:nowrap;gap:12px"><span class="mono" style="width:42px;height:42px;font-size:17px">${esc(initials(x.name))}</span><div><h3>${esc(x.name)}</h3><span class="mute">${esc(x.title||'')}</span></div></div><p style="margin:12px 0 4px;overflow-wrap:anywhere">${esc(x.email||'')}</p>${x.phone?`<p style="margin:0">${esc(x.phone)}</p>`:''}<ul class="list">${(x.highlights||[]).slice(-2).reverse().map(h=>`<li><span class="pill">${esc(fmtDate(h.date))}</span><span style="font-size:14px">${esc(h.text)}</span></li>`).join('')}</ul><p style="margin:8px 0 0"><a href="#contacts" data-goc="${esc(x.id)}">Full history</a></p></div>`).join('')||'<p class="mute">No contacts linked yet. Contacts match by email domain or company name.</p>'}</div>`;
  if(clientTab==='feedback')body=`<div class="card"><h3>Feedback loop</h3><p class="mute">What they said, and what SGA changed because of it.</p><form class="add" data-push="feedback"><input name="said" placeholder="What they said" required><input name="action" placeholder="What we changed"><input name="date" type="date" value="${today}"><button class="pri">Add</button></form><ul class="list">${arr('feedback').slice().reverse().map(f=>`<li><span class="pill">${esc(fmtDate(f.date))}</span><span>${esc(f.said)}${f.action?`<br><span class="mute">Action: ${esc(f.action)}</span>`:''}</span></li>`).join('')||'<li class="mute">No feedback yet.</li>'}</ul></div>`;
  if(clientTab==='crm')body=`<div class="card"><h3>CRM</h3><form id="fCrm" class="add"><label>Type<select name="kind">${Object.keys(KIND).map(k=>`<option value="${k}" ${c.kind===k?'selected':''}>${KIND[k]}</option>`).join('')}</select></label><label>Stage<select name="stage">${['Inquiry','Discovery','Proposal','Engagement','Won','Completed','Lost','Active partner'].map(x=>`<option ${c.stage===x?'selected':''}>${x}</option>`).join('')}</select></label><label>Main contact<input name="contact" value="${esc(c.contact||'')}"></label><label>Email<input name="email" value="${esc(c.email||'')}"></label><label>Source<input name="source" value="${esc(c.source||'')}"></label><label>Value ($)<input name="value" type="number" value="${esc(c.value||'')}"></label><label>Next action<input name="nextAction" value="${esc(c.nextAction||'')}"></label><label>Next action date<input name="nextDate" type="date" value="${esc(c.nextDate||'')}"></label><label>Owner<select name="owner">${staffOpts(c.owner)}</select></label><button class="pri" style="align-self:end">Save CRM</button></form><p class="note">Last touched ${esc(fmtDate(c.touched)||'—')}</p></div>`;
  return `<div class="prof"><aside class="rail"><h4>${P?'Partners':'Clients'}</h4>${sib.map(x=>`<a href="#c-${esc(x.id)}" class="${x.id===c.id?'on':''}"><span class="mono">${esc(initials(x.name))}</span><span><b style="font-weight:600;font-size:14px;display:block;line-height:1.25">${esc(x.name)}</b><span class="mute" style="font-size:12px">${esc(roleLabel(x))}</span></span></a>`).join('')}<p style="margin:10px 6px 0"><a href="#${P?'partners':'clients'}">← All ${P?'partners':'clients'}</a></p></aside>
  <section><div class="card pband"><div class="phead"><span class="mono lg">${esc(initials(c.name))}</span><div style="flex:1;min-width:220px"><h1 style="font-size:clamp(30px,3.6vw,44px)">${esc(c.name)}</h1><p class="mute" style="margin:6px 0 10px">${esc([c.contact,c.source&&('Source: '+c.source),c.email].filter(Boolean).join(' · '))}</p><div class="row" style="gap:6px"><span class="pill">${esc(roleLabel(c))}</span><span class="pill">${esc(c.stage||'')}</span>${arr('services').map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div></div><div style="text-align:center"><div class="ring" style="--p:${pct}"><b>${pct}</b></div><span class="mute" style="font-size:12px">Deliverables %</span></div></div></div>
  <div class="tabs">${T.map(([k,l])=>`<button data-ctab="${k}" class="${clientTab===k?'on':''}">${l}</button>`).join('')}</div>${body}</section></div>`;
}
let editSum=false;
function leads(){
  const st=['Inquiry','Discovery','Proposal','Engagement','Won','Lost'];
  const list=S.clients.filter(c=>c.kind==='lead'||c.kind==='prospect'||c.stage&&c.kind!=='partner').filter(c=>leadFilter==='all'||c.stage===leadFilter);
  const counts=st.map(s=>S.clients.filter(c=>c.stage===s&&c.kind!=='partner').length);const mx=Math.max(1,...counts);
  return `<h1>Leads</h1><p class="mute">Every lead and prospect, by stage. Open a company to update its CRM.</p>
  <div class="card sec">${st.map((s,i)=>`<div class="row" style="margin-top:8px"><span style="width:100px">${s}</span><div class="bar" style="flex:1"><i style="width:${counts[i]/mx*100}%"></i></div><span class="mute" style="width:28px;text-align:end">${counts[i]}</span></div>`).join('')}</div>
  <div class="tabs">${['all',...st].map(s=>`<button data-lf="${s}" class="${leadFilter===s?'on':''}">${s==='all'?'All':s}</button>`).join('')}</div>
  <div class="card"><div class="scroll"><table><thead><tr><th>Company</th><th>Stage</th><th>Value</th><th>Next action</th><th>Owner</th></tr></thead><tbody>${list.map(c=>`<tr><td><a href="#c-${esc(c.id)}">${esc(c.name)}</a><br><span class="mute">${esc(c.contact||'')}</span></td><td><span class="pill">${esc(c.stage||'')}</span></td><td>${c.value?money(c.value):''}</td><td>${esc(c.nextAction||'')}<br><span class="mute">${esc(fmtDate(c.nextDate))}</span></td><td>${esc(c.owner||'')}</td></tr>`).join('')||'<tr><td colspan="5" class="mute">No leads in this stage.</td></tr>'}</tbody></table></div></div>
  <p class="note">Add a lead from Clients &amp; partners, choosing the type “Lead”.</p>`;
}

function services(){
  return `<h1>Services</h1><p class="mute">SGA's service offerings and which companies use them.</p><div class="grid sec">${S.services.map(s=>{const users=S.clients.filter(c=>(c.services||[]).includes(s.name));return `<div class="card"><div class="row between"><h3>${esc(s.name)}</h3><span class="pill">${esc(s.price||'')}</span></div><p style="font-size:15px">${esc(s.desc||'')}</p><p class="mute">${users.length?'Used by '+users.map(u=>esc(u.name)).join(', '):'No clients yet'}</p></div>`}).join('')||'<p class="mute">No services yet.</p>'}</div>
  <form class="add card sec" id="fSvc"><input name="name" placeholder="Service name" required><input name="price" placeholder="Pricing (e.g., $165/hour)"><input name="desc" placeholder="Short description"><button class="pri">Add service</button></form>`;
}

function budget(){
  if(db&&!admin)return `<h1>Budget</h1><p class="mute">The budget is visible to BeeBee and editors only.</p>`;
  const yr=String(new Date().getFullYear());const rows=S.budget.filter(b=>(b.date||'').startsWith(yr));
  const inc=rows.filter(b=>b.kind==='income').reduce((s,b)=>s+ +b.amount,0),ex=rows.filter(b=>b.kind==='expense');const exp=ex.reduce((s,b)=>s+ +b.amount,0);
  const plan=+S.settings.budgetPlan||0;
  const cats={};ex.forEach(b=>cats[b.category||'Other']=(cats[b.category||'Other']||0)+ +b.amount);
  const ent=Object.entries(cats).sort((a,b)=>b[1]-a[1]);let acc=0;
  const grad=ent.length?ent.map(([k,v],i)=>{const a=acc;acc+=v/exp*100;return `${PIE[i%PIE.length]} ${a}% ${acc}%`}).join(','):'var(--soft) 0 100%';
  return `<h1>Budget</h1><p class="mute">${yr} income and expenses, with where the money goes.</p>
  <div class="kpis"><div class="kpi"><b>${money(inc)}</b><span>Income</span></div><div class="kpi"><b>${money(exp)}</b><span>Expenses</span></div><div class="kpi"><b>${money(inc-exp)}</b><span>Net</span></div><div class="kpi"><b>${plan?Math.round(exp/plan*100)+'%':'—'}</b><span>Of ${plan?money(plan):'annual'} expense budget used</span></div></div>
  <div class="grid"><div class="card"><h3>Expenses by category</h3><div class="row" style="gap:20px;margin-top:12px;align-items:center"><div class="donut" style="background:conic-gradient(${grad})" role="img" aria-label="Expense breakdown"></div><div style="flex:1">${ent.map(([k,v],i)=>`<div class="key" style="margin:6px 0"><i style="background:${PIE[i%PIE.length]}"></i><span style="flex:1">${esc(k)}</span><b>${Math.round(v/exp*100)}%</b><span class="mute">${money(v)}</span></div>`).join('')||'<p class="mute">No expenses yet.</p>'}</div></div></div>
  <div class="card"><h3>Add an entry</h3><form class="add" id="fBud"><select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select><input name="amount" type="number" step="0.01" placeholder="Amount" required><select name="category">${['Software','Marketing','Certifications','Professional services','Travel','Events (B³)','Office','Client revenue','Other'].map(c=>`<option>${c}</option>`).join('')}</select><input name="date" type="date" value="${today}"><input name="note" placeholder="Note"><button class="pri">Add</button></form>
  <form class="add" id="fPlan"><input name="budgetPlan" type="number" placeholder="Annual expense budget" value="${plan||''}"><button>Save budget</button></form></div></div>
  <div class="card sec"><div class="scroll"><table><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Note</th><th>Amount</th></tr></thead><tbody>${rows.sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(b=>`<tr><td>${esc(fmtDate(b.date))}</td><td>${b.kind==='income'?'Income':'Expense'}</td><td>${esc(b.category)}</td><td>${esc(b.note||'')}</td><td>${money(b.amount)}</td></tr>`).join('')||'<tr><td colspan="5" class="mute">No entries yet.</td></tr>'}</tbody></table></div></div>`;
}

function goals(){
  const areas=[...new Set(S.goals.map(g=>g.area||'Other'))];
  return `<h1>Purpose &amp; goals</h1>
  <div class="card sec"><h3>My purpose</h3><form id="fPurp" class="add" style="grid-template-columns:1fr"><textarea name="purpose" rows="3" placeholder="Why SGA exists and who you are becoming">${esc(S.settings.purpose||'')}</textarea><button>Save purpose</button></form></div>
  ${areas.map(a=>`<div class="sec"><h2>${esc(a)}</h2><div class="grid">${S.goals.filter(g=>(g.area||'Other')===a).map(g=>`<div class="card"><div class="row between"><h3>${esc(g.title)}</h3><select data-goal="${esc(g.id)}" style="width:auto" aria-label="Progress">${[0,10,25,50,75,90,100].map(v=>`<option value="${v}" ${+g.pct===v?'selected':''}>${v}%</option>`).join('')}</select></div><div class="bar" style="margin:10px 0"><i style="width:${+g.pct||0}%"></i></div><p class="mute" style="margin:0">${esc(g.why||'')}</p></div>`).join('')}</div></div>`).join('')}
  <form class="add card sec" id="fGoal"><input name="title" placeholder="New goal" required><input name="area" placeholder="Area (SGA, Brand, Career, Life)"><input name="why" placeholder="Why it matters"><button class="pri">Add goal</button></form>`;
}

function team(){
  return `<h1>Team</h1><p class="mute">Each team member chooses their name under “Viewing as” to see their own tasks, projects and calendar items. BeeBee sees everything under “Everyone”.</p>
  <div class="grid sec">${S.staff.map(s=>{const t=S.tasks.filter(x=>x.owner===s.name);const d=t.filter(x=>x.done).length;const proj=S.clients.flatMap(c=>[...(c.projects||[]).map(p=>({t:p.name,o:p.owner})),...(c.deliverables||[]).filter(d=>d.status!=='Done').map(d=>({t:d.title,o:d.owner}))].filter(p=>p.o===s.name).map(p=>p.t+' ('+c.name+')'));return `<div class="card"><div class="row between"><h3>${esc(s.name)}</h3><span class="pill">${esc(s.role||'')}</span></div><p class="mute">${d} of ${t.length} tasks done</p><div class="bar"><i style="width:${t.length?d/t.length*100:0}%"></i></div><p style="font-size:15px">${proj.length?proj.map(esc).join('<br>'):'<span class="mute">No projects assigned</span>'}</p><button data-as="${esc(s.name)}">View as ${esc(s.name)}</button></div>`}).join('')}</div>
  <form class="add card sec" id="fStaff"><input name="name" placeholder="Name" required><input name="role" placeholder="Role"><button class="pri">Add team member</button></form>`;
}

function style(){
  return `<h1>Look &amp; feel</h1><p class="mute">Choose your house colors. Light or dark follows your Claude setting.</p><div class="grid sec">${Object.entries(PALS).map(([k,p])=>`<button data-pal="${k}" class="card" style="height:auto;padding:0;text-align:start;overflow:hidden;${pal===k?'border-color:var(--brass);box-shadow:inset 0 0 0 2px var(--brass)':''}"><div style="display:flex;height:90px">${p.c.map(c=>`<span style="flex:1;background:${c}"></span>`).join('')}</div><div style="padding:16px 18px"><h3>${p.name}</h3><span class="mute">${pal===k?'Current':'Use these colors'}</span></div></button>`).join('')}</div>`;
}



/* ---------- contacts CRM ---------- */
function contacts(){
  const rels=['All',...new Set(S.contacts.map(c=>c.rel||'Network'))];
  const list=S.contacts.filter(c=>cFilter==='All'||(c.rel||'Network')===cFilter);
  const c=S.contacts.find(x=>x.id===openContact);
  const tel=p=>p?esc(p):'<span class="mute">—</span>';
  return `<h1>Contacts</h1><p class="mute">People you've traded emails with, newest first. Click a name to see highlights of your email history.</p>
  <div class="kpis"><div class="kpi"><b>${S.contacts.length}</b><span>Contacts</span></div><div class="kpi"><b>${S.contacts.filter(x=>x.rel==='Client').length}</b><span>Clients</span></div><div class="kpi"><b>${S.contacts.filter(x=>x.rel==='Partner'||x.rel==='Mentor').length}</b><span>Partners and mentors</span></div><div class="kpi"><b>${S.contacts.filter(x=>x.rel==='Prospect').length}</b><span>Prospects</span></div></div>
  <div class="tabs">${rels.map(r=>`<button data-cf="${esc(r)}" class="${cFilter===r?'on':''}">${esc(r)}</button>`).join('')}</div>
  ${c?`<div class="card lead sec" id="cDetail"><div class="row between"><div><h2>${esc(c.name)}</h2><p class="mute" style="margin:4px 0 0">${esc([c.title,c.company].filter(Boolean).join(' · '))}</p></div><button data-oc="">Close</button></div>
    <div class="row" style="margin-top:10px;gap:16px"><span>${esc(c.email||'')}</span>${c.phone?`<span>${esc(c.phone)}</span>`:''}<span class="pill">${esc(c.rel||'Network')}</span>${c.mailbox?`<span class="mute">From ${esc(c.mailbox)}</span>`:''}</div>
    <h3 style="margin-top:16px">Email highlights</h3><ul class="list">${(c.highlights||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(h=>`<li><span class="pill">${esc(fmtDate(h.date))}</span><span style="flex:1">${esc(h.text)}${/^https:\/\/mail\.google\.com\//.test(h.link||'')?` <a href="${esc(h.link)}" target="_blank" rel="noopener">Open email</a>`:''}</span></li>`).join('')||'<li class="mute">No highlights yet.</li>'}</ul>
    ${c.next?`<p class="note">Next step: ${esc(c.next)}</p>`:''}</div>`:''}
  <div class="card sec"><div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Company</th><th>Title</th><th>Email</th><th>Phone</th><th>Last email</th></tr></thead><tbody>${list.map(x=>`<tr><td><button data-oc="${esc(x.id)}" style="min-height:36px;padding:0 12px;text-align:start">${esc(x.name)}</button><br><span class="pill" style="margin-top:4px">${esc(x.rel||'Network')}</span></td><td>${esc(x.company||'')}</td><td>${esc(x.title||'')}</td><td style="overflow-wrap:anywhere">${esc(x.email||'')}</td><td>${tel(x.phone)}</td><td>${esc(fmtDate(x.last))}</td></tr>`).join('')||'<tr><td colspan="6" class="mute">No contacts yet.</td></tr>'}</tbody></table></div></div>`;
}

/* ---------- proposal library ---------- */
const LIB={title:'Federal Proposal Library',link:'https://claude.ai/artifact/3q9vewMyKq12w3SFZoHdfT',kind:'Proposal library'};
function proposals(){
  const facts=[['Primary NAICS','541611 · Administrative & General Management Consulting'],['Other NAICS','541618 · 541612 · 611430'],['Subcontract rate','$165/hour, net 30'],['Status','Woman-Owned Small Business · SAM.gov active']];
  const parts=['Corporate data sheet','Capability blocks and win themes','Key personnel résumé','Past performance and PPQ','Technical and management approach','Price volume and basis of estimate','Compliance matrix','Reps, certs and FAR clauses','Bid/no-bid and submission checklists'];
  return `<h1>Proposal library</h1><p class="mute">Reusable, FAR-aligned proposal sections for SGA and any client. Start every bid with the compliance matrix, then pull and tailor from here.</p>
  <div class="kpis">${facts.map(([k,v])=>`<div class="kpi"><span>${k}</span><b style="font-size:22px;margin-top:8px;line-height:1.2">${v}</b></div>`).join('')}</div>
  <div class="card"><h3>What's inside</h3><div class="row" style="margin-top:12px;gap:8px">${parts.map((p,i)=>`<span class="pill">${i+1}. ${p}</span>`).join('')}</div><p class="note">Edit the library below or open it full page; changes save to the document itself.</p></div>`;
}
/* ---------- strategic plan ---------- */
function strategy(){
  const fs=S.folders.slice().sort((a,b)=>(a.order||99)-(b.order||99));
  const f=fs.find(x=>x.id===folderOpen);
  if(!f){$('#docHost').hidden=true;
    return `<h1>Strategic plan</h1><p class="mute">Your 2027 strategy and its working documents, organized in folders. Open a folder, then a document to read it here.</p>
    <div class="grid sec">${fs.map(x=>`<button class="card" data-folder="${esc(x.id)}" style="height:auto;text-align:start;border-radius:22px;padding:22px;color:var(--ink)"><svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><path d="M2 8a4 4 0 0 1 4-4h12l5 5h19a4 4 0 0 1 4 4v21a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#C6A463"/><path d="M2 14h44v20a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#E3C27E"/><rect x="6" y="18" width="14" height="3" rx="1.5" fill="#C8102E"/></svg><h3 style="margin-top:10px">${esc(x.name)}</h3><span class="mute">${(x.docs||[]).length} document${(x.docs||[]).length===1?'':'s'}${x.note?' · '+esc(x.note):''}</span></button>`).join('')||'<p class="mute">No folders yet.</p>'}</div>
    ${admin||!db?`<form class="add card sec" id="fFolder"><input name="name" placeholder="New folder name" required><input name="note" placeholder="Short description"><button class="pri">Create folder</button></form>`:''}`;}
  const docs=f.docs||[];
  return `<p><button data-folder="">← All folders</button></p><h1>${esc(f.name)}</h1>${f.note?`<p class="mute">${esc(f.note)}</p>`:''}
  <div class="grid sec">${docs.map((d,i)=>`<button class="card ${docShown===d.link?'lead':''}" data-doc="${i}" style="height:auto;text-align:start;border-radius:20px;padding:18px;color:var(--ink)"><h3>${esc(d.title)}</h3><span class="mute">${esc(d.kind||'Document')}${docShown===d.link?' · showing below':' · open here'}</span></button>`).join('')||'<p class="mute">This folder is empty.</p>'}</div>
  ${admin||!db?`<form class="add card sec" id="fDoc"><input name="title" placeholder="Document title" required><input name="link" placeholder="claude.ai artifact link" required><input name="kind" placeholder="Type (doc, deck, design)"><button class="pri">Add to folder</button></form>`:''}`;
}
async function showDoc(d,quiet){
  const host=$('#docHost');docShown=d.link;host.hidden=false;
  $('#docTitle').textContent=d.title;const safe=/^https:\/\/claude\.ai\//.test(d.link)?d.link:'#';
  $('#docOpen').href=safe;$('#docFallback').href=safe;
  try{embedApi=embedApi||await claude.use('embed')}catch(e){embedApi=null}
  if(!embedApi?.render)return;
  try{if(embedHandle){await embedHandle.update({server:'Artifacts',tool:'render_artifact',input:{slug:d.link},theme:'dark'})}
  else embedHandle=await embedApi.render($('#docEmbed'),{server:'Artifacts',tool:'render_artifact',input:{slug:d.link},theme:'dark'})}catch(e){}
  if(!quiet)host.scrollIntoView({behavior:'smooth',block:'start'});
}

/* ---------- Ask BeeSure (AI) ---------- */
function aiCard(){
  const a=aiState;
  return `<section class="card ai"><h2>Ask BeeSure<span>.</span></h2><p class="mute" style="margin:4px 0 0">Research companies, agencies, markets and regulations from credible public sources. Press + to attach a file for BeeSure to read.</p>
  <form id="fAI"><div class="aibar"><button type="button" class="plus" id="aiPlus" aria-label="Attach files">+</button><input type="file" id="aiFile" multiple hidden accept=".txt,.csv,.md,.json,.html,.tsv,image/png,image/jpeg,image/webp,image/gif"><input type="text" id="aiQ" placeholder="e.g. Who are the top small-business contractors at the FDIC?" value="${esc(a.q)}" aria-label="Ask BeeSure"><button class="pri go" ${a.busy?'disabled':''}>${a.busy?'Thinking…':'Ask'}</button>${a.busy?'<button type="button" id="aiStop" class="red">Stop</button>':''}</div></form>
  <div class="chips">${aiFiles.map((f,i)=>`<span>${esc(f.name)}<button type="button" data-rmfile="${i}" aria-label="Remove ${esc(f.name)}">×</button></span>`).join('')}</div>
  ${aiFiles.length?'<p class="note">Web search is off while a file is attached, so your file stays private. BeeSure answers from the file and what it already knows.</p>':''}
  <div class="ans" id="aiAns">${esc(a.text||a.status)}</div><div class="srcs" id="aiSrc">${srcLinks(a.sources)}</div></section>`;
}
const srcLinks=list=>(list||[]).filter(x=>/^https?:\/\//.test(x.url||'')).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||x.url)}</a>`).join('');
async function getSample(){if(sample===null){try{sample=await claude.use('sample')}catch(e){sample=false}}if(!sample)return null;if(!lim){try{lim=await sample.limits()}catch(e){lim={}}}return sample}
const errCopy=c=>({not_granted:'BeeSure needs your permission to use Claude. Allow it when asked, or reload and try again.',rate_limited:'Too many requests right now. Try again in a minute.',refused:'Claude declined that request. Try rephrasing it.',session_expired:'Please sign in to Claude again.',image_rejected:'That image could not be read. Try a different file.',sampling_disabled:'Claude is not available for this account.'}[c]||'Something went wrong. Try again.');
async function askAI(q){
  const sm=await getSample();
  if(!sm){aiState={...aiState,status:'Ask BeeSure works when you open this dashboard on claude.ai.'};render();return}
  const imgs=[],texts=[];
  for(const f of aiFiles){if(/^image\//.test(f.type)){if(lim?.images)imgs.push(f)}else{try{texts.push(`--- File: ${f.name} ---\n`+(await f.text()).slice(0,60000))}catch(e){}}}
  const web=!aiFiles.length&&!!lim?.webSearch;
  const prompt=`You are BeeSure, the research assistant for Shaw Global Advisory (SGA), a woman-owned consulting firm serving federal, state and private clients in regulatory compliance, program management, proposal development and financial literacy.
Answer the question below. ${web?'Search the web and rely only on publicly available information from credible sources: government (.gov) and regulator sites, courts, official company or agency sites, established news organizations, and academic or research institutions. Do not rely on blogs, forums or anonymous sites.':'Use the attached files'+(texts.length||imgs.length?'':' (none attached)')+' and well-established public knowledge. Say clearly when something should be checked against a current source.'}
Rules: be accurate and say "I could not confirm" rather than guess. Keep it under 250 words. Plain text only: short paragraphs, or lines starting with "- ". End with one line starting "Why it matters for SGA:".
Question: ${q}
${texts.join('\n\n')}`;
  aiCtl=new AbortController();aiState={q,text:'',sources:[],status:'Thinking…',busy:true};render();
  try{
    const res=await sm(prompt,{webSearch:web,images:imgs.length?imgs:undefined,signal:aiCtl.signal,cache:false,onText:({text})=>{aiState.text=text;const el=$('#aiAns');if(el)el.textContent=text}});
    aiState={q,text:res.text,sources:res.sources||[],status:'',busy:false};
  }catch(e){aiState={q,text:e.text||'',sources:[],status:e.code==='cancelled'?'Stopped.':errCopy(e.code),busy:false}}
  render();
}

/* ---------- search with double verification ---------- */
let openContact=null,cFilter='All';
let sQuery='',fact={state:'',answer:'',sources:[],checks:[]},factCtl=null;
function localHits(q){
  const t=q.toLowerCase(),has=v=>String(v||'').toLowerCase().includes(t),hits=[];
  S.clients.forEach(c=>{const where=has(c.name)?'name':has(c.contact)?'contact':has(c.summary)?'summary':(c.notes||[]).some(n=>has(n.text))?'meeting notes':(c.services||[]).some(has)?'services':'';if(where)hits.push({k:KIND[c.kind]||'Company',t:c.name,s:'Match in '+where,h:'#c-'+c.id})});
  S.contacts.filter(c=>has(c.name)||has(c.company)||has(c.title)||has(c.email)||(c.highlights||[]).some(h=>has(h.text))).forEach(c=>hits.push({k:'Contact',t:c.name,s:[c.title,c.company].filter(Boolean).join(' · '),h:'#contacts',oc:c.id}));
  S.tasks.filter(x=>has(x.title)||has(x.project)).forEach(x=>hits.push({k:'Task',t:x.title,s:fmtDate(x.date)+(x.owner?' · '+x.owner:''),h:'#planner'}));
  S.services.filter(x=>has(x.name)||has(x.desc)).forEach(x=>hits.push({k:'Service',t:x.name,s:x.price||'',h:'#services'}));
  S.goals.filter(x=>has(x.title)||has(x.why)).forEach(x=>hits.push({k:'Goal',t:x.title,s:(+x.pct||0)+'% complete',h:'#goals'}));
  S.progress.filter(x=>has(x.text)).forEach(x=>hits.push({k:'Update',t:x.text,s:(x.who||'')+' · '+fmtDate(x.date),h:'#planner'}));
  S.folders.forEach(f=>(f.docs||[]).filter(d=>has(d.title)).forEach(d=>hits.push({k:'Document',t:d.title,s:f.name,h:'#strategy'})));
  return hits.slice(0,12);
}
function drawSearch(){
  const box=$('#sres');if(!sQuery){box.hidden=true;return}
  const hits=localHits(sQuery);const vc=v=>v==='Verified'?'ok':v==='Disputed'?'no':'mid';
  box.hidden=false;
  box.innerHTML=`<div class="row between"><h3>In your dashboard</h3><button type="button" id="sClose" aria-label="Close search" style="min-height:36px;padding:0 12px">×</button></div>
  <ul class="list">${hits.map(h=>`<li><span class="pill">${esc(h.k)}</span><a href="${esc(h.h)}" data-close="1" ${h.oc?`data-goc="${esc(h.oc)}"`:''} style="flex:1">${esc(h.t)}<br><span class="mute">${esc(h.s)}</span></a></li>`).join('')||'<li class="mute">No matches in your dashboard.</li>'}</ul>
  <div style="margin-top:14px;border-top:1px solid var(--gold);padding-top:12px"><div class="row between"><h3>On the web, fact-checked</h3><button type="button" class="red" id="sWeb" ${fact.state==='first'||fact.state==='second'?'disabled':''}>Fact-check on the web</button></div>
  <p class="note">Two separate passes: BeeSure finds the answer from credible sources, then checks each claim against at least two other sources. Don't include private client details in a web search.</p>
  ${fact.state==='first'?'<p class="mute">Pass 1 of 2: finding the answer…</p>':''}${fact.state==='second'?'<p class="mute">Pass 2 of 2: verifying each claim…</p>':''}${fact.state==='error'?`<p class="mute">${esc(fact.error)}</p>`:''}
  ${fact.answer?`<p style="white-space:pre-wrap;margin:10px 0">${esc(fact.answer)}</p><div class="srcs">${srcLinks(fact.sources)}</div>`:''}
  ${fact.checks.length?`<h3 style="margin-top:12px">Verification</h3>${fact.checks.map(c=>`<div class="chkrow"><span class="pill ${vc(c.verdict)}">${esc(c.verdict||'Unverified')}</span> ${esc(c.claim)}${c.note?`<div class="note">${esc(c.note)}</div>`:''}<div class="srcs">${srcLinks(c.sources)}</div></div>`).join('')}`:''}</div>`;
}
async function factCheck(q){
  const sm=await getSample();
  if(!sm||!lim?.webSearch){fact={state:'error',error:'Web fact-checking works when you open this dashboard on claude.ai, on an account with web search.',answer:'',sources:[],checks:[]};drawSearch();return}
  factCtl?.abort();factCtl=new AbortController();
  fact={state:'first',answer:'',sources:[],checks:[]};drawSearch();
  try{
    const one=await sm.json(`Research this question using only credible public sources (government and regulator sites, courts, official organization sites, established news organizations, academic institutions). Question: ${q}
Reply with only JSON: {"answer": "plain-text answer under 150 words", "claims": [{"claim": "one checkable factual statement from your answer", "url": "https source", "title": "source title"}]}. Give 2 to 5 claims.`,{webSearch:true,signal:factCtl.signal,cache:false});
    const claims=(Array.isArray(one?.claims)?one.claims:[]).slice(0,5).map(c=>({claim:String(c.claim||''),url:String(c.url||''),title:String(c.title||'')})).filter(c=>c.claim);
    fact={state:'second',answer:String(one?.answer||''),sources:claims.map(c=>({url:c.url,title:c.title})),checks:[]};drawSearch();
    const two=await sm.json(`You are an independent fact-checker. For each claim below, search the web and confirm or refute it using at least two credible sources that are independent of each other and different from the source already given. Prefer primary sources (government, regulators, official records).
Claims: ${JSON.stringify(claims)}
Reply with only JSON: {"checks": [{"claim": "the claim", "verdict": "Verified" | "Partly verified" | "Disputed" | "Unverified", "note": "one sentence on what the sources say", "sources": [{"url": "https link", "title": "title"}]}]}`,{webSearch:true,signal:factCtl.signal,cache:false});
    fact.checks=(Array.isArray(two?.checks)?two.checks:[]).map(c=>({claim:String(c.claim||''),verdict:String(c.verdict||'Unverified'),note:String(c.note||''),sources:Array.isArray(c.sources)?c.sources.map(x=>({url:String(x?.url||''),title:String(x?.title||'')})):[]}));
    fact.state='done';
  }catch(e){fact={...fact,state:'error',error:e.code==='cancelled'?'Stopped.':errCopy(e.code)}}
  drawSearch();
}
/* ---------- actions ---------- */
async function put(path,data){if(!db){flash('Saving needs BeeSure open on claude.ai.');return}try{await db.doc(path).set(data)}catch(e){flash('Could not save: '+(e.code||e.message||'error'))}}
async function patch(path,data){if(!db){flash('Saving needs BeeSure open on claude.ai.');return}try{await db.doc(path).update(data)}catch(e){flash('Could not save: '+(e.code||e.message||'error'))}}
function flash(t){const b=document.createElement('div');b.className='banner';b.textContent=t;b.style.cssText='position:fixed;bottom:16px;right:16px;z-index:9;max-width:340px';document.body.append(b);setTimeout(()=>b.remove(),4000)}
const fd=f=>Object.fromEntries(new FormData(f));
function bindForms(){
  const on=(id,fn)=>{const f=$(id);if(f)f.onsubmit=e=>{e.preventDefault();fn(fd(f),f)}};
  on('#fTask',v=>put('tasks/'+uid(),{...v,done:false,created:today}));
  on('#fProg',v=>put('progress/'+uid(),{...v,date:today,ts:Date.now()}));
  on('#fClient',v=>put('clients/'+uid(),{...v,stage:v.kind==='partner'?'Active partner':'Inquiry',summary:'',services:[],assessment:[],projects:[],deliverables:[],notes:[],feedback:[],touched:today}));
  on('#fSvc',v=>put('services/'+uid(),v));
  on('#fBud',v=>put('budget/'+uid(),{...v,amount:+v.amount}));
  on('#fPlan',v=>put('settings/main',{...S.settings,budgetPlan:+v.budgetPlan||0}));
  on('#fPurp',v=>put('settings/main',{...S.settings,purpose:v.purpose}));
  on('#fGoal',v=>put('goals/'+uid(),{...v,pct:0}));
  on('#fStaff',v=>put('staff/'+uid(),v));
  on('#fFolder',v=>put('folders/'+uid(),{...v,order:(S.folders.length+1),docs:[]}));
  const fo=S.folders.find(x=>x.id===folderOpen);
  on('#fDoc',v=>{if(!/^https:\/\/claude\.ai\//.test(v.link)){flash('Use a claude.ai artifact link.');return}if(fo)patch('folders/'+fo.id,{docs:[...(fo.docs||[]),v]})});
  const fa=$('#fAI');if(fa)fa.onsubmit=e=>{e.preventDefault();const q=$('#aiQ').value.trim();if(q&&!aiState.busy)askAI(q)};
  const c=currentClient;
  if(c){
    on('#fSum',v=>{editSum=false;patch('clients/'+c.id,{summary:v.summary,touched:today})});
    on('#fDeliv',v=>patch('clients/'+c.id,{deliverables:[...dvs(c),{...v,status:'Not started'}],touched:today}));
    on('#fCrm',v=>patch('clients/'+c.id,{...v,value:+v.value||0,touched:today}));
    document.querySelectorAll('form[data-push]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const k=f.dataset.push,v=fd(f);const item=k==='services'?v.v:v;patch('clients/'+c.id,{[k]:[...(c[k]||[]),item],touched:today})});
  }
}
document.addEventListener('click',e=>{
  const gc=e.target.closest('[data-goc]');if(gc)openContact=gc.dataset.goc;
  if(e.target.closest('[data-close]')){sQuery='';drawSearch();if(gc)setTimeout(render,0)}
  const t=e.target.closest('button,input');if(!t)return;
  if(t.id==='prevM'){calMonth.setMonth(calMonth.getMonth()-1);loadCal();render()}
  if(t.id==='nextM'){calMonth.setMonth(calMonth.getMonth()+1);loadCal();render()}
  if(t.id==='todayM'){calMonth=new Date();calMonth.setDate(1);loadCal();render()}
  if(t.dataset.ctab){clientTab=t.dataset.ctab;editSum=false;render()}
  if(t.dataset.edsum){editSum=!editSum;render()}
  if(t.dataset.dmove&&currentClient){const[i,dir]=t.dataset.dmove.split(':').map(Number);const a=dvs(currentClient).map(x=>({...x}));const k=STATUS.indexOf(a[i].status||'Not started');a[i].status=STATUS[Math.max(0,Math.min(3,k+dir))];if(a[i].status==='Done')a[i].doneOn=today;patch('clients/'+currentClient.id,{deliverables:a,touched:today})}
  if(t.dataset.ddel&&currentClient){const a=dvs(currentClient).slice();a.splice(+t.dataset.ddel,1);patch('clients/'+currentClient.id,{deliverables:a})}
  if('folder' in t.dataset){folderOpen=t.dataset.folder||null;docShown=null;render()}
  if(t.dataset.doc){const f=S.folders.find(x=>x.id===folderOpen);const d=f&&(f.docs||[])[+t.dataset.doc];if(d){render();showDoc(d)}}
  if(t.id==='aiPlus')$('#aiFile').click();
  if('oc' in t.dataset){openContact=t.dataset.oc||null;render();if(openContact)$('#cDetail')?.scrollIntoView({behavior:'smooth',block:'start'})}
  if(t.dataset.cf){cFilter=t.dataset.cf;render()}
  if(t.id==='aiStop')aiCtl?.abort();
  if(t.dataset.rmfile){aiFiles.splice(+t.dataset.rmfile,1);render()}
  if(t.id==='sWeb'&&sQuery)factCheck(sQuery);
  if(t.id==='sClose'){sQuery='';$('#q').value='';drawSearch()}
  if(t.dataset.lf){leadFilter=t.dataset.lf;render()}
  if(t.dataset.as){setView(t.dataset.as);location.hash='#home'}
  if(t.dataset.pal){pal=t.dataset.pal;applyPal(pal);try{localStorage.setItem('bs-pal',pal)}catch(e){}render()}
  if(t.dataset.del&&currentClient){const[k,i]=t.dataset.del.split(':');const a=[...(currentClient[k]||[])];a.splice(+i,1);patch('clients/'+currentClient.id,{[k]:a})}
  if(t.dataset.task){const k=S.tasks.find(x=>x.id===t.dataset.task);if(k)patch('tasks/'+k.id,{done:t.checked,doneOn:t.checked?today:''})}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='viewAs')setView(t.value);
  if(t.id==='aiFile'){const max=lim?.images?.maxCount||5;aiFiles=[...aiFiles,...t.files].slice(0,max);aiState.q=$('#aiQ')?.value||aiState.q;render()}
  if(t.dataset.goal)patch('goals/'+t.dataset.goal,{pct:+t.value});
  if(t.dataset.pct&&currentClient){const a=(currentClient.projects||[]).map(p=>({...p}));a[+t.dataset.pct].pct=+t.value;patch('clients/'+currentClient.id,{projects:a})}
});
function setView(v){viewAs=v;try{localStorage.setItem('bs-view',v)}catch(e){}fillWho();render()}
function fillWho(){$('#viewAs').innerHTML=`<option value="all">Everyone</option>`+S.staff.map(s=>`<option ${s.name===viewAs?'selected':''}>${esc(s.name)}</option>`).join('')}
$('#fSearch').onsubmit=e=>{e.preventDefault();sQuery=$('#q').value.trim();fact={state:'',answer:'',sources:[],checks:[]};drawSearch()};
$('#q').addEventListener('input',e=>{if(!e.target.value.trim()){sQuery='';drawSearch()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sQuery){sQuery='';drawSearch()}});
addEventListener('hashchange',()=>{if(!route().startsWith('c-'))currentClient=null;else clientTab='overview';render();scrollTo(0,0)});

/* ---------- data ---------- */
const sortBy={tasks:(a,b)=>(a.date||'').localeCompare(b.date||''),progress:(a,b)=>(b.ts||0)-(a.ts||0),clients:(a,b)=>(a.name||'').localeCompare(b.name||''),contacts:(a,b)=>(b.last||'').localeCompare(a.last||''),staff:(a,b)=>(a.order||9)-(b.order||9)};
function sub(name){db.collection(name).onSnapshot(snap=>{S[name]=snap.docs.map(d=>({id:d.id,...d.data()}));if(sortBy[name])S[name].sort(sortBy[name]);loaded.add(name);if(name==='staff')fillWho();schedule()},err=>{loaded.add(name);schedule()})}
let pend=0;function schedule(){if(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&document.activeElement.value){clearTimeout(pend);pend=setTimeout(schedule,1500);return}clearTimeout(pend);pend=setTimeout(render,60)}

const CALS=['brittany@shawglobaladvisory.com','inquiry@shawglobaladvisory.com'];const calData={};let calWatch=[];
function loadCal(){
  if(!cal)return;calWatch.forEach(u=>{try{u&&u()}catch(e){}});calWatch=[];
  const y=calMonth.getFullYear(),m=calMonth.getMonth();const s=new Date(y,m,-6),e=new Date(y,m+1,7);
  const iso=d=>ymd(d)+'T00:00:00';
  CALS.forEach(id=>{try{const u=cal.watchTool('Google Calendar','list_events',{calendarId:id,startTime:iso(s),endTime:iso(e),orderBy:'startTime',pageSize:250},ev=>{
    if(ev.type==='data'){calData[id]=parseEvents(ev.result);S.calErr='';mergeCal()}else if(ev.type==='error'){S.calErr='Calendar unavailable right now ('+(ev.error?.code||'error')+').';schedule()}},{refetchInterval:300000});calWatch.push(typeof u==='function'?u:u?.unsubscribe?.bind(u))}catch(err){S.calErr='Calendar unavailable right now.';schedule()}});
}
function parseEvents(result){
  let p=result?.payload;if(!p&&result?.content){for(const c of result.content){try{p=JSON.parse(c.text);break}catch(e){}}}
  if(typeof p==='string'){try{p=JSON.parse(p)}catch(e){p=null}}
  const items=p?.events||p?.items||(Array.isArray(p)?p:[]);
  return items.map(x=>{const st=x.start?.dateTime||x.start?.date||x.startTime||x.start||'';const s=String(st);const day=s.slice(0,10);const time=s.length>10?new Date(s).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'All day';return{title:x.summary||x.title||'(No title)',day,time,key:(x.id||'')+day}}).filter(x=>x.day);
}
function mergeCal(){const seen=new Set();S.events=Object.values(calData).flat().filter(e=>{const k=e.title+e.day+e.time;if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));schedule()}

render();
(async()=>{
  try{db=await claude.use('db')}catch(e){db=null}
  try{user=await claude.use('user')}catch(e){user=null}
  try{admin=db?((await user?.canEdit())??false):true}catch(e){admin=false}
  if(db){['contacts','folders','clients','tasks','progress','goals','services','staff'].forEach(sub);if(admin)sub('budget');db.doc('settings/main').onSnapshot(s=>{S.settings=s.exists?s.data():{};schedule()},()=>{})}
  try{cal=await claude.use('mcp')}catch(e){cal=null}
  loadCal();render();
})();
}
