/* ===== utilidades ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const h=s=>{const t=document.createElement('template');t.innerHTML=s.trim();return t.content.firstElementChild};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KEYS=['paper','card','ink','ink2','rule','fable','opus','astra','carbon','deep','good','warn','bad','a1','a2','a3'],TAU=6.2832;
let C={},RGB={};
function tokens(el){const cs=getComputedStyle(el),c={},r={};KEYS.forEach(k=>{const v=cs.getPropertyValue('--'+k).trim();c[k]=v;const n=parseInt(v.slice(1),16)||0;r[k]=[n>>16&255,n>>8&255,n&255]});return{C:c,RGB:r}}
const mixa=(a,b,t,al)=>{const A=RGB[a],B=RGB[b];return 'rgba('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+','+al+')'};
const rgba=(k,a)=>'rgba('+RGB[k][0]+','+RGB[k][1]+','+RGB[k][2]+','+a+')';
const mixc=(a,b,t)=>{const A=RGB[a],B=RGB[b];return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
const srcs=k=>'<div class="srcs"><span>Fuentes</span>'+k.split(',').map(x=>{const s=SRC[x.trim()];return s?'<a href="'+s.u+'" target="_blank" rel="noopener">'+s.s+'</a>':''}).join('')+'</div>';
const seg=(host,labels,on,init=0)=>{labels.forEach((l,i)=>{const b=h('<button type="button" aria-pressed="'+(i===init)+'">'+l+'</button>');b.addEventListener('click',()=>{[...host.children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i));on(i)});host.append(b)});on(init)};
$$('[data-src]').forEach(n=>n.insertAdjacentHTML('beforeend',srcs(n.dataset.src)));

/* ===== paginador, zoom y vista general ===== */
const stage=$('.stage'),pager=$('#pager'),slots=$$('.slot'),pages=slots.map(s=>$('.page',s)),segs=$('#segs');
const INK=['fable','opus','astra','carbon','deep'];
let cur=-1,ov=false;
slots.forEach((s,i)=>{
  const n=String(i).padStart(2,'0');s.dataset.n=n;s.style.setProperty('--i',i);
  s.append(h('<span class="cap">'+n+' · '+s.dataset.title+'</span>'));
  if(i)$('.wrap',s).prepend(h('<span class="folio" aria-hidden="true">'+n+'</span>'));
  const eb=$('.eyebrow',s);if(eb)eb.textContent=n+' / '+String(slots.length-1).padStart(2,'0')+' · '+eb.textContent;
  const b=h('<button type="button" aria-label="Ir al pliego '+n+', '+s.dataset.title+'" title="'+n+' · '+s.dataset.title+'" style="--c:var(--'+INK[i%5]+')"></button>');
  b.addEventListener('click',()=>go(i,true));segs.append(b);
});
slots.forEach(s=>s._K=tokens(s));C=slots[0]._K.C;RGB=slots[0]._K.RGB;
function setCur(i){
  if(i===cur)return;
  document.body.className=slots[i].dataset.w;
  if(cur>=0&&pages[cur]._z>1)zoomTo(pages[cur],1);
  cur=i;
  $('#pn').textContent=slots[i].dataset.n+' / '+String(slots.length-1).padStart(2,'0');
  $('#pt').textContent=slots[i].dataset.title;
  [...segs.children].forEach((b,j)=>b.setAttribute('aria-current',j===i));
  slots.forEach((s,j)=>s.classList.toggle('is-cur',j===i));
  $('#zl').textContent='100%';prog(pages[i]);
  try{history.replaceState(null,'','#'+slots[i].dataset.id)}catch(e){}
}
function go(i,smooth){
  i=clamp(i,0,slots.length-1);
  if(ov){exitOv(i);return}
  if(flip){prime();flipGo(i);return}
  pager.scrollTo({left:i*pager.clientWidth,behavior:smooth&&!reduced?'smooth':'auto'});
  if(!smooth||reduced)setCur(i);
}
const bar=$('.bar'),prog=p=>{const mx=p.scrollHeight-p.clientHeight;bar.style.setProperty('--sp',mx>0?(p.scrollTop/mx).toFixed(3):0)};
pages.forEach((p,i)=>p.addEventListener('scroll',()=>{const f=$('.folio',p);if(f&&!reduced)f.style.transform='translateY('+(p.scrollTop*.3).toFixed(1)+'px)';if(i===cur)prog(p)},{passive:true}));
let sraf=0;
pager.addEventListener('scroll',()=>{if(ov)return;cancelAnimationFrame(sraf);sraf=requestAnimationFrame(()=>{const i=clamp(Math.round(pager.scrollLeft/pager.clientWidth),0,slots.length-1);setCur(i)})},{passive:true});

function zoomTo(p,z,cx,cy){
  z=clamp(z,1,3);const prev=p._z||1;if(Math.abs(z-prev)<.001)return;
  const sheet=$('.sheet',p),sizer=$('.sizer',p),r=p.getBoundingClientRect();
  const fx=(cx==null?r.left+r.width/2:cx)-r.left,fy=(cy==null?r.top+r.height/3:cy)-r.top;
  const ux=(p.scrollLeft+fx)/prev,uy=(p.scrollTop+fy)/prev;
  if(z===1){sheet.style.cssText='';sizer.style.cssText='';p.classList.remove('zoomed')}
  else{const w=p._w||(p._w=p.clientWidth);sheet.style.width=w+'px';sheet.style.transform='scale('+z+')';sizer.style.width=w*z+'px';sizer.style.height=sheet.offsetHeight*z+'px';p.classList.add('zoomed')}
  p._z=z;if(z===1)p._w=0;
  p.scrollLeft=ux*z-fx;p.scrollTop=uy*z-fy;
  if(p===pages[cur])$('#zl').textContent=Math.round(z*100)+'%';
}
if('ResizeObserver' in window){const ro=new ResizeObserver(es=>es.forEach(e=>{const p=e.target.closest('.page');if(p&&p._z>1)$('.sizer',p).style.height=e.target.offsetHeight*p._z+'px'}));$$('.sheet').forEach(s=>ro.observe(s))}

