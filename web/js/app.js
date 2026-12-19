let D={profile:{},log:{},plan:null},tab='today',chat=[];
const $=s=>document.querySelector(s),day=()=>new Date().toLocaleDateString('en-CA');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const save=()=>fetch('/api/data',{method:'POST',body:JSON.stringify(D)});
const api=(u,b)=>fetch(u,{method:'POST',body:JSON.stringify(b||{})}).then(r=>r.json()).catch(()=>({error:'Lost connection to the app. Is it still running?'}));
const sum=(L,k)=>L.reduce((a,x)=>a+(+x[k]||0),0);
const F=[['name','Name'],['age','Age'],['height','Height'],['weight','Weight (lbs)'],['goal','Daily calorie goal (from your dietitian)'],['protein','Daily protein goal (g)']];
const T=[['likes','Really likes'],['dislikes','Dislikes (okay inside a mixed dish, like egg in a Taylor ham, egg and cheese)'],['avoid','Never suggest']];
function today(){const L=D.log[day()]||[],c=sum(L,'cal'),p=sum(L,'protein'),g=+D.profile.goal||3000,pg=+D.profile.protein;
return `<div class=c><h2>Today</h2><div class=big>${c}<span class=s> / ${g} cal</span></div><div class=bar style="margin:10px 0"><i style="width:${Math.min(100,c/g*100)}%"></i></div><div class=s>${p}g protein${pg?' of '+pg+'g':''}${D.profile.goal?'':' (set your real goals in Profile)'}</div></div>
<div class=c><input id=fn placeholder="What did you eat? e.g. 2 peanut butter sandwiches"><div class=r><input id=fc type=number placeholder="Calories"><input id=fp type=number placeholder="Protein (g)"></div><div class=r><button class=g onclick=est()>Estimate with AI</button><button onclick=add()>Add food</button></div></div>
${L.length?'':'<div class=s>Nothing logged yet. Add your first meal above.</div>'}
${L.map((x,i)=>`<div class="c r"><div><b>${esc(x.name)}</b><div class=s>${x.cal} cal, ${x.protein}g protein</div></div><button class=g onclick=rm(${i}) aria-label="Remove">✕</button></div>`).join('')}`}
async function est(){const f=$('#fn').value.trim();if(!f)return;const r=await api('/api/estimate',{food:f});if(r.cal!=null){$('#fc').value=r.cal;$('#fp').value=r.protein}else alert(r.error||'Could not estimate. Enter the numbers yourself.')}
function add(){const n=$('#fn').value.trim();if(!n)return;(D.log[day()]??=[]).push({name:n,cal:+$('#fc').value||0,protein:+$('#fp').value||0});save();draw()}
function rm(i){D.log[day()].splice(i,1);save();draw()}
function plan(){const P=D.plan;return `<div class=c><h2>Week plan</h2><input id=pn placeholder="Optional: more sandwiches, nothing that needs a stove"><button id=pb onclick=mk()>Generate my week</button></div>`+(P?P.days.map(d=>`<div class=c><b>${esc(d.day)}</b>${(d.meals||[]).map(m=>`<div class=ml>${esc(m.type)}: ${esc(m.name)}<div class=s>${m.cal} cal, ${m.protein}g protein</div></div>`).join('')}</div>`).join('')+`<div class=c><h2>Grocery list</h2>${(P.grocery||[]).map(g=>`<label style="display:block;margin:6px 0"><input type=checkbox style="width:auto;margin-right:8px">${esc(g)}</label>`).join('')}</div>`:'<div class=s>Set your profile first, then generate a plan built around your likes and your avoid list.</div>')}
async function mk(){const b=$('#pb');b.disabled=true;b.textContent='Building your week (about 30 seconds)';const r=await api('/api/plan',{note:$('#pn').value});if(r.days){D.plan=r;save()}else alert(r.error||'Try again');draw()}
function chatV(){return `<div>${chat.map(m=>`<div class="m ${m.role=='user'?'u':'a'}">${esc(m.content)}</div>`).join('')||'<div class=s>Ask anything, like "what can I make with chicken, rice and cheese?" or "high calorie snacks under $5".</div>'}</div><div class=r style="position:sticky;bottom:92px;margin-top:12px"><input id=ci placeholder="Message" onkeydown="if(event.key==='Enter')send()"><button onclick=send()>Send</button></div>`}
async function send(){const t=$('#ci').value.trim();if(!t)return;chat.push({role:'user',content:t},{role:'assistant',content:'…'});draw();const r=await api('/api/chat',{messages:chat.slice(0,-1)});chat[chat.length-1].content=r.reply||r.error;draw()}
function me(){const p=D.profile;return `<div class=c><h2>You</h2>${F.map(([k,l])=>`<label class=s>${l}</label><input value="${esc(p[k])}" onchange="setp('${k}',this.value)">`).join('')}</div><div class=c><h2>Food preferences</h2>${T.map(([k,l])=>`<label class=s>${l}</label><textarea rows=3 onchange="setp('${k}',this.value)">${esc(p[k])}</textarea>`).join('')}</div>`}
const setp=(k,v)=>{D.profile[k]=v;save()};
const go=t=>{tab=t;draw()};
function draw(){$('#v').innerHTML={chat:chatV,today,plan,me}[tab]();$('#nv').innerHTML=[['chat','💬','Chat'],['today','🍽️','Today'],['plan','📅','Plan'],['me','👤','Profile']].map(([k,i,l])=>`<a class="${tab==k?'on':''}" onclick="go('${k}')"><b>${i}</b>${l}</a>`).join('');if(tab=='chat')scrollTo(0,document.body.scrollHeight)}
fetch('/api/data').then(r=>r.json()).then(d=>{D=d;D.profile??={};D.log??={};draw()});
