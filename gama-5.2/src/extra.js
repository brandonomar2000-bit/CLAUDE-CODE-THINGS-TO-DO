
/* ===== audio compartido: un solo contexto, con analizador para que luces y agujas lean el sonido ===== */
const AU={ctx:null,master:null,an:null,buf:null,level:0,
  get(){if(!this.ctx){try{const A=window.AudioContext||window.webkitAudioContext;this.ctx=new A();this.master=this.ctx.createGain();this.master.gain.value=.9;this.an=this.ctx.createAnalyser();this.an.fftSize=128;this.master.connect(this.an);this.an.connect(this.ctx.destination);this.buf=new Uint8Array(this.an.frequencyBinCount)}catch(e){this.ctx=null;return null}}try{this.ctx.resume()}catch(e){}return this.ctx},
  tick(){let v=0;if(this.an){this.an.getByteFrequencyData(this.buf);for(let i=0;i<40;i++)v+=this.buf[i];v/=40*255}this.level+=(v-this.level)*.35}};

/* ===== color: funciones CIE 1931 aproximadas (Wyman, Sloan y Shirley, 2013) ===== */
const gs=(x,m,s1,s2)=>{const t=(x-m)/(x<m?s1:s2);return Math.exp(-.5*t*t)};
const cmf=l=>[1.056*gs(l,599.8,37.9,31)+.362*gs(l,442,16,26.7)-.065*gs(l,501.1,20.4,26.2),.821*gs(l,568.8,46.9,40.5)+.286*gs(l,530.9,16.3,31.1),1.217*gs(l,437,11.8,36)+.681*gs(l,459,26,13.8)];
function srgb(X,Y,Z){
  let r=3.2406*X-1.5372*Y-.4986*Z,g=-.9689*X+1.8758*Y+.0415*Z,b=.0557*X-.204*Y+1.057*Z;const mn=Math.min(r,g,b);if(mn<0){r-=mn;g-=mn;b-=mn}
  const mx=Math.max(r,g,b);if(mx>1){r/=mx;g/=mx;b/=mx}const f=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055));return[f(r),f(g),f(b)];
}
const specRGB=l=>{const c=cmf(l);return srgb(c[0]*4,c[1]*4,c[2]*4)};

