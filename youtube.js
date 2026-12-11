function resolve(t){if(t.src==='y')return Promise.resolve(t.id);if(S.vid[t.key])return Promise.resolve(S.vid[t.key]);if(missed.has(t.key))return Promise.resolve(null);
  return pending[t.key]||=(async()=>{const[a,w]=await Promise.all([viaAudioDB(t).catch(()=>null),viaWikidata(t).catch(()=>null)]);let id=a||w;
    if(!id&&S.set.key)try{keyErr='';const r=await ytSearch(t.artist+' '+t.title),m=r.find(x=>norm(x.title).includes(bare(t.title)))||r[0];id=m?.id}catch(e){keyErr=e.message}
    if(id){S.vid[t.key]=id;save()}else if(!keyErr)missed.add(t.key);return id||null})().finally(()=>delete pending[t.key])}

/* ---- YouTube's official player ---- */
let yt,ytReady,ytWant;const vidOf=t=>t.src==='y'?t.id:S.vid[t.key];
const fromY=(id,title,artist)=>({key:'y:'+id,src:'y',id,title:title||'YouTube song',artist:artist||'YouTube',art:`https://i.ytimg.com/vi/${id}/hqdefault.jpg`,dur:0});
function loadYT(){return ytReady||(ytReady=new Promise((ok,no)=>{
  window.onYouTubeIframeAPIReady=()=>{yt=new YT.Player('ytp',{width:'100%',height:'100%',playerVars:{playsinline:1,origin:location.origin},events:{onReady:()=>ok(yt),onStateChange:ytState,onError:()=>{const t=cur();if(t&&mode==='y'){delete S.vid[t.key];failed()}}}})};
  const s=el('script',{src:'https://www.youtube.com/iframe_api'});s.onerror=()=>{ytReady=null;no(Error('YouTube did not load'))};document.head.append(s)}))}
const ytId=s=>/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{11})/.exec(s)?.[1];
async function ytMeta(id){try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id));if(r.ok){const d=await r.json();const c=tidy(d.title,d.author_name);return cover(fromY(id,c.title,c.artist))}}catch{}return fromY(id)}
async function ytSearch(q){const id=ytId(q);if(id)return[await ytMeta(id)];if(!S.set.key)return[];
  const r=await fetch('https://www.googleapis.com/youtube/v3/search?'+new URLSearchParams({part:'snippet',type:'video',videoCategoryId:10,videoEmbeddable:true,maxResults:20,q,key:S.set.key})),d=await r.json();
  if(!r.ok)throw Error(d.error?.message||'YouTube search failed');
  const x=s=>new DOMParser().parseFromString(s,'text/html').documentElement.textContent;
  return d.items.map(i=>fromY(i.id.videoId,x(i.snippet.title),x(i.snippet.channelTitle).replace(/ - Topic$/,'')))}
function ytState(e){const t=cur();if(!t||mode!=='y'||loaded!==t.key)return;if(e.data===0){ended();return}
  if(e.data===1){fails=0;const v=yt.getVideoData();
    if(v?.video_id&&v.video_id!==vidOf(t)){const j=S.q.findIndex(x=>vidOf(x)===v.video_id);if(j>=0){S.i=j;loaded=S.q[j].key;save()}}
    if(ytWant===t.key){ytWant=null;let n=0;const iv=setInterval(()=>{const l=yt.getPlaylist?.()||[];if(l.length>1||++n>8){clearInterval(iv);if(cur()?.key===t.key&&l.length>1){
      const add=l.filter(id=>!S.q.some(x=>vidOf(x)===id)).slice(0,20).map(id=>fromY(id));S.q.push(...add);save();paint();
      add.forEach(async a=>{const m=await ytMeta(a.id);Object.assign(a,{title:m.title,artist:m.artist,art:m.art,aid:m.aid});save();if(open)now();if(cur()===a)paint()})}}},500)}}
  paint()}

/* ---- player ---- */
let gen=0,fails=0,open=false,shown='',loaded='',mode='y';const au=$('#au');
const state=()=>yt?.getPlayerState?.(),playing=()=>mode==='a'?!au.paused:[1,3].includes(state());
function start(list,i){S.q=list.slice();play(i)}
