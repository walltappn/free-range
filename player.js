async function play(i){const t=S.q[i];if(!t)return;S.i=i;const g=++gen;loaded='';yt?.pauseVideo?.();
  const ready=aud[t.key];if(!ready){au.pause();au.removeAttribute('src')}
  S.recent=[t,...S.recent.filter(x=>x.key!==t.key)].slice(0,60);save();paint();
  const url=ready||await onServer(t);if(g!==gen)return;if(url)return playFile(t,url,g);
  mode='y';let id=vidOf(t);if(!id){toast('Finding the song…');id=await resolve(t);if(g!==gen)return}
  if(!id){if(keyErr){toast('YouTube: '+keyErr);return}if(!S.set.key&&S.q.length<2){needKey(t);return}failed();return}
  try{await loadYT()}catch(e){toast(e.message);return}if(g!==gen)return;
  $('#yt').hidden=false;document.body.classList.add('ytmode');loaded=t.key;
  const last=S.set.auto&&!S.rep&&i===S.q.length-1;ytWant=last?t.key:null;
  last?yt.loadPlaylist({listType:'playlist',list:'RD'+id,index:0}):yt.loadVideoById(id);
  prepare(S.q[i+1]);
  setTimeout(()=>{if(g===gen&&[-1,5].includes(state()))toast('Tap the video to start')},4000);paint()}
async function prepare(t){if(!t)return;if(!await onServer(t))resolve(t).catch(()=>{})}
/* A song on your own server plays as ordinary audio, so it keeps going on the lock screen. */
function playFile(t,url,g){mode='a';loaded=t.key;$('#yt').hidden=true;document.body.classList.remove('ytmode');au.src=url;media();
  au.play().catch(e=>{if(g===gen&&e.name==='NotAllowedError')toast('Tap play to start')});prepare(S.q[S.i+1]);
  if(S.set.auto&&!S.rep&&S.i===S.q.length-1)similar(t).then(l=>{if(g===gen&&l.length){S.q.push(...l);save();prepare(S.q[S.i+1]);paint()}}).catch(()=>{});paint()}
au.addEventListener('ended',()=>{if(mode==='a')ended()});au.addEventListener('playing',()=>{fails=0;paint()});au.addEventListener('pause',()=>paint());
au.addEventListener('error',()=>{const t=cur();if(mode!=='a'||!t||!au.getAttribute('src'))return;aud[t.key]=null;play(S.i)});
function needKey(t){sheet('No video match for “'+t.title+'”',el('p',{},'Paste a YouTube link for it once and it will be remembered, or add a free YouTube search key in Settings.'),
  (()=>{const i=el('input',{placeholder:'YouTube link',label:'YouTube link'});return el('div',{},i,btn('Use link',()=>{const id=ytId(i.value);if(!id)return toast('That is not a YouTube link');S.vid[t.key]=id;save();closeMenu();play(S.i)},'btn p'))})())}
function failed(){const n=++fails;if(n>5||S.i>=S.q.length-1){fails=0;toast('That song could not be played');return}toast('Song unavailable, trying the next');play(S.i+1)}
async function next(){if(S.i<S.q.length-1)return play(S.i+1);if(S.rep===1&&S.q.length)return play(0);
  const t=cur(),g=gen;if(t&&S.set.auto){toast('Finding similar songs…');const l=await similar(t).catch(()=>[]);if(g!==gen)return;if(l.length){S.q.push(...l);return play(S.i+1)}}toast('End of queue')}
function prev(){if(pos()[0]>4){seek(0);return}if(S.i>0)play(S.i-1)}
function ended(){fails=0;if(S.rep===2){seek(0);mode==='a'?au.play():yt.playVideo()}else next()}
function toggle(){const t=cur();if(!t)return;if(loaded!==t.key)return play(S.i);if(mode==='a'){au.paused?au.play().catch(()=>toast('Could not start playback')):au.pause();return}if([-1,5].includes(state()))return play(S.i);playing()?yt.pauseVideo():yt.playVideo()}
/* YouTube's own mix normally supplies similar songs; Deezer's artist radio is the backup. */
async function similar(t){let aid=t.aid;if(!aid)aid=(await dtracks('/search',{q:t.artist.replace(/VEVO$/i,'')+' '+t.title,limit:1}))[0]?.aid;if(!aid)return[];
  const seen=new Set([...S.q,...S.recent].map(x=>x.key));return(await dtracks(`/artist/${aid}/radio`,{limit:25})).filter(x=>!seen.has(x.key))}
const pos=()=>mode==='a'?[au.currentTime||0,isFinite(au.duration)&&au.duration||cur()?.dur||0]:loaded?[yt?.getCurrentTime?.()||0,yt?.getDuration?.()||cur()?.dur||0]:[0,cur()?.dur||0],seek=v=>{mode==='a'?au.currentTime=v:yt?.seekTo?.(v,true)};
const f2=s=>{s=Math.floor(s||0);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
let drag=false;setInterval(()=>{if(!open||drag)return;const[p,d]=pos(),r=$('#sk');if(r){r.max=d||1;r.value=p;$('#t0').textContent=f2(p);$('#t1').textContent=f2(d)}},500);

/* ---- screens ---- */
const img=t=>el('img',{src:t.art,alt:'',loading:'lazy',onerror(){this.onerror=null;this.src=ICON}}),tx=t=>el('span',{class:'tx'},el('b',{},t.title),el('small',{},t.artist));
function row(t,list,i,extra){return el('div',{class:'row'+(cur()?.key===t.key?' on':'')},el('button',{class:'go',onclick:()=>list?start(list,i):start([t],0)},img(t),tx(t)),btn('⋯',()=>options(t,extra),'ic','Options for '+t.title))}
const rows=(l,ex)=>l.map((t,i)=>row(t,l,i,ex)),solo=l=>l.map(t=>row(t));
const closeMenu=()=>{$('#menu').hidden=true},it=(x,f)=>btn(x,()=>{closeMenu();f()},'it');
function sheet(title,...k){const m=$('#menu');m.hidden=false;m.onclick=e=>{if(e.target===m)closeMenu()};m.replaceChildren(el('div',{},el('div',{class:'hd'},el('b',{},title),btn('✕',closeMenu,'ic','Close')),...k))}
