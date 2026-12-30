
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+Math.round(+n||0).toLocaleString();
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=ymd(new Date());
const uid=()=>Math.random().toString(36).slice(2,10);
const fmtDate=s=>{if(!s)return'';const[y,m,d]=s.split('-');return new Date(y,m-1,d).toLocaleDateString(undefined,{month:'short',day:'numeric'})};

const SCRIPTURES=[
["Commit thy works unto the Lord, and thy thoughts shall be established.", "Proverbs 16:3 (KJV)"],
["Strength and honour are her clothing; and she shall rejoice in time to come.", "Proverbs 31:25 (KJV)"],
["We give thee thanks, O Lord God Almighty, which art, and wast, and art to come.", "Revelation 11:17 (KJV)"],
["Write the vision, and make it plain.", "Habakkuk 2:2 (KJV)"],
["For I know the thoughts that I think toward you, saith the Lord, thoughts of peace, and not of evil, to give you an expected end.", "Jeremiah 29:11 (KJV)"],
["I can do all things through Christ which strengtheneth me.", "Philippians 4:13 (KJV)"],
["Seest thou a man diligent in his business? he shall stand before kings.", "Proverbs 22:29 (KJV)"],
["Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee whithersoever thou goest.", "Joshua 1:9 (KJV)"],
["God is in the midst of her; she shall not be moved: God shall help her, and that right early.", "Psalm 46:5 (KJV)"],
["Trust in the Lord with all thine heart; and lean not unto thine own understanding.", "Proverbs 3:5 (KJV)"],
["In all thy ways acknowledge him, and he shall direct thy paths.", "Proverbs 3:6 (KJV)"],
["And let us not be weary in well doing: for in due season we shall reap, if we faint not.", "Galatians 6:9 (KJV)"],
["A man’s gift maketh room for him, and bringeth him before great men.", "Proverbs 18:16 (KJV)"],
["But they that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.", "Isaiah 40:31 (KJV)"],
["And whatsoever ye do, do it heartily, as to the Lord, and not unto men.", "Colossians 3:23 (KJV)"],
["She openeth her mouth with wisdom; and in her tongue is the law of kindness.", "Proverbs 31:26 (KJV)"],
["And let the beauty of the Lord our God be upon us: and establish thou the work of our hands upon us; yea, the work of our hands establish thou it.", "Psalm 90:17 (KJV)"],
["For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.", "2 Timothy 1:7 (KJV)"],
["Where no counsel is, the people fall: but in the multitude of counsellors there is safety.", "Proverbs 11:14 (KJV)"],
["But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.", "Matthew 6:33 (KJV)"],
["Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.", "Isaiah 41:10 (KJV)"],
["The thoughts of the diligent tend only to plenteousness.", "Proverbs 21:5 (KJV)"],
["If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.", "James 1:5 (KJV)"],
["Delight thyself also in the Lord; and he shall give thee the desires of thine heart.", "Psalm 37:4 (KJV)"],
["But thou shalt remember the Lord thy God: for it is he that giveth thee power to get wealth.", "Deuteronomy 8:18 (KJV)"],
["A gracious woman retaineth honour.", "Proverbs 11:16 (KJV)"],
["And we know that all things work together for good to them that love God, to them who are the called according to his purpose.", "Romans 8:28 (KJV)"],
["Now faith is the substance of things hoped for, the evidence of things not seen.", "Hebrews 11:1 (KJV)"],
["This is the day which the Lord hath made; we will rejoice and be glad in it.", "Psalm 118:24 (KJV)"],
["The God of heaven, he will prosper us; therefore we his servants will arise and build.", "Nehemiah 2:20 (KJV)"]];
const QUOTES=[
["Well-kept, well-educated, well-mannered. Show up as all three today.", "BeeSure"],
["Your experience is the selling point. Lead with it.", "BeeSure"],
["One partner, one proposal, one step closer.", "BeeSure"],
["Quiet confidence closes more deals than loud ambition.", "BeeSure"],
["Build the room you want to be invited into.", "BeeSure"],
["Progress over perfection, every single day.", "BeeSure"]];
const PIE=['var(--acc)','var(--gold)','#7d5ba6','#4f6d8f','#c9a0a8','#8a8f6a','#d08c60','#9aa5b8'];


