
/* ===== fondos vivos: uno por pliego, movidos por scroll y toque ===== */
$$('.tick ul').forEach(u=>u.innerHTML+=u.innerHTML);
function bg(id,init){
  const slot=slots.find(s=>s.dataset.id===id),page=$('.page',slot),cv=h('<canvas class="bg" aria-hidden="true"></canvas>');
  slot.prepend(cv);
  const S={p:0,y:0,px:-1,py:-1,taps:[],t:0,onTap:null};
  const draw=init(cv,S);if(!draw)return S;
  const m=reg(cv,t=>{S.t=t;draw(t)});
  page.addEventListener('scroll',()=>{S.y=page.scrollTop;const mx=page.scrollHeight-page.clientHeight;S.p=mx>0?clamp(S.y/mx,0,1):0;m.dirty=true},{passive:true});
  const pos=e=>{const r=slot.getBoundingClientRect();S.px=(e.clientX-r.left)/r.width;S.py=(e.clientY-r.top)/r.height;m.dirty=true};
  slot.addEventListener('pointermove',pos,{passive:true});
  slot.addEventListener('pointerdown',e=>{if(ov)return;pos(e);S.taps.push({x:S.px,y:S.py,t:S.t});if(S.taps.length>5)S.taps.shift();S.onTap&&S.onTap(e)},{passive:true});
  slot.addEventListener('pointerleave',()=>{S.px=-1;m.dirty=true});
  return S;
}
const two=(cv,fn)=>{const ctx=cv.getContext('2d');return t=>{const {w,h:H}=fit(cv,ctx,1.5);if(!w)return;ctx.clearRect(0,0,w,H);fn(ctx,w,H,t)}};
const rng=seed=>()=>(seed=seed*16807%2147483647)/2147483647;

/* 00 · pluma: chorro turbulento visto al estilo schlieren (WebGL) */
bg('portada',(cv,S)=>{
  let gl=null;try{gl=cv.getContext('webgl',{antialias:false,alpha:false})}catch(e){}
  if(!gl)return null;
  const fs=['#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
    'uniform vec2 R;uniform float T;uniform float P;uniform float My;uniform float B;uniform float Cy;',
    'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
    'void main(){vec2 uv=gl_FragCoord.xy/R;float ar=R.x/R.y;float x=uv.x;',
    ' float xx=max(x-.06,0.);float cy=Cy+(My-Cy)*xx*.6;float wd=.024+xx*(.2+.12*P);float d=(uv.y-cy)/wd;float tb=smoothstep(.1,.5,x);',
    ' vec2 q=vec2(x*ar*5.-T*(.6+.7*P),uv.y*8.);',
    ' float f=fbm(q+vec2(0.,fbm(q*.6+T*.15)*1.6*tb));',
    ' float st=.5+.5*sin(d*13.+f*4.*tb);',
    ' float body=1.-smoothstep(.55,1.05,abs(d)+(f-.5)*1.5*tb);',
    ' float I=body*mix(st,clamp((f-.26)*2.3,0.,1.),tb)*smoothstep(.06,.1,x)*(1.+B);',
    ' vec3 hot=mix(vec3(1.,.12,.3),vec3(1.,.82,.25),smoothstep(.5,.8,f));',
    ' vec3 pc=mix(hot,vec3(.5,.85,1.),smoothstep(-.3,.3,d+(f-.5)*.9));',
    ' float vg=1.-dot(uv-.5,uv-.5)*1.3;',
    ' vec3 bgc=mix(vec3(.05,.025,.1),vec3(.3,.07,.38),clamp(uv.y*.7+.25*fbm(uv*vec2(ar,1.)*1.6+T*.03),0.,1.))*vg;',
    ' vec3 col=mix(bgc,pc,clamp(I,0.,1.)*.82);',
    ' float nz=(1.-smoothstep(.058,.064,x))*(1.-smoothstep(0.,.004,abs(uv.y-Cy)-(.018+x*.2)));',
    ' gl_FragColor=vec4(mix(col,vec3(.015,.01,.03),nz),1.);}'].join('\n');
  const mk=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o};
  const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const u={};['R','T','P','My','B','Cy'].forEach(n=>u[n]=gl.getUniformLocation(pr,n));let my=.6,cy=.6;const art=$('#jet'),slot=cv.parentElement;
  return t=>{
    const sc=Math.min(devicePixelRatio||1,1.5)*.8,W=Math.round(cv.clientWidth*sc),H=Math.round(cv.clientHeight*sc);if(!W||!H)return;
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    gl.viewport(0,0,W,H);const ra=art.getBoundingClientRect(),rs=slot.getBoundingClientRect();cy=clamp(1-(ra.top+ra.height/2-rs.top)/rs.height,.1,.9);my+=((S.px>=0?1-S.py:cy)-my)*.07;
    let b=0;for(const p of S.taps)b=Math.max(b,1-(t-p.t)/1.2);
    gl.uniform2f(u.R,W,H);gl.uniform1f(u.T,t);gl.uniform1f(u.P,S.p);gl.uniform1f(u.My,my);gl.uniform1f(u.Cy,cy);gl.uniform1f(u.B,Math.max(0,b)*.8);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
});

