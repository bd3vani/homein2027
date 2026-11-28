(function(){
const SCAN=%KEYS%;
let FILTER="all", VIEW="all";
const addrText=el=>{for(const n of el.childNodes){if(n.nodeType===3&&n.textContent.trim())return n.textContent.trim();}return el.textContent.trim();};
const DIRS=new Set(["n","s","e","w","north","south","east","west"]);
const SUFFIX=new Set(["st","street","ave","avenue","dr","drive","rd","road","pl","place","blvd","way","ln","lane","ct","court","ter","terr","terrace","cir","circle","pkwy","trl","trail"]);
const ZIPS={"91604":"Studio City","90046":"Fairfax / Melrose","90019":"Mid-City / Country Club Park","90068":"Hollywood Hills","90064":"Cheviot Hills","90041":"Eagle Rock","91106":"Pasadena","90232":"Culver City","90034":"Palms","90066":"Mar Vista","90039":"Silver Lake / Atwater Village","91501":"Burbank","91504":"Burbank","91505":"Burbank","91506":"Burbank","91201":"Glendale","91202":"Glendale","91203":"Glendale","91204":"Glendale","91205":"Glendale","91206":"Glendale","91207":"Glendale","91208":"Glendale","91403":"Sherman Oaks","91423":"Sherman Oaks","91401":"Van Nuys","91607":"Valley Village","91601":"North Hollywood / Toluca Lake","91602":"North Hollywood / Toluca Lake","91436":"Encino","91214":"La Crescenta","91011":"La Cañada Flintridge","90027":"Los Feliz","90026":"Echo Park","90065":"Glassell Park / Mt Washington","90029":"East Hollywood","90031":"Cypress Park","90004":"Larchmont / Hancock Park"};
const CITIES=[["la canada flintridge","La Cañada Flintridge"],["la cañada flintridge","La Cañada Flintridge"],["north hollywood","North Hollywood / Toluca Lake"],["toluca lake","North Hollywood / Toluca Lake"],["valley village","Valley Village"],["sherman oaks","Sherman Oaks"],["studio city","Studio City"],["la crescenta","La Crescenta"],["atwater village","Silver Lake / Atwater Village"],["silver lake","Silver Lake"],["los feliz","Los Feliz"],["eagle rock","Eagle Rock"],["cheviot hills","Cheviot Hills"],["mar vista","Mar Vista"],["culver city","Culver City"],["hancock park","Larchmont / Hancock Park"],["larchmont","Larchmont / Hancock Park"],["echo park","Echo Park"],["glassell park","Glassell Park / Mt Washington"],["mount washington","Glassell Park / Mt Washington"],["elysian valley","Glassell Park / Mt Washington"],["cypress park","Cypress Park"],["east hollywood","East Hollywood"],["valley glen","Valley Glen"],["van nuys","Van Nuys"],["encino","Encino"],["burbank","Burbank"],["glendale","Glendale"],["pasadena","Pasadena"],["palms","Palms"]];
const $=s=>document.querySelector(s), status=$("#status");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const title=s=>s.replace(/\b[a-z]/g,c=>c.toUpperCase());

// Turn input (address or listing URL) into {street, rest} plain text
function parse(raw){
  let text=raw.trim();
  try{
    const u=new URL(text);
    const segs=u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    const seg=segs.find(s=>/^\d+-/.test(s))||segs.join(" ");
    text=seg.replace(/-/g," ");
  }catch(e){}
  text=text.toLowerCase().replace(/[^a-z0-9ñ ,]/g," ").replace(/\s+/g," ").trim();
  const words=text.replace(/,/g," ").split(" ").filter(Boolean);
  if(!/^\d+$/.test(words[0]||"")) return null;
  const rest=words.slice(1).filter(w=>!DIRS.has(w));
  if(!rest.length) return null;
  const k=words[0]+"-"+rest[0];
  // display street: up to the comma, or up to first street suffix
  let street=text.includes(",")?text.split(",")[0]:null;
  if(!street){const i=words.findIndex((w,j)=>j>1&&SUFFIX.has(w));street=words.slice(0,i>0?i+1:Math.min(words.length,3)).join(" ");}
  return {key:k,street:title(street.trim()),text};
}
function neighborhood(text){
  const z=(text.match(/\b9\d{4}\b/)||[])[0];
  if(z&&ZIPS[z]) return {name:ZIPS[z],why:"zip "+z};
  for(const [c,n] of CITIES) if(text.includes(c)) return {name:n,why:title(c)};
  return {name:"Other",why:z?"zip "+z+" isn’t in your search areas":"no zip or neighborhood found"};
}
function groupList(name){
  let nb=[...document.querySelectorAll(".nb")].find(n=>n.dataset.nbhd===name);
  if(!nb){
    nb=document.createElement("div");nb.className="nb";nb.dataset.nbhd=name;
    const h=document.createElement("h3");h.textContent=name;nb.append(h);
    const other=[...document.querySelectorAll(".nb")].find(n=>n.dataset.nbhd==="Other");
    const all=document.querySelectorAll(".nb"); const last=all[all.length-1];
    if(other&&name!=="Other") other.before(nb); else if(last) last.after(nb); else $("#list").append(nb);
  }
  let slot=nb.querySelector(".slot.nooh");
  if(!slot){ slot=mkSlot("No upcoming open house"); slot.classList.add("nooh"); nb.append(slot); }
  return slot.querySelector("ul");
}
const ROWS=["Active listing","Price $1.3M–$2.75M","3+ bed, 2+ bath","2,400+ sf or 7,000+ sf lot","Pool: full in-ground, or room for 18×20 with access","Grocery in walking distance","Highly rated elementary within 2 mi","Not a steep hillside"];
function render(d){
  const id="added-"+d.key;
  if(document.getElementById(id)) return id;
  const ul=groupList(d.nbhd);
  const li=document.createElement("li");li.dataset.key=d.key;li.dataset.v="check";li.dataset.ev="check";li.dataset.ohs="[]";
  li.innerHTML=`<a href="#${id}"><span class="dot check" aria-hidden="true"></span><span class="addr"><span class="new">Added</span> ${esc(d.street)}</span><span class="meta">Not in the weekly report yet. Exit: needs check</span><span class="vt check">Needs check</span></a><button class="x" type="button" aria-label="Reject ${esc(d.street)}" title="Reject">×</button>`;
  ul.append(li);
  const when=new Date(d.added).toLocaleDateString("en-US",{month:"short",day:"numeric"});
  const rows=`<tr><th scope="row">Neighborhood</th><td><span class="tag pass">Filed</span></td><td>${esc(d.nbhd)} (${esc(d.why)})</td></tr>`+ROWS.map(r=>`<tr><th scope="row">${esc(r)}</th><td><span class="tag check">Check</span></td><td>Not checked yet</td></tr>`).join("");
  const link=/^https?:/i.test(d.input)?`<a href="${esc(d.input)}" rel="noopener" target="_blank">Open listing</a>`:"";
  const a=document.createElement("article");a.className="panel";a.id=id;a.tabIndex=-1;a.dataset.key=d.key;
  a.innerHTML=`<p class="where">${esc(d.nbhd)}</p><h2>${esc(d.street)}</h2><div class="stars" role="group" aria-label="Your rating"><button type="button" class="star" data-n="1" aria-label="1 of 3 stars" aria-pressed="false">★</button><button type="button" class="star" data-n="2" aria-label="2 of 3 stars" aria-pressed="false">★</button><button type="button" class="star" data-n="3" aria-label="3 of 3 stars" aria-pressed="false">★</button><span class="shint">Each star is one person’s yes; 2 moves it to financing.</span></div><div class="offerbox"></div><details class="dtl sup" open><summary><span class="sk">Basics</span> <span class="tag check">Needs check</span> <span class="ss">New address, added ${esc(when)}. Filters aren’t checked yet.</span></summary><div class="scroll"><table><thead><tr><th scope="col">Filter</th><th scope="col">Result</th><th scope="col">Details</th></tr></thead><tbody>${rows}</tbody></table></div></details><details class="dtl sup"><summary><span class="sk">Exit</span> <span class="tag check">Needs check</span> <span class="ss">Price not known yet.</span></summary><div class="scroll"><table><thead><tr><th scope="col">Path</th><th scope="col">Result</th><th scope="col">Details</th></tr></thead><tbody><tr><th scope="row">Airbnb income covering 3 months of mortgage</th><td><span class="tag check">Check</span></td><td>Not checked yet</td></tr><tr><th scope="row">Forced value add (ADU, addition, fixer, lot)</th><td><span class="tag check">Check</span></td><td>Not checked yet</td></tr></tbody></table></div></details><details class="dtl sup"><summary><span class="sk">Financing detail</span></summary><div class="finbox"></div></details><p class="links">${link}</p>`;
  $(".results").append(a);
  if(typeof regroupReady!=="undefined") regroup();
  if(REMOVED.has(d.key)) hideKey(d.key);
  if(window.__starsReady&&STARS.has(d.key)){ paintStars(d.key); drawStarred(); }
  try{ paintVotes(d.key); }catch(e){}
  return id;
}
// drawer: the selected listing opens on the right; the table stays in view
function fillFin(p){ if(!p) return; const f=p.querySelector(".finbox"); if(f&&window.__cfCard) f.innerHTML=window.__cfCard(p.dataset.key); const o=p.querySelector(".offerbox"); if(o&&window.__cfOffer) o.innerHTML=window.__cfOffer(p.dataset.key); }
window.__refreshFin=()=>fillFin(document.querySelector(".panel.show"));
function show(){
  document.querySelectorAll(".panel.show").forEach(p=>p.classList.remove("show"));
  const h=decodeURIComponent(location.hash.slice(1));
  const p=h&&document.getElementById(h);
  const open=!!(p&&p.classList.contains("panel"));
  if(open){ p.classList.add("show"); fillFin(p); $("#drawer").scrollTop=0; }
  document.body.classList.toggle("dopen",open);
  document.querySelectorAll("#ltable tbody tr[data-key]").forEach(tr=>tr.setAttribute("aria-selected",String(open&&tr.dataset.key===p.dataset.key)));
}
function nav(id){ if(location.hash!=="#"+id) history.pushState(null,"","#"+id); show(); }
function go(id){
  nav(id);
  const d=$("#drawer"); if(d) d.focus({preventScroll:true});
}
function closeDrawer(){
  const k=(document.querySelector(".panel.show")||{}).dataset; 
  history.pushState(null,"",location.pathname+location.search); show();
  const tr=k&&document.querySelector('#ltable tr[data-key="'+k.key+'"]'); if(tr) tr.focus({preventScroll:true});
}
$("#dclose").addEventListener("click",closeDrawer);
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&document.body.classList.contains("dopen")) closeDrawer(); });
window.addEventListener("hashchange",show);
// never move the page: in-page links open the drawer without jumping; load starts at the top
if("scrollRestoration" in history) history.scrollRestoration="manual";
document.addEventListener("click",e=>{ const a=e.target.closest('a[href^="#"]'); if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey) return; e.preventDefault(); nav(decodeURIComponent(a.getAttribute("href").slice(1))); });
window.addEventListener("load",()=>window.scrollTo(0,0));