function sizeOv(){if(!ov)return;const w=parseFloat(pager.style.getPropertyValue('--pw'));pager.style.setProperty('--k',slots[0].clientWidth/w)}
function enterOv(){
  if(ov)return;
  if(flip){cancelAnimationFrame(ft);stage.classList.remove('flip');flipClear()}
  pages.forEach(p=>{zoomTo(p,1);p.scrollTop=0});
  const w=pager.clientWidth,hh=pager.clientHeight;
  pager.style.setProperty('--pw',w+'px');pager.style.setProperty('--ph',hh+'px');pager.style.setProperty('--ar',w+' / '+hh);
  ov=true;stage.classList.add('ov');sizeOv();
  slots.forEach(s=>{s.tabIndex=0;s.setAttribute('role','button')});
  slots[Math.max(cur,0)].scrollIntoView({block:'center'});
  $('#bov').setAttribute('aria-pressed','true');$('#zl').textContent='Todos';
}
function exitOv(i){
  ov=false;stage.classList.remove('ov');
  slots.forEach(s=>{s.removeAttribute('tabindex');s.removeAttribute('role')});
  pager.scrollTop=0;pager.scrollLeft=i*pager.clientWidth;
  cur=-1;setCur(i);$('#bov').setAttribute('aria-pressed','false');mods.forEach(m=>m.dirty=true);
  if(flip){applyFlip();if(!peeked&&i<slots.length-1&&!reduced){peeked=true;flipAnim(i,i+1,0,.2,()=>flipAnim(i,i+1,.2,0,()=>flipRest(i)))}}
}
pager.addEventListener('click',e=>{if(!ov)return;const s=e.target.closest('.slot');if(s){e.preventDefault();exitOv(slots.indexOf(s))}});
$('#bov').addEventListener('click',()=>ov?exitOv(Math.max(cur,0)):enterOv());
$('#zi').addEventListener('click',()=>{if(ov)exitOv(Math.max(cur,0));else zoomTo(pages[cur],(pages[cur]._z||1)+.5)});
$('#zo').addEventListener('click',()=>{if(ov)return;const z=pages[cur]._z||1;if(z>1)zoomTo(pages[cur],z-.5);else enterOv()});
$('#prev').addEventListener('click',()=>go((ov?0:cur)-1,true));
$('#next').addEventListener('click',()=>go((ov?0:cur)+1,true));
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;const i=slots.findIndex(s=>s.dataset.id===a.dataset.go);if(i>=0){e.preventDefault();go(i,true)}});

/* ===== modo revista: pasar la página como hoja de papel ===== */
let flip=false,ft=0,fd=null,peeked=false,fac=null;
const leaf=h('<div class="leaf" aria-hidden="true"><span></span></div>'),fsh=h('<div class="fsh" aria-hidden="true"></div>');stage.append(leaf,fsh);
const ovh=h('<div class="ovh"><b>Todos los pliegos</b><button class="play" id="bflip" type="button" aria-pressed="false">Hojear como revista</button><span>Con el modo revista, arrastra la página desde la orilla para pasarla como hoja de papel. Las flechas de abajo también la voltean.</span></div>');pager.prepend(ovh);
function prime(){try{fac=fac||new (window.AudioContext||window.webkitAudioContext)();fac.resume()}catch(e){fac=null}}
function swish(){
  if(!fac||reduced)return;
  try{const n=fac.sampleRate*.24|0,buf=fac.createBuffer(1,n,fac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++){const k=i/n;d[i]=(Math.random()*2-1)*Math.sin(k*Math.PI)*(1-k)}
    const src=fac.createBufferSource(),f=fac.createBiquadFilter(),g=fac.createGain();src.buffer=buf;f.type='bandpass';f.frequency.value=2600;f.Q.value=.7;g.gain.value=.05;src.connect(f);f.connect(g);g.connect(fac.destination);src.start()}catch(e){}
}
function flipPose(a,b,t){
  const W=pager.clientWidth,f=W*(1-t),mid=t>0&&t<1;
  slots.forEach((s,j)=>{const on=j===a||(j===b&&t>0);s.style.display=on?'':'none';s.style.zIndex=j===a?2:1;s.style.clipPath=j===a&&t>0?'inset(0 '+(W-f).toFixed(1)+'px 0 0)':''});
  leaf.style.display=fsh.style.display=mid?'block':'none';
  if(mid){leaf.className='leaf '+slots[a].dataset.w;leaf.firstChild.textContent=slots[a].dataset.n;leaf.style.left=(2*f-W).toFixed(1)+'px';leaf.style.width=(W-f).toFixed(1)+'px';fsh.style.left=f.toFixed(1)+'px';fsh.style.opacity=(1-t).toFixed(2)}
}
function flipRest(i){flipPose(i,-1,0)}
function flipClear(){slots.forEach(s=>{s.style.display='';s.style.zIndex='';s.style.clipPath=''});leaf.style.display=fsh.style.display='none'}
function flipAnim(a,b,from,to,done){
  cancelAnimationFrame(ft);const t0=performance.now(),D=reduced?1:460*Math.abs(to-from)+140;
  const step=n=>{const k=clamp((n-t0)/D,0,1),e=1-Math.pow(1-k,3);flipPose(a,b,from+(to-from)*e);if(k<1)ft=requestAnimationFrame(step);else done()};
  ft=requestAnimationFrame(step);
}
function flipGo(i){
  if(i===cur)return;
  if(i===cur+1){const a=cur;flipAnim(a,i,0,1,()=>{flipRest(i);setCur(i);swish()})}
  else if(i===cur-1){const b=cur;flipAnim(i,b,1,0,()=>{flipRest(i);setCur(i);swish()})}
  else{cancelAnimationFrame(ft);flipRest(i);setCur(i)}
}
function applyFlip(){
  stage.classList.toggle('flip',flip);
  if(flip){pager.scrollLeft=0;flipRest(Math.max(cur,0))}else{flipClear();pager.scrollLeft=Math.max(cur,0)*pager.clientWidth}
}
$('#bflip').addEventListener('click',e=>{e.stopPropagation();flip=!flip;peeked=false;prime();e.currentTarget.setAttribute('aria-pressed',flip);e.currentTarget.textContent=flip?'Modo revista activado':'Hojear como revista';if(flip)exitOv(Math.max(cur,0))});
stage.addEventListener('pointerdown',e=>{
  if(!flip||ov||e.button>0||pages[cur]._z>1||e.target.closest('input,button,a,summary,select,[data-gesture],.hud'))return;
  fd={id:e.pointerId,x:e.clientX,y:e.clientY,on:false,dir:0,t:0};
});
stage.addEventListener('pointermove',e=>{
  if(!fd||e.pointerId!==fd.id)return;const dx=e.clientX-fd.x,dy=e.clientY-fd.y,W=pager.clientWidth;
  if(!fd.on){
    if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.2)return;
    fd.dir=dx<0?1:-1;if(cur+fd.dir<0||cur+fd.dir>=slots.length){fd=null;return}
    fd.on=true;cancelAnimationFrame(ft);try{stage.setPointerCapture(e.pointerId)}catch(_){}
  }
  if(fd.dir>0){fd.t=clamp(-dx/W*1.2,0,1);flipPose(cur,cur+1,fd.t)}else{fd.t=1-clamp(dx/W*1.2,0,1);flipPose(cur-1,cur,fd.t)}
});
const fend=e=>{
  if(!fd||e.pointerId!==fd.id)return;const d=fd;fd=null;if(!d.on)return;prime();
  if(d.dir>0){const a=cur,b=cur+1;if(d.t>.3)flipAnim(a,b,d.t,1,()=>{flipRest(b);setCur(b);swish()});else flipAnim(a,b,d.t,0,()=>flipRest(a))}
  else{const a=cur-1,b=cur;if(d.t<.7)flipAnim(a,b,d.t,0,()=>{flipRest(a);setCur(a);swish()});else flipAnim(a,b,d.t,1,()=>flipRest(b))}
};
stage.addEventListener('pointerup',fend);stage.addEventListener('pointercancel',fend);