/* 01 · diagonales que se trazan al bajar */
bg('duelo',(cv,S)=>{
  const r=rng(3),L=[];
  for(let i=0;i<64;i++)L.push({x:r(),y:r(),a:(r()<.5?1:-1)*(.35+r()*.9),k:i%7===0?'a3':i%2?'a1':'a2',o:r()});
  S.onTap=()=>{for(let i=0;i<5;i++)L.push({x:S.px,y:S.py,a:r()*3.14,k:i%2?'a1':'a2',o:0,born:S.t});if(L.length>104)L.splice(64,L.length-104)};
  return two(cv,(c,w,H,t)=>{
    const P=.3+.7*S.p,len=Math.hypot(w,H)*1.2;c.lineCap='round';
    for(const l of L){
      const q=l.born!=null?clamp((t-l.born)/.6,0,1):clamp((P-l.o*.8)/.2,0,1);if(q<=0)continue;
      const cx=l.x*w,cy=l.y*H,dx=Math.cos(l.a),dy=Math.sin(l.a),x0=cx-dx*len/2,y0=cy-dy*len/2,x1=x0+dx*len*q,y1=y0+dy*len*q;
      let al=.24+.09*Math.sin(t*.5+l.o*9);
      if(S.px>=0){const d=(S.px*w-cx)*dy-(S.py*H-cy)*dx;al+=.5*Math.exp(-d*d/1800)}
      c.strokeStyle=rgba(l.k,al);c.lineWidth=l.k==='a3'?.7:1.2;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
      if(q<1){c.fillStyle=C[l.k];c.fillRect(x1-1.5,y1-1.5,3,3)}
    }
  });
});

/* 02 · plano: retícula de taller y suelo en perspectiva */
bg('taller',(cv,S)=>two(cv,(c,w,H,t)=>{
  const hz=H*.36,vx=w*(.5+(S.px>=0?(S.px-.5)*.3:0)),g=36,off=(S.y*.15)%g;c.lineWidth=1;
  c.strokeStyle=rgba('a2',.2);c.beginPath();
  for(let x=(w/2)%g;x<w;x+=g){c.moveTo(x,0);c.lineTo(x,hz)}
  for(let y=g-off;y<hz;y+=g){c.moveTo(0,y);c.lineTo(w,y)}
  c.stroke();
  c.strokeStyle=rgba('a1',.3);c.beginPath();for(let i=-14;i<=14;i++){c.moveTo(vx,hz);c.lineTo(vx+i*w*.24,H)}c.stroke();
  const ph=(t*.12+S.y*.0025)%1;
  for(let k=0;k<16;k++){const z=(k+ph)/16,y=hz+(H-hz)*z*z;c.strokeStyle=rgba('a1',.08+.4*z);c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  c.strokeStyle=rgba('a3',.75);c.beginPath();c.moveTo(0,hz);c.lineTo(w,hz);c.stroke();
  for(const p of S.taps){const a=t-p.t;if(a>2||a<0)continue;c.strokeStyle=rgba('a3',.7*(1-a/2));c.beginPath();c.ellipse(p.x*w,Math.max(p.y*H,hz+12),a*130,a*40,0,0,TAU);c.stroke()}
}));

/* 03 · enjambre: de la deriva al orden */
bg('agentes',(cv,S)=>{
  const r=rng(5),N=80,P=[];let lt=0;
  for(let i=0;i<N;i++)P.push({x:r(),y:r(),vx:(r()-.5)*.03,vy:(r()-.5)*.03,gx:(i%10+.5)/10,gy:(Math.floor(i/10)+.5)/8});
  return two(cv,(c,w,H,t)=>{
    const dt=Math.min(.05,Math.max(0,t-lt));lt=t;const o=S.p;
    const Q=P.map(p=>{p.x=(p.x+p.vx*dt+1)%1;p.y=(p.y+p.vy*dt+1)%1;let x=p.x+(p.gx-p.x)*o,y=p.y+(p.gy-p.y)*o;
      if(S.px>=0){const dx=S.px-x,dy=S.py-y,f=.35*Math.exp(-(dx*dx+dy*dy)*26);x+=dx*f;y+=dy*f}
      return[x*w,y*H]});
    const R2=Math.pow(Math.min(w,H)*.2,2);c.lineWidth=1;
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const dx=Q[i][0]-Q[j][0],dy=Q[i][1]-Q[j][1],d=dx*dx+dy*dy;if(d<R2){c.strokeStyle=rgba('a1',.24*(1-d/R2));c.beginPath();c.moveTo(Q[i][0],Q[i][1]);c.lineTo(Q[j][0],Q[j][1]);c.stroke()}}
    c.fillStyle=rgba('a3',.8);for(const q of Q)c.fillRect(q[0]-1.5,q[1]-1.5,3,3);
  });
});

/* respaldo 2D del mar para navegadores sin WebGL */
const OLDSEA=(cv,S)=>two(cv,(c,w,H,t)=>{
  const n=7;
  for(let k=0;k<n;k++){
    const f=k/(n-1),base=H*(.28+.115*k)-S.p*H*.16,amp=9+k*5;c.beginPath();c.moveTo(-10,H+4);
    for(let x=-10;x<=w+10;x+=8){
      let y=base+amp*Math.sin(x*.008*(1.6-f)+t*(.5+f*.4)+k*1.7)+amp*.45*Math.sin(x*.021-t*.8+k);
      for(const p of S.taps){const a=t-p.t;if(a>4||a<0)continue;const d=Math.abs(x-p.x*w);y+=20*Math.exp(-a*.9)*Math.sin(d*.05-a*6)*Math.exp(-d*.004)*Math.max(0,1-Math.abs(p.y*H-base)/(H*.5))}
      if(S.px>=0){const d=(x-S.px*w)/90;y-=16*Math.exp(-d*d)*Math.max(0,1-Math.abs(S.py*H-base)/170)}
      c.lineTo(x,y);
    }
    c.lineTo(w+10,H+4);c.fillStyle=mixa('a1','a2',f,.36);c.fill();c.strokeStyle=rgba('a3',.12+.3*f);c.lineWidth=1+f;c.stroke();
  }
});

/* utilería WebGL: un triángulo a pantalla completa y un sombreador de fragmentos */
const GLH=['#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
  'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
  'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}'].join('\n');