// removal: hidden here for good, kept in the weekly report data
const REMOVED=new Map(); const LSR="listing-check-removed";
window.__cfRejected=()=>new Set(REMOVED.keys());
function lsRemoved(){try{return JSON.parse(localStorage.getItem(LSR)||"[]")}catch(e){return []}}
function tidyGroups(){
  let shown=0;
  document.querySelectorAll(".nb").forEach(nb=>{
    let anyNb=false;
    nb.querySelectorAll(".slot").forEach(sl=>{
      const any=[...sl.querySelectorAll("li")].some(li=>!li.hidden&&!li.classList.contains("ff"));
      sl.hidden=!any; if(any){anyNb=true;}
    });
    nb.querySelectorAll(".day").forEach(dy=>{ dy.hidden=![...dy.querySelectorAll(".slot")].some(sl=>!sl.hidden); });
    nb.hidden=!anyNb; if(anyNb) shown++;
  });
}
function streetOf(k){const el=document.querySelector('.nb li[data-key="'+k+'"] .addr');return el?addrText(el):k;}
function drawRejected(){
  const ul=$("#rejList"); ul.textContent="";
  [...REMOVED.values()].sort((a,b)=>String(b.removed).localeCompare(String(a.removed))).forEach(d=>{
    const li=document.createElement("li");
    const when=d.removed?new Date(d.removed).toLocaleDateString("en-US",{month:"short",day:"numeric"}):"";
    li.innerHTML=`<span><strong>${esc(d.street||streetOf(d.key))}</strong><span class="rmeta">Rejected ${esc(when)}</span></span><button type="button" data-restore="${esc(d.key)}">Restore</button>`;
    ul.append(li);
  });
  $("#rejEmpty").hidden=REMOVED.size>0;
}
function hideKey(k,d){
  REMOVED.set(k,d||REMOVED.get(k)||{key:k});
  if(window.__cfRender) window.__cfRender();
  document.querySelectorAll('.nb li[data-key="'+k+'"]').forEach(li=>li.hidden=true);
  tidyGroups();
  const id=SCAN[k]||("added-"+k);
  if(location.hash==="#"+id){ history.pushState(null,"",location.pathname+location.search); show(); }
  const p=document.getElementById(id); if(p) p.classList.remove("show");
  drawRejected(); if(typeof drawStarred==="function"&&window.__starsReady) drawStarred();
}
function unhideKey(k){
  REMOVED.delete(k);
  if(window.__cfRender) window.__cfRender();
  document.querySelectorAll('.nb li[data-key="'+k+'"]').forEach(li=>li.hidden=false);
  tidyGroups(); drawRejected(); if(window.__starsReady) drawStarred();
}
$("#rejToggle").addEventListener("click",()=>{
  const box=$("#rejected"), open=box.hidden;
  box.hidden=!open; $("#rejToggle").setAttribute("aria-expanded",String(open));
  $("#rejToggle").textContent=open?"Hide rejected listings":"Show rejected listings";
});
$("#rejList").addEventListener("click",async e=>{
  const b=e.target.closest("[data-restore]"); if(!b) return;
  const k=b.dataset.restore; const d=REMOVED.get(k)||{};
  unhideKey(k);
  if(db){ try{ await db.doc("removed/"+k).delete(); }catch(err){} }
  try{ localStorage.setItem(LSR,JSON.stringify(lsRemoved().filter(x=>x.key!==k))); }catch(err){}
  status.textContent=(d.street||streetOf(k))+" restored.";
});
lsRemoved().forEach(d=>hideKey(d.key,d));
// reject: tap × three times; the count resets after 6 seconds without a tap
const TAPS=new Map();
async function reject(k,street){
  const d={key:k,street,removed:new Date().toISOString()};
  hideKey(k,d);
  let saved=false;
  if(db){ try{ await db.doc("removed/"+k).set(d); saved=true; }catch(err){} }
  if(!saved){ try{ const a=lsRemoved(); a.push(d); localStorage.setItem(LSR,JSON.stringify(a)); saved=true; }catch(err){} }
  status.textContent=street+" rejected. Restore it from Rejected listings at the bottom."+(saved?"":" It couldn’t be saved, so it will come back next time.");
}
function disarm(b){ b.classList.remove("armed"); b.textContent="×"; b.setAttribute("aria-label","Reject "+b.dataset.street+": tap 3 times"); }
$("#list").addEventListener("click",e=>{
  const b=e.target.closest(".x"); if(!b) return;
  const li=b.closest("li"); const k=li.dataset.key; const street=addrText(li.querySelector(".addr"));
  b.dataset.street=street;
  const t=TAPS.get(k)||{n:0}; clearTimeout(t.timer); t.n++;
  if(t.n>=3){ TAPS.delete(k); disarm(b); reject(k,street); return; }
  t.timer=setTimeout(()=>{TAPS.delete(k);disarm(b);},6000); TAPS.set(k,t);
  b.classList.add("armed"); b.textContent="× "+t.n+"/3";
  b.setAttribute("aria-label","Reject "+street+": tap "+(3-t.n)+" more time"+(3-t.n>1?"s":""));
  status.textContent="Tap × "+(3-t.n)+" more time"+(3-t.n>1?"s":"")+" to reject "+street+".";
});