/* gestos: pellizco, doble toque, ctrl + rueda */
let pinch=null,lastTouch=0,tap={t:0,x:0,y:0,sx:0,sy:0};
const tdist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
const inert='button,a,input,select,summary,canvas,[data-gesture]';
stage.addEventListener('touchstart',e=>{
  if(e.touches.length===2&&!e.target.closest('[data-gesture]')){pinch={d:tdist(e.touches),z:ov?1:(pages[cur]._z||1),r:1,mx:0,my:0};stage.classList.add('pinching')}
  else if(e.touches.length===1){tap.sx=e.touches[0].clientX;tap.sy=e.touches[0].clientY}
},{passive:true});
stage.addEventListener('touchmove',e=>{
  if(!pinch||e.touches.length<2)return;
  e.preventDefault();
  const r=tdist(e.touches)/pinch.d;pinch.r=r;pinch.mx=(e.touches[0].clientX+e.touches[1].clientX)/2;pinch.my=(e.touches[0].clientY+e.touches[1].clientY)/2;
  if(ov){stage.style.transform='scale('+clamp(r,1,1.2)+')';return}
  const z=pinch.z*r;
  if(z<1)stage.style.transform='scale('+Math.max(.7,z)+')';
  else{stage.style.transform='';zoomTo(pages[cur],z,pinch.mx,pinch.my)}
},{passive:false});
function endTouch(e){
  lastTouch=Date.now();
  if(pinch){
    if(e.touches.length>=2)return;
    const p=pinch;pinch=null;stage.classList.remove('pinching');stage.style.transform='';tap.t=0;
    if(ov){if(p.r>1.15){const t=document.elementFromPoint(p.mx,p.my),s=t&&t.closest('.slot');exitOv(s?slots.indexOf(s):Math.max(cur,0))}}
    else if(p.z*p.r<.85)enterOv();
    return;
  }
  if(ov||e.touches.length||e.changedTouches.length!==1||e.target.closest(inert))return;
  const c=e.changedTouches[0];
  if(Math.hypot(c.clientX-tap.sx,c.clientY-tap.sy)>10){tap.t=0;return}
  if(lastTouch-tap.t<320&&Math.hypot(c.clientX-tap.x,c.clientY-tap.y)<32){const p=pages[cur];zoomTo(p,(p._z||1)>1?1:2,c.clientX,c.clientY);tap.t=0;if(e.cancelable)e.preventDefault()}
  else{tap.t=lastTouch;tap.x=c.clientX;tap.y=c.clientY}
}
stage.addEventListener('touchend',endTouch);stage.addEventListener('touchcancel',endTouch);
stage.addEventListener('dblclick',e=>{if(ov||Date.now()-lastTouch<800||e.target.closest(inert))return;const p=pages[cur];zoomTo(p,(p._z||1)>1?1:2,e.clientX,e.clientY)});
stage.addEventListener('wheel',e=>{if(!e.ctrlKey||ov)return;e.preventDefault();const p=pages[cur];zoomTo(p,(p._z||1)*Math.exp(-e.deltaY*.01),e.clientX,e.clientY)},{passive:false});
addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select'))return;
  const k=e.key;
  if(k==='ArrowRight'||k==='PageDown')go((ov?0:cur)+1,true);
  else if(k==='ArrowLeft'||k==='PageUp')go((ov?0:cur)-1,true);
  else if(k==='Escape'||k==='o')ov?exitOv(Math.max(cur,0)):enterOv();
  else if((k==='Enter'||k===' ')&&ov&&document.activeElement.classList.contains('slot')){e.preventDefault();exitOv(slots.indexOf(document.activeElement))}
  else if(!ov&&(k==='+'||k==='='))zoomTo(pages[cur],(pages[cur]._z||1)+.5);
  else if(!ov&&k==='-')zoomTo(pages[cur],(pages[cur]._z||1)-.5);
});
addEventListener('resize',()=>{if(ov){exitOv(Math.max(cur,0));return}pages.forEach(p=>zoomTo(p,1));if(flip)flipRest(Math.max(cur,0));else pager.scrollLeft=Math.max(cur,0)*pager.clientWidth;mods.forEach(m=>m.dirty=true)});
function fromHash(){const id=location.hash.slice(1);if(id==='indice'){setCur(0);enterOv();return true}const i=slots.findIndex(s=>s.dataset.id===id);if(i>=0){go(i,false);return true}return false}
addEventListener('hashchange',fromHash);