function glq(cv,body,names,ext){
  let gl=null;try{gl=cv.getContext('webgl',{antialias:false,alpha:false})}catch(e){}
  if(!gl)return null;
  const pre=ext&&gl.getExtension(ext)?'#extension GL_'+ext+' : enable\n#define DER 1\n':'';
  const mk=(type,src)=>{const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error('GLSL',gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,pre+GLH+'\n'+body));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const u={};names.forEach(n=>u[n]=gl.getUniformLocation(pr,n));
  let sc=matchMedia('(pointer:coarse)').matches?.7:1,ema=.016,lt=0,fr=0;const mx=Math.min(devicePixelRatio||1,1.25);
  /* resolución adaptativa: baja si los cuadros tardan, sube si sobra margen */
  const size=t=>{const dt=clamp(t-lt,0,.2);lt=t;if(dt>0){ema+=(dt-ema)*.1;if(++fr%20===0){if(ema>.036)sc=Math.max(.38,sc*.88);else if(ema<.02)sc=Math.min(mx,sc*1.06)}}
    const W=Math.round(cv.clientWidth*sc),H=Math.round(cv.clientHeight*sc);if(!W||!H)return null;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);return[W,H,ema]};
  return{gl,u,size};
}

/* 04 · mar: superficie en perspectiva con oleaje, luna y espuma; cada toque deja una onda */
bg('verdad',(cv,S)=>{
  const fs=[
    'uniform vec2 R;uniform float T;uniform float P;uniform float Mx;uniform vec3 K0;uniform vec3 K1;uniform vec3 K2;',
    'float wv(vec2 p,vec2 d,float f,float s,float k){return pow(1.-abs(sin(dot(p,d)*f+T*s)),k);}',
    'float rip(vec2 p,vec3 k){if(k.z<0.||k.z>7.)return 0.;float d=length(p-k.xy);return .16*exp(-k.z*.6)*sin(d*4.5-k.z*7.)*exp(-d*.22)*(1.-smoothstep(k.z*2.6-.5,k.z*2.6+.5,d));}',
    'float hL(vec2 p){float A=.6+.55*P;float h=.55*wv(p,vec2(.8,.6),.33,.8,1.6)+.3*wv(p,vec2(-.5,.86),.68,1.15,1.8)+.16*wv(p,vec2(.3,-.95),1.3,1.5,2.)+.09*wv(p,vec2(-.9,-.3),2.3,2.,2.2);',
    ' return (h-.5)*A+rip(p,K0)+rip(p,K1)+rip(p,K2);}',
    'float hH(vec2 p){float A=.6+.55*P;return hL(p)+A*(.07*ns(p*2.6+T*.5)+.035*ns(p*6.3-T*.8)+.018*ns(p*14.+T));}',
    'vec3 sky(vec3 d,vec3 L){float y=max(d.y,0.);vec3 c=mix(vec3(.06,.3,.36),vec3(.008,.05,.085),pow(y,.45));',
    ' float m=max(dot(d,L),0.);c+=vec3(.75,.95,.9)*(pow(m,2600.)*4.+pow(m,60.)*.16+pow(m,6.)*.05);',
    ' c+=.03*smoothstep(.55,.9,ns(d.xy*vec2(3.,9.)+vec2(T*.01,0.)))*smoothstep(0.,.3,y);return c;}',
    'void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;float A=.6+.55*P;',
    ' vec3 ro=vec3(0.,2.4-.7*P,0.),rd=normalize(vec3(uv.x,uv.y-.18-.3*P,-1.5));vec3 L=normalize(vec3(Mx,.1,-1.));',
    ' vec3 col=sky(rd,L);',
    ' if(rd.y<-.002){float t=(ro.y-A)/-rd.y;float hit=0.;',
    '  for(int i=0;i<36;i++){vec3 p=ro+rd*t;float d=p.y-hL(p.xz);if(d<.004*t+.004){hit=1.;break;}t+=d*.62;if(t>160.)break;}',
    '  if(hit>.5||t<160.){vec3 p=ro+rd*t;float e=.03+t*.006;',
    '   vec3 n=normalize(vec3(hH(p.xz-vec2(e,0.))-hH(p.xz+vec2(e,0.)),2.*e,hH(p.xz-vec2(0.,e))-hH(p.xz+vec2(0.,e))));',
    '   float fr=.02+.98*pow(1.-max(dot(n,-rd),0.),5.);vec3 rf=reflect(rd,n);rf.y=abs(rf.y);',
    '   float hh=clamp(p.y/A+.5,0.,1.);',
    '   vec3 base=vec3(.004,.06,.085)+vec3(.03,.34,.36)*pow(hh,2.2)*.55;',
    '   vec3 w=mix(base,sky(rf,L),fr);',
    '   w+=vec3(.8,1.,.95)*pow(max(dot(rf,L),0.),260.)*3.;',
    '   float fo=smoothstep(.66,.98,hh)*smoothstep(.35,.75,ns(p.xz*7.+T*.7))*exp(-t*.03);w=mix(w,vec3(.78,.94,.92),fo*.6);',
    '   col=mix(sky(vec3(rd.x,.0,rd.z),L),w,exp(-t*.016));}}',
    ' col*=.86;gl_FragColor=vec4(pow(col,vec3(.9)),1.);}'].join('\n');
  const G=glq(cv,fs,['R','T','P','Mx','K0','K1','K2']);
  if(!G)return OLDSEA(cv,S);
  const {gl,u}=G,K=[];let mx=.25,pp=0;
  S.onTap=()=>{ /* del toque en pantalla al punto del agua */
    const a=cv.clientWidth/cv.clientHeight,ux=(S.px*2-1)*a,uy=1-2*S.py,dy=uy-.18-.3*pp,l=Math.hypot(ux,dy,1.5),ry=dy/l;
    if(ry>-.02)return;const t=(2.4-.7*pp)/-ry;K.push({x:ux/l*t,z:-1.5/l*t,t:S.t});if(K.length>3)K.shift();
  };
  return t=>{
    const sz=G.size(t);if(!sz)return;pp+=(S.p-pp)*.08;mx+=(((S.px>=0?S.px:.68)-.5)*1.1-mx)*.05;
    gl.uniform2f(u.R,sz[0],sz[1]);gl.uniform1f(u.T,t);gl.uniform1f(u.P,pp);gl.uniform1f(u.Mx,mx);
    ['K0','K1','K2'].forEach((n,i)=>{const k=K[i];gl.uniform3f(u[n],k?k.x:0,k?k.z:0,k?t-k.t:-1)});
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
});

/* 05 · partitura: pentagramas que ondulan y notas que avanzan con el scroll */
(function(){
  let ac=null,on=false;const btn=$('#snd'),scale=[0,3,5,7,10,12,15,17,19,22];
  btn.addEventListener('click',()=>{
    try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){ac=null}
    if(!ac){btn.textContent='Este navegador no permite el sonido';return}
    on=!on;btn.setAttribute('aria-pressed',on);btn.textContent=on?'Silenciar el pentagrama':'Activar sonido del pentagrama';
  });
  const S=bg('funciones',(cv,S)=>{
    const r=rng(9),N=[],span=34*48;
    for(let s=0;s<4;s++)for(let j=0;j<34;j++)N.push({s,x:j*48+r()*14,p:Math.floor(r()*9)-2,red:r()<.2,beam:r()<.3});
    return two(cv,(c,w,H,t)=>{
      const gap=H/4.4,sp=clamp(H/72,7,11),off=S.y*.7+t*14;c.lineCap='round';
      for(let s=0;s<4;s++){
        const y0=gap*(s+.55),near=S.px>=0?Math.max(0,1-Math.abs(S.py*H-y0-2*sp)/150):0;
        const wav=x=>Math.sin(x*.006+t*.7+s)*5*(1+3*near*Math.exp(-Math.pow((x/w-S.px)*5,2)));
        c.strokeStyle=rgba('a2',.3);c.lineWidth=1;
        for(let l=0;l<5;l++){c.beginPath();for(let x=0;x<=w+12;x+=12){const y=y0+l*sp+wav(x);x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
        const sh=off*(s%2?-1:1)*(.6+s*.15);
        for(const n of N){if(n.s!==s)continue;
          for(let x=((n.x-sh)%span+span)%span-20;x<w+20;x+=span){
            const y=y0+(6-n.p)*sp/2+wav(x),rx=sp*.64,up=n.p<3;
            c.fillStyle=c.strokeStyle=n.red?rgba('a1',.7):rgba('a2',.5);
            c.beginPath();c.ellipse(x,y,rx,sp*.46,-.35,0,TAU);c.fill();
            const sx=up?x+rx*.9:x-rx*.9,sy=up?y-sp*3.2:y+sp*3.2;c.lineWidth=1.2;c.beginPath();c.moveTo(sx,y);c.lineTo(sx,sy);c.stroke();
            if(n.beam){c.lineWidth=sp*.42;c.lineCap='butt';c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+26,sy+(up?-4:4));c.stroke();c.lineCap='round'}
          }
        }
        c.strokeStyle=rgba('a2',.3);c.lineWidth=1;
        for(let x=((-sh)%192+192)%192;x<w;x+=192){c.beginPath();c.moveTo(x,y0+wav(x));c.lineTo(x,y0+4*sp+wav(x));c.stroke()}
      }
      for(const p of S.taps){const a=t-p.t;if(a>1.2||a<0)continue;c.strokeStyle=rgba('a1',.8*(1-a/1.2));c.lineWidth=2;c.beginPath();c.arc(p.x*w,p.y*H,8+a*60,0,TAU);c.stroke()}
    });
  });
  S.onTap=e=>{
    if(!on||!ac||e.target.closest('#snd'))return;
    try{const f=196*Math.pow(2,scale[clamp(Math.floor((1-S.py)*scale.length),0,scale.length-1)]/12),o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;
      o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.16,n+.015);g.gain.exponentialRampToValueAtTime(.001,n+.9);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+.95)}catch(_){}
  };
})();

