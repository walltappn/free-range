function now(){const t=cur(),n=$('#now');if(!t||!open)return;
  const r=el('input',{id:'sk',type:'range',min:0,step:1,max:t.dur||1,value:pos()[0],label:'Seek',oninput(){drag=true;$('#t0').textContent=f2(+r.value)},onchange(){seek(+r.value);drag=false}});
  const y=n.scrollTop,same=shown===t.key,liked=has(S.likes,t);shown=t.key;
  n.replaceChildren(el('div',{},el('div',{class:'hd'},btn('⌄',()=>{open=drag=false;n.hidden=true;document.body.classList.remove('open')},'ic','Close player'),btn('⋯',()=>options(t),'ic','Song options')),
    el('img',{class:'big',src:t.art,alt:'',onerror(){this.onerror=null;this.src=ICON}}),
    el('div',{class:'hd'},el('div',{class:'tx'},el('h2',{},t.title),el('small',{},t.artist)),btn(liked?'♥︎':'♡',()=>like(t),'ic'+(liked?' on':''),liked?'Unlike':'Like')),r,
    el('div',{class:'tm'},el('span',{id:'t0'},f2(pos()[0])),el('span',{id:'t1'},f2(t.dur))),
    el('div',{class:'ctl'},btn('⇄',()=>{S.q=[...S.q.slice(0,S.i+1),...shuffled(S.q.slice(S.i+1))];save();toast('Shuffled');now()},'ic','Shuffle'),btn('⏮︎',prev,'ic','Previous'),btn(playing()?'❚❚':'▶︎',toggle,'ic pl',playing()?'Pause':'Play'),btn('⏭︎',()=>next(),'ic','Next'),
      btn(S.rep===2?'↻1':'↻',()=>{S.rep=(S.rep+1)%3;save();toast(['Repeat off','Repeat all','Repeat one'][S.rep]);now()},'ic'+(S.rep?' on':''),'Repeat')),
    el('h2',{},'Up next'),...S.q.slice(S.i+1,S.i+26).map((x,k)=>{const j=S.i+1+k;return el('div',{class:'row'},el('button',{class:'go',onclick:()=>play(j)},img(x),tx(x)),btn('✕',()=>{const z=S.q.indexOf(x,S.i+1);if(z>=0)S.q.splice(z,1);save();now()},'ic','Remove '+x.title))})));
  n.scrollTop=same?y:0}
function paint(){media();const t=cur(),m=$('#mini');m.hidden=!t;
  if(t)m.replaceChildren(el('button',{class:'go',onclick(){open=true;$('#now').hidden=false;document.body.classList.add('open');now()}},img(t),tx(t)),btn(playing()?'❚❚':'▶︎',toggle,'ic',playing()?'Pause':'Play'),btn('⏭︎',()=>next(),'ic','Next'));
  if(open&&!drag)now()}
render();paint();loadYT().catch(()=>{});