// stars: 0–3 per listing, 3 stars puts it on the Starred list
const STARS=new Map(); const LSS="listing-check-stars";
window.__cfStars=()=>STARS;
function lsStars(){try{return JSON.parse(localStorage.getItem(LSS)||"{}")}catch(e){return {}}}
function paintStars(k){
  const n=STARS.get(k)||0;
  document.querySelectorAll('.panel[data-key="'+k+'"] .star').forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.n<=n)));
  document.querySelectorAll('.nb li[data-key="'+k+'"] .addr').forEach(el=>{
    let s=el.querySelector(".sind"); if(!n){ if(s) s.remove(); return; }
    if(!s){ s=document.createElement("span"); s.className="sind"; s.setAttribute("aria-label",n+" stars"); el.append(s); }
    s.textContent="★".repeat(n);
  });
}
function drawStarred(){
  const ul=$("#starList"); ul.textContent="";
  for(const [k,n] of STARS){
    if(n!==3||REMOVED.has(k)) continue;
    const src=document.querySelector('.nb li[data-key="'+k+'"] a'); if(!src) continue;
    const li=document.createElement("li"); li.dataset.star=k; li.append(src.cloneNode(true)); ul.append(li);
  }
  $("#starred").hidden=!ul.children.length;
  if(window.__cfRender) window.__cfRender();
}
function setStars(k,n){ if(n) STARS.set(k,n); else STARS.delete(k); paintStars(k); drawStarred(); if(FILTER==="starred"||FILTER==="advance") applyFilter(); if(window.__tableRefresh) window.__tableRefresh(); if(window.__refreshFin) window.__refreshFin(); }
window.__starsReady=true;
Object.entries(lsStars()).forEach(([k,n])=>setStars(k,n));
document.addEventListener("click",async e=>{
  const b=e.target.closest(".star"); if(!b) return;
  const p=b.closest(".panel"); const k=p.dataset.key; let n=+b.dataset.n;
  if((STARS.get(k)||0)===n) n=0;
  setStars(k,n);
  const street=p.querySelector("h2").textContent;
  status.textContent=n===3?street+" added to Starred.":n?street+" rated "+n+" of 3.":street+" rating cleared.";
  let saved=false;
  if(db){ try{ await db.doc("stars/"+k).set({key:k,street,stars:n,at:new Date().toISOString()}); saved=true; }catch(err){} }
  if(!saved){ try{ const o=lsStars(); if(n) o[k]=n; else delete o[k]; localStorage.setItem(LSS,JSON.stringify(o)); }catch(err){} }
});