/* 06 · trama: semitono de imprenta en cinco tintas */
bg('rivales',(cv,S)=>two(cv,(c,w,H,t)=>{
  const g=Math.max(16,w/54);
  for(let y=g/2,j=0;y<H;y+=g,j++)for(let x=j%2?g:g/2;x<w;x+=g){
    let v=.5+.5*Math.sin(x*.012+t*.5+S.y*.006)*Math.cos(y*.01-t*.3);
    if(S.px>=0){const dx=x-S.px*w,dy=y-S.py*H;v+=1.1*Math.exp(-(dx*dx+dy*dy)/9000)}
    const rad=g*.4*clamp(v,0,1.25);if(rad<.7)continue;
    c.fillStyle=rgba(INK[Math.floor((x+y*.6)/(w+H*.6)*5+S.p*3)%5],.17);c.beginPath();c.arc(x,y,rad,0,TAU);c.fill();
  }
}));

/* 07 · grietas que avanzan al bajar */
bg('carencias',(cv,S)=>{
  const r=rng(21),K=[];
  const crack=(x,y,a,n,born)=>{const pts=[[x,y]];for(let i=0;i<n;i++){a+=(r()-.5)*1.1;x+=Math.cos(a)*.03;y+=Math.sin(a)*.03;pts.push([x,y]);if(n>12&&r()<.12)crack(x,y,a+(r()<.5?1:-1)*(.6+r()*.6),Math.floor(n*.45),born)}K.push({pts,born})};
  crack(0,.2,.3,40);crack(1,.5,3.3,40);crack(.4,1,-1.4,36);crack(.9,0,2.2,30);
  S.onTap=()=>{if(K.length<70)crack(S.px,S.py,r()*TAU,16,S.t)};
  return two(cv,(c,w,H,t)=>{
    const P=.28+.72*S.p;c.lineJoin='round';
    for(const k of K){const q=k.born!=null?clamp((t-k.born)/.5,0,1):P,n=Math.max(1,Math.floor((k.pts.length-1)*q));
      c.beginPath();for(let i=0;i<=n;i++){const p=k.pts[i];i?c.lineTo(p[0]*w,p[1]*H):c.moveTo(p[0]*w,p[1]*H)}
      c.strokeStyle=rgba('a1',.36);c.lineWidth=1.5;c.stroke();c.strokeStyle=rgba('a2',.28);c.lineWidth=.5;c.stroke()}
  });
});

