/* ---------- data: Google Sheet ---------- */
let TOKEN='',TOKEN_EXP=0,tokenClient=null;
const SHEETS='https://sheets.googleapis.com/v4/spreadsheets';
const SCOPES='https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/calendar.readonly';
const TABNAMES=['Firms','Deliverables','Needs','Notes','Feedback','Contacts','Highlights','Tasks','Progress','Goals','Services','Staff','Documents','Budget','Settings'];
const RAW={},SHEETIDS={};
const sortBy={tasks:(a,b)=>(a.date||'').localeCompare(b.date||''),progress:(a,b)=>(b.ts||0)-(a.ts||0),clients:(a,b)=>(a.name||'').localeCompare(b.name||''),contacts:(a,b)=>(b.last||'').localeCompare(a.last||''),staff:(a,b)=>(a.order||9)-(b.order||9)};
let pend=0;function schedule(){if(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&document.activeElement.value){clearTimeout(pend);pend=setTimeout(schedule,1500);return}clearTimeout(pend);pend=setTimeout(render,60)}

let waitTok=null;
function getToken(){return new Promise((res,rej)=>{waitTok={res,rej};tokenClient.requestAccessToken({prompt:''})})}
async function api(url,opt={},retry=true){
  if(!TOKEN||Date.now()>TOKEN_EXP-60000)await getToken();
  const r=await fetch(url,{...opt,headers:{'Authorization':'Bearer '+TOKEN,'Content-Type':'application/json',...(opt.headers||{})}});
  if(r.status===401&&retry){TOKEN='';return api(url,opt,false)}
  if(!r.ok){let m=r.status+'';try{m=(await r.json()).error.message}catch(e){}throw new Error(m)}
  return r.status===204?{}:r.json();
}
const str=v=>v===undefined||v===null?'':String(v);
const truthy=v=>v===true||String(v).toUpperCase()==='TRUE';
async function meta(){const j=await api(`${SHEETS}/${CFG.sheetId}?fields=sheets.properties(sheetId,title)`);(j.sheets||[]).forEach(x=>SHEETIDS[x.properties.title]=x.properties.sheetId)}
async function reload(){
  const q=TABNAMES.map(t=>'ranges='+encodeURIComponent(t)).join('&');
  const j=await api(`${SHEETS}/${CFG.sheetId}/values:batchGet?${q}&valueRenderOption=UNFORMATTED_VALUE`);
  (j.valueRanges||[]).forEach((vr,k)=>{const v=vr.values||[];const head=(v[0]||[]).map(String);RAW[TABNAMES[k]]={head,rows:v.slice(1).map((r,i)=>{const o={_r:i+2};head.forEach((h,c)=>o[h]=r[c]??'');return o}).filter(o=>str(o.id||o.key))}});
  build();S.loadErr='';['clients','contacts','tasks','progress','goals','services','staff','folders'].forEach(x=>loaded.add(x));fillWho();schedule();
}
function rows(t){return RAW[t]?.rows||[]}
function build(){
  const by=(t,k,id)=>rows(t).filter(o=>str(o[k])===id);
  S.clients=rows('Firms').map(o=>({...o,id:str(o.id),roles:str(o.roles).split(';').filter(Boolean),services:str(o.services).split(';').filter(Boolean),value:+o.value||0,nextDate:str(o.nextDate),touched:str(o.touched),
    deliverables:by('Deliverables','firm_id',str(o.id)).map(d=>({id:str(d.id),title:str(d.title),owner:str(d.owner),due:str(d.due),status:str(d.status)||'Not started',prio:str(d.prio),doneOn:str(d.doneOn)})),
    assessment:by('Needs','firm_id',str(o.id)).map(d=>({area:str(d.area),need:str(d.need),help:str(d.help),status:str(d.status)})),
    notes:by('Notes','firm_id',str(o.id)).map(d=>({date:str(d.date),text:str(d.text)})),
    feedback:by('Feedback','firm_id',str(o.id)).map(d=>({date:str(d.date),said:str(d.said),action:str(d.action)}))})).sort(sortBy.clients);
  S.contacts=rows('Contacts').map(o=>({...o,id:str(o.id),last:str(o.last),highlights:by('Highlights','contact_id',str(o.id)).map(h=>({date:str(h.date),text:str(h.text),link:str(h.link)}))})).sort(sortBy.contacts);
  S.tasks=rows('Tasks').map(o=>({...o,id:str(o.id),date:str(o.date),done:truthy(o.done),doneOn:str(o.doneOn)})).sort(sortBy.tasks);
  S.progress=rows('Progress').map(o=>({...o,id:str(o.id),date:str(o.date),ts:+o.ts||0})).sort(sortBy.progress);
  S.goals=rows('Goals').map(o=>({...o,id:str(o.id),pct:+o.pct||0}));
  S.services=rows('Services').map(o=>({...o,id:str(o.id)}));
  S.staff=rows('Staff').map(o=>({...o,id:str(o.id),order:+o.order||9})).sort(sortBy.staff);
  S.budget=rows('Budget').map(o=>({...o,id:str(o.id),amount:+o.amount||0,date:str(o.date)}));
  const fm={};rows('Documents').forEach(o=>{const n=str(o.folder);if(!n)return;fm[n]=fm[n]||{id:n,name:n,note:str(o.folder_note),order:+o.folder_order||99,docs:[]};if(str(o.title))fm[n].docs.push({title:str(o.title),link:str(o.link),kind:str(o.kind)})});
  S.folders=Object.values(fm);
  S.settings={};rows('Settings').forEach(o=>S.settings[str(o.key)]=o.value);S.settings.budgetPlan=+S.settings.budgetPlan||0;
}
/* row operations */
const cell=v=>typeof v==='boolean'?(v?'TRUE':'FALSE'):Array.isArray(v)?v.join(';'):(v===undefined||v===null?'':v);
const colL=n=>{let s='';n++;while(n){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s};
async function appendRows(t,objs){if(!objs.length)return;const head=RAW[t].head;await api(`${SHEETS}/${CFG.sheetId}/values/${encodeURIComponent(t)}!A1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,{method:'POST',body:JSON.stringify({values:objs.map(o=>head.map(h=>cell(o[h])))})})}
async function updateRow(t,o){const head=RAW[t].head;const r=o._r;await api(`${SHEETS}/${CFG.sheetId}/values/${encodeURIComponent(t)}!A${r}:${colL(head.length-1)}${r}?valueInputOption=RAW`,{method:'PUT',body:JSON.stringify({values:[head.map(h=>cell(o[h]))]})})}
async function deleteRows(t,list){if(!list.length)return;const reqs=list.map(o=>o._r).sort((a,b)=>b-a).map(r=>({deleteDimension:{range:{sheetId:SHEETIDS[t],dimension:'ROWS',startIndex:r-1,endIndex:r}}}));await api(`${SHEETS}/${CFG.sheetId}:batchUpdate`,{method:'POST',body:JSON.stringify({requests:reqs})})}
const COLTAB={tasks:'Tasks',progress:'Progress',goals:'Goals',services:'Services',staff:'Staff',budget:'Budget',contacts:'Contacts',clients:'Firms'};
const CHILD={deliverables:'Deliverables',assessment:'Needs',notes:'Notes',feedback:'Feedback'};
const findRow=(t,id)=>rows(t).find(o=>str(o.id)===id);
async function replaceChildren(t,firm,items){await deleteRows(t,rows(t).filter(o=>str(o.firm_id)===firm));await appendRows(t,items.map((x,i)=>({...x,id:x.id||firm+'-'+uid(),firm_id:firm})))}
const store={
  async put(col,id,data){
    if(col==='settings'){for(const[k,v]of Object.entries(data)){const o=rows('Settings').find(x=>str(x.key)===k);if(o){if(str(o.value)!==str(v))await updateRow('Settings',{...o,value:v})}else await appendRows('Settings',[{key:k,value:v}])}return}
    if(col==='folders'){await appendRows('Documents',[{id:uid(),folder:data.name,folder_note:data.note||'',folder_order:data.order||99}]);return}
    const t=COLTAB[col];if(!t)throw new Error('unknown '+col);
    const flat={id};for(const[k,v]of Object.entries(data))if(!CHILD[k])flat[k]=v;
    await appendRows(t,[flat]);
    if(col==='clients')for(const[k,tab]of Object.entries(CHILD))if(Array.isArray(data[k])&&data[k].length)await appendRows(tab,data[k].map(x=>({...x,id:id+'-'+uid(),firm_id:id})));
  },
  async patch(col,id,data){
    if(col==='folders'){const f=rows('Documents').filter(o=>str(o.folder)===id);const m=f[0]||{};await deleteRows('Documents',f.filter(o=>str(o.title)));await appendRows('Documents',(data.docs||[]).map(d=>({id:uid(),folder:id,folder_note:str(m.folder_note),folder_order:m.folder_order||99,...d})));return}
    const t=COLTAB[col];const o=findRow(t,id);if(!o)throw new Error('record not found');
    const flat={};let kids=false;for(const[k,v]of Object.entries(data)){if(CHILD[k]&&col==='clients'){kids=true;await replaceChildren(CHILD[k],id,v);await reload()}else flat[k]=v}
    if(Object.keys(flat).length){const fresh=findRow(t,id)||o;await updateRow(t,{...fresh,...flat})}
  }
};

/* calendar */
const CALS=CFG.calendars||['brittany@shawglobaladvisory.com','inquiry@shawglobaladvisory.com'];
async function loadCal(){
  if(!signedIn)return;const y=calMonth.getFullYear(),m=calMonth.getMonth();
  const tmin=new Date(y,m,-6).toISOString(),tmax=new Date(y,m+1,7).toISOString();let all=[],err='';
  await Promise.all(CALS.map(async id=>{try{const j=await api(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(id)}/events?timeMin=${encodeURIComponent(tmin)}&timeMax=${encodeURIComponent(tmax)}&singleEvents=true&orderBy=startTime&maxResults=250`);
    all=all.concat((j.items||[]).map(x=>{const s=str(x.start?.dateTime||x.start?.date);const day=s.length>10?ymd(new Date(s)):s.slice(0,10);return{title:x.summary||'(No title)',day,time:s.length>10?new Date(s).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):'All day'}}))}catch(e){err='Some calendar events could not load ('+e.message+').'}}));
  const seen=new Set();S.events=all.filter(e=>{const k=e.title+e.day+e.time;if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));S.calErr=err;schedule();
}