// group vote: three anonymous votes per listing; 2 of 3 Yes advances to financing.
// Each tap fills the next open slot. This browser remembers its own taps so it can undo them.
const LSV="listing-check-votes", LSMY="listing-check-myvotes";
const VOTES=new Map(); // key -> [v0,v1,v2] with "yes"/"no"/undefined
function yesCount(k){ return (VOTES.get(k)||[]).filter(v=>v==="yes").length; }
window.__cfYes=()=>new Map(STARS); // stars are the vote: each star is one yes
window.__votes=k=>VOTES.get(k)||[];
function lsVotes(){try{return JSON.parse(localStorage.getItem(LSV)||"{}")}catch(e){return {}}}
function myVotes(){try{return JSON.parse(localStorage.getItem(LSMY)||"{}")}catch(e){return {}}}
function saveMy(o){ try{ localStorage.setItem(LSMY,JSON.stringify(o)); }catch(e){} }
function voteBox(k){
  const a=VOTES.get(k)||[], y=yesCount(k), cast=[0,1,2].filter(i=>a[i]).length, mine=(myVotes()[k]||[]).filter(i=>a[i]).length;
  const slot=i=>a[i]==="yes"?'<span class="vs yes">Yes</span>':a[i]==="no"?'<span class="vs no">No</span>':'<span class="vs open">Open</span>';
  const res=y>=2?'<span class="adv">Advances to financing</span>':cast===3?'<span class="noadv">Doesn’t advance</span>':`${3-cast} vote${3-cast>1?"s":""} left`;
  return `<p class="vlbl">Group vote: <b>${y} of 3 Yes</b> · ${res}</p><div class="vrow"><span class="vslots" aria-label="Votes cast">${[0,1,2].map(slot).join("")}</span>${cast<3?'<button type="button" class="vbtn" data-v="yes">Vote Yes</button><button type="button" class="vbtn" data-v="no">Vote No</button>':""}${mine?'<button type="button" class="vbtn undo" data-v="undo">Undo my vote</button>':""}</div>`;
}
function paintVotes(k){ return; // v8.10: stars are the vote

  document.querySelectorAll('.panel[data-key="'+k+'"]').forEach(p=>{ let v=p.querySelector(".vote"); if(!v){ v=document.createElement("div"); v.className="vote"; const st=p.querySelector(".stars"); (st?st:p.querySelector("h2")).after(v); } v.innerHTML=voteBox(k); });
  const y=yesCount(k), cast=(VOTES.get(k)||[]).filter(Boolean).length;
  document.querySelectorAll('.nb li[data-key="'+k+'"]').forEach(li=>{ li.dataset.yes=y; li.dataset.cast=cast; });
}
function paintAllVotes(){ document.querySelectorAll(".panel[data-key]").forEach(p=>paintVotes(p.dataset.key)); }
function setVote(k,i,v){ const a=(VOTES.get(k)||[]).slice(); a[i]=v||undefined; if(a.some(Boolean)) VOTES.set(k,a); else VOTES.delete(k); paintVotes(k); if(FILTER==="advance") applyFilter(); if(window.__cfRender) window.__cfRender(); }
Object.entries(lsVotes()).forEach(([k,a])=>{ (a||[]).forEach((v,i)=>{ if(v) setVote(k,i,v); }); });
paintAllVotes();
async function saveVote(k,i,v){
  let saved=false; const id=k+"--v"+i;
  if(db){ try{ if(v) await db.doc("votes/"+id).set({key:id,listing:k,voter:i,vote:v,at:new Date().toISOString()}); else await db.doc("votes/"+id).delete(); saved=true; }catch(err){} }
  if(!saved){ try{ const o=lsVotes(); const a=o[k]||[]; a[i]=v||null; o[k]=a; localStorage.setItem(LSV,JSON.stringify(o)); }catch(err){} }
}
document.addEventListener("click",async e=>{
  const b=e.target.closest(".vbtn"); if(!b) return;
  const p=b.closest(".panel"), k=p.dataset.key, street=p.querySelector("h2").textContent, a=VOTES.get(k)||[], my=myVotes();
  if(b.dataset.v==="undo"){
    const mine=(my[k]||[]).filter(i=>a[i]); const i=mine.pop(); if(i==null) return;
    my[k]=mine; saveMy(my); setVote(k,i,null); status.textContent=`Your vote on ${street} was removed. ${yesCount(k)} of 3 Yes.`; await saveVote(k,i,null); return;
  }
  const i=[0,1,2].find(n=>!a[n]); if(i==null){ status.textContent="All 3 votes are in."; return; }
  setVote(k,i,b.dataset.v); (my[k]=my[k]||[]).push(i); saveMy(my); paintVotes(k);
  status.textContent=`Voted ${b.dataset.v==="yes"?"Yes":"No"} on ${street}. ${yesCount(k)} of 3 Yes.`;
  await saveVote(k,i,b.dataset.v);
});