/* 08 · rutas: pistas de circuito con pulsos */
bg('elegir',(cv,S)=>{
  const r=rng(33),R=[];let boost=0,lt=0,acc=0;
  for(let i=0;i<22;i++){const pts=[[Math.round(r()*20),Math.round(r()*30)]];let hz=r()<.5;
    for(let k=0;k<7;k++){const p=pts[pts.length-1],d=Math.round((r()-.5)*14)||3;pts.push(hz?[p[0]+d,p[1]]:[p[0],p[1]+d]);hz=!hz}
    R.push({pts,ph:r(),sp:.05+r()*.08})}
  S.onTap=()=>{boost=1.5};
  return two(cv,(c,w,H,t)=>{
    const dt=Math.min(.05,Math.max(0,t-lt));lt=t;boost*=.96;acc+=dt*(1+boost*6);const gx=w/20,gy=H/30;
    for(const o of R){
      const P=o.pts.map(p=>[p[0]*gx,p[1]*gy]),seg=[];let tot=0;
      c.strokeStyle=rgba('a2',.2);c.lineWidth=1;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
      c.fillStyle=rgba('a2',.45);c.fillRect(P[0][0]-2,P[0][1]-2,4,4);
      for(let i=1;i<P.length;i++){const l=Math.abs(P[i][0]-P[i-1][0])+Math.abs(P[i][1]-P[i-1][1]);seg.push(l);tot+=l}
      let d=((o.ph+acc*o.sp+S.y*.0015)%1)*tot;
      for(let i=0;i<seg.length;i++){if(d<=seg[i]){const f=seg[i]?d/seg[i]:0,x=P[i][0]+(P[i+1][0]-P[i][0])*f,y=P[i][1]+(P[i+1][1]-P[i][1])*f;c.fillStyle=rgba('a1',.2);c.fillRect(x-7,y-7,14,14);c.fillStyle=C.a1;c.fillRect(x-2.5,y-2.5,5,5);break}d-=seg[i]}
    }
  });
});

/* 09 · papel: marcas de registro de imprenta */
bg('fuentes',(cv,S)=>two(cv,(c,w,H,t)=>{
  const g=64,oy=(S.y*.2)%g,dx=Math.sin(t*.25)*8;c.lineWidth=1;
  for(let y=g-oy,j=0;y<H;y+=g,j++)for(let x=g/2+dx,i=0;x<w;x+=g,i++){let al=.24;if(S.px>=0){const ex=x-S.px*w,ey=y-S.py*H;al+=.6*Math.exp(-(ex*ex+ey*ey)/8000)}
    c.strokeStyle=al>.3?rgba(INK[(i+j)%5],al):rgba('ink2',al);c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.moveTo(x,y-4);c.lineTo(x,y+4);c.stroke()}
}));