const PALS={navy:{name:'Navy & brass',c:['#0A1F44','#A8864A','#F6F2EA']},hunter:{name:'Hunter & cream',c:['#1F3A2E','#C6A463','#F6F2EA']},burgundy:{name:'Burgundy & ivory',c:['#4A1420','#D9B77A','#F6F2EA']},charcoal:{name:'Charcoal & gold',c:['#24262B','#C6A463','#F4F2EE']}};
function applyPal(k){if(k==='navy')delete document.documentElement.dataset.pal;else document.documentElement.dataset.pal=k}
let signedIn=false,admin=true,cal=null,me='';
const CFG=window.BEESURE||{};
let folderOpen=null,docShown=null,embedApi=null,embedHandle=null;
const S={updates:[],contacts:[],folders:[],clients:[],tasks:[],progress:[],budget:[],goals:[],services:[],staff:[],settings:{},events:[],calErr:''};
const loaded=new Set();
let viewAs='all',clientTab='overview',currentClient=null,leadFilter='all';
let pal='navy';try{viewAs=localStorage.getItem('bs-view')||'all';pal=localStorage.getItem('bs-pal')||'navy'}catch(e){}
if(!PALS[pal])pal='navy';applyPal(pal);

const route=()=>(location.hash||'#home').slice(1);
const serial=v=>{const t=String(v||'');if(!/^\d{5}(\.\d+)?$/.test(t))return t;return new Date(Date.UTC(1899,11,30)+Math.floor(+t)*86400000).toISOString().slice(0,10)};
function normDates(){
  const fix=(o,ks)=>ks.forEach(k=>{if(o&&o[k]!==undefined)o[k]=serial(o[k])});
  S.clients.forEach(c=>{fix(c,['nextDate','touched']);(c.deliverables||[]).forEach(d=>fix(d,['due','doneOn']));(c.notes||[]).forEach(n=>fix(n,['date']));(c.feedback||[]).forEach(f=>fix(f,['date']))});
  S.contacts.forEach(c=>{fix(c,['last']);(c.highlights||[]).forEach(h=>fix(h,['date']))});
  S.tasks.forEach(t=>fix(t,['date','doneOn']));S.progress.forEach(p=>fix(p,['date']));S.budget.forEach(b=>fix(b,['date']));
}
function render(){
  normDates();
  const r=route();
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+r||(r.startsWith('c-')&&a.getAttribute('href')===(S.clients.find(x=>x.id===r.slice(2))&&isPartner(S.clients.find(x=>x.id===r.slice(2)))&&!isClientSide(S.clients.find(x=>x.id===r.slice(2)))?'#partners':'#clients'))));
  const m=$('#view');const names={home:'Home',planner:'Planner',strategy:'Strategic plan',proposals:'Proposal library',contacts:'Contacts',partners:'Partners',clients:'Clients',clients:'Clients & partners',leads:'Leads',services:'Services',budget:'Budget',goals:'Purpose & goals',team:'Team',updates:'Latest updates',style:'Look & feel'};
  $('#crumb').textContent='Shaw Global Advisory · '+(r.startsWith('c-')?(currentClient?currentClient.name:'Firm profile'):(names[r]||'Home'));
  if(r!=='strategy'&&r!=='proposals')$('#docHost').hidden=true;
  let html='';
  if(!signedIn){m.innerHTML=signInView();return}
  if(S.loadErr) html+=`<div class="banner">${esc(S.loadErr)}</div>`;
  const views={home,planner,strategy,proposals,contacts,partners,clients,leads,services,budget,goals,team,updates,style};
  html+=r.startsWith('c-')?clientPage(r.slice(2)):(views[r]||home)();
  m.innerHTML='<div class="vh">'+html+'</div>';

  bindForms();
}
const mine=t=>viewAs==='all'||(t.owner||'').toLowerCase()===viewAs.toLowerCase();
const staffOpts=sel=>`<option value="">Owner</option>`+S.staff.map(s=>`<option ${s.name===sel?'selected':''}>${esc(s.name)}</option>`).join('');

