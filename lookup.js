/* The streaming address of a song on one of your servers, or null. */
async function onServer(t){if(!S.srv.length)return null;if(t.key in aud)return aud[t.key];const a=norm(t.artist),b=bare(t.title);let down=false;
  const hits=await Promise.all(S.srv.map(s=>SRV[s.type].find(s,t.title.replace(/\s*[([].*$/,'')||t.title).then(l=>l.find(x=>{const y=norm(x.artist);return bare(x.title)===b&&y&&a&&(y.includes(a)||a.includes(y))})?.url).catch(()=>{down=true})));
  const url=hits.find(Boolean)||null;if(url||!down)aud[t.key]=url;return url}
function serverSettings(){const box=el('div');
  const draw=()=>box.replaceChildren(...S.srv.map(s=>el('div',{class:'row'},el('span',{class:'tx'},el('b',{},NAMES[s.type]),el('small',{},s.url)),btn('✕',()=>{S.srv=S.srv.filter(x=>x!==s);for(const k in aud)delete aud[k];save();draw()},'ic','Remove '+NAMES[s.type]))),btn('＋ Add a server',add));
  function add(){sheet('Add a server',...Object.keys(NAMES).map(type=>btn(NAMES[type],()=>form(type),'it')))}
  function form(type){const plex=type==='plex',u=el('input',{placeholder:'https://music.example.com',type:'url',autocapitalize:'off',label:'Server address'}),n=el('input',{placeholder:'Username',autocapitalize:'off',autocomplete:'username',label:'Username'}),p=el('input',{placeholder:plex?'Plex token':'Password',type:'password',autocomplete:'current-password',label:plex?'Plex token':'Password'}),m=el('p',{},plex?'':'Your password is used once to sign in and is not saved.');
    sheet(NAMES[type],u,plex?null:n,p,m,btn('Connect',async function(){const url=u.value.trim().replace(/\/+$/,'');if(!/^https?:\/\//.test(url)){m.textContent='Enter the full address, starting with https://';return}
      if(location.protocol==='https:'&&url.startsWith('http:')){m.textContent='The address must start with https:// so your phone can connect.';return}
      this.disabled=true;m.textContent='Connecting…';const s={type,url,user:n.value.trim()};try{await SRV[type].login(s,p.value);S.srv.push(s);for(const k in aud)delete aud[k];save();closeMenu();draw();toast('Connected')}catch(e){m.textContent='Could not connect: '+e.message;this.disabled=false}},'btn p'))}
  draw();return box}
/* Lock screen: artwork, title, artist and buttons. */
let msKey='';
function media(){const m=navigator.mediaSession,t=cur();if(!m||!t)return;const k=[t.title,t.artist,t.art].join('|');m.playbackState=playing()?'playing':'paused';if(k===msKey)return;msKey=k;
  m.metadata=new MediaMetadata({title:t.title,artist:t.artist,album:'Free Range',artwork:[{src:new URL(t.art,location.href).href,sizes:'500x500'}]})}
if(navigator.mediaSession)for(const[a,f]of[['play',()=>{if(!playing())toggle()}],['pause',()=>{if(playing())toggle()}],['nexttrack',()=>next()],['previoustrack',()=>prev()],['seekto',d=>seek(d.seekTime)]])try{navigator.mediaSession.setActionHandler(a,f)}catch{}
/* Turn "TheWeekndVEVO — The Weeknd - Song (Official Video)" into a clean title and artist. */
function tidy(title,artist){let a=(artist||'').replace(/ - Topic$/,''),t=(title||'').replace(/\s*[([][^)\]]*\b(official|video|audio|lyrics?|visuali[sz]er|hd|4k|remaster(ed)?)\b[^)\]]*[)\]]/gi,'').trim()||title;
  const m=/^(.{1,80}?)\s+[-–—]\s+(.+)$/.exec(t);if(m){const x=norm(a).replace(/vevo$/,'').replace(/ /g,''),l=norm(m[1]).replace(/ /g,''),r=norm(m[2]).replace(/ /g,'');if(/vevo$/i.test(a)||l.includes(x)||x.includes(l)){a=m[1];t=m[2]}else if(x&&r===x){t=m[1];a=m[2]}}
  return{title:t,artist:a.replace(/VEVO$/i,'')}}
/* Swap a video thumbnail for the real album cover when the catalog has the song. */
async function cover(t){try{const m=(await dtracks('/search',{q:t.artist+' '+bare(t.title),limit:5})).find(x=>bare(x.title)===bare(t.title)&&(norm(x.artist).includes(norm(t.artist))||norm(t.artist).includes(norm(x.artist))));if(m)Object.assign(t,{art:m.art,aid:m.aid,title:m.title,artist:m.artist})}catch{}return t}