/* 09 · la barra: lata, vaso y líquido trazados rayo por rayo; el scroll abre y sirve */
(function(){
  const FL=[[.50,.51,1],[1,.52,.2],[.16,.78,.62],[.95,.74,.2],[1,.36,.62]],NAMES=['Cerrada','Se abre','Se inclina','Se sirve','Servida'],
    CAPS=['Aluminio pintado con gotas de condensación. Desliza sobre la escena: la lata gira y cambia de color.','La anilla sube y aparece la boca.','La lata se levanta hacia el vaso y los reflejos de la barra recorren el metal.','El chorro cae, el nivel sube y la espuma crece. El vidrio refleja y deforma lo que tiene detrás.','La lata vuelve a su lugar. Todo sin un solo archivo de imagen.'];
  const chips=$('#hud .chips'),stepEl=$('#bar-step'),capEl=$('#bar-cap'),readEl=$('#bar-read'),play=$('#bar-play'),spin=$('#spin'),scn=$('#scn'),pg=scn.closest('.page');
  let sp=0,spT=0,auto=null,pe=0,hc=FL[0].slice(),fi=0;
  INK.forEach((k,i)=>{const b=h('<button class="chip" type="button" aria-pressed="'+(i===0)+'" aria-label="Color '+(i+1)+'" style="--c:var(--'+k+')"></button>');b.addEventListener('click',()=>{spT=i*1.4});chips.append(b)});
  let drag=null;
  spin.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX};try{spin.setPointerCapture(e.pointerId)}catch(_){}});
  spin.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;spT+=(e.clientX-drag.x)*.013;drag.x=e.clientX});
  const end=e=>{if(drag&&drag.id===e.pointerId)drag=null};spin.addEventListener('pointerup',end);spin.addEventListener('pointercancel',end);
  play.addEventListener('click',()=>{if(auto!=null&&auto<1){auto=null;play.textContent='Servir sola';return}auto=0;play.textContent='Pausar'});
  const fs=[
    'uniform vec2 R;uniform float T;uniform float F;uniform float Sp;uniform float Op;uniform float Lv;uniform float Fh;',
    'uniform vec2 Cp;uniform vec2 Cs;uniform vec2 Ta;uniform vec2 M;uniform vec3 Hc;uniform vec3 St;',
    'const float GX=.72;const vec3 LD=vec3(-.4082,.7711,.4899);',
    'float smax(float a,float b,float k){float h=clamp(.5+.5*(a-b)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}',
    'float sdBox(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}',
    'vec3 toCan(vec3 p){vec2 w=p.xy-Cp;return vec3(w.x*Cs.x-w.y*Cs.y,w.x*Cs.y+w.y*Cs.x,p.z);}',
    'float canD(vec3 q){float rr=.33-.055*smoothstep(.43,.6,q.y)-.03*(1.-smoothstep(-.61,-.5,q.y));',
    ' float d=smax(length(q.xz)-rr,abs(q.y)-.61,.03);',
    ' d=max(d,-max(length(q.xz)-.245,abs(q.y-.62)-.025));',
    ' if(Op>.01)d=max(d,-max(length((q.xz-vec2(.12,0.))*vec2(1.,.8))-.085*Op,abs(q.y-.6)-.07));',
    ' vec3 tq=q-vec3(.03,.607,0.);tq.xy=vec2(tq.x*Ta.x-tq.y*Ta.y,tq.x*Ta.y+tq.y*Ta.x);',
    ' return min(d,sdBox(tq-vec3(-.085,0.,0.),vec3(.07,.006,.04))-.006);}',
    'vec2 mO(vec3 p){vec2 r=vec2(max(p.y,-1.7-p.z),1.);',
    ' float dc=canD(toCan(p));if(dc<r.x)r=vec2(dc,2.);',
    ' vec2 g=p.xz-vec2(GX,0.);float rg=.335+.045*p.y,rl=length(g);',
    ' if(Lv>.1){float dl=max(rl-(rg-.03),max(p.y-Lv,.085-p.y));if(dl<r.x)r=vec2(dl,5.);',
    '  if(Fh>.006){float df=max(rl-(rg-.03),max(p.y-(Lv+Fh+.012*ns(g*26.+T*.3)),Lv-p.y));if(df<r.x)r=vec2(df,7.);}}',
    ' if(St.z>.01){float w=.027*St.z*(1.+.25*sin(p.y*22.-T*16.));float ds=max(length(vec2(p.x-St.x-.012*sin(p.y*9.-T*7.),p.z))-w,max(p.y-St.y,Lv-.03-p.y));if(ds<r.x)r=vec2(ds,6.);}',
    ' return r;}',
    'float mG(vec3 p){float rg=.335+.045*p.y,rl=length(p.xz-vec2(GX,0.));return max(max(rl-rg,max(p.y-1.25,-p.y)),-max(rl-(rg-.028),.07-p.y));}',
    'vec3 nO(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*mO(p+e.xyy).x+e.yyx*mO(p+e.yyx).x+e.yxy*mO(p+e.yxy).x+e.xxx*mO(p+e.xxx).x);}',
    'vec3 nG(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*mG(p+e.xyy)+e.yyx*mG(p+e.yyx)+e.yxy*mG(p+e.yxy)+e.xxx*mG(p+e.xxx));}',
    'vec2 trO(vec3 ro,vec3 rd){float t=.02;float id=0.;for(int i=0;i<72;i++){vec2 h=mO(ro+rd*t);if(h.x<.0012*t+.0006){id=h.y;break;}t+=h.x*.8;if(t>24.)break;}return vec2(t,id);}',
    'vec2 trR(vec3 ro,vec3 rd){float t=.03;float id=0.;for(int i=0;i<34;i++){vec2 h=mO(ro+rd*t);if(h.x<.004){id=h.y;break;}t+=h.x*.9;if(t>7.)break;}return vec2(t,id);}',
    'float trG(vec3 ro,vec3 rd){float t=.02;for(int i=0;i<46;i++){float h=mG(ro+rd*t);if(h<.0015)return t;t+=h*.85;if(t>12.)break;}return -1.;}',
    'float shd(vec3 ro){float r=1.,t=.05;for(int i=0;i<18;i++){float h=mO(ro+LD*t).x;r=min(r,9.*h/t);t+=clamp(h,.04,.3);if(r<.02||t>4.)break;}return clamp(r,0.,1.);}',
    /* la barra que se refleja: muro oscuro, luz indirecta de cornisa, línea bajo repisa, paneles laterales y botellas desenfocadas */
    'vec3 env(vec3 d){float y=d.y;vec3 c=mix(vec3(.01,.008,.007),vec3(.04,.029,.022),smoothstep(-.15,.7,y));',
    ' c+=vec3(1.,.68,.38)*.26*exp(-pow((y-.5)*8.,2.))*(.8+.2*sin(d.x*3.+T*.15))+vec3(1.,.72,.45)*.035*smoothstep(-.1,.5,y)*(1.-smoothstep(.5,.75,y));',
    ' c+=vec3(1.,.78,.5)*.6*exp(-pow((y+.15)*40.,2.))*step(d.z,0.);',
    ' c+=vec3(1.,.94,.86)*1.7*smoothstep(.5,.8,abs(d.x))*(1.-smoothstep(.2,.8,abs(y-.25)))*step(-.6,d.z);',
    ' if(d.z<-.05){vec2 u=d.xy/-d.z;float band=smoothstep(-.13,-.09,u.y)*(1.-smoothstep(.1,.17,u.y));',
    '  c*=.82+.18*smoothstep(.015,.04,abs(fract(u.x*2.6)-.5));',
    '  vec2 c2=u*vec2(10.,10.)+vec2(T*.02,0.),id=floor(c2),f=fract(c2)-.5+(vec2(hs(id+3.),hs(id+7.))-.5)*.4;float hh=hs(id);',
    '  float disc=(1.-smoothstep(.1,.36,length(f)))*step(.42,hh);',
    '  c+=disc*band*mix(vec3(1.,.62,.22),mix(vec3(.35,.8,.45),vec3(.9,.25,.2),step(.5,hs(id+11.))),step(.72,hh))*.5*(.7+.3*sin(T*(.4+hh)+hh*30.));}',
    ' return c;}',
    'vec3 ink(float k){if(k<.5)return vec3(.55,.56,1.);if(k<1.5)return vec3(1.,.58,.31);if(k<2.5)return vec3(.23,.83,.67);if(k<3.5)return vec3(.94,.77,.29);return vec3(1.,.43,.67);}',
    'vec3 obj(vec3 p,vec3 rd,float id,vec3 n){vec3 Rf=reflect(rd,n);float dif=max(dot(n,LD),0.),fr=pow(1.-max(dot(n,-rd),0.),5.);',
    ' if(id<2.5){vec3 q=toCan(p);',
    '  if(Op>.05&&q.y>.52&&q.y<.598&&length((q.xz-vec2(.12,0.))*vec2(1.,.8))<.085*Op+.004)return vec3(.01);',
    '  if(abs(q.y)<.46){float a=atan(q.z,q.x)+Sp;vec3 alb=Hc*(.5+.4*smoothstep(-.5,.5,q.y));',
    '   float by=(q.y+.42)/.024;if(by>0.&&by<5.)alb=ink(floor(by))*.9;',
    '   float aw=mod(a+3.14159,6.28318)-3.14159;float dr=length(vec2(aw*.33,q.y-.1));',
    '   alb=mix(alb,vec3(.96,.94,.9),clamp((1.-smoothstep(.004,.014,abs(dr-.12)))+(1.-smoothstep(.022,.032,dr)),0.,1.));',
    '   vec2 cu=vec2(a*.33,q.y)*30.,ci=floor(cu),cf=fract(cu)-.5+(vec2(hs(ci),hs(ci+5.))-.5)*.5;float drop=(1.-smoothstep(.08,.28,length(cf)))*step(.5,hs(ci+9.));',
    '   vec3 ax=vec3(Cs.y,Cs.x,0.),tx=normalize(cross(ax,n));n=normalize(n+(tx*cf.x+ax*cf.y)*drop*1.7);Rf=reflect(rd,n);vec3 er=env(Rf);',
    '   return alb*(.16+.85*dif)+er*mix(alb,vec3(1.),.35)*(.2+.75*fr)+drop*er*.3+vec3(1.,.95,.88)*pow(max(dot(Rf,LD),0.),40.)*.5;}',
    '  float br=.88+.12*ns(vec2(atan(q.z,q.x)*40.,q.y*3.));return env(Rf)*vec3(.84,.86,.9)*br*(.5+.5*fr)+vec3(.05)*dif;}',
    ' if(id<5.5){float a=atan(p.z,p.x-GX);float bub=smoothstep(.74,.93,ns(vec2(a*5.,p.y*24.-T*1.7)));',
    '  return mix(Hc*.22,Hc*1.1,.3+.7*dif)*(.55+.6*smoothstep(-.6,.6,n.x))+bub*vec3(.85)*.3+env(Rf)*.07;}',
    ' if(id<6.5)return Hc*(.5+.7*dif)+env(Rf)*(.12+.5*fr)+vec3(.3)*pow(max(dot(Rf,LD),0.),30.);',
    ' return vec3(.97,.94,.87)*(.5+.55*dif)*(.82+.3*ns(p.xz*42.));}',
    'vec3 shade(vec3 ro,vec3 rd,vec2 h){if(h.y<.5)return env(rd);vec3 p=ro+rd*h.x,n=nO(p);if(h.y>1.5)return obj(p,rd,h.y,n);',
    ' float fr=pow(1.-max(dot(n,-rd),0.),5.),dif=max(dot(n,LD),0.);',
    ' float ao=clamp(mO(p+n*.16).x/.16,0.,1.)*(.55+.45*clamp(mG(p+n*.12)/.12,0.,1.));',
    ' vec3 alb=vec3(.026,.022,.02)*(.8+.4*ns(p.xz*3.)+.25*ns(p.xz*19.))+vec3(.03,.024,.018)*smoothstep(.47,.5,ns(p.xz*1.3+ns(p.xz*4.)*2.))*(1.-smoothstep(.5,.53,ns(p.xz*1.3+ns(p.xz*4.)*2.)));',
    ' vec3 col=alb*(.3+1.7*dif*shd(p+n*.01))*ao;',
    ' vec3 rr=normalize(reflect(rd,n)+.012*(vec3(ns(p.xz*37.),0.,ns(p.zx*41.))-.5));vec2 h2=trR(p+n*.01,rr);',
    ' vec3 rc=h2.y>1.5?obj(p+rr*h2.x,rr,h2.y,nO(p+rr*h2.x)):env(rr);',
    ' return mix(col,rc*(.5+.5*ao),.1+.6*fr);}',
    'void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;',
    ' vec3 ro=vec3(.1+M.x,1.5+M.y,5.6),ta=vec3(.1,1.25,0.);vec3 ww=normalize(ta-ro),uu=normalize(cross(ww,vec3(0.,1.,0.))),vv=cross(uu,ww);',
    ' vec3 rd=normalize(uv.x*uu+uv.y*vv+F*ww);',
    ' vec2 h=trO(ro,rd);float tg=trG(ro,rd);vec3 col;',
    ' if(tg>0.&&(h.y<.5||tg<h.x)){vec3 pg=ro+rd*tg,ng=nG(pg);float gF=.04+.96*pow(1.-abs(dot(ng,rd)),5.);',
    '  vec3 r2=normalize(mix(rd,refract(rd,ng,.75),.35));vec2 h2=trO(pg,r2);col=shade(pg,r2,h2)*vec3(.93,.98,.96);',
    '  vec3 rf=reflect(rd,ng);col=mix(col,env(rf),min(gF,.85))+vec3(1.,.95,.9)*pow(max(dot(rf,LD),0.),70.)*.6;}',
    ' else col=shade(ro,rd,h);',
    ' col*=1.-.38*dot(uv*.5,uv*.5);col=1.-exp(-col*1.8);col=mix(col,col*col*(3.-2.*col),.5);gl_FragColor=vec4(pow(col,vec3(.4545)),1.);}'].join('\n');
  const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  bg('barra',(cv,S)=>{
    const G=glq(cv,fs,['R','T','F','Sp','Op','Lv','Fh','Cp','Cs','Ta','M','Hc','St']);
    if(!G){readEl.textContent='Este navegador no expone WebGL: la escena 3D no puede dibujarse aquí.';return null}
    const {gl,u}=G;let mx=0,my=0,lt=0,ly=-1,last='';
    return t=>{
      const sz=G.size(t);if(!sz)return;const dt=clamp(t-lt,0,.1);lt=t;
      if(ly>=0&&Math.abs(S.y-ly)>2&&auto!=null){auto=null;play.textContent='Servir sola'}ly=S.y;
      if(auto!=null){auto=Math.min(1,auto+dt/7);if(auto>=1)play.textContent='Repetir'}
      const tp=auto!=null?auto:clamp(S.y/Math.max(1,scn.offsetTop+scn.offsetHeight-pg.clientHeight),0,1);pe+=(tp-pe)*(reduced?1:.1);sp+=(spT-sp)*.12;
      const i=((Math.round(spT/1.4)%5)+5)%5;if(i!==fi){fi=i;[...chips.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
      for(let k=0;k<3;k++)hc[k]+=(FL[fi][k]-hc[k])*.08;
      const p=pe,o=ss(.14,.26,p),l=ss(.3,.46,p)*(1-ss(.86,.97,p)),q=ss(.47,.82,p),th=l*1.83,c=Math.cos(th),s=Math.sin(th);
      const cx=-.62+(.033+.62)*l,cy=.61+(2.1-.61)*ss(0,.8,l),lv=.085+q*.93,fh=q>0?.02+.1*ss(0,.5,q)-.05*ss(.9,1,p):0;
      const st=ss(.47,.5,p)*(1-ss(.8,.84,p))*(l>.9?1:0),mxw=cx+(.12*c+.61*s),myw=cy+(-.12*s+.61*c);
      const a=cv.clientWidth/cv.clientHeight;mx+=((S.px>=0?(S.px-.5)*.7:0)-mx)*.05;my+=((S.px>=0?(.5-S.py)*.3:0)-my)*.05;
      gl.uniform2f(u.R,sz[0],sz[1]);gl.uniform1f(u.T,t);gl.uniform1f(u.F,Math.min(3.73,4.48*a));gl.uniform1f(u.Sp,sp);gl.uniform1f(u.Op,o);gl.uniform1f(u.Lv,lv);gl.uniform1f(u.Fh,Math.max(0,fh));
      gl.uniform2f(u.Cp,cx,cy);gl.uniform2f(u.Cs,c,s);gl.uniform2f(u.Ta,Math.cos(o*.9),Math.sin(o*.9));gl.uniform2f(u.M,mx,my);gl.uniform3f(u.Hc,hc[0]*.9,hc[1]*.9,hc[2]*.9);gl.uniform3f(u.St,mxw+.01,myw-.02,st);
      gl.drawArrays(gl.TRIANGLES,0,3);
      const k=p<.14?0:p<.3?1:p<.47?2:p<.86?3:4,txt='0'+(k+1)+' · '+NAMES[k];if(txt!==last){last=txt;stepEl.textContent=txt;capEl.textContent=CAPS[k]}
      if(Math.floor(t)!==Math.floor(t-dt))readEl.textContent=sz[0]+' × '+sz[1]+' px · hasta 72 pasos por rayo, más sombras, reflejos y refracción · '+Math.round(1/Math.max(sz[2],.001))+' cuadros por segundo. La resolución se ajusta sola para mantener la fluidez.';
    };
  });
})();