/* sign in */
function signInView(){return `<div style="min-height:70vh;display:grid;place-items:center"><div class="card pband" style="max-width:520px;width:100%;text-align:center;padding:44px 32px"><h1 style="font-size:52px">Bee<span style="color:var(--gold)">Sure</span></h1><p class="mute" style="margin:10px 0 26px">Shaw Global Advisory · private command center</p>
  <button class="pri" id="signin" style="background:#F6F2EA;color:#0A1F44;border-color:#F6F2EA;min-height:50px;padding:0 26px">Sign in with Google</button>
  ${!CFG.clientId?'<p class="mute" style="margin-top:18px">Setup needed: add the Google client ID to config.js.</p>':''}<p class="mute" style="margin-top:22px;font-size:13px">Only Google accounts with access to the BeeSure Data sheet can see this dashboard.</p></div></div>`}
function onToken(r){if(r.error){waitTok?.rej(new Error(r.error));waitTok=null;flash('Sign-in did not finish.');return}
  TOKEN=r.access_token;TOKEN_EXP=Date.now()+(+r.expires_in||3600)*1000;try{sessionStorage.setItem('bs-tok',JSON.stringify({v:TOKEN,exp:TOKEN_EXP}))}catch(e){}
  if(waitTok){waitTok.res();waitTok=null}if(!signedIn)start()}