/* ===== lienzos: registro y ciclo ===== */
const mods=[];
const io=new IntersectionObserver(es=>es.forEach(e=>{const m=mods.find(x=>x.el===e.target);if(m){m.vis=e.isIntersecting;m.dirty=true}}));
function reg(el,draw,anim=true){const m={el,draw,vis:false,dirty:true,anim,K:el.closest('.slot')._K};mods.push(m);io.observe(el);return m}
function fit(cv,ctx,max=2){const dpr=Math.min(devicePixelRatio||1,max),w=cv.clientWidth,hh=cv.clientHeight,W=Math.round(w*dpr),H=Math.round(hh*dpr);let resized=false;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;resized=true}ctx.setTransform(dpr,0,0,dpr,0,0);return{w,h:hh,resized}}
function loop(ms){const t=ms/1000;for(const m of mods){if(!m.vis)continue;if((m.anim&&!reduced)||m.dirty){m.dirty=false;C=m.K.C;RGB=m.K.RGB;try{m.draw(t)}catch(e){m.vis=false;console.error(e)}}}requestAnimationFrame(loop)}
function orbit(cv,st){
  cv.dataset.gesture='1';const pts=new Map();let pd=0;
  const span=()=>{const a=[...pts.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])};
  cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch(_){}st.drag=true;if(pts.size===2)pd=span()});
  cv.addEventListener('pointermove',e=>{
    const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===1){st.ax+=dx*.01;st.ay=clamp(st.ay+dy*.01,-1.4,1.4)}
    else if(pts.size===2){const d=span();if(pd&&d)st.z=clamp(st.z*(st.inv?pd/d:d/pd),st.zmin,st.zmax);pd=d}
    st.on&&st.on();
  });
  const up=e=>{pts.delete(e.pointerId);pd=0;if(!pts.size)st.drag=false};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
}

/* ===== 01 duelo ===== */
(function(){
  const usd=v=>'$'+v.toFixed(2);
  seg($('#eff-seg'),EFF.lv,i=>{
    for(const k of ['f','o']){const d=EFF[k];$('#e'+k+'-ix').textContent=d.ix[i];$('#e'+k+'-m').style.setProperty('--v',d.ix[i]);$('#e'+k+'-c').textContent=usd(d.c[i]);$('#e'+k+'-t').textContent=d.t[i].toFixed(1)+' min'}
    $('#eff-tip').textContent=TIPS[i];
  },1);
  const host=$('#bm');
  BM.slice().sort((a,b)=>(b.f-b.o)-(a.f-a.o)).forEach(b=>{
    const oth=[['Fable 5.1',b.f1],['GPT-6 Astra',b.as],['Gemini 4 Carbon',b.ca]].map(x=>'<span>'+x[0]+' <b>'+(x[1]==null?'sin dato':x[1].toFixed(1))+'</b></span>').join('');
    const lose=b.ca!=null&&b.ca>b.f?'<p class="lose">Aquí gana Gemini 4 Carbon.</p>':'';
    host.append(h('<details class="bm"><summary><span class="bm-n">'+b.n+'<i>'+b.cat+'</i></span><span class="bm-g">+'+(b.f-b.o).toFixed(1)+'</span><span class="bm-b"><span class="tr f"><i style="--v:'+b.f+'"></i><b>'+b.f.toFixed(1)+'</b></span><span class="tr o"><i style="--v:'+b.o+'"></i><b>'+b.o.toFixed(1)+'</b></span></span></summary><div class="bm-x"><p>'+b.d+'</p>'+lose+'<p class="oth">'+oth+'</p></div></details>'));
  });
})();

