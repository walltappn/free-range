'use strict';const ICON=document.querySelector('link[rel=icon]').href;
const $=s=>document.querySelector(s);
function el(t,p={},...k){const n=document.createElement(t);for(const[a,v]of Object.entries(p)){if(a==='class')n.className=v;else if(a==='label')n.setAttribute('aria-label',v);else n[a]=v}n.append(...k.filter(x=>x!=null&&x!==false));return n}
const btn=(txt,fn,c='btn',label)=>el('button',{class:c,onclick:fn,...(label?{label}:{})},txt);
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---- saved library ---- */
let S={likes:[],lists:[],recent:[],set:{auto:true,key:''},q:[],i:-1,rep:0,vid:{}};
try{const d=JSON.parse(localStorage.fr2||'{}');S={...S,...d,set:{...S.set,...d.set}}}catch{}
let savedOK=true;
function save(){try{localStorage.fr2=JSON.stringify(S);savedOK=true}catch{if(savedOK)toast('Phone storage is full; changes were not saved');savedOK=false}}
navigator.storage?.persist?.();
const has=(l,t)=>l.some(x=>x.key===t.key),cur=()=>S.q[S.i];

/* ---- Deezer's public catalog: search, charts and playlists (names and artwork only) ---- */
let jn=0;
function dz(path,q={}){return new Promise((ok,no)=>{const cb='dz'+(++jn),s=el('script'),end=()=>{clearTimeout(h);window[cb]=()=>{};s.remove()},h=setTimeout(()=>{end();no(Error('Catalog timed out'))},12000);
  window[cb]=d=>{end();d.error?no(Error(d.error.message||'Catalog error')):ok(d)};s.onerror=()=>{end();no(Error('Catalog unavailable'))};
  s.src='https://api.deezer.com'+path+'?'+new URLSearchParams({...q,output:'jsonp',callback:cb});document.head.append(s)})}
const fromD=x=>({key:'d:'+x.id,src:'d',id:String(x.id),title:x.title,artist:x.artist?.name||'',aid:x.artist?.id,art:x.album?.cover_big||x.album?.cover_medium||ICON,dur:x.duration||0});
const dtracks=async(p,q)=>((await dz(p,q)).data||[]).map(fromD);
/* ---- match a catalog song to its YouTube video ---- */
const norm=s=>(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const bare=s=>norm(s.replace(/\s*[([].*$/,'').replace(/\s(feat|ft)\.? .*$/i,''))||norm(s);
async function getj(u){const c=new AbortController(),h=setTimeout(()=>c.abort(),7000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(h)}}
async function checked(id,t){try{const d=await getj('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id));return norm(d.title).includes(bare(t.title))?id:null}catch{return null}}
async function viaAudioDB(t){const d=await getj('https://www.theaudiodb.com/api/v1/json/123/searchtrack.php?'+new URLSearchParams({s:t.artist,t:t.title.replace(/\s*[([].*$/,'')})),id=ytId(d.track?.[0]?.strMusicVid||'');return id?checked(id,t):null}
async function viaWikidata(t){const W='https://www.wikidata.org/w/api.php?',b={format:'json',origin:'*'};
  const f=await getj(W+new URLSearchParams({...b,action:'query',list:'search',srlimit:5,srsearch:`${bare(t.title)} ${norm(t.artist)} haswbstatement:P1651`})),ids=(f.query?.search||[]).map(x=>x.title);if(!ids.length)return null;
  const e=await getj(W+new URLSearchParams({...b,action:'wbgetentities',ids:ids.join('|'),props:'claims|labels|descriptions',languages:'en'}));
  for(const i of ids){const x=e.entities?.[i];if(!x||norm(x.labels?.en?.value)!==bare(t.title)||!norm(x.descriptions?.en?.value).includes(norm(t.artist)))continue;for(const c of x.claims?.P1651||[]){const id=c.mainsnak?.datavalue?.value;if(id&&await checked(id,t))return id}}return null}
const pending={},missed=new Set();let keyErr='';