// open houses: each listing sits under its next open house that hasn't ended,
// grouped neighborhood > day > time, earliest first, from the moment the page is viewed.
const TZ="America/Los_Angeles";
const laDay=ms=>new Date(ms).toLocaleDateString("en-US",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"});
function mkSlot(label){ const d=document.createElement("div"); d.className="slot"; const p=document.createElement("p"); p.className="slotlbl"; p.textContent=label; d.append(p,document.createElement("ul")); return d; }
function nextOH(li,now){ let a=[]; try{ a=JSON.parse(li.dataset.ohs||"[]"); }catch(e){} return a.filter(o=>o[1]>now).sort((x,y)=>x[0]-y[0]||x[1]-y[1])[0]||null; }
function regroup(){
  const now=Date.now(), today=laDay(now), tmrw=laDay(now+864e5);
  document.querySelectorAll("#list .nb").forEach(nb=>{
    const items=[...nb.querySelectorAll("li[data-key]")].map((li,i)=>({li,i,o:nextOH(li,now)}));
    nb.querySelectorAll(".day,.slot").forEach(x=>x.remove());
    items.sort((a,b)=>(a.o?a.o[0]:Infinity)-(b.o?b.o[0]:Infinity)||(a.o&&b.o?a.o[1]-b.o[1]:0)||a.i-b.i);
    let day=null,dk=null,slot=null,sk=null;
    for(const it of items){
      if(!it.o){
        if(sk!=="none"){ slot=mkSlot("No upcoming open house"); slot.classList.add("nooh"); nb.append(slot); sk="none"; }
        slot.querySelector("ul").append(it.li); continue;
      }
      const k=laDay(it.o[0]);
      if(k!==dk){
        day=document.createElement("div"); day.className="day";
        const p=document.createElement("p"); p.className="daylbl";
        p.textContent="Open house "+it.o[2]+(k===today?" (today)":k===tmrw?" (tomorrow)":"");
        day.append(p); nb.append(day); dk=k; sk=null;
      }
      const s=it.o[0]+"-"+it.o[1];
      if(s!==sk){ slot=mkSlot(it.o[3]+(it.o[0]<=now?" · happening now":"")); day.append(slot); sk=s; }
      slot.querySelector("ul").append(it.li);
    }
  });
  tidyGroups();
}

// quick filters
function applyFilter(){
  document.querySelectorAll(".nb li[data-key]").forEach(li=>{
    let ok=true;
    if(VIEW==="oh") ok=!!nextOH(li,Date.now());
    else if(FILTER==="fit") ok=li.dataset.v==="pass";
    else if(FILTER==="exit") ok=li.dataset.ev==="pass";
    else if(FILTER==="fixer") ok=li.dataset.fx==="1";
    else if(FILTER==="starred") ok=(STARS.get(li.dataset.key)||0)===3;
    else if(FILTER==="advance") ok=(STARS.get(li.dataset.key)||0)>=2;
    li.classList.toggle("ff",!ok);
  });
  tidyGroups();
}
function setView(v){ VIEW=v; document.querySelectorAll(".view").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===v))); document.querySelector(".chips").hidden=v==="oh"; applyFilter(); }
document.querySelector(".views").addEventListener("click",e=>{ const b=e.target.closest(".view"); if(b) setView(b.dataset.v); });
document.querySelector(".chips").addEventListener("click",e=>{
  const c=e.target.closest(".chip"); if(!c) return;
  FILTER=c.dataset.f;
  document.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",String(x===c)));
  applyFilter();
});
var regroupReady=true; regroup();
setInterval(()=>{ regroup(); if(VIEW==="oh") applyFilter(); },60000);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden){ regroup(); if(VIEW==="oh") applyFilter(); } });

// storage: shared db if available, else this browser
let db=null; const LS="listing-check-added";
function lsAll(){try{return JSON.parse(localStorage.getItem(LS)||"[]")}catch(e){return []}}
function lsAdd(d){try{const a=lsAll();a.push(d);localStorage.setItem(LS,JSON.stringify(a));return true}catch(e){return false}}
lsAll().forEach(render); show();
// Google Sheet backend (Apps Script web app). Filled in by build.py from env vars.
const SHEET_URL=%SHEET_URL%, SHEET_TOKEN=%SHEET_TOKEN%;
function sheetDb(url,token){
  const subs={}, last={};
  const ch=(type,d)=>({type,doc:{data:()=>d}});
  let rev=null;
  function apply(j){
    Object.keys(subs).forEach(c=>{
      const prev=last[c]||{}, cur={}; (j[c]||[]).forEach(d=>{ if(d&&d.key) cur[d.key]=d; });
      const changes=[];
      for(const k in cur) if(JSON.stringify(cur[k])!==JSON.stringify(prev[k])) changes.push(ch(prev[k]?"modified":"added",cur[k]));
      for(const k in prev) if(!cur[k]) changes.push(ch("removed",prev[k]));
      last[c]=cur;
      if(changes.length) subs[c].forEach(cb=>{ try{ cb({docChanges:()=>changes}); }catch(e){} });
    });
  }
  // Cheap check first: the script returns only a revision number that bumps on every write.
  // Returns true when something changed. An older script without rev returns everything; that still works.
  async function pull(force){
    const q=url+"?t="+encodeURIComponent(token);
    if(!force&&rev!=null){
      const j=await (await fetch(q+"&rev=1")).json();
      if(!j.ok) throw new Error(j.error||"read failed");
      if(j.rev==null){ apply(j); return true; }
      if(j.rev===rev) return false;
    }
    const j=await (await fetch(q)).json();
    if(!j.ok) throw new Error(j.error||"read failed");
    const changed=rev==null||j.rev==null||j.rev!==rev;
    rev=j.rev==null?0:j.rev; apply(j); return changed;
  }
  async function post(b){
    const r=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({token},b))});
    const j=await r.json(); if(!j.ok) throw new Error(j.error||"save failed");
    if(api.nudge) api.nudge();
  }
  const api={
    doc(path){ const [c,k]=path.split("/"); return {
      set:d=>post({op:"set",coll:c,key:k,doc:d}).then(()=>{ (last[c]=last[c]||{})[k]=Object.assign({},d,{key:k}); }),
      delete:()=>post({op:"delete",coll:c,key:k}).then(()=>{ if(last[c]) delete last[c][k]; })
    }; },
    collection(c){ return {onSnapshot(cb){ (subs[c]=subs[c]||[]).push(cb); }}; },
    // Poll only while the tab is visible: 30 s after a change, doubling to 5 min when nothing changes.
    // Coming back to the tab checks right away.
    start(){
      const MIN=30000, MAX=300000; let wait=MIN, t=null, busy=false;
      const plan=()=>{ clearTimeout(t); if(!document.hidden) t=setTimeout(tick,wait); };
      async function tick(force){ if(busy) return; busy=true; try{ const ch=await pull(force); wait=ch?MIN:Math.min(MAX,wait*2); }catch(e){ wait=Math.min(MAX,wait*2); } busy=false; plan(); }
      api.nudge=()=>{ wait=MIN; plan(); };
      const wake=()=>{ if(!document.hidden){ wait=MIN; tick(); } };
      document.addEventListener("visibilitychange",()=>{ if(document.hidden) clearTimeout(t); else wake(); });
      window.addEventListener("focus",wake);
      tick(true);
    }
  };
  return api;
}
(async()=>{
  try{ db=await window.claude?.use("db"); }catch(e){ db=null; }
  if(!db && SHEET_URL) db=sheetDb(SHEET_URL,SHEET_TOKEN);
  if(!db) return;
  db.collection("stars").onSnapshot(snap=>{
    snap.docChanges().forEach(c=>{ const d=c.doc.data(); if(!d||!d.key) return; setStars(d.key,c.type==="removed"?0:(+d.stars||0)); });
  },()=>{});
  db.collection("votes").onSnapshot(snap=>{
    snap.docChanges().forEach(c=>{ const d=c.doc.data(); if(!d||!d.listing) return; setVote(d.listing,+d.voter,c.type==="removed"?null:d.vote); });
  },()=>{});
  db.collection("removed").onSnapshot(snap=>{
    snap.docChanges().forEach(c=>{ const d=c.doc.data(); if(!d||!d.key) return; if(c.type==="removed") unhideKey(d.key); else hideKey(d.key,d); });
  },()=>{});
  db.collection("added").onSnapshot(snap=>{
    snap.docChanges().forEach(c=>{ if(c.type!=="removed"){ const d=c.doc.data(); if(d) render(d);} });
    show();
  },()=>{});
  if(db.start) db.start();
})();