/* ===== 02 taller ===== */
(function(){
  const panes=$$('#lab .pane');
  $$('#lab-seg button').forEach(b=>b.addEventListener('click',()=>{$$('#lab-seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));panes.forEach(p=>p.hidden=p.dataset.p!==b.dataset.p);mods.forEach(m=>m.dirty=true)}));

  /* sólido: trazado de rayos sobre campos de distancia */
  (function(){
    const cv=$('#cv-solid'),read=$('#rd-solid'),morph=$('#sl-morph');let gl=null;
    try{gl=cv.getContext('webgl',{antialias:false,alpha:false})}catch(e){}
    if(!gl){read.textContent='Este navegador no expone WebGL. Las otras dos pestañas corren en Canvas 2D.';return}
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=[
      '#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
      'uniform vec2 R;uniform float T;uniform vec2 A;uniform float Z;uniform float M;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;uniform vec3 bg;',
      'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}',
      'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
      'float map(vec3 p){p.yz*=rot(A.y);p.xz*=rot(A.x);',
      ' float tor=length(vec2(length(p.xz)-1.,p.y))-.3;',
      ' vec3 q=p;q.xy*=rot(T*.35);float ring=length(vec2(length(q.xy)-1.,q.z))-.2;',
      ' vec3 r=p;r.yz*=rot(T*.27+1.57);float ring2=length(vec2(length(r.yz)-1.,r.x))-.14;',
      ' float knot=smin(smin(tor,ring,.1),ring2,.1);',
      ' float gy=abs(dot(sin(p*3.3+T*.4),cos(p.zxy*3.3)))/3.3-.035;',
      ' float shell=max(length(p)-1.3,gy);',
      ' return mix(knot,shell,M);}',
      'vec3 nrm(vec3 p){vec2 e=vec2(.002,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}',
      'void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec3 ro=vec3(0.,0.,Z),rd=normalize(vec3(uv,-1.7));',
      ' float t=0.;float hit=0.;for(int i=0;i<72;i++){float d=map(ro+rd*t);if(d<.003){hit=1.;break;}t+=d*.75;if(t>9.)break;}',
      ' vec3 col=bg;if(hit>.5){vec3 p=ro+rd*t;vec3 n=nrm(p);vec3 L=normalize(vec3(.55,.8,.6));',
      '  float dif=clamp(dot(n,L),0.,1.);float rim=pow(1.-max(dot(n,-rd),0.),2.4);',
      '  vec3 base=mix(c1,c2,.5+.5*n.y);base=mix(base,c3,clamp(.5+n.x*n.z,0.,1.)*.6);',
      '  float sp=pow(max(dot(reflect(rd,n),L),0.),28.);',
      '  col=base*(.44+.8*dif)+rim*.5*c3+sp*.6;}',
      ' gl_FragColor=vec4(col,1.);}'].join('\n');
    const mk=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o};
    const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,vs));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){read.textContent='El sombreador no compiló en este dispositivo. Las otras dos pestañas corren en Canvas 2D.';return}
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const u={};['R','T','A','Z','M','c1','c2','c3','bg'].forEach(n=>u[n]=gl.getUniformLocation(pr,n));
    const st={ax:.6,ay:.45,z:3.25,zmin:2.5,zmax:6.5,inv:true,drag:false};let last=0,n=0;
    const f3=(l,k)=>gl.uniform3f(l,RGB[k][0]/255,RGB[k][1]/255,RGB[k][2]/255);
    const m=reg(cv,t=>{
      const dpr=Math.min(devicePixelRatio||1,1.5),W=Math.round(cv.clientWidth*dpr),H=Math.round(cv.clientHeight*dpr);if(!W||!H)return;
      if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
      gl.viewport(0,0,W,H);if(!st.drag&&!reduced)st.ax+=.005;
      gl.uniform2f(u.R,W,H);gl.uniform1f(u.T,reduced?0:t);gl.uniform2f(u.A,st.ax,st.ay);gl.uniform1f(u.Z,st.z);gl.uniform1f(u.M,+morph.value);
      f3(u.c1,'fable');f3(u.c2,'deep');f3(u.c3,'opus');f3(u.bg,'card');
      gl.drawArrays(gl.TRIANGLES,0,3);n++;
      if(t-last>=1){if(last)read.textContent=W+' × '+H+' px · hasta 72 pasos por rayo · '+Math.round(n/(t-last))+' cuadros por segundo, medidos ahora';n=0;last=t}
    });
    st.on=()=>m.dirty=true;orbit(cv,st);morph.addEventListener('input',st.on);
  })();

  /* teseracto 4D */
  (function(){
    const cv=$('#cv-tess'),ctx=cv.getContext('2d'),sp=$('#sl-4d'),out=$('#o-4d');
    const V=[],E=[];for(let i=0;i<16;i++)V.push([i&1?1:-1,i&2?1:-1,i&4?1:-1,i&8?1:-1]);
    for(let i=0;i<16;i++)for(let b=0;b<4;b++){const j=i^(1<<b);if(i<j)E.push([i,j])}
    const st={ax:.55,ay:.35,z:1,zmin:.6,zmax:2.2,a4:.6,drag:false};
    const col=q=>{const t=clamp((q+1)/2,0,1);return t<.5?mixc('fable','deep',t*2):mixc('deep','opus',(t-.5)*2)};
    const m=reg(cv,()=>{
      const {w,h:H}=fit(cv,ctx);if(!w)return;ctx.clearRect(0,0,w,H);
      const v=+sp.value;out.textContent=v?v.toFixed(2)+' ×':'detenido';if(!reduced)st.a4+=.011*v;
      const a=st.a4,b=st.a4*.62,S=Math.min(w,H)*.2*st.z;
      const P=V.map(p=>{let x=p[0],y=p[1],z=p[2],q=p[3],c=Math.cos(a),s=Math.sin(a),n;
        n=x*c-q*s;q=x*s+q*c;x=n;c=Math.cos(b);s=Math.sin(b);n=y*c-q*s;q=y*s+q*c;y=n;
        c=Math.cos(st.ax);s=Math.sin(st.ax);n=x*c-z*s;z=x*s+z*c;x=n;c=Math.cos(st.ay);s=Math.sin(st.ay);n=y*c-z*s;z=y*s+z*c;y=n;
        const k4=2/(3.1-q);x*=k4;y*=k4;z*=k4;const k3=3.4/(4.6-z);return[w/2+x*k3*S,H/2+y*k3*S,q,k3*k4]});
      E.map(e=>[e,(P[e[0]][3]+P[e[1]][3])/2]).sort((x,y)=>x[1]-y[1]).forEach(o=>{const A=P[o[0][0]],B=P[o[0][1]];ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.strokeStyle=col((A[2]+B[2])/2);ctx.lineWidth=.8+o[1]*1.5;ctx.lineCap='round';ctx.stroke()});
      P.forEach(p=>{ctx.beginPath();ctx.arc(p[0],p[1],1.4+p[3]*2.2,0,6.283);ctx.fillStyle=col(p[2]);ctx.fill()});
    });
    st.on=()=>m.dirty=true;orbit(cv,st);sp.addEventListener('input',st.on);
  })();

  /* atractor de Thomas */
  (function(){
    const cv=$('#cv-att'),ctx=cv.getContext('2d'),sl=$('#sl-b'),out=$('#o-b'),N=1400,P=new Float32Array(N*3);
    for(let i=0;i<N*3;i++)P[i]=(Math.random()-.5)*5;
    const step=(b,k)=>{for(let i=0;i<N;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];for(let j=0;j<k;j++){const dx=Math.sin(y)-b*x,dy=Math.sin(z)-b*y,dz=Math.sin(x)-b*z;x+=dx*.05;y+=dy*.05;z+=dz*.05}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z}};
    step(.208,260);
    const st={ax:.5,ay:.3,z:1,zmin:.6,zmax:2.2,drag:false};let wipe=true;
    const plot=(w,H)=>{const ca=Math.cos(st.ax),sa=Math.sin(st.ax),cb=Math.cos(st.ay),sb=Math.sin(st.ay),S=Math.min(w,H)*.105*st.z;
      for(let i=0;i<N;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],X=x*ca-z*sa,Zr=x*sa+z*ca,Y=y*cb-Zr*sb;ctx.fillStyle=C[INK[i%5]];ctx.fillRect(w/2+X*S,H/2+Y*S,1.7,1.7)}};
    const m=reg(cv,()=>{
      const {w,h:H,resized}=fit(cv,ctx);if(!w)return;const b=+sl.value;out.textContent='b = '+b.toFixed(3);
      if(reduced){ctx.fillStyle=C.card;ctx.fillRect(0,0,w,H);for(let k=0;k<26;k++){step(b,1);plot(w,H)}return}
      ctx.fillStyle=rgba('card',wipe||resized||st.drag?1:.13);ctx.fillRect(0,0,w,H);wipe=false;step(b,2);plot(w,H);
    });
    m.re=()=>{wipe=true};st.on=()=>{m.dirty=true};orbit(cv,st);sl.addEventListener('input',st.on);
  })();
})();