/* Alternates daily: a King James scripture one day, a BeeSure quote the next. */
function dailyWord(d){const n=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),h=Math.floor(n/2);return n%2===0?["Today's scripture",...SCRIPTURES[h%SCRIPTURES.length]]:["Today's motivation",...QUOTES[h%QUOTES.length]]}
function quoteCard(){const d=new Date();const[k,q,a]=dailyWord(d);
  return `<div class="quote"><small>${k} · ${d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</small><p>${esc(q)}</p><small>${esc(a)}</small></div>`}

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
  <div class="kpi"><b>${admin?money(inc-exp):'—'}</b><span>Net this year</span></div>
  <div class="kpi"><b>${goalAvg}%</b><span>Average goal progress</span></div></div>
  <div class="grid">
  <div class="card"><div class="row between"><h3>Today on the calendar</h3><a href="#planner" class="mute">Month view</a></div>${calStatus()}<ul class="list">${ev.map(e=>`<li><span class="pill">${esc(e.time)}</span><span>${esc(e.title)}</span></li>`).join('')||'<li class="mute">No events today.</li>'}</ul></div>
  <div class="card"><div class="row between"><h3>Next steps with clients</h3><a href="#clients" class="mute">All</a></div><ul class="list">${S.clients.filter(c=>c.nextAction).sort((a,b)=>(a.nextDate||'9').localeCompare(b.nextDate||'9')).slice(0,5).map(c=>`<li><span class="pill">${esc(fmtDate(c.nextDate)||'Open')}</span><span><a href="#c-${esc(c.id)}">${esc(c.name)}</a>: ${esc(c.nextAction)}</span></li>`).join('')||'<li class="mute">None yet.</li>'}</ul></div>
  <div class="card"><div class="row between"><h3>Goals</h3><a href="#goals" class="mute">All</a></div>${S.goals.slice(0,4).map(goalBar).join('')||'<p class="mute">No goals yet.</p>'}</div>
  </div>`;
}
const greet=()=>{const h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening'};
const taskLi=t=>`<li><input type="checkbox" class="chk" data-task="${esc(t.id)}" ${t.done?'checked':''} aria-label="Done"><span style="flex:1">${esc(t.title)}<br><span class="mute">${esc(fmtDate(t.date))}${t.owner?' · '+esc(t.owner):''}${t.project?' · '+esc(t.project):''}</span></span></li>`;
const progLi=p=>`<li><span class="pill">${esc(p.who||'Team')}</span><span>${esc(p.text)}<br><span class="mute">${esc(fmtDate(p.date))}</span></span></li>`;
const goalBar=g=>`<div style="margin-top:12px"><div class="row between"><span>${esc(g.title)}</span><span class="mute">${+g.pct||0}%</span></div><div class="bar"><i style="width:${Math.min(100,+g.pct||0)}%"></i></div></div>`;
function calStatus(){return S.calErr?`<p class="note">${esc(S.calErr)}</p>`:''}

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
  if(!admin)return `<h1>Budget</h1><p class="mute">The budget is visible to BeeBee and editors only.</p>`;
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

/* ---------- dashboard updates (kept separate from Look & feel) ---------- */
let updLoaded=false,updBusy=false;
async function loadUpdates(){if(updBusy)return;updBusy=true;try{const j=await api(`${SHEETS}/${CFG.sheetId}/values/Updates?valueRenderOption=UNFORMATTED_VALUE`);const v=j.values||[];const h=(v[0]||[]).map(String);S.updates=v.slice(1).map(r=>{const o={};h.forEach((k,i)=>o[k]=r[i]??'');return o}).filter(o=>String(o.id||'')).map(o=>({...o,date:serial(o.date)})).sort((a,b)=>String(b.date).localeCompare(String(a.date))||(+b.ts||0)-(+a.ts||0));S.updErr=''}catch(e){S.updErr='Could not load dashboard updates: '+e.message}updLoaded=true;updBusy=false;render()}
async function addUpdate(o){try{await api(`${SHEETS}/${CFG.sheetId}/values/Updates!A1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,{method:'POST',body:JSON.stringify({values:[[o.id,o.date,o.ts,o.title,o.detail||'',o.kind,o.status,o.who||'BeeBee']]})});updLoaded=false;loadUpdates()}catch(e){flash('Could not save: '+e.message)}}
function updates(){
  if(!updLoaded){loadUpdates();return `<h1>Latest updates</h1><p class="mute">Loading…</p>`}
  const req=S.updates.filter(u=>u.kind==='Request'&&u.status!=='Done'),log=S.updates.filter(u=>!(u.kind==='Request'&&u.status!=='Done'));
  const li=u=>`<li><span class="pill">${esc(fmtDate(u.date))}</span><span style="flex:1"><b>${esc(u.title)}</b>${u.detail?`<br><span class="mute">${esc(u.detail)}</span>`:''}<br><span class="mute" style="font-size:13px">${esc(u.kind||'Change')} · ${esc(u.who||'BeeSure')}${u.status?' · '+esc(u.status):''}</span></span></li>`;
  return `<h1>Latest updates</h1><p class="mute">Every update in one place: progress from BeeSure, Blossom, BeeBee and the team, dashboard changes, and your change requests. To change colors, use Look &amp; feel.</p>
  ${S.updErr?`<div class="banner">${esc(S.updErr)}</div>`:''}
  <div class="card sec"><div class="row between"><h2>Progress updates</h2><a href="#planner" class="mute">Post one in the Planner</a></div><ul class="list">${S.progress.map(progLi).join('')||'<li class="mute">No updates yet.</li>'}</ul></div>
  <div class="card sec"><h2>Request a change</h2><p class="mute">Describe a new tab, field or fix. BeeSure picks up open requests from here.</p><form class="add" id="fUpd"><input name="title" placeholder="What should change?" required><input name="detail" placeholder="Details (optional)"><button class="pri">Add request</button></form>
  <ul class="list">${req.map(li).join('')||'<li class="mute">No open requests.</li>'}</ul></div>
  <div class="card sec"><h2>Dashboard changes</h2><ul class="list">${log.map(li).join('')||'<li class="mute">No updates yet.</li>'}</ul></div>`;
}

