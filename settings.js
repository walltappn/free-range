function listPage(name,get,remove,extra){return v=>{const l=get();v.append(back(),el('h1',{},name),btn('Play',()=>l.length&&start(l,0),'btn p'),btn('Shuffle',()=>l.length&&start(shuffled(l),0)),...(extra?[extra()]:[]),...(l.length?rows(l,{label:'Remove from here',run:t=>{remove(t);save();render()}}):[el('p',{},'Nothing here yet. Use ⋯ on any song to add it.')]))}}
function Library(v){const line=(n,c,f)=>btn(el('span',{class:'tx'},el('b',{},n),el('small',{},c+(c===1?' song':' songs'))),()=>{page=f;render();scrollTo(0,0)},'row');
  v.append(el('h1',{},'Library'),btn('＋ New playlist',()=>newList(),'btn p'),btn('Import playlist',importList),
    line('Liked songs',S.likes.length,listPage('Liked songs',()=>S.likes,t=>{S.likes=S.likes.filter(x=>x.key!==t.key)})),
    ...S.lists.map(l=>line(l.name,l.tracks.length,listPage(l.name,()=>l.tracks,t=>{l.tracks=l.tracks.filter(x=>x.key!==t.key)},()=>btn('Delete',()=>sheet('Delete “'+l.name+'”?',it('Delete playlist',()=>{S.lists=S.lists.filter(x=>x!==l);save();page=null;render()}))))))) }
function importList(){ask('Import playlist','Paste a Deezer playlist link, or one song per line: Artist - Title',async txt=>{const dl=/deezer\.com\/(?:\w+\/)?playlist\/(\d+)/.exec(txt)?.[1];
  if(dl){page=remote(dl,'Deezer playlist');render();return}
  const lines=txt.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,200),out=[],miss=[];toast('Matching '+lines.length+' songs…');
  for(const x of lines){try{const[ar,...ti]=x.split(/\s+[-–—]\s+/),b=bare(ti.join(' ')||ar),m=(await dtracks('/search',{q:x.replace(/\s+[-–—]\s+/g,' '),limit:8})).find(t=>bare(t.title)===b&&(!ti.length||norm(ar).includes(norm(t.artist))));
    if(!m)miss.push(x);else if(!has(out,m))out.push(m)}catch{miss.push(x)}await new Promise(r=>setTimeout(r,120))}
  if(out.length){S.lists.unshift({id:uid(),name:'Imported playlist',tracks:out});save()}if(tab==='Library')render();
  sheet(`Imported ${out.length} of ${lines.length}`,...(miss.length?[el('p',{},'No match: '+miss.join(', '))]:[]))},true)}
const badTrack=t=>!t||!['d','y'].includes(t.src)||!['id','key','title','artist','art'].every(k=>typeof t[k]==='string');
function Settings(v){const sw=(n,k,f)=>el('label',{class:'sw'},el('span',{},n),el('input',{type:'checkbox',checked:S.set[k],onchange(){S.set[k]=this.checked;save();f?.()}}));
  const key=el('input',{type:'password',placeholder:'YouTube Data API key (optional)',value:S.set.key,autocomplete:'off',label:'YouTube Data API key',onchange(){S.set.key=this.value.trim();missed.clear();save();toast('Saved on this phone')}});
  v.append(el('h1',{},'Settings'),sw('Keep playing similar songs','auto'),el('h2',{},'Find any song'),
    el('p',{},'Well-known songs are matched automatically. A free YouTube search key finds the rest, up to 100 new songs a day. The key stays on this phone.'),key,
    el('h2',{},'Your music servers'),el('p',{},'Songs on your Jellyfin, Plex or Subsonic server play first, with no ads. Everything else comes from YouTube.'),serverSettings(),
    el('h2',{},'Backup'),btn('Copy library backup',async()=>{try{await navigator.clipboard.writeText(JSON.stringify({likes:S.likes,lists:S.lists}));toast('Backup copied')}catch{toast('Could not copy')}}),
    btn('Restore',()=>ask('Restore backup','Paste your backup',x=>{try{const d=JSON.parse(x);if(!Array.isArray(d.likes)||d.likes.some(badTrack)||!Array.isArray(d.lists)||d.lists.some(l=>typeof l?.name!=='string'||!Array.isArray(l.tracks)||l.tracks.some(badTrack)))throw 0;S.likes=d.likes;S.lists=d.lists;save();toast('Restored')}catch{toast('That backup is not valid')}},true)))}