/* ===== 01 · cosmos: galaxia, planeta, ciudad alienígena y naves que acuden al toque ===== */
bg('gama',(cv,S)=>{
  const r=rng(101),st=[],gx=[],ships=[],city=[];
  for(let i=0;i<230;i++)st.push([r(),r(),.4+r()*1.4,r()*TAU,.2+r()*.8]);
  for(let i=0;i<780;i++){const tt=Math.pow(r(),.6)*4.2;gx.push([.02+tt*.055,tt*1.25+(i%2)*Math.PI+(r()-.5)*.5/(.3+tt*.3),r(),tt/4.2])}
  for(let i=0;i<6;i++)ships.push({x:r(),y:.2+r()*.4,vx:(r()-.5)*.1,vy:(r()-.5)*.05,tx:-1,ty:0,tr:[]});
  for(let x=0;x<1;){const wd=.035+r()*.06;city.push([x,wd,.12+r()*.34,Math.floor(r()*4),r()]);x+=wd*(.75+r()*.6)}
  let spin=0,sv=.05,lt=0,warp=null;
  S.onTap=()=>{sv=1;warp={x:S.px,y:S.py,t:S.t};ships.slice().sort((a,b)=>Math.hypot(a.x-S.px,a.y-S.py)-Math.hypot(b.x-S.px,b.y-S.py)).slice(0,4).forEach(s=>{s.tx=S.px;s.ty=S.py})};
  return two(cv,(c,w,H,t)=>{
    const dt=Math.min(.05,Math.max(0,t-lt));lt=t;sv+=(.05-sv)*.02;spin+=sv*dt;
    const neb=(x,y,rad,k,a)=>{const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,rgba(k,a));g.addColorStop(1,rgba(k,0));c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)};
    neb(w*.25,H*.3-S.y*.1,w*.75,'a2',.17);neb(w*.85,H*.6-S.y*.15,w*.6,'a1',.1);
    for(const s of st){
      const y=((s[1]*H-S.y*.25*s[4])%H+H)%H,x=s[0]*w+(S.px>=0?(S.px-.5)*-14*s[4]:0),a=.45+.5*Math.sin(t*1.5+s[3]);
      if(warp&&t-warp.t<.7){const k=1-(t-warp.t)/.7;c.strokeStyle=rgba('ink',a*k*.6);c.lineWidth=s[2]*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+(x-warp.x*w)*.14*k,y+(y-warp.y*H)*.14*k);c.stroke()}
      c.fillStyle=rgba(s[4]>.8?'a3':'ink',a);c.fillRect(x,y,s[2],s[2]);
    }
    const gcx=w*.68,gcy=H*.24-S.y*.18,GS=Math.min(w,H)*.9;neb(gcx,gcy,GS*.17,'a3',.5);
    for(const p of gx){const an=p[1]+spin*(1.6-p[3]),x=gcx+Math.cos(an)*p[0]*GS,y=gcy+Math.sin(an)*p[0]*GS*.42+Math.cos(an)*p[0]*GS*.12,sz=p[2]<.08?2:1.2;c.fillStyle=mixa('a3',p[2]<.5?'a1':'a2',p[3],.35+.5*(1-p[3]));c.fillRect(x,y,sz,sz)}
    const px=w*.15,py=H*.52-S.y*.3,pr=Math.min(w,H)*.075;let g=c.createRadialGradient(px-pr*.4,py-pr*.4,pr*.1,px,py,pr);g.addColorStop(0,rgba('a2',.95));g.addColorStop(1,rgba('card',1));
    c.fillStyle=g;c.beginPath();c.arc(px,py,pr,0,TAU);c.fill();c.strokeStyle=rgba('a3',.65);c.lineWidth=2;c.beginPath();c.ellipse(px,py,pr*1.9,pr*.45,-.35,0,TAU);c.stroke();
    /* ciudad: agujas, cúpulas, cuernos y torres con anillo; sube con el scroll */
    const gy=H*(1.16-.3*S.p);c.strokeStyle=rgba('a2',.35);c.lineWidth=1.5;c.beginPath();c.ellipse(w*.5,gy,w*.46,H*.36,0,Math.PI,TAU);c.stroke();
    for(const b of city){
      const x=b[0]*w,bw=b[1]*w,top=gy-b[2]*H,mx=x+bw/2;g=c.createLinearGradient(0,top,0,gy);g.addColorStop(0,rgba('card',1));g.addColorStop(1,rgba('paper',1));c.fillStyle=g;c.strokeStyle=rgba('a1',.5);c.lineWidth=1;c.beginPath();
      if(b[3]===0){c.moveTo(x,gy);c.lineTo(mx-1.5,top);c.lineTo(mx+1.5,top);c.lineTo(x+bw,gy)}
      else if(b[3]===1){c.moveTo(mx-bw*.14,gy);c.lineTo(mx-bw*.14,top+bw*.5);c.arc(mx,top+bw*.5,bw*.5,Math.PI,0);c.lineTo(mx+bw*.14,top+bw*.5);c.lineTo(mx+bw*.14,gy)}
      else if(b[3]===2){c.moveTo(x,gy);c.quadraticCurveTo(x+bw*.1,top+bw,x-bw*.15,top);c.quadraticCurveTo(mx,top+bw*1.6,x+bw*1.15,top);c.quadraticCurveTo(x+bw*.9,top+bw,x+bw,gy)}
      else{c.moveTo(x+bw*.25,gy);c.lineTo(x+bw*.32,top);c.lineTo(x+bw*.68,top);c.lineTo(x+bw*.75,gy)}
      c.closePath();c.fill();c.stroke();
      if(b[3]===3){c.strokeStyle=rgba('a3',.7);c.beginPath();c.ellipse(mx,top+b[2]*H*.3,bw*.6,bw*.14,0,0,TAU);c.stroke()}
      if(b[3]===0){c.fillStyle=rgba('a1',.6+.4*Math.sin(t*2+b[4]*9));c.beginPath();c.arc(mx,top,2.5,0,TAU);c.fill()}
      c.fillStyle=rgba('a3',.75);for(let k=0;k<5;k++){const hh=(b[4]*7+k*.37)%1;if(Math.sin(t*.8+k*2+b[4]*20)>-.4)c.fillRect(mx-1+(k%2?-1:1)*bw*.07,top+(gy-top)*(.3+hh*.6),1.6,1.6)}
    }
    for(const s of ships){
      if(s.tx>=0){const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy);if(d<.03)s.tx=-1;else{s.vx+=dx/d*.9*dt;s.vy+=dy/d*.9*dt}}else{s.vx+=Math.sin(t*.7+s.y*9)*.02*dt;s.vy+=Math.cos(t*.5+s.x*7)*.02*dt}
      const sp=Math.hypot(s.vx,s.vy),mx=s.tx>=0?.5:.09;if(sp>mx){s.vx*=mx/sp;s.vy*=mx/sp}
      s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.x<-.05)s.x=1.05;if(s.x>1.05)s.x=-.05;s.y=clamp(s.y,.08,.74);s.tr.push([s.x,s.y]);if(s.tr.length>16)s.tr.shift();
      c.strokeStyle=rgba('a1',.5);c.lineWidth=1.5;c.beginPath();s.tr.forEach((q,i)=>{if(i&&Math.abs(q[0]-s.tr[i-1][0])<.5)c.lineTo(q[0]*w,q[1]*H);else c.moveTo(q[0]*w,q[1]*H)});c.stroke();
      c.save();c.translate(s.x*w,s.y*H);c.rotate(Math.atan2(s.vy*H,s.vx*w));c.fillStyle=C.ink;c.beginPath();c.moveTo(9,0);c.lineTo(-6,-4.5);c.lineTo(-3,0);c.lineTo(-6,4.5);c.closePath();c.fill();c.fillStyle=C.a3;c.fillRect(-8,-1.2,3,2.4);c.restore();
    }
  });
});
(function(){const k=$('#gm-k');setTimeout(()=>{const kb=Math.round(document.documentElement.outerHTML.length/1024);
  k.innerHTML=[['a',slots.length,'pliegos'],['g',Object.keys(SRC).length,'fuentes enlazadas'],['d',$$('canvas').length,'lienzos dibujados por código'],['f',0,'fotografías, videos o bibliotecas externas'],['a',kb+' KB','pesa la revista entera, en un solo archivo']].map(x=>'<div class="kpi '+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></div>').join('')},0)})();

/* ===== la sala: estructura con cabezas móviles, pantallas laterales y destellos medidos ===== */
const DISCO=bg('sala',(cv,S)=>{
  const r=rng(41),HD=[...Array(6)].map((_,i)=>({x:.1+i*.16,ph:r()*TAU,k:i%5,ax:.5,ay:.8}));let flash=0,lastF=-9;
  S.kick=()=>{if(!reduced&&S.t-lastF>.5){flash=1;lastF=S.t}};S.onTap=()=>S.kick();
  return two(cv,(c,w,H,t)=>{
    AU.tick();const lv=AU.level,beat=.5+.5*Math.sin(t*TAU*2),ty=H*.12;
    for(const sd of [0,1]){ /* pantallas laterales en perspectiva */
      const x0=sd?w:0,dir=sd?-1:1,pw=w*.13;c.save();c.beginPath();c.moveTo(x0,H*.2);c.lineTo(x0+dir*pw,H*.27);c.lineTo(x0+dir*pw,H*.66);c.lineTo(x0,H*.76);c.closePath();c.fillStyle=rgba('card',.95);c.fill();c.strokeStyle=rgba('ink2',.6);c.lineWidth=2;c.stroke();c.clip();
      for(let i=0;i<7;i++){const v=lv>.02&&AU.buf?AU.buf[2+i*3]/255:.22+.3*Math.abs(Math.sin(t*(1.3+i*.37)+i+sd)),bh=H*.42*v,bx=x0+dir*(i+.15)*pw/7;c.fillStyle=rgba(INK[(i+sd)%5],.8);c.fillRect(Math.min(bx,bx+dir*pw/7*.7),H*.7-bh,pw/7*.7,bh)}
      c.restore();
    }
    c.globalCompositeOperation='lighter';
    HD.forEach((f,i)=>{
      const hx=f.x*w,hy=ty+22;let tx,tyy;
      if(S.px>=0){tx=S.px+(i-2.5)*.035;tyy=S.py}else{tx=.5+.42*Math.sin(t*.5+f.ph);tyy=.72+.2*Math.sin(t*.8+f.ph*2)}
      f.ax+=(tx-f.ax)*.08;f.ay+=(tyy-f.ay)*.08;
      const ex=f.ax*w,ey=Math.max(f.ay*H,hy+30),dx=ex-hx,dy=ey-hy,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,sp=L*.11+8,col=INK[(f.k+Math.floor(t*.25+S.p*5))%5],a=.3+.4*lv+.07*beat;
      const g=c.createLinearGradient(hx,hy,ex,ey);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,.02));c.fillStyle=g;
      c.beginPath();c.moveTo(hx-nx*3,hy-ny*3);c.lineTo(ex-nx*sp,ey-ny*sp);c.lineTo(ex+nx*sp,ey+ny*sp);c.lineTo(hx+nx*3,hy+ny*3);c.closePath();c.fill();
      c.fillStyle=rgba(col,.1+.25*lv);c.beginPath();c.ellipse(ex,ey,sp*1.2,sp*.45,0,0,TAU);c.fill();f.col=col;f.an=Math.atan2(dy,dx);
    });
    if(flash>.02){c.fillStyle='rgba(255,255,255,'+(flash*.45)+')';c.fillRect(0,0,w,H*.55);flash*=.78}
    c.globalCompositeOperation='source-over';
    /* estructura de aluminio: dos cuerdas y diagonales, más dos tirantes en perspectiva */
    c.strokeStyle=rgba('ink2',.7);c.lineWidth=1.5;c.beginPath();c.moveTo(0,ty-9);c.lineTo(w,ty-9);c.moveTo(0,ty+9);c.lineTo(w,ty+9);
    for(let x=0;x<w;x+=18){c.moveTo(x,ty+9);c.lineTo(x+9,ty-9);c.lineTo(x+18,ty+9)}
    c.moveTo(0,H*.2);c.lineTo(w*.13,ty+9);c.moveTo(w,H*.2);c.lineTo(w*.87,ty+9);c.stroke();
    for(const sx of [.3,.7]){c.fillStyle=flash>.05?'#fff':rgba('ink2',.8);c.fillRect(sx*w-16,ty+12,32,5)}
    HD.forEach(f=>{const hx=f.x*w;c.fillStyle=C.card;c.strokeStyle=rgba('ink2',.9);c.lineWidth=1.5;c.fillRect(hx-10,ty+9,20,6);c.strokeRect(hx-10,ty+9,20,6);
      c.save();c.translate(hx,ty+22);c.rotate((f.an||1.57)-Math.PI/2);c.fillRect(-7,-8,14,17);c.strokeRect(-7,-8,14,17);c.fillStyle=C[f.col||'fable'];c.beginPath();c.arc(0,8,4.5,0,TAU);c.fill();c.restore()});
  });
});

/* ===== sintonizador de bulbos ===== */
(function(){
  const cv=$('#cv-tube'),ctx=cv.getContext('2d'),pow=$('#tb-pow'),sl=$('#tb-f'),out=$('#tb-o'),read=$('#tb-read'),OFF=read.textContent;
  const ST=[[90.5,'Índigo','fable',[0,3,7,10,12,10,7,3],220,'triangle'],[96.1,'Naranja','opus',[0,4,7,11,7,4],196,'sine'],[101.7,'Menta','astra',[0,2,7,9,14,9,7,2],261.6,'triangle'],[105.3,'Rosa','deep',[0,5,7,12,7,5,0,-5],174.6,'square']];
  const TS=[1.4,2.1,2.9,3.8],heat=[0,0,0,0];let on=false,timer=null,ng=null,step=0,lt=0;
  const sig=()=>{const f=+sl.value;let b=0,bi=0;ST.forEach((s,i)=>{const v=Math.exp(-Math.pow((f-s[0])/.45,2));if(v>b){b=v;bi=i}});return[b,bi]};
  const hv=()=>(heat[0]+heat[1]+heat[2]+heat[3])/4,here=()=>cur>=0&&slots[cur].dataset.id==='sala'&&!ov;
  function note(){
    const a=AU.ctx;if(!a||!on||!here()){if(ng)ng.gain.value=0;return}
    const q=sig(),s=ST[q[1]],v=hv();if(q[0]<.06||v<.08)return;
    const o=a.createOscillator(),g=a.createGain(),n=a.currentTime;o.type=s[5];o.frequency.value=s[4]*Math.pow(2,s[3][step++%s[3].length]/12);
    g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime((s[5]==='square'?.05:.11)*q[0]*v,n+.012);g.gain.exponentialRampToValueAtTime(.001,n+.3);o.connect(g);g.connect(AU.master);o.start(n);o.stop(n+.33);
  }
  pow.addEventListener('click',()=>{
    on=!on;pow.setAttribute('aria-pressed',on);pow.textContent=on?'Apagar':'Encender';const a=AU.get();
    if(on&&a&&!ng){const n=a.sampleRate,buf=a.createBuffer(1,n,n),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
      const src=a.createBufferSource(),f=a.createBiquadFilter();src.buffer=buf;src.loop=true;f.type='bandpass';f.frequency.value=2800;f.Q.value=.5;ng=a.createGain();ng.gain.value=0;src.connect(f);f.connect(ng);ng.connect(AU.master);src.start()}
    if(on&&!timer)timer=setInterval(note,175);if(!on&&timer){clearInterval(timer);timer=null;if(ng)ng.gain.value=0}
    m.dirty=true;
  });
  sl.addEventListener('input',()=>{m.dirty=true});
  /* del carmesí al naranja y al amarillo */
  const hcol=(x,a)=>{const s=[[70,6,14],[220,20,60],[255,128,24],[255,226,110]],p=clamp(x,0,1)*3,i=Math.min(2,Math.floor(p)),f=p-i;return 'rgba('+s[i].map((v,k)=>Math.round(v+(s[i+1][k]-v)*f)).join(',')+','+a+')'};
  const m=reg(cv,t=>{
    const {w,h:H}=fit(cv,ctx);if(!w)return;const dt=Math.min(.1,Math.max(0,t-lt));lt=t;
    heat.forEach((x,i)=>{heat[i]+=((on?1:0)-x)*(1-Math.exp(-dt/(on?TS[i]:1.2)))});
    const q=sig(),sg=q[0],bi=q[1],f=+sl.value,v=hv(),lv=AU.level;if(ng&&on&&here())ng.gain.value=.03*(1-sg)*v;
    let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#cfd4d9');g.addColorStop(.5,'#8d959e');g.addColorStop(1,'#c3c8ce');ctx.fillStyle=g;ctx.fillRect(0,0,w,H);
    ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.beginPath();for(let y=1.5;y<H;y+=3){ctx.moveTo(0,y);ctx.lineTo(w,y)}ctx.stroke();
    const by=10,bh=H*.58;ctx.fillStyle='#0b0a0c';ctx.fillRect(10,by,w-20,bh);
    for(let i=0;i<4;i++){
      const cx=10+(w-20)*(i+.5)/4,x=clamp(heat[i]*(1+.04*Math.sin(t*9+i*2))*(1+.35*lv),0,1.15),tw=Math.min(48,(w-20)/5.2),th=bh*.8,top=by+bh*.08,bot=top+th;
      ctx.globalCompositeOperation='lighter';g=ctx.createRadialGradient(cx,bot-th*.42,2,cx,bot-th*.42,tw*1.6);g.addColorStop(0,hcol(x,.6*x));g.addColorStop(1,hcol(x,0));ctx.fillStyle=g;ctx.fillRect(cx-tw*1.7,top-10,tw*3.4,th+20);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#2a2b30';ctx.fillRect(cx-tw*.22,top+th*.3,tw*.44,th*.5);
      ctx.strokeStyle=hcol(x,.3+.7*Math.min(1,x));ctx.lineWidth=1.6+x;ctx.lineJoin='round';ctx.beginPath();for(let k=0;k<=8;k++){const yy=bot-th*.2-k*th*.06,xx=cx+(k%2?1:-1)*tw*.1;k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx-tw/2,bot);ctx.lineTo(cx-tw/2,top+tw/2);ctx.arc(cx,top+tw/2,tw/2,Math.PI,0);ctx.lineTo(cx+tw/2,bot);ctx.closePath();
      g=ctx.createLinearGradient(cx-tw/2,0,cx+tw/2,0);g.addColorStop(0,'rgba(255,255,255,.24)');g.addColorStop(.25,'rgba(255,255,255,.03)');g.addColorStop(.8,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(255,255,255,.2)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.38)';ctx.lineWidth=1;ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(cx-tw*.32,top+tw*.35,2,th*.45);ctx.fillStyle='#3a3d44';ctx.fillRect(cx-tw*.42,bot,tw*.84,6);
    }
    const dy=by+bh+10,dh=H-dy-10,fx=n=>22+(w-44)*(n-88)/20;ctx.fillStyle='#120d08';ctx.fillRect(10,dy,w-20,dh);
    g=ctx.createLinearGradient(0,dy,0,dy+dh);g.addColorStop(0,'rgba(255,170,60,'+(.45*v)+')');g.addColorStop(1,'rgba(255,120,20,'+(.12*v)+')');ctx.fillStyle=g;ctx.fillRect(10,dy,w-20,dh);
    ctx.fillStyle=ctx.strokeStyle='rgba(255,235,200,'+(.35+.6*v)+')';ctx.font='600 9px "JetBrains Mono",monospace';ctx.textAlign='center';ctx.lineWidth=1;
    ctx.beginPath();for(let n=88;n<=108;n++){const x=fx(n);ctx.moveTo(x,dy+5);ctx.lineTo(x,dy+(n%4?10:16))}ctx.stroke();for(let n=88;n<=108;n+=4)ctx.fillText(n,fx(n),dy+27);
    ST.forEach(s=>{ctx.fillStyle=rgba(s[2],.4+.6*v);ctx.fillRect(fx(s[0])-2,dy+dh-8,4,4)});
    ctx.strokeStyle=sg>.5?C[ST[bi][2]]:'#ff5a3c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(fx(f),dy+3);ctx.lineTo(fx(f),dy+dh-3);ctx.stroke();ctx.textAlign='start';
    out.textContent=f.toFixed(1)+' MHz';
    const msg=on?(sg>.5?'Estación '+ST[bi][1]+' · señal '+Math.round(sg*100)+' %':'Entre estaciones: estática')+' · bulbos al '+Math.round(v*100)+' %':OFF;if(read.textContent!==msg)read.textContent=msg;
    if(on?v<.995:v>.005)m.dirty=true;
  });
})();

/* ===== guitarra (cuerda pulsada de Karplus-Strong) y amplificador (saturación + tono) ===== */
(function(){
  const cv=$('#cv-gtr'),ctx=cv.getContext('2d'),gS=$('#gt-g'),tS=$('#gt-t'),read=$('#gt-read');
  const OPEN=[329.63,246.94,196,146.83,110,82.41],NAME=['mi','si','sol','re','la','mi'],amp=[0,0,0,0,0,0],fr=[0,0,0,0,0,0],fbT=12;let chain=null,last=null,W=300,HH=240;
  const fxN=n=>W*.06+W*1.76*(1-Math.pow(2,-n/12)),fbH=()=>HH*.56,sy=i=>fbT+fbH()*(i+.5)/6;
  const fretAt=x=>{if(x<fxN(0))return 0;for(let n=1;n<=12;n++)if(x<=fxN(n))return n;return 12};
  function out(){
    const a=AU.get();if(!a)return null;
    if(!chain){const pre=a.createGain(),ws=a.createWaveShaper(),lp=a.createBiquadFilter(),post=a.createGain(),crv=new Float32Array(1024);for(let i=0;i<1024;i++)crv[i]=Math.tanh((i/512-1)*3);ws.curve=crv;lp.type='lowpass';pre.connect(ws);ws.connect(lp);lp.connect(post);post.connect(AU.master);chain={pre,lp,post}}
    const g=+gS.value,tn=+tS.value;chain.pre.gain.value=.6+g*g*26;chain.post.gain.value=.34/(1+g*1.6);chain.lp.frequency.value=700+tn*tn*6500;return a;
  }
  function pluck(i,n,vel){
    const a=out();if(!a)return;const f=OPEN[i]*Math.pow(2,n/12),sr=a.sampleRate,N=Math.max(2,Math.round(sr/f)),len=sr*1.7|0,buf=a.createBuffer(1,len,sr),d=buf.getChannelData(0),ring=new Float32Array(N);
    for(let k=0;k<N;k++)ring[k]=(Math.random()*2-1)*(k<N/2?1:.6);
    for(let j=0,k=0;j<len;j++){const v=ring[k],nx=(k+1)%N;ring[k]=(v+ring[nx])*.4985;d[j]=v*(vel||1);k=nx}
    const s=a.createBufferSource();s.buffer=buf;s.connect(chain.pre);s.start();amp[i]=1;fr[i]=n;m.dirty=true;DISCO.kick&&DISCO.kick();
    read.textContent='Cuerda '+(i+1)+' ('+NAME[i]+'), '+(n?'traste '+n:'al aire')+' · '+f.toFixed(1)+' Hz';
  }
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*HH]};
  cv.addEventListener('pointerdown',e=>{const p=pos(e);if(p[1]>fbT+fbH()+6)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}last=p;pluck(clamp(Math.floor((p[1]-fbT)/(fbH()/6)),0,5),fretAt(p[0]))});
  cv.addEventListener('pointermove',e=>{if(!last)return;const p=pos(e);for(let i=0;i<6;i++){const y=sy(i);if((last[1]-y)*(p[1]-y)<0)pluck(i,fretAt(p[0]),.8)}last=p});
  const up=()=>{last=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  $('#gt-riff').addEventListener('click',()=>{out();[[5,0],[5,3],[4,0],[4,2],[3,0],[3,2],[2,0],[3,2],[3,0],[4,2],[4,0],[5,3],[5,0]].forEach((q,k)=>setTimeout(()=>pluck(q[0],q[1]),k*190))});
  const lab=()=>{$('#gt-go').textContent=Math.round(gS.value*10);$('#gt-to').textContent=Math.round(tS.value*10);if(chain)out()};[gS,tS].forEach(x=>x.addEventListener('input',lab));lab();
  const m=reg(cv,t=>{
    const q=fit(cv,ctx);W=q.w;HH=q.h;if(!W)return;const w=W,H=HH,fh=fbH();
    ctx.fillStyle='#0c0a0a';ctx.fillRect(0,0,w,H);let g=ctx.createLinearGradient(0,fbT,0,fbT+fh);g.addColorStop(0,'#3b2314');g.addColorStop(.5,'#4a2c18');g.addColorStop(1,'#2e1a0e');ctx.fillStyle=g;ctx.fillRect(0,fbT,w,fh);
    ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=1;ctx.beginPath();for(let y=fbT+3;y<fbT+fh;y+=5){ctx.moveTo(0,y);ctx.lineTo(w,y+2)}ctx.stroke();
    ctx.fillStyle='rgba(240,232,214,.75)';[3,5,7,9].forEach(n=>{ctx.beginPath();ctx.arc((fxN(n-1)+fxN(n))/2,fbT+fh/2,4,0,TAU);ctx.fill()});[.3,.7].forEach(o=>{ctx.beginPath();ctx.arc((fxN(11)+fxN(12))/2,fbT+fh*o,4,0,TAU);ctx.fill()});
    for(let n=0;n<=12;n++){const x=fxN(n);g=ctx.createLinearGradient(x-2,0,x+2,0);g.addColorStop(0,'#7c858f');g.addColorStop(.5,'#f1f3f5');g.addColorStop(1,'#6b737c');ctx.fillStyle=n?g:'#e9e2d0';ctx.fillRect(x-(n?1.5:3),fbT,n?3:6,fh)}
    for(let i=0;i<6;i++){
      const y=sy(i),a=amp[i],x0=fr[i]?fxN(fr[i]):fxN(0);ctx.strokeStyle=i>2?'#c9a66b':'#e6e9ec';ctx.lineWidth=.9+i*.45;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(x0,y);
      if(a>.02)for(let x=x0;x<=w;x+=6)ctx.lineTo(x,y+Math.sin((x-x0)/(w-x0)*Math.PI)*Math.sin(t*70+i)*a*4);else ctx.lineTo(w,y);ctx.stroke();
      if(a>.02&&fr[i]){ctx.fillStyle=rgba(INK[i%5],a);ctx.beginPath();ctx.arc((fxN(fr[i]-1)+fxN(fr[i]))/2,y,6,0,TAU);ctx.fill()}amp[i]*=.955;
    }
    const ay=fbT+fh+12,ah=H-ay-8,pw=w*.42,lv=clamp(AU.level*2.2,0,1),vx=8+pw/2,vy=ay+ah*.94,vr=ah*.74;
    g=ctx.createLinearGradient(0,ay,0,ay+ah);g.addColorStop(0,'#d3d7dc');g.addColorStop(.5,'#8f979f');g.addColorStop(1,'#c5cad0');ctx.fillStyle=g;ctx.fillRect(8,ay,pw,ah);
    ctx.fillStyle='#f3ead2';ctx.beginPath();ctx.moveTo(vx,vy);ctx.arc(vx,vy,vr,Math.PI*1.18,Math.PI*1.82);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#b3261e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(vx,vy,vr-4,Math.PI*1.66,Math.PI*1.82);ctx.stroke();
    const na=Math.PI*(1.2+.6*lv);ctx.strokeStyle='#111';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(vx,vy);ctx.lineTo(vx+Math.cos(na)*(vr-6),vy+Math.sin(na)*(vr-6));ctx.stroke();
    ctx.fillStyle='rgba(255,60,40,'+(.5+.5*lv)+')';ctx.beginPath();ctx.arc(8+pw-12,ay+11,4+lv*2,0,TAU);ctx.fill();
    const gx0=16+pw,gw=w-gx0-8;ctx.fillStyle='#17130f';ctx.fillRect(gx0,ay,gw,ah);ctx.strokeStyle='rgba(214,180,120,.28)';ctx.lineWidth=1;ctx.beginPath();for(let x=gx0;x<gx0+gw;x+=5){ctx.moveTo(x,ay);ctx.lineTo(x,ay+ah)}for(let y=ay;y<ay+ah;y+=5){ctx.moveTo(gx0,y);ctx.lineTo(gx0+gw,y)}ctx.stroke();
    ctx.strokeStyle='rgba(214,180,120,'+(.25+.6*lv)+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(gx0+gw/2,ay+ah/2,ah*.34*(1+lv*.12),0,TAU);ctx.stroke();
    if(amp.some(a=>a>.02)||AU.level>.01)m.dirty=true;
  });
})();

/* ===== el color: bandas del espectro con líneas de absorción ===== */
bg('color',(cv,S)=>two(cv,(c,w,H,t)=>{
  const n=64,bw=w/n,r=rng(7);
  for(let i=0;i<n;i++){const q=specRGB(400+300*(i+.5)/n);c.fillStyle='rgba('+q+','+(.11+.05*Math.sin(t*.4+i*.3))+')';c.fillRect(i*bw,0,bw+1,H)}
  for(let k=0;k<9;k++){const x=((r()+S.y*.0004*(k%3+1)+Math.sin(t*.1+k)*.01)%1)*w;c.fillStyle=rgba('paper',.85);c.fillRect(x,0,1+r()*5,H)}
  if(S.px>=0){const g=c.createLinearGradient(S.px*w-40,0,S.px*w+40,0);g.addColorStop(0,rgba('paper',0));g.addColorStop(.5,rgba('paper',.95));g.addColorStop(1,rgba('paper',0));c.fillStyle=g;c.fillRect(S.px*w-40,0,80,H)}
}));

/* ===== Hilbert: una luz es un vector; ver es proyectarlo a tres números ===== */
(function(){
  const cv=$('#cv-hil'),ctx=cv.getContext('2d'),read=$('#hl-read'),bK=$('#hl-k'),b3=$('#hl-3'),N=31,L=i=>400+i*10,A=[...Array(N)].map((_,i)=>cmf(L(i)));
  const gau=(m,s,k)=>{const o=new Float64Array(N);for(let i=0;i<N;i++)o[i]=k*Math.exp(-.5*Math.pow((L(i)-m)/s,2));return o};
  const PRE=[['Luz de día',()=>{const o=new Float64Array(N);for(let i=0;i<N;i++)o[i]=.62+.22*Math.sin(i/N*3.1)+.06*Math.sin(i*.9);return o}],
    ['LED blanco',()=>{const a=gau(452,11,.95),b=gau(565,55,.6);return a.map((v,i)=>v+b[i])}],
    ['Atardecer',()=>{const o=new Float64Array(N);for(let i=0;i<N;i++)o[i]=.08+.85*Math.pow(i/(N-1),1.6);return o}],
    ['Amarillo puro',()=>gau(580,7,.95)]];
  let Sa=PRE[0][1](),Sb=null,mode='',W=300,HH=240,lastI=-1,ph=[1.1,4.2];
  const xyz=S=>{let X=0,Y=0,Z=0;for(let i=0;i<N;i++){X+=A[i][0]*S[i];Y+=A[i][1]*S[i];Z+=A[i][2]*S[i]}return[X,Y,Z]},YF=A.reduce((s,a)=>s+a[1],0)*.8;
  const css=S=>{const q=xyz(S);return 'rgb('+srgb(q[0]/YF,q[1]/YF,q[2]/YF)+')'};
  const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
  const solve=(M,b)=>{const d=det(M);return[0,1,2].map(k=>det(M.map((row,i)=>row.map((v,j)=>j===k?b[i]:v)))/d)};
  function kern(){ /* n = r − Aᵀ(AAᵀ)⁻¹A r vive en el núcleo: A·n = 0 */
    const r=new Float64Array(N),G=[[0,0,0],[0,0,0],[0,0,0]],b=[0,0,0];for(let i=0;i<N;i++)r[i]=Math.sin(i*.55+ph[0])+.7*Math.sin(i*1.3+ph[1]);
    for(let i=0;i<N;i++)for(let a=0;a<3;a++){b[a]+=A[i][a]*r[i];for(let c=0;c<3;c++)G[a][c]+=A[i][a]*A[i][c]}
    const y=solve(G,b),n=r.map((v,i)=>v-(A[i][0]*y[0]+A[i][1]*y[1]+A[i][2]*y[2]));let tm=1e9;for(let i=0;i<N;i++)if(n[i]<0)tm=Math.min(tm,Sa[i]/-n[i]);
    return tm>1e8||tm<.02?null:Sa.map((v,i)=>v+.95*tm*n[i]);
  }
  function three(){const P=[gau(452,6,1),gau(545,6,1),gau(612,6,1)],M=[0,1,2].map(a=>P.map(p=>p.reduce((s,v,i)=>s+A[i][a]*v,0))),c=solve(M,xyz(Sa)).map(v=>Math.max(0,v));return Sa.map((_,i)=>c[0]*P[0][i]+c[1]*P[1][i]+c[2]*P[2][i])}
  function upd(){
    Sb=mode==='k'?kern():mode==='3'?three():null;bK.setAttribute('aria-pressed',mode==='k');b3.setAttribute('aria-pressed',mode==='3');
    $('#hl-a').style.background=css(Sa);$('#hl-b').style.background=Sb?css(Sb):'transparent';
    if(mode==='k'&&!Sb)read.textContent='Esta luz es casi una sola línea: no queda dónde esconder un cambio sin volverla negativa. Prueba a imitarla con tres líneas.';
    else if(!Sb)read.textContent='Dibuja sobre la curva o elige una luz. Luego pide una luz B.';
    else{let d=0,n=0;for(let i=0;i<N;i++){d+=Math.pow(Sa[i]-Sb[i],2);n+=Sa[i]*Sa[i]}const a=xyz(Sa),b=xyz(Sb),e=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/Math.hypot(a[0],a[1],a[2]);
      read.textContent='Los espectros difieren '+Math.round(100*Math.sqrt(d/n))+' %. Para los tres conos la diferencia es '+(100*e).toFixed(1)+' %.'+(e>.01?' Esta luz queda fuera de lo que esas tres líneas alcanzan.':' Mismo color, luces distintas: lo que cambió vive en el núcleo de la proyección, 28 de las 31 dimensiones de esta malla.')}
    m.dirty=true;
  }
  bK.addEventListener('click',()=>{if(mode==='k')ph=[Math.random()*TAU,Math.random()*TAU];mode='k';upd()});b3.addEventListener('click',()=>{mode=mode==='3'?'':'3';upd()});
  const px=i=>10+(W-20)*i/(N-1),py=v=>HH-26-(HH-44)*clamp(v,0,1.25)/1.25;
  const paint=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*HH,i=clamp(Math.round((x-10)/(W-20)*(N-1)),0,N-1),v=clamp((HH-26-y)/(HH-44)*1.25,0,1.25);
    if(lastI<0)lastI=i;const a=Math.min(i,lastI),b=Math.max(i,lastI);for(let k=a;k<=b;k++)Sa[k]=v;lastI=i;upd()};
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}lastI=-1;paint(e)});cv.addEventListener('pointermove',e=>{if(lastI>=0)paint(e)});
  const up=()=>{lastI=-1};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const m=reg(cv,()=>{
    const q=fit(cv,ctx);W=q.w;HH=q.h;if(!W)return;ctx.clearRect(0,0,W,HH);ctx.fillStyle='#050506';ctx.fillRect(0,0,W,HH);
    for(let i=0;i<N-1;i++){const c=specRGB(L(i)+5);ctx.fillStyle='rgba('+c+',.6)';ctx.beginPath();ctx.moveTo(px(i),py(0));ctx.lineTo(px(i),py(Sa[i]));ctx.lineTo(px(i+1),py(Sa[i+1]));ctx.lineTo(px(i+1),py(0));ctx.closePath();ctx.fill();ctx.fillStyle='rgb('+c+')';ctx.fillRect(px(i),HH-20,px(i+1)-px(i)+1,8)}
    [['#ff6b6b',0],['#7dd87d',1],['#6ba6ff',2]].forEach(k=>{ctx.strokeStyle=k[0];ctx.globalAlpha=.55;ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();for(let i=0;i<N;i++){const y=py(A[i][k[1]]/1.9);i?ctx.lineTo(px(i),y):ctx.moveTo(px(i),y)}ctx.stroke()});ctx.globalAlpha=1;ctx.setLineDash([]);
    ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<N;i++)i?ctx.lineTo(px(i),py(Sa[i])):ctx.moveTo(px(i),py(Sa[i]));ctx.stroke();
    if(Sb){ctx.strokeStyle='#ffd27a';ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();for(let i=0;i<N;i++)i?ctx.lineTo(px(i),py(Sb[i])):ctx.moveTo(px(i),py(Sb[i]));ctx.stroke();ctx.setLineDash([])}
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='600 9px "JetBrains Mono",monospace';ctx.textAlign='center';[400,500,600,700].forEach(l=>ctx.fillText(l+' nm',clamp(px((l-400)/10),24,W-24),HH-2));ctx.textAlign='start';
    ctx.fillText('A blanca'+(Sb?' · B punteada':'')+' · finas: sensores',12,12);
  },false);
  seg($('#hl-seg'),PRE.map(p=>p[0]),i=>{Sa=PRE[i][1]();upd()},0);
})();