/* título con lava: metabolas de cinco tintas recortadas con la forma de las letras */
(function(){
  const mast=$('.mast');if(!mast)return;const cv=h('<canvas aria-hidden="true"></canvas>'),ctx=cv.getContext('2d');
  if(!ctx||!('letterSpacing' in ctx))return; /* sin esta función se queda el degradado animado por CSS */
  const word=mast.textContent;mast.append(cv);mast.classList.add('lava');
  const lo=document.createElement('canvas'),lx=lo.getContext('2d'),r=rng(77),B=[];
  for(let i=0;i<10;i++)B.push({x:(i+.5)/10+(r()-.5)*.06,ph:r()*TAU,sp:.16+r()*.24,r:.2+r()*.14,k:i%5,dx:r()*TAU});
  const m=reg(cv,t=>{
    const cs=getComputedStyle(mast),{w,h:H}=fit(cv,ctx);if(!w)return;
    const gw=Math.max(24,Math.round(w/4)),gh=Math.max(8,Math.round(H/4));if(lo.width!==gw||lo.height!==gh){lo.width=gw;lo.height=gh}
    const im=lx.createImageData(gw,gh),d=im.data,ar=w/H,base=RGB.ink,P=B.map(b=>[(b.x+.03*Math.sin(t*.4+b.dx))*ar,.5+.7*Math.sin(t*b.sp+b.ph),b.r*b.r,RGB[INK[b.k]]]);
    for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
      const X=x/gw*ar,Y=y/gh;let f=0,cr=0,cg=0,cb=0;
      for(const b of P){const dx=X-b[0],dy=Y-b[1],q=b[2]/(dx*dx+dy*dy+1e-4);f+=q;cr+=b[3][0]*q;cg+=b[3][1]*q;cb+=b[3][2]*q}
      const a=clamp((f-1.1)*2.6,0,1),gl=clamp((f-1.6)*.5,0,.35),i=(y*gw+x)*4;
      d[i]=base[0]+(cr/f-base[0])*a+(255-cr/f)*gl*a;d[i+1]=base[1]+(cg/f-base[1])*a+(255-cg/f)*gl*a;d[i+2]=base[2]+(cb/f-base[2])*a+(255-cb/f)*gl*a;d[i+3]=255;
    }
    lx.putImageData(im,0,0);
    ctx.globalCompositeOperation='source-over';ctx.imageSmoothingEnabled=true;ctx.drawImage(lo,0,0,w,H);
    ctx.globalCompositeOperation='destination-in';ctx.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;ctx.letterSpacing=cs.letterSpacing;ctx.textBaseline='alphabetic';
    const mt=ctx.measureText(word),fsz=parseFloat(cs.fontSize),box=H-fsz*.2,asc=mt.fontBoundingBoxAscent||fsz*.93,desc=mt.fontBoundingBoxDescent||fsz*.27;
    ctx.fillStyle='#000';ctx.fillText(word,0,fsz*.1+(box-(asc+desc))/2+asc);
    ctx.globalCompositeOperation='source-over';
  });
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{m.dirty=true});
})();