// repeat entries: scroll to the row in the list and fill it yellow
const LSE="listing-check-entered";
const entered=new Set((()=>{try{return JSON.parse(localStorage.getItem(LSE)||"[]")}catch(e){return []}})());
function saveEntered(){ try{ localStorage.setItem(LSE,JSON.stringify([...entered])); }catch(e){} }
function markDup(k){
  const li=document.querySelector('#list li[data-key="'+k+'"]');
  if(!li){ status.textContent="You entered this before."; return; }
  if(li.classList.contains("ff")){ FILTER="all"; document.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.f==="all"))); setView("all"); }
  document.querySelectorAll("#list li.dup").forEach(x=>x.classList.remove("dup"));
  li.classList.add("dup"); buildTable();
  const tr=document.querySelector('#ltable tr[data-key="'+k+'"]');
  status.textContent="You entered this before. It’s highlighted in yellow in the list.";
}
$("#checkForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const raw=$("#q").value;
  if(!raw.trim()){status.textContent="Enter an address or a listing URL.";return;}
  const p=parse(raw);
  if(!p){status.textContent="Couldn’t find a street address. Try a number and street, like 4520 Kingswell Ave 90027.";return;}
  if(REMOVED.has(p.key)){status.textContent="You rejected this listing. Restore it from Rejected listings at the bottom.";return;}
  const known=SCAN[p.key]||(document.getElementById("added-"+p.key)?"added-"+p.key:null);
  if(known){
    if(entered.has(p.key)||!SCAN[p.key]){ markDup(p.key); $("#q").value=""; return; }
    entered.add(p.key); saveEntered();
    status.textContent="Already in the weekly report."; go(known); return;
  }
  entered.add(p.key); saveEntered();
  const n=neighborhood(p.text);
  const d={key:p.key,street:p.street,nbhd:n.name,why:n.why,input:raw.trim().slice(0,500),added:new Date().toISOString()};
  const id=render(d);
  let saved=false;
  if(db){ try{ await db.doc("added/"+p.key).set(d); saved=true; }catch(err){ saved=false; } }
  if(!saved) saved=lsAdd(d);
  status.textContent=`New address, added to ${n.name}.`+(saved?"":" It couldn’t be saved, so it will be gone after you leave this page.");
  $("#q").value="";
  go(id);
});