/* ===== condensados: un conjunto profinito como límite de paletas finitas ===== */
(function(){
  const cv=$('#cv-cond'),ctx=cv.getContext('2d'),read=$('#cd-read'),D=6,PA=[0,1,1,1,1,1],PB=[1,0,0,0,0,0];let bits=PA.slice(),both=false,W=300,HH=240;
  const xOf=(b,l)=>{let x=0;for(let k=0;k<l;k++)x+=b[k]/Math.pow(2,k+1);return x+1/Math.pow(2,l+1)},X=x=>8+(W-16)*x,Y=l=>14+(HH-62)*l/D,col=x=>'rgb('+specRGB(400+300*x)+')';
  const say=()=>{const idx=bits.reduce((s,b)=>s*2+b,0);read.textContent=both?'Los caminos 011111… y 100000… son vecinos en todos los niveles y convergen al mismo tono, 550 nm. Ahí está la costura.':'Nivel 6: 64 tonos. Tu camino '+bits.join('')+'… cae en el tramo '+(idx+1)+' de 64, cerca de '+Math.round(400+300*xOf(bits,D))+' nm. El tono exacto sería el límite de seguir eligiendo.';m.dirty=true};
  $('#cd-a').addEventListener('click',()=>{bits=PA.slice();say()});$('#cd-b').addEventListener('click',()=>{bits=PB.slice();say()});
  $('#cd-2').addEventListener('click',e=>{both=!both;e.currentTarget.setAttribute('aria-pressed',both);say()});
  cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),x=clamp(((e.clientX-r.left)/r.width*W-8)/(W-16),0,.9999),y=(e.clientY-r.top)/r.height*HH,l=clamp(Math.round((y-14)/(HH-62)*D),1,D),i=Math.floor(x*Math.pow(2,l));
    for(let k=0;k<l;k++)bits[k]=(i>>(l-1-k))&1;both=false;$('#cd-2').setAttribute('aria-pressed',false);say()});
  const m=reg(cv,()=>{
    const q=fit(cv,ctx);W=q.w;HH=q.h;if(!W)return;ctx.clearRect(0,0,W,HH);ctx.fillStyle='#050506';ctx.fillRect(0,0,W,HH);
    ctx.lineWidth=1;for(let l=0;l<D;l++)for(let i=0;i<Math.pow(2,l);i++){const x=(i+.5)/Math.pow(2,l);for(const s of [-1,1]){const cx=x+s/Math.pow(2,l+2);ctx.strokeStyle=col(cx);ctx.globalAlpha=.45;ctx.beginPath();ctx.moveTo(X(x),Y(l));ctx.lineTo(X(cx),Y(l+1));ctx.stroke()}}
    ctx.globalAlpha=1;for(let l=0;l<=D;l++)for(let i=0;i<Math.pow(2,l);i++){const x=(i+.5)/Math.pow(2,l);ctx.fillStyle=l?col(x):'#fff';ctx.beginPath();ctx.arc(X(x),Y(l),Math.max(1.6,8-l*1.15),0,TAU);ctx.fill()}
    const path=(b,dash)=>{ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(X(.5),Y(0));for(let l=1;l<=D;l++)ctx.lineTo(X(xOf(b,l)),Y(l));ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(X(xOf(b,D)),Y(D),5,0,TAU);ctx.stroke()};
    if(both){path(PA,[]);path(PB,[5,4])}else path(bits,[]);
    for(let i=0;i<W-16;i+=2){ctx.fillStyle=col(i/(W-16));ctx.fillRect(8+i,HH-36,2,10)}
    for(let i=0;i<64;i++){ctx.fillStyle=col((i+.5)/64);ctx.fillRect(X(i/64)+.5,HH-20,(W-16)/64-1,10)}
    const mx=both?.5:xOf(bits,D);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(mx),HH-40);ctx.lineTo(X(mx),HH-6);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='600 9px "JetBrains Mono",monospace';ctx.fillText('arriba: el continuo · abajo: nivel 6',10,HH-42);
  },false);
  say();
})();