/* ===== 03 enjambre ===== */
(function(){
  const cv=$('#cv-swarm'),ctx=cv.getContext('2d'),sl=$('#sw-t'),out=$('#sw-o'),read=$('#sw-read'),btn=$('#sw-play');
  const B=[['Núcleo',.03,.80,.94,.14,3],['Disco',.03,.60,.30,.13,2],['Teclado',.35,.60,.30,.13,2],['Red',.67,.60,.30,.13,2],['Archivos',.03,.40,.46,.13,1],['Ventanas',.51,.40,.46,.13,1],['Acceso',.03,.20,.30,.13,0],['Instalador',.35,.20,.30,.13,0],['Claude integrado',.67,.20,.30,.13,0]];
  const HEAT=[[255,90,60],[255,179,71],[59,211,172],[91,124,255]],hc=(d,a)=>'rgba('+HEAT[d][0]+','+HEAT[d][1]+','+HEAT[d][2]+','+a+')';let amb=-1;
  const N=1000,A=[];let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const tot=B.reduce((s,b)=>s+b[3]*b[4],0);
  B.forEach((b,j)=>{const n=j===0?N-B.slice(1).reduce((s,x)=>s+Math.round(N*x[3]*x[4]/tot),0):Math.round(N*b[3]*b[4]/tot),cols=Math.ceil(Math.sqrt(n*b[3]*1.7/b[4])),rows=Math.ceil(n/cols);
    for(let i=0;i<n;i++)A.push({j,tx:b[1]+(i%cols+.5)/cols*b[3],ty:b[2]+(Math.floor(i/cols)+.5)/rows*b[4],sx:.03+rnd()*.94,sy:.02+rnd()*.1,t0:j/9*.82+rnd()*.1,ph:rnd()*6.28})});
  let T=8,playing=false,lastT=0,auto=!reduced;
  const m=reg(cv,t=>{
    const {w,h:H}=fit(cv,ctx);if(!w)return;
    if(auto&&!ov){auto=false;T=0;playing=true;btn.textContent='Pausa'}
    const dt=Math.min(.1,t-lastT);lastT=t;
    if(playing){m.dirty=true;T+=dt*.9;if(T>=8){T=8;playing=false;btn.textContent='Reproducir'}sl.value=T}
    const u=T/8;ctx.clearRect(0,0,w,H);
    const fill=B.map(()=>0),cnt=B.map(()=>0);let placed=0;
    ctx.font='600 10px "JetBrains Mono",ui-monospace,monospace';ctx.textBaseline='bottom';
    for(const a of A){const p=clamp((u-a.t0)/.15,0,1),e=p*p*(3-2*p);cnt[a.j]++;if(p>=1){fill[a.j]++;placed++}
      const wob=(1-e)*.012,x=(a.sx+(a.tx-a.sx)*e+Math.sin(t*1.3+a.ph)*wob)*w,y=(a.sy+(a.ty-a.sy)*e+Math.cos(t*1.1+a.ph)*wob)*H;
      ctx.fillStyle=p<=0?rgba('ink2',.55):hc(B[a.j][5],p<1?.75:1);
      const s=p>=1?2.6:2;ctx.fillRect(x-s/2,y-s/2,s,s)}
    B.forEach((b,j)=>{const done=fill[j]/cnt[j],x=b[1]*w-4,y=b[2]*H-4,bw=b[3]*w+8,bh=b[4]*H+8;
      if(done>0){const g=ctx.createRadialGradient(x+bw/2,y+bh/2,2,x+bw/2,y+bh/2,bw*.6);g.addColorStop(0,hc(b[5],.22*done));g.addColorStop(1,hc(b[5],0));ctx.fillStyle=g;ctx.fillRect(x-10,y-10,bw+20,bh+20)}
      const al=ctx.createLinearGradient(x,y,x+bw,y+bh);al.addColorStop(0,'#eef1f4');al.addColorStop(.35,'#868e97');al.addColorStop(.6,'#e2e6ea');al.addColorStop(1,'#6b737c');ctx.strokeStyle=al;ctx.lineWidth=3;ctx.strokeRect(x,y,bw,bh);
      ctx.strokeStyle=done>=1?hc(b[5],.9):'rgba(0,0,0,.55)';ctx.lineWidth=1;ctx.strokeRect(x+2.5,y+2.5,bw-5,bh-5);ctx.fillStyle=done>0?C.ink:C.ink2;ctx.fillText(b[0],x,y-3)});
    out.textContent='día '+T.toFixed(1)+' de 8';
    const now=B.findIndex((b,j)=>fill[j]<cnt[j]),dn=now<0?0:B[now][5];if(dn!==amb){amb=dn;cv.style.boxShadow='0 0 38px '+hc(dn,.5);sl.style.setProperty('--glow',hc(dn,.75))}
    read.textContent=placed.toLocaleString('es-MX')+' de 1,000 agentes ya entregaron su parte'+(now<0?'. El sistema arranca.':'. En construcción: '+B[now][0].toLowerCase()+'.');
  });
  sl.addEventListener('input',()=>{T=+sl.value;playing=false;auto=false;btn.textContent='Reproducir';m.dirty=true});
  btn.addEventListener('click',()=>{auto=false;if(playing){playing=false;btn.textContent='Reproducir'}else{if(T>=8)T=0;playing=true;btn.textContent='Pausa'}m.dirty=true});
})();