// ---- listings table: one row per listing, sortable; built from the list items, which hold the state
const SORT={col:"nbhd",dir:1};
const VRANK={pass:0,check:1,fail:2}, VLBL={pass:"Fit",check:"Needs check",fail:"Not a fit"}, ELBL={pass:"Yes",check:"Needs check",fail:"No"};
function rowData(li){
  const k=li.dataset.key, a=li.querySelector("a"), nb=li.closest(".nb"), o=nextOH(li,Date.now()), best=window.__cfBest?window.__cfBest(k):null;
  return {k,li,href:a?a.getAttribute("href"):"#",addr:addrText(li.querySelector(".addr")),tags:[...li.querySelectorAll(".addr .new")].map(t=>t.textContent),
    nbhd:nb?nb.dataset.nbhd:"",zip:li.dataset.zip||"",price:li.dataset.price?+li.dataset.price:null,v:li.dataset.v,ev:li.dataset.ev,o,
    yes:+(li.dataset.yes||0),cast:+(li.dataset.cast||0),stars:STARS.get(k)||0,best,dup:li.classList.contains("dup"),xb:li.querySelector(".x")};
}
function cmp(a,b){
  const d=SORT.dir, n=(x,y)=>(x==null)-(y==null)||(x==null?0:(x<y?-1:x>y?1:0)*d);
  switch(SORT.col){
    case "addr": return n(a.addr,b.addr);
    case "price": return n(a.price,b.price);
    case "v": return n(VRANK[a.v],VRANK[b.v]);
    case "ev": return n(VRANK[a.ev],VRANK[b.ev]);
    case "oh": return n(a.o?a.o[0]:null,b.o?b.o[0]:null);
    case "stars": return n(a.stars,b.stars);
    case "best": return n(a.best?a.best.delta:null,b.best?b.best.delta:null);
    default: return 0;
  }
}
const money=n=>n==null?"—":(n<0?"(":"")+"$"+(Math.abs(n)>=1e6?(Math.abs(n)/1e6).toFixed(2)+"M":Math.round(Math.abs(n)/1000)+"k")+(n<0?")":"");
// ---- Open houses by day, with a timed route through the Fit homes (buyer decisions Nov 28, 2026:
// route Fit homes only; start at the first open window; start from zip 90039; 20 min at each house).
const ORIGIN=%ORIGIN%; // {lat,lng} center of 90039 from the build, or null
const VISIT=20, BUF=5, ROAD=1.4, KMH=32; // minutes per house; minutes of slack per drive; road-vs-straight-line factor; average city speed (assumptions)
const DAYS={Sun:"Sunday",Mon:"Monday",Tue:"Tuesday",Wed:"Wednesday",Thu:"Thursday",Fri:"Friday",Sat:"Saturday"};
function driveMin(a,b){
  if(!a||!b) return 15;
  const r=Math.PI/180, dLat=(b.lat-a.lat)*r, dLng=(b.lng-a.lng)*r;
  const h=Math.sin(dLat/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLng/2)**2;
  return Math.round(2*6371*Math.asin(Math.sqrt(h))*ROAD/KMH*60)+BUF;
}
// Most houses seen inside their open windows; ties go to the earlier finish. Small n per day, so exact search.
function planDay(stops,now){
  stops=stops.slice().sort((x,y)=>x.s-y.s).slice(0,9);
  if(!stops.length) return null;
  const first=stops[0], t0=Math.max(now,first.s-driveMin(ORIGIN,first.pt)*6e4);
  let best={seq:[],end:Infinity}, nodes=0;
  (function dfs(pos,t,seq,used){
    if(seq.length>best.seq.length||(seq.length===best.seq.length&&t<best.end)) best={seq:seq.slice(),end:t};
    if(++nodes>200000) return;
    stops.forEach((p,i)=>{
      if(used&(1<<i)) return;
      const arr=Math.max(t+driveMin(pos,p.pt)*6e4,p.s);
      if(arr+VISIT*6e4>p.e) return;
      seq.push({p,arr}); dfs(p.pt,arr+VISIT*6e4,seq,used|(1<<i)); seq.pop();
    });
  })(ORIGIN,t0,[],0);
  const inSeq=new Set(best.seq.map(v=>v.p.k));
  return {t0,seq:best.seq,end:best.end,skipped:stops.filter(p=>!inSeq.has(p.k))};
}
// Google Maps directions links: up to 3 stops between start and end so they work on phones; longer days split into parts.
function mapLinks(seq){
  const pts=["90039"].concat(seq.map(v=>v.p.q)), out=[];
  for(let i=0;i<pts.length-1;i+=4){
    const leg=pts.slice(i,i+5); if(leg.length<2) break;
    const u="https://www.google.com/maps/dir/?api=1&travelmode=driving&origin="+encodeURIComponent(leg[0])+"&destination="+encodeURIComponent(leg[leg.length-1])+(leg.length>2?"&waypoints="+leg.slice(1,-1).map(encodeURIComponent).join("%7C"):"");
    out.push(u);
  }
  return out;
}
const hm=ms=>new Date(ms).toLocaleTimeString("en-US",{timeZone:"America/Los_Angeles",hour:"numeric",minute:"2-digit"});
function rowHtml(r,ohTxt,showNb,sel){
  const best=r.best?`<span class="${r.best.delta>=0?"pos":"neg"}" title="${esc(r.best.label)}">${r.best.delta>=0?"+":""}${money(r.best.delta)}</span>`:'<span class="muted" title="Needs rent comps; scans add them">Needs comps</span>';
  const x=r.xb?r.xb.textContent:"×";
  return `<tr data-key="${esc(r.k)}" data-href="${esc(r.href)}" tabindex="0" aria-selected="${!!sel&&sel.key===r.k}"${r.dup?' class="dup"':""}>
<td>${ohTxt}</td><td class="num">${r.price!=null?money(r.price):"—"}</td>
<th scope="row"><a href="${esc(r.href)}">${esc(r.addr)}</a>${r.zip?` <span class="tzip">${esc(r.zip)}</span>`:""}${r.stars?` <span class="tstars${r.stars>=2?" adv":""}" aria-label="${r.stars} of 3 stars">${"★".repeat(r.stars)}</span>`:""}${r.tags.map(t=>` <span class="new${t==="Fixer"?" fx":""}">${esc(t)}</span>`).join("")}${showNb?`<span class="tnb">${esc(r.nbhd)}</span>`:""}</th>
<td><span class="vt ${r.v}">${VLBL[r.v]||"—"}</span></td><td><span class="vt ${r.ev}">${ELBL[r.ev]||"—"}</span></td><td class="num">${best}</td>
<td class="txc"><button type="button" class="tx${x!=="×"?" armed":""}" aria-label="Reject ${esc(r.addr)}: tap 3 times" title="Reject (tap 3 times)">${esc(x)}</button></td></tr>`;
}
function dayTable(R,order,sel){
  const now=Date.now(), days=new Map();
  for(const r of R){
    let a=[]; try{ a=JSON.parse(r.li.dataset.ohs||"[]"); }catch(e){}
    a.filter(o=>o[1]>now).forEach(o=>{ if(!days.has(o[2])) days.set(o[2],{s:o[0],rows:[]}); const d=days.get(o[2]); d.s=Math.min(d.s,o[0]); d.rows.push({r,o}); });
  }
  let html="", n=0;
  [...days.entries()].sort((x,y)=>x[1].s-y[1].s).forEach(([lab,d])=>{
    const wd=DAYS[lab.slice(0,3)]||lab, isToday=laDay(d.s)===laDay(now);
    const stops=d.rows.filter(x=>x.r.v==="pass"&&x.r.li.dataset.lat).map(x=>({k:x.r.k,addr:x.r.addr,s:x.o[0],e:x.o[1],pt:{lat:+x.r.li.dataset.lat,lng:+x.r.li.dataset.lng},q:x.r.li.dataset.q||`${x.r.addr}${x.r.zip?", "+x.r.zip:""}`}));
    const plan=planDay(stops,isToday?now:0);
    const links=plan&&plan.seq.length?mapLinks(plan.seq):[];
    const btns=links.map((u,i)=>`<a class="mapbtn" href="${esc(u)}" target="_blank" rel="noopener">Map${links.length>1?` ${i+1} of ${links.length}`:""}</a>`).join(" ");
    html+=`<tr class="dayh"><th scope="rowgroup" colspan="7"><span>${esc(wd)} open houses <span class="muted">· ${esc(lab.slice(4))}${isToday?" · today":""}</span></span>${btns}</th></tr>`;
    const fitNoGeo=d.rows.filter(x=>x.r.v==="pass"&&!x.r.li.dataset.lat).length;
    let route;
    if(plan&&plan.seq.length){
      route=`Route through ${plan.seq.length} of ${stops.length} Fit home${stops.length>1?"s":""}: leave 90039 ${hm(plan.t0)}, `+plan.seq.map((v,i)=>`${i+1}. ${esc(v.p.addr)} ${hm(v.arr)}`).join(", ")+`, done ${hm(plan.end)}.`;
      if(plan.skipped.length) route+=` Can’t fit: ${plan.skipped.map(p=>`${esc(p.addr)} (open until ${hm(p.e)})`).join(", ")}.`;
    } else route=stops.length?"No Fit home can be reached inside its open window.":"No Fit homes open this day, so no route.";
    if(fitNoGeo) route+=` ${fitNoGeo} Fit home${fitNoGeo>1?"s":""} not mapped yet (no coordinates).`;
    html+=`<tr class="route"><td colspan="7">${route} <span class="muted">Estimate: straight-line distance ×${ROAD} at ${KMH} km/h plus ${BUF} min a drive, ${VISIT} min a house; Maps shows live traffic.</span></td></tr>`;
    let last=null;
    d.rows.sort((x,y)=>order.indexOf(x.r.nbhd)-order.indexOf(y.r.nbhd)||x.o[0]-y.o[0]).forEach(({r,o})=>{
      if(r.nbhd!==last){ html+=`<tr class="grp"><th scope="rowgroup" colspan="7">${esc(r.nbhd)}</th></tr>`; last=r.nbhd; }
      html+=rowHtml(r,esc(o[3]),false,sel); n++;
    });
  });
  return {html,n};
}
function buildTable(){
  const tb=document.querySelector("#ltable tbody"); if(!tb) return;
  const order=[...document.querySelectorAll("#list .nb")].map(n=>n.dataset.nbhd);
  let R=[...document.querySelectorAll("#list li[data-key]")].filter(li=>!li.hidden&&!li.classList.contains("ff")).map(li=>Object.assign(rowData(li),{li}));
  const sel=(document.querySelector(".panel.show")||{}).dataset;
  let html="", n=0;
  if(VIEW==="oh"){ const t=dayTable(R,order,sel); html=t.html; n=t.n; }
  else if(VIEW==="pipe"){
    // Pipeline: stars move a listing from stage to stage. Offer-ready first.
    const ST=[[3,"Offer: 3 stars"],[2,"Shortlist: 2 stars"],[1,"Considering: 1 star"],[0,"Not rated yet"]];
    ST.forEach(([k,lab])=>{
      const rs=R.filter(r=>Math.min(3,r.stars||0)===k).sort((a,b)=>(a.o?a.o[0]:Infinity)-(b.o?b.o[0]:Infinity)||a.addr.localeCompare(b.addr));
      if(!rs.length) return;
      html+=`<tr class="dayh"><th scope="rowgroup" colspan="7"><span>${lab} <span class="muted">· ${rs.length}</span></span></th></tr>`;
      rs.forEach(r=>{ html+=rowHtml(r,r.o?`${esc(r.o[2])}, ${esc(r.o[3])}`:"—",true,sel); n++; });
    });
  }
  else {
    const byNb=SORT.col==="nbhd";
    R.sort((a,b)=>byNb?(order.indexOf(a.nbhd)-order.indexOf(b.nbhd))*SORT.dir||((a.o?a.o[0]:Infinity)-(b.o?b.o[0]:Infinity)):cmp(a,b)||a.addr.localeCompare(b.addr));
    let last=null;
    for(const r of R){
      if(byNb&&r.nbhd!==last){ html+=`<tr class="grp"><th scope="rowgroup" colspan="7">${esc(r.nbhd)}</th></tr>`; last=r.nbhd; }
      html+=rowHtml(r,r.o?`${esc(r.o[2])}, ${esc(r.o[3])}`:"—",!byNb,sel); n++;
    }
  }
  tb.innerHTML=html;
  $("#tcount").textContent=VIEW==="oh"?`${n} open house${n===1?"":"s"}`:`${n} shown`;
  const nm=$("#noMatch"); if(nm) nm.hidden=n>0;
  document.querySelectorAll("#ltable thead th[data-sort]").forEach(th=>th.setAttribute("aria-sort",VIEW!=="oh"&&th.dataset.sort===SORT.col?(SORT.dir>0?"ascending":"descending"):"none"));
}
window.__tableRefresh=buildTable;
document.querySelector("#ltable thead").addEventListener("click",e=>{
  const th=e.target.closest("th[data-sort]"); if(!th) return;
  const c=th.dataset.sort; if(SORT.col===c) SORT.dir*=-1; else { SORT.col=c; SORT.dir=(c==="stars"||c==="best")?-1:1; }
  buildTable();
});
// Listing header sorts by address; a second header click on Listing goes back to grouping by neighborhood
document.querySelector('#ltable thead th[data-sort="addr"]').addEventListener("dblclick",()=>{ SORT.col="nbhd"; SORT.dir=1; buildTable(); });
const tbody=document.querySelector("#ltable tbody");
tbody.addEventListener("click",e=>{
  const tr=e.target.closest("tr[data-key]"); if(!tr) return;
  const xb=e.target.closest(".tx");
  if(xb){ e.preventDefault(); const li=document.querySelector('#list li[data-key="'+tr.dataset.key+'"]'); const b=li&&li.querySelector(".x"); if(b) b.click(); setTimeout(buildTable,0); return; }
  if(e.target.closest("a")) return; // the link sets the hash itself
  nav(tr.dataset.href.slice(1));
});
tbody.addEventListener("keydown",e=>{
  const tr=e.target.closest("tr[data-key]"); if(!tr) return;
  if(e.key==="Enter"||e.key===" "){ e.preventDefault(); nav(tr.dataset.href.slice(1)); }
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); let t=tr; do{ t=e.key==="ArrowDown"?t.nextElementSibling:t.previousElementSibling; }while(t&&!t.dataset.key); if(t) t.focus(); }
});
let tbTimer=null;
new MutationObserver(()=>{ clearTimeout(tbTimer); tbTimer=setTimeout(buildTable,30); }).observe($("#list"),{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","class","data-yes","data-cast"],characterData:true});
buildTable(); show();
})();