function style(){
  return `<h1>Look &amp; feel</h1><p class="mute">Choose your house colors. Light or dark follows your Claude setting.</p><div class="grid sec">${Object.entries(PALS).map(([k,p])=>`<button data-pal="${k}" class="card" style="height:auto;padding:0;text-align:start;overflow:hidden;${pal===k?'border-color:var(--brass);box-shadow:inset 0 0 0 2px var(--brass)':''}"><div style="display:flex;height:90px">${p.c.map(c=>`<span style="flex:1;background:${c}"></span>`).join('')}</div><div style="padding:16px 18px"><h3>${p.name}</h3><span class="mute">${pal===k?'Current':'Use these colors'}</span></div></button>`).join('')}</div>`;
}



/* ---------- contacts CRM ---------- */
function contacts(){
  const rels=['All',...new Set(S.contacts.map(c=>c.rel||'Network'))];
  const list=S.contacts.filter(c=>cFilter==='All'||(c.rel||'Network')===cFilter);
  const c=S.contacts.find(x=>x.id===openContact);
  const inf=cFilter==='Influencer',ven=cFilter==='Vendor'||inf;
  const tel=p=>p?esc(p):'<span class="mute">—</span>';
  return `<h1>Contacts</h1><p class="mute">People you've traded emails with, newest first. Click a name to see highlights of your email history.</p>
  <div class="kpis"><div class="kpi"><b>${S.contacts.length}</b><span>Contacts</span></div><div class="kpi"><b>${S.contacts.filter(x=>x.rel==='Client').length}</b><span>Clients</span></div><div class="kpi"><b>${S.contacts.filter(x=>x.rel==='Partner'||x.rel==='Mentor').length}</b><span>Partners and mentors</span></div><div class="kpi"><b>${S.contacts.filter(x=>x.rel==='Prospect').length}</b><span>Prospects</span></div></div>
  <div class="tabs">${rels.map(r=>`<button data-cf="${esc(r)}" class="${cFilter===r?'on':''}">${r==='Influencer'?'Influencers':esc(r)}</button>`).join('')}</div>
  ${c?`<div class="card lead sec" id="cDetail"><div class="row between"><div><h2>${esc(c.name)}</h2><p class="mute" style="margin:4px 0 0">${esc([c.title,c.company].filter(Boolean).join(' · '))}</p></div><button data-oc="">Close</button></div>
    <div class="row" style="margin-top:10px;gap:16px"><span>${esc(c.email||'')}</span>${c.phone?`<span>${esc(c.phone)}</span>`:''}<span class="pill">${esc(c.rel||'Network')}</span>${c.mailbox?`<span class="mute">From ${esc(c.mailbox)}</span>`:''}</div>
    ${c.location?`<h3 style="margin-top:16px">Location</h3><p style="margin:4px 0 0">${esc(c.location)}</p>`:''}
    ${c.offers?`<h3 style="margin-top:16px">${c.rel==='Influencer'?'Content type':'Services / products'}</h3><p style="margin:4px 0 0">${esc(c.offers)}</p>`:''}
    <h3 style="margin-top:16px">Email highlights</h3><ul class="list">${(c.highlights||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(h=>`<li><span class="pill">${esc(fmtDate(h.date))}</span><span style="flex:1">${esc(h.text)}${/^https:\/\/(mail\.google\.com|canva\.link)\//.test(h.link||'')?` <a href="${esc(h.link)}" target="_blank" rel="noopener">${/canva/.test(h.link)?'Open portfolio':'Open email'}</a>`:''}</span></li>`).join('')||'<li class="mute">No highlights yet.</li>'}</ul>
    ${c.next?`<p class="note">Next step: ${esc(c.next)}</p>`:''}</div>`:''}
  <div class="card sec"><div class="scroll"><table class="stack"><thead><tr><th>Name</th><th>Company</th>${ven?`<th>${inf?'Content type':'Services / products'}</th>`:''}${inf?'<th>Location</th>':''}<th>Title</th><th>Email</th><th>Phone</th><th>Last email</th></tr></thead><tbody>${list.map(x=>`<tr><td><button data-oc="${esc(x.id)}" style="min-height:36px;padding:0 12px;text-align:start">${esc(x.name)}</button><br><span class="pill" style="margin-top:4px">${esc(x.rel||'Network')}</span></td><td>${esc(x.company||'')}</td>${ven?`<td style="min-width:200px">${x.offers?esc(x.offers):'<span class="mute">—</span>'}</td>`:''}${inf?`<td>${tel(x.location)}</td>`:''}<td>${esc(x.title||'')}</td><td style="overflow-wrap:anywhere">${esc(x.email||'')}</td><td>${tel(x.phone)}</td><td>${esc(fmtDate(x.last))}</td></tr>`).join('')||'<tr><td colspan="8" class="mute">No contacts yet.</td></tr>'}</tbody></table></div></div>`;
}

/* ---------- proposal library ---------- */
const LIB={title:'Federal Proposal Library',link:'https://claude.ai/artifact/3q9vewMyKq12w3SFZoHdfT',kind:'Proposal library'};
function proposals(){
  const facts=[['Primary NAICS','541611 · Administrative & General Management Consulting'],['Other NAICS','541618 · 541612 · 611430'],['Subcontract rate','$165/hour, net 30'],['Status','Woman-Owned Small Business · SAM.gov active']];
  const parts=['Corporate data sheet','Capability blocks and win themes','Key personnel résumé','Past performance and PPQ','Technical and management approach','Price volume and basis of estimate','Compliance matrix','Reps, certs and FAR clauses','Bid/no-bid and submission checklists'];
  return `<h1>Proposal library</h1><p class="mute">Reusable, FAR-aligned proposal sections for SGA and any client. Start every bid with the compliance matrix, then pull and tailor from here.</p>
  <div class="kpis">${facts.map(([k,v])=>`<div class="kpi"><span>${k}</span><b style="font-size:22px;margin-top:8px;line-height:1.2">${v}</b></div>`).join('')}</div>
  <div class="card"><h3>What's inside</h3><div class="row" style="margin-top:12px;gap:8px">${parts.map((p,i)=>`<span class="pill">${i+1}. ${p}</span>`).join('')}</div><p style="margin:16px 0 0"><a class="pill" href="${LIB.link}" target="_blank" rel="noopener">Open the Federal Proposal Library</a></p><p class="note">Opens in Claude, where you and your agents can edit it.</p></div>`;
}
/* ---------- strategic plan ---------- */
function strategy(){
  const fs=S.folders.slice().sort((a,b)=>(a.order||99)-(b.order||99));
  const f=fs.find(x=>x.id===folderOpen);
  if(!f){$('#docHost').hidden=true;
    return `<h1>Strategic plan</h1><p class="mute">Your 2027 strategy, marketing and working documents, organized in folders. Open a folder, then a document.</p>
    <div class="grid sec">${fs.map(x=>`<button class="card" data-folder="${esc(x.id)}" style="height:auto;text-align:start;border-radius:22px;padding:22px;color:var(--ink)"><svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><path d="M2 8a4 4 0 0 1 4-4h12l5 5h19a4 4 0 0 1 4 4v21a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#C6A463"/><path d="M2 14h44v20a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#E3C27E"/><rect x="6" y="18" width="14" height="3" rx="1.5" fill="#C8102E"/></svg><h3 style="margin-top:10px">${esc(x.name)}</h3><span class="mute">${(x.docs||[]).length} document${(x.docs||[]).length===1?'':'s'}${x.note?' · '+esc(x.note):''}</span></button>`).join('')||'<p class="mute">No folders yet.</p>'}</div>
    ${admin?`<form class="add card sec" id="fFolder"><input name="name" placeholder="New folder name" required><input name="note" placeholder="Short description"><button class="pri">Create folder</button></form>`:''}`;}
  const docs=f.docs||[];
  return `<p><button data-folder="">← All folders</button></p><h1>${esc(f.name)}</h1>${f.note?`<p class="mute">${esc(f.note)}</p>`:''}
  <div class="grid sec">${docs.map((d,i)=>`<button class="card ${docShown===d.link?'lead':''}" data-doc="${i}" style="height:auto;text-align:start;border-radius:20px;padding:18px;color:var(--ink)"><h3>${esc(d.title)}</h3><span class="mute">${esc(d.kind||'Document')}${docHost(d.link)?' · open in '+docHost(d.link):''}</span></button>`).join('')||'<p class="mute">This folder is empty.</p>'}</div>
  ${admin?`<form class="add card sec" id="fDoc"><input name="title" placeholder="Document title" required><input name="link" placeholder="Claude, Google Drive or Gmail link" required><input name="kind" placeholder="Type (doc, deck, design)"><button class="pri">Add to folder</button></form>`:''}`;
}
const DOCHOSTS={'claude.ai':'Claude','drive.google.com':'Google Drive','docs.google.com':'Google Drive','mail.google.com':'Gmail'};
const docHost=l=>{try{const u=new URL(l);return u.protocol==='https:'?DOCHOSTS[u.hostname]||'':''}catch(e){return ''}};
function showDoc(d){if(docHost(d.link))window.open(d.link,'_blank','noopener');else flash('This link can\'t be opened from BeeSure.')}
/* ---------- Ask BeeSure in Claude ---------- */
const srcLinks=list=>(list||[]).filter(x=>/^https?:\/\//.test(x.url||'')).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||x.url)}</a>`).join('');
function aiCard(){
  const ex=['Add a deliverable for North South: pricing research, due Jan 5','Log my meeting notes with Tiffany and set a follow-up','Research FDIC small-business contracting opportunities and fact-check them','Move the capability statement to Done'];
  return `<section class="card ai"><div class="row between"><h2>Ask BeeSure<span>.</span></h2><a class="pill" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a></div><p class="mute" style="margin:4px 0 0">Tell your BeeSure or Blossom agent in Claude what to do. They research with credible sources, fact-check, and write the results here. Updates appear within a minute.</p>
  <div class="row" style="margin-top:12px;gap:8px">${ex.map(x=>`<button type="button" data-copy="${esc(x)}" style="min-height:36px;font-size:14px">${esc(x)}</button>`).join('')}</div><p class="note">Click an example to copy it, then paste it into Claude.</p></section>`;
}
/* ---------- search with double verification ---------- */
let openContact=null,cFilter='All';
let sQuery='';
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
  <p class="note" style="margin-top:12px">For web research and fact-checking, ask your BeeSure agent in Claude.</p>`;
}
/* ---------- actions ---------- */
async function put(path,data){const[col,id]=path.split('/');try{await store.put(col,id,data);await reload()}catch(e){flash('Could not save: '+e.message)}}
async function patch(path,data){const[col,id]=path.split('/');try{await store.patch(col,id,data);await reload()}catch(e){flash('Could not save: '+e.message)}}
function flash(t){const b=document.createElement('div');b.className='banner';b.textContent=t;b.style.cssText='position:fixed;bottom:16px;right:16px;z-index:9;max-width:340px';document.body.append(b);setTimeout(()=>b.remove(),4000)}
const fd=f=>Object.fromEntries(new FormData(f));
function bindForms(){
  const on=(id,fn)=>{const f=$(id);if(f)f.onsubmit=e=>{e.preventDefault();fn(fd(f),f)}};
  on('#fTask',v=>put('tasks/'+uid(),{...v,done:false,created:today}));
  on('#fUpd',v=>addUpdate({id:'u'+uid(),date:today,ts:Date.now(),title:v.title,detail:v.detail,kind:'Request',status:'Open',who:'BeeBee'}));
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
  on('#fDoc',v=>{if(!docHost(v.link)){flash('Use a Claude, Google Drive or Gmail link.');return}if(fo)patch('folders/'+fo.id,{docs:[...(fo.docs||[]),v]})});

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
  if('oc' in t.dataset){openContact=t.dataset.oc||null;render();if(openContact)$('#cDetail')?.scrollIntoView({behavior:'smooth',block:'start'})}
  if(t.dataset.cf){cFilter=t.dataset.cf;render()}
  if(t.dataset.copy){navigator.clipboard?.writeText(t.dataset.copy).then(()=>flash('Copied. Paste it into Claude.'),()=>flash(t.dataset.copy))}
  if(t.id==='signin')signIn();
  if(t.id==='signout')signOut();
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
  if(t.dataset.goal)patch('goals/'+t.dataset.goal,{pct:+t.value});
  if(t.dataset.pct&&currentClient){const a=(currentClient.projects||[]).map(p=>({...p}));a[+t.dataset.pct].pct=+t.value;patch('clients/'+currentClient.id,{projects:a})}
});
function setView(v){viewAs=v;try{localStorage.setItem('bs-view',v)}catch(e){}fillWho();render()}
function fillWho(){$('#viewAs').innerHTML=`<option value="all">Everyone</option>`+S.staff.map(s=>`<option ${s.name===viewAs?'selected':''}>${esc(s.name)}</option>`).join('')}
$('#fSearch').onsubmit=e=>{e.preventDefault();sQuery=$('#q').value.trim();drawSearch()};
$('#q').addEventListener('input',e=>{if(!e.target.value.trim()){sQuery='';drawSearch()}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&sQuery){sQuery='';drawSearch()}});
addEventListener('hashchange',()=>{if(!route().startsWith('c-'))currentClient=null;else clientTab='overview';render();scrollTo(0,0)});