/* ===== 04 verdad ===== */
(function(){
  const d=$('#dots');let s='';for(let i=0;i<100;i++)s+='<i class="'+(i<79?'ok':i<91?'ko':'ab')+'"></i>';d.innerHTML=s;
  $$('#dot-seg button').forEach(b=>b.addEventListener('click',()=>{$$('#dot-seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));d.dataset.hi=b.dataset.k}));
})();

/* ===== 05 funciones ===== */
(function(){
  const tiles=$('#lv-tiles'),dd=$('#lv-d');
  seg($('#lv-seg'),LV.map((l,i)=>(i+1)+' · '+l.n),i=>{const L=LV[i];tiles.innerHTML=L.t.map(t=>'<div class="tile '+L.c+'"><b>'+t[0]+'</b><span>'+t[1]+'</span></div>').join('');dd.textContent=L.d},0);
  /* radar por sector */
  const W=340,H=290,cx=170,cy=146,R=96,mn=40,mx=75,n=SECT.length;
  const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n,r=(v-mn)/(mx-mn)*R;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]};
  const poly=k=>SECT.map((s,i)=>pt(i,s[k]).map(v=>v.toFixed(1)).join(',')).join(' ');
  let g='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Radar de seis sectores: Fable 5.2 supera a Opus 5.5 en todos">';
  [50,60,70,75].forEach(v=>{g+='<polygon class="ax" points="'+SECT.map((s,i)=>pt(i,v).map(x=>x.toFixed(1)).join(',')).join(' ')+'"/>'});
  SECT.forEach((s,i)=>{const e=pt(i,mx);g+='<line class="ax" x1="'+cx+'" y1="'+cy+'" x2="'+e[0].toFixed(1)+'" y2="'+e[1].toFixed(1)+'"/>'});
  [50,60,70].forEach(v=>{const p=pt(0,v);g+='<text x="'+(p[0]+3)+'" y="'+(p[1]+3)+'">'+v+'</text>'});
  g+='<polygon class="so" style="fill-opacity:.18;stroke-width:2" points="'+poly(2)+'"/><polygon class="sf" style="fill-opacity:.2;stroke-width:2" points="'+poly(1)+'"/>';
  SECT.forEach((s,i)=>{const a=-Math.PI/2+i*2*Math.PI/n,x=cx+(R+14)*Math.cos(a),y=cy+(R+14)*Math.sin(a),an=Math.abs(Math.cos(a))<.2?'middle':Math.cos(a)>0?'start':'end',dy=Math.sin(a)<-.5?-8:Math.sin(a)>.5?8:0;
    g+='<text class="lab" text-anchor="'+an+'" x="'+x.toFixed(1)+'" y="'+(y+dy).toFixed(1)+'">'+s[0]+'</text><text text-anchor="'+an+'" x="'+x.toFixed(1)+'" y="'+(y+dy+11).toFixed(1)+'"><tspan class="tf">'+s[1]+'</tspan> · <tspan class="to">'+s[2]+'</tspan></text>'});
  $('#radar').innerHTML=g+'</svg>';
})();

/* ===== 06 rivales ===== */
(function(){
  const card=$('#rv-card');
  seg($('#rv-seg'),RV.map(r=>r.n),i=>{const r=RV[i];
    card.innerHTML='<div class="rv-h '+r.k+'"><b>'+r.n+'</b><span>'+r.m+'</span></div><div class="rv-c"><div class="w"><h4>Le gano en</h4><ul>'+r.w.map(x=>'<li>'+x+'</li>').join('')+'</ul></div><div class="l"><h4>Me gana en</h4><ul>'+r.l.map(x=>'<li>'+x+'</li>').join('')+'</ul></div></div><p class="caveat">'+r.c+'</p>'+srcs(r.s)},0);
  /* dispersión: índice contra costo por tarea, eje x logarítmico */
  const W=360,H=270,L=34,Rm=14,Tp=12,Bt=36,x0=Math.log10(.8),x1=Math.log10(34);
  const X=c=>L+(Math.log10(c)-x0)/(x1-x0)*(W-L-Rm),Y=v=>Tp+(70-v)/40*(H-Tp-Bt);
  const pts=[];const lv=['L','M','H','X','Max'];
  ['f','o'].forEach(k=>EFF[k].ix.forEach((v,i)=>pts.push({k,i,c:EFF[k].c[i],v,t:EFF[k].t[i],n:(k==='f'?'Fable 5.2':'Opus 5.5')+' en '+EFF.lv[i]})));
  pts.push({k:'a',i:4,c:6.24,v:57,t:null,n:'GPT-6 Astra en Max'});
  let g='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Índice de inteligencia contra costo por tarea para Fable 5.2, Opus 5.5 y GPT-6 Astra">';
  [30,40,50,60,70].forEach(v=>{g+='<line class="ax" x1="'+L+'" x2="'+(W-Rm)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(L-5)+'" y="'+(Y(v)+3)+'" text-anchor="end">'+v+'</text>'});
  [1,3,10,30].forEach(c=>{g+='<line class="ax" y1="'+Tp+'" y2="'+(H-Bt)+'" x1="'+X(c)+'" x2="'+X(c)+'"/><text y="'+(H-Bt+13)+'" x="'+X(c)+'" text-anchor="middle">$'+c+'</text>'});
  g+='<text x="'+(W-Rm)+'" y="'+(H-6)+'" text-anchor="end">Costo por tarea, escala logarítmica</text><text x="'+L+'" y="'+(Tp-2)+'">Índice</text>';
  ['f','o'].forEach(k=>{g+='<polyline class="s'+k+'" style="fill:none;stroke-width:2" points="'+pts.filter(p=>p.k===k).map(p=>X(p.c).toFixed(1)+','+Y(p.v).toFixed(1)).join(' ')+'"/>'});
  pts.forEach((p,j)=>{const x=X(p.c),y=Y(p.v),up=p.k==='o'?13:p.k==='a'?-12:-8;g+='<circle class="s'+p.k+' dot'+(p.k==='a'?' ring':'')+'" data-j="'+j+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(p.k==='a'?8:5)+'"/><text class="t'+p.k+'" x="'+x.toFixed(1)+'" y="'+(y+up).toFixed(1)+'" text-anchor="middle">'+(p.k==='a'?'Astra':lv[p.i])+'</text><circle class="hit" data-j="'+j+'" cx="'+x.toFixed(1)+'" cy="'+(y+(p.k==='o'?7:p.k==='a'?-13:-6)).toFixed(1)+'" r="12" tabindex="0" role="button" aria-label="'+p.n+'"/>'});
  const host=$('#scatter');host.innerHTML=g+'</svg>';
  const read=$('#sc-read'),extra={f0:' Supera a Opus 5.5 en High (52) y cuesta menos que él.',f3:' Mismo índice que mi High y 63 % más caro.',f4:' El máximo medido entre 74 modelos.',o0:' El punto más barato de la gráfica.',o4:' Seis puntos menos que mi Max por 38 % del costo.',a4:' Cobra más por token que yo y aun así sale unas cuatro veces más barato por tarea que mi Max.'};
  const pick=j=>{const p=pts[j];$$('.dot',host).forEach(c=>c.classList.toggle('sel',+c.dataset.j===j));read.textContent=p.n+': índice '+p.v+', $'+p.c.toFixed(2)+' por tarea'+(p.t?', '+p.t.toFixed(1)+' minutos.':'.')+(extra[p.k+p.i]||'')};
  host.addEventListener('click',e=>{const c=e.target.closest('.hit');if(c)pick(+c.dataset.j)});
  host.addEventListener('keydown',e=>{const c=e.target.closest('.hit');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(+c.dataset.j)}});
  pick(0);
})();

/* ===== 07 carencias ===== */
(function(){
  const host=$('#gaps');
  GP.forEach(g=>host.append(h('<details class="gap '+(GPC[g.g[0]]||'')+'" data-g="'+g.g+'"><summary><b>'+g.t+'</b><em>'+g.e+'</em><small>Ver evidencia</small></summary><p>'+g.d+'</p>'+srcs(g.s)+'</details>')));
  seg($('#gp-seg'),GPF.map(f=>f[1]),i=>{const k=GPF[i][0];$$('.gap',host).forEach(c=>c.hidden=!!k&&!c.dataset.g.includes(k))},0);
})();

/* ===== 08 elegir ===== */
(function(){
  const out=$('#rt-out');
  seg($('#rt-seg'),RT.map(r=>r[0]),i=>{const r=RT[i];out.innerHTML='<div class="verdict '+r[2]+'"><small>Usa</small><b>'+r[1]+'</b><p>'+r[3]+'</p>'+srcs(r[4])+'</div>'},2);
  const ci=$('#c-in'),co=$('#c-out'),cc=$('#c-ca'),bars=$('#c-bars');
  const money=v=>'$'+(v>=100?v.toFixed(0):v>=1?v.toFixed(2):v.toFixed(3));
  function calc(){const I=+ci.value,O=+co.value/1000,ch=+cc.value/100;
    $('#c-in-o').textContent=I.toFixed(1)+' M';$('#c-out-o').textContent=Math.round(O*1000)+' mil';$('#c-ca-o').textContent=Math.round(ch*100)+' %';
    const rows=PR.map(p=>[p[0],p[1],I*(1-ch)*p[2]+I*ch*p[4]+O*p[3]]),mx=Math.max(...rows.map(r=>r[2]));
    bars.innerHTML=rows.map(r=>'<div class="cb '+r[1]+'"><span>'+r[0]+'</span><i style="--v:'+(r[2]/mx*100).toFixed(2)+'"></i><b>'+money(r[2])+'</b></div>').join('')}
  [ci,co,cc].forEach(x=>x.addEventListener('input',calc));calc();
})();

/* ===== 09 fuentes ===== */
$('#sl').innerHTML=Object.values(SRC).map(s=>'<li><small>'+s.k+'</small><a href="'+s.u+'" target="_blank" rel="noopener">'+s.s+'</a>. '+s.n+'.</li>').join('');

/* ===== arranque ===== */
if(!fromHash())setCur(0);
requestAnimationFrame(loop);
