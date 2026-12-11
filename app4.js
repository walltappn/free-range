function options(t,extra){sheet(t.title,it('Play next',()=>{if(S.i<0)return start([t],0);S.q.splice(S.i+1,0,t);save();toast('Playing next')}),it('Add to queue',()=>{if(S.i<0)return start([t],0);S.q.push(t);save();toast('Added to queue')}),it(has(S.likes,t)?'Remove from liked songs':'Like',()=>like(t)),it('Add to playlist',()=>addTo(t)),it('Play with similar songs',()=>start([t],0)),...(extra?[it(extra.label,()=>extra.run(t))]:[]))}
function like(t){if(has(S.likes,t))S.likes=S.likes.filter(x=>x.key!==t.key);else S.likes.unshift(t);save();paint();if(tab==='Library')render()}
function ask(title,hint,ok,multi){const i=el(multi?'textarea':'input',{placeholder:hint,rows:8,label:title});sheet(title,i,btn('Save',()=>{const v=i.value.trim();if(v){closeMenu();ok(v)}},'btn p'));i.focus()}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function newList(tr=[]){ask('New playlist','Playlist name',n=>{S.lists.unshift({id:uid(),name:n,tracks:tr});save();toast('Playlist created');if(tab==='Library')render()})}
function addTo(t){sheet('Add to playlist',btn('＋ New playlist',()=>newList([t]),'it'),...S.lists.map(l=>it(l.name,()=>{if(!has(l.tracks,t))l.tracks.push(t);save();toast('Added to '+l.name)})))}
let tab='Home',page=null,rg=0,query='';
function navbar(){$('#nav').replaceChildren(...['Home','Search','Library','Settings'].map(n=>btn(n,()=>{tab=n;page=null;render();scrollTo(0,0)},tab===n?'on':'')))}
function render(){navbar();const v=$('#view'),g=++rg;v.replaceChildren();page?page(v,g):({Home,Search,Library,Settings})[tab](v,g)}
async function Home(v,g){v.append(el('h1',{},'Free Range'));if(S.recent.length)v.append(el('h2',{},'Jump back in'),...solo(S.recent.slice(0,5)));
  const h=el('p',{},'Loading…');v.append(el('h2',{},'Top songs'),h);
  try{const l=await dtracks('/chart/0/tracks',{limit:50});if(g===rg)h.replaceWith(...solo(l))}catch{if(g===rg)h.replaceWith(el('p',{},'Could not reach the music catalog.'),btn('Try again',render))}}
function Search(v){const i=el('input',{type:'search',placeholder:'Songs, artists, or a YouTube link',value:query,enterKeyHint:'search',autocomplete:'off',label:'Search'}),o=el('div');let tm,n=0;
  async function go(){const q=query=i.value.trim(),g=++n;if(!q){o.replaceChildren();return}o.replaceChildren(el('p',{},'Searching…'));
    if(ytId(q)){const m=await ytMeta(ytId(q));if(g===n)o.replaceChildren(...solo([m]));return}
    const[a,p]=await Promise.allSettled([dtracks('/search',{q,limit:40}),dz('/search/playlist',{q,limit:6})]);if(g!==n)return;o.replaceChildren();
    if(a.status==='rejected')o.append(el('p',{},'Search failed. Check your connection.'));else o.append(...(a.value.length?solo(a.value):[el('p',{},'No songs found.')]));
    if(p.value?.data?.length)o.append(el('h2',{},'Playlists'),...p.value.data.map(l=>btn(el('span',{class:'tx'},el('b',{},l.title),el('small',{},(l.nb_tracks||0)+' songs')),()=>{page=remote(l.id,l.title);render();scrollTo(0,0)},'row')))}
  i.oninput=()=>{clearTimeout(tm);tm=setTimeout(go,600)};i.onkeydown=e=>{if(e.key==='Enter'){clearTimeout(tm);go();i.blur()}};
  v.append(el('h1',{},'Search'),i,o);if(query)go()}
const back=()=>btn('‹ Back',()=>{page=null;render()});
function remote(id,name){return async(v,g)=>{v.append(back(),el('h1',{},name),el('p',{},'Loading…'));
  try{const t=await dtracks(`/playlist/${id}/tracks`,{limit:200});if(g!==rg)return;v.lastChild.remove();v.append(btn('Play',()=>t.length&&start(t,0),'btn p'),btn('Save playlist',()=>{S.lists.unshift({id:uid(),name,tracks:t.slice()});save();toast('Saved to Library')}),...rows(t))}
  catch{if(g===rg)v.lastChild.textContent='Could not load this playlist.'}}}
function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