/* ===== motores: retícula isométrica con cubos de alambre ===== */
bg('motores',(cv,S)=>two(cv,(c,w,H,t)=>{
  const g=34,off=(S.y*.2)%g;c.strokeStyle=rgba('a1',.15);c.lineWidth=1;c.beginPath();
  for(let x=-H;x<w+H;x+=g){c.moveTo(x+off,0);c.lineTo(x+off+H*.577,H);c.moveTo(x-off,0);c.lineTo(x-off-H*.577,H)}c.stroke();
  const cube=(cx,cy,s,a,b,k,al)=>{const P=[];for(let i=0;i<8;i++){let x=i&1?1:-1,y=i&2?1:-1,z=i&4?1:-1,ca=Math.cos(a),sa=Math.sin(a),n=x*ca-z*sa;z=x*sa+z*ca;x=n;ca=Math.cos(b);sa=Math.sin(b);n=y*ca-z*sa;y=n;P.push([cx+x*s,cy+y*s])}
    c.strokeStyle=rgba(k,al);c.lineWidth=1.3;c.beginPath();for(let i=0;i<8;i++)for(let d=0;d<3;d++){const j=i^(1<<d);if(i<j){c.moveTo(P[i][0],P[i][1]);c.lineTo(P[j][0],P[j][1])}}c.stroke()};
  const a=t*.3+S.y*.004,px=S.px>=0?S.px-.5:0;cube(w*.84,H*.2,34,a+px,.6,'a1',.55);cube(w*.1,H*.62,26,-a*.8,.9+px,'a2',.55);cube(w*.72,H*.86,44,a*.5,.4,'a3',.45);
  for(const p of S.taps){const q=t-p.t;if(q<1.2&&q>=0)cube(p.x*w,p.y*H,10+q*50,q*4,q*3,'a2',.8*(1-q/1.2))}
}));
(function(){const tiles=$('#tl-tiles'),d=$('#tl-d');seg($('#tl-seg'),TL.map(x=>x.n),i=>{const L=TL[i];tiles.innerHTML=L.t.map(x=>'<div class="tile '+L.c+'"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('');d.textContent=L.d},0)})();