function signIn(){if(!CFG.clientId){flash('Add your Google client ID to config.js first.');return}if(!tokenClient){flash('Google sign-in is still loading. Try again in a moment.');return}tokenClient.requestAccessToken({prompt:''})}
async function start(){signedIn=true;render();try{await meta();await reload();loadCal()}catch(e){S.loadErr='Could not load the BeeSure Data sheet: '+e.message;render()}}
function signOut(){try{google.accounts.oauth2.revoke(TOKEN,()=>{})}catch(e){}TOKEN='';signedIn=false;try{sessionStorage.removeItem('bs-tok')}catch(e){}render()}
function initAuth(){
  if(!(window.google&&google.accounts&&google.accounts.oauth2)){setTimeout(initAuth,300);return}
  if(CFG.clientId)tokenClient=google.accounts.oauth2.initTokenClient({client_id:CFG.clientId,scope:SCOPES,callback:onToken,error_callback:e=>{waitTok?.rej(new Error(e.type||'popup closed'));waitTok=null}});
  try{const t=JSON.parse(sessionStorage.getItem('bs-tok')||'null');if(t&&t.exp>Date.now()+60000){TOKEN=t.v;TOKEN_EXP=t.exp;start();return}}catch(e){}
  render();
}
setInterval(()=>{if(signedIn&&document.visibilityState==='visible')reload().catch(()=>{})},60000);
addEventListener('focus',()=>{if(signedIn)reload().catch(()=>{})});
render();initAuth();
