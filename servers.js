/* Your own music servers: Jellyfin, Plex and Subsonic (Navidrome and similar).
   Every song is looked for here first; anything not found plays from YouTube. */
S.srv||=[];
const NAMES={subsonic:'Subsonic / Navidrome',jellyfin:'Jellyfin',plex:'Plex'},aud={};
/* MD5, which the Subsonic protocol requires for signing in. */
function md5(str){const b=[...new TextEncoder().encode(str)],n=b.length,K=[...Array(64)].map((_,i)=>Math.floor(Math.abs(Math.sin(i+1))*2**32)>>>0),R=[[7,12,17,22],[5,9,14,20],[4,11,16,23],[6,10,15,21]];
  b.push(128);while(b.length%64!==56)b.push(0);for(let i=0;i<8;i++)b.push(Math.floor(n*8/2**(8*i))&255);
  let h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476];
  for(let o=0;o<b.length;o+=64){const w=[...Array(16)].map((_,i)=>b[o+i*4]|b[o+i*4+1]<<8|b[o+i*4+2]<<16|b[o+i*4+3]<<24);let[A,B,C,D]=h;
    for(let i=0;i<64;i++){const q=i>>4,f=[(B&C)|(~B&D),(D&B)|(~D&C),B^C^D,C^(B|~D)][q],g=[i,5*i+1,3*i+5,7*i][q]%16,x=(A+f+K[i]+w[g])|0,r=R[q][i%4];A=D;D=C;C=B;B=(B+(x<<r|x>>>32-r))|0}
    h=[h[0]+A|0,h[1]+B|0,h[2]+C|0,h[3]+D|0]}
  return h.map(x=>[0,8,16,24].map(s=>(x>>>s&255).toString(16).padStart(2,'0')).join('')).join('')}
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,'0')).join('');
async function req(url,o={}){const c=new AbortController(),h=setTimeout(()=>c.abort(),7000);try{const r=await fetch(url,{...o,signal:c.signal});if(!r.ok)throw Error(r.status===401||r.status===403?'Wrong sign-in details':'Server error '+r.status);return await r.json()}finally{clearTimeout(h)}}
const jfAuth=s=>`MediaBrowser Client="FreeRange", Device="Phone", DeviceId="${s.dev}", Version="1"`+(s.token?`, Token="${s.token}"`:'');
const subURL=(s,path,q)=>`${s.url}/rest/${path}.view?`+new URLSearchParams({u:s.user,t:s.token,s:s.salt,v:'1.16.1',c:'FreeRange',f:'json',...q});
const SRV={
  subsonic:{async login(s,pw){s.salt=rid();s.token=md5(pw+s.salt);await this.find(s,'test')},
    async find(s,q){const d=(await req(subURL(s,'search3',{query:q,songCount:15,artistCount:0,albumCount:0})))['subsonic-response'];if(d?.status!=='ok')throw Error(d?.error?.message||'Not a Subsonic server');return(d.searchResult3?.song||[]).map(x=>({title:x.title,artist:x.artist||'',url:subURL(s,'stream',{id:x.id})}))}},
  jellyfin:{async login(s,pw){s.dev=rid();const d=await req(s.url+'/Users/AuthenticateByName',{method:'POST',headers:{'Content-Type':'application/json',Authorization:jfAuth(s)},body:JSON.stringify({Username:s.user,Pw:pw})});s.token=d.AccessToken;s.uid=d.User.Id},
    async find(s,q){const d=await req(s.url+'/Items?'+new URLSearchParams({userId:s.uid,searchTerm:q,includeItemTypes:'Audio',recursive:true,limit:15}),{headers:{Authorization:jfAuth(s)}});
      return(d.Items||[]).map(x=>({title:x.Name,artist:(x.Artists||[]).join(' ')||x.AlbumArtist||'',url:`${s.url}/Audio/${encodeURIComponent(x.Id)}/universal?`+new URLSearchParams({userId:s.uid,deviceId:s.dev,container:'mp3,aac,m4a,flac,wav',transcodingContainer:'mp3',transcodingProtocol:'http',audioCodec:'mp3',api_key:s.token})}))}},
  plex:{async login(s,pw){s.token=pw;await this.find(s,'test')},
    async find(s,q){const d=await req(s.url+'/search?'+new URLSearchParams({type:10,query:q,'X-Plex-Token':s.token}),{headers:{Accept:'application/json'}});
      return(d.MediaContainer?.Metadata||[]).filter(x=>x.Media?.[0]?.Part?.[0]?.key).map(x=>({title:x.title,artist:x.originalTitle||x.grandparentTitle||'',url:s.url+x.Media[0].Part[0].key+'?'+new URLSearchParams({'X-Plex-Token':s.token})}))}}};
