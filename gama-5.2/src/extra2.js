
/* ===== utilería de la quinta tanda ===== */
const here=id=>cur>=0&&slots[cur].dataset.id===id&&!ov;
const sst=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const n1=(x,s)=>{const i=Math.floor(x),f=x-i,a=Math.sin(i*127.1+s*311.7)*43758.5453,b=Math.sin((i+1)*127.1+s*311.7)*43758.5453,u=f*f*(3-2*f);return(a-Math.floor(a))*(1-u)+(b-Math.floor(b))*u};
function knob(host,o){
  const el=h('<div class="knob" data-gesture role="slider" tabindex="0" aria-label="'+o.label+'" aria-valuemin="'+o.min+'" aria-valuemax="'+o.max+'" style="--c:var(--'+(o.color||'a1')+')"><i></i><b></b><span>'+o.label+'</span></div>');
  let v=o.val,st=null;const sp=o.step||1;
  const set=x=>{v=clamp(Math.round(x/sp)*sp,o.min,o.max);el.firstChild.style.transform='rotate('+(-135+270*(v-o.min)/(o.max-o.min))+'deg)';el.children[1].textContent=v+(o.unit?' '+o.unit:'');el.setAttribute('aria-valuenow',v);o.on(v)};
  el.addEventListener('pointerdown',e=>{st={y:e.clientY,x:e.clientX,v,m:false};try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener('pointermove',e=>{if(!st)return;const d=(st.y-e.clientY)+(e.clientX-st.x);if(Math.abs(d)>3)st.m=true;set(st.v+d*(o.max-o.min)/230)});
  const up=()=>{if(st&&!st.m&&o.tap)o.tap(el);st=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>{st=null});
  el.addEventListener('keydown',e=>{const d=e.key==='ArrowUp'||e.key==='ArrowRight'?1:e.key==='ArrowDown'||e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();e.stopPropagation();set(v+d*(e.shiftKey?10:1)*sp)}else if((e.key==='Enter'||e.key===' ')&&o.tap){e.preventDefault();o.tap(el)}});
  host.append(el);set(v);return el;
}

/* ===== el ocaso: cielo por dispersión, nubes, montañas, lago y estrellas ===== */
(function(){
  const scn=$('#sun-scn'),pg=scn.closest('.page'),play=$('#sun-play'),phEl=$('#sun-ph'),capEl=$('#sun-cap'),readEl=$('#sun-read');let auto=null,pe=0;
  const PH=[[4,'Hora dorada','La luz cruza mucha atmósfera y pierde el azul: todo se vuelve cálido.'],[-.8,'Puesta de sol','El disco toca el horizonte. Las nubes altas siguen iluminadas desde abajo.'],[-6,'Crepúsculo civil','Todavía se lee sin luz artificial. Aparece el cinturón rosa sobre la sombra de la Tierra.'],[-12,'Crepúsculo náutico','El horizonte aún se distingue en el agua. Salen las estrellas brillantes.'],[-18,'Crepúsculo astronómico','Queda un resto de luz en el oeste. La Vía Láctea empieza a asomar.'],[-99,'Noche','El Sol está a más de 18° bajo el horizonte: cielo completamente oscuro.']];
  play.addEventListener('click',()=>{if(auto!=null&&auto<1){auto=null;play.textContent='Ver el ocaso completo';return}auto=0;play.textContent='Pausar'});
  const fs=[
    'uniform vec2 R;uniform float T;uniform float El;uniform float Az;',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return s;}',
    'const vec3 BR=vec3(.05,.115,.28);',
    'vec3 sky(vec3 d,vec3 s,float stars){float mu=dot(d,s),dy=max(d.y,0.);float am=1./(dy+.09),sm=1./max(s.y+.14,.025);',
    ' vec3 Ts=exp(-BR*sm*1.15),Tv=exp(-BR*am*.55);float day=smoothstep(-.33,.03,s.y);',
    ' vec3 c=Ts*BR*(.75*(1.+mu*mu))*am*Tv*5.*day;',
    ' c+=Ts*Tv*vec3(1.,.9,.78)*(1.-.64)/pow(1.64-1.6*mu,1.5)*.03*am*day;',
    ' float tw=smoothstep(-.36,-.03,s.y)*(1.-smoothstep(-.03,.12,s.y));',
    ' c+=mix(vec3(.95,.3,.1),vec3(.55,.2,.45),smoothstep(0.,.35,dy))*exp(-dy*5.5)*pow(mu*.5+.5,3.)*tw*.75+vec3(.1,.12,.3)*exp(-dy*2.)*tw*.25;',
    ' float nt=1.-smoothstep(-.3,-.1,s.y);c+=vec3(.006,.012,.03)*(1.-.6*dy)*(.4+.6*nt);',
    ' if(stars>.5&&nt>.01){float az=atan(d.x,-d.z);vec2 q=vec2(az*40.,d.y*64.),ci=floor(q),cf=fract(q)-.5;float h=hs(ci);',
    '  float st=(1.-smoothstep(0.,.07+.05*h,length(cf+(vec2(hs(ci+2.),hs(ci+5.))-.5)*.7)))*step(.86,h);',
    '  c+=vec3(.9,.95,1.)*st*nt*(.6+.4*sin(T*3.+h*40.))*smoothstep(.02,.2,d.y);',
    '  c+=vec3(.05,.055,.09)*smoothstep(.5,.8,fbm(vec2(az*2.+d.y*3.,d.y*4.-1.)))*nt*smoothstep(.1,.5,d.y);}',
    ' c+=Ts*vec3(1.,.95,.85)*smoothstep(.99965,.9998,mu)*14.*smoothstep(-.02,.01,d.y)*step(-.06,s.y);return c;}',
    'vec3 clouds(vec3 c,vec3 d,vec3 s){if(d.y<.02)return c;vec2 u=d.xz/(d.y+.12)*.55+vec2(T*.012,T*.004);float n=fbm(u*1.6);',
    ' float cov=smoothstep(.48,.78,n)*smoothstep(.02,.16,d.y);float lit=smoothstep(-.28,.06,s.y);',
    ' vec3 sc=exp(-BR/max(s.y+.2,.04)*1.3);vec3 base=mix(vec3(.02,.025,.05),vec3(.25,.27,.33),smoothstep(-.3,.15,s.y));',
    ' return mix(c,base+sc*vec3(1.2,.75,.6)*lit*(.35+.9*pow(dot(d,s)*.5+.5,3.))*(1.1-n),cov*.85);}',
    'void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;vec3 rd=normalize(vec3(uv.x,uv.y+.22,-1.4));float ca=cos(Az),sa=sin(Az);rd.xz=vec2(rd.x*ca-rd.z*sa,rd.x*sa+rd.z*ca);',
    ' vec3 s=normalize(vec3(.25,sin(El),-cos(El)));bool wat=rd.y<0.;vec3 d=rd;',
    ' if(wat){float rip=fbm(vec2(rd.x/-rd.y*3.+T*.2,1.5/-rd.y-T*.25));d.y=-d.y;d.x+=(rip-.5)*.07;d.y+=(rip-.5)*.04+.002;d=normalize(d);}',
    ' vec3 col=clouds(sky(d,s,wat?0.:1.),d,s);float az=atan(d.x,-d.z);vec3 hz=sky(normalize(vec3(d.x,.03,d.z)),s,0.);',
    ' for(int i=0;i<3;i++){float k=1.+float(i)*.7;float hg=(.05+.13*fbm(vec2(az*2.2*k+k*7.,k*3.))+.03*fbm(vec2(az*9.*k,k)))*(1.-float(i)*.25);',
    '  col=mix(col,mix(hz*.5,vec3(.008,.01,.016),.3+.33*float(i)),1.-smoothstep(hg-.004,hg+.004,d.y));}',
    ' float nt=1.-smoothstep(-.3,-.1,s.y);float lx=az*70.,lh=hs(vec2(floor(lx),3.));',
    ' col+=vec3(1.,.75,.4)*(1.-smoothstep(0.,.3,abs(fract(lx)-.5)))*step(.7,lh)*(1.-smoothstep(0.,.012,abs(d.y-.012-.01*lh)))*nt*1.3*(.7+.3*sin(T*2.+lh*30.));',
    ' if(wat)col=mix(vec3(.004,.01,.02),col,.35+.65*pow(1.-min(-rd.y*3.,1.),3.))*.9;',
    ' col=mix(vec3(dot(col,vec3(.299,.587,.114))),col,1.3);col=1.-exp(-max(col,0.)*1.15);gl_FragColor=vec4(pow(col,vec3(.4545)),1.);}'].join('\n');
  bg('ocaso',(cv,S)=>{
    const G=glq(cv,fs,['R','T','El','Az']);if(!G){readEl.textContent='Este navegador no expone WebGL: el cielo no puede calcularse aquí.';return null}
    const {gl,u}=G;let az=0,lt=0,ly=-1,last='';
    return t=>{
      const sz=G.size(t);if(!sz)return;const dt=clamp(t-lt,0,.1);lt=t;
      if(ly>=0&&Math.abs(S.y-ly)>2&&auto!=null){auto=null;play.textContent='Ver el ocaso completo'}ly=S.y;
      if(auto!=null){auto=Math.min(1,auto+dt/26);if(auto>=1)play.textContent='Repetir'}
      const tp=auto!=null?auto:clamp(S.y/Math.max(1,scn.offsetTop+scn.offsetHeight-pg.clientHeight),0,1);pe+=(tp-pe)*(reduced?1:.08);az+=((S.px>=0?(S.px-.5)*1.1:0)-az)*.05;
      const el=10-30*pe;gl.uniform2f(u.R,sz[0],sz[1]);gl.uniform1f(u.T,t);gl.uniform1f(u.El,el*Math.PI/180);gl.uniform1f(u.Az,az);gl.drawArrays(gl.TRIANGLES,0,3);
      const p=PH.find(x=>el>x[0]),txt=p[1]+' · Sol a '+(el>=0?'+':'−')+Math.abs(el).toFixed(1)+'°';if(txt!==last){last=txt;phEl.textContent=txt;capEl.textContent=p[2]}
      if(Math.floor(t)!==Math.floor(t-dt))readEl.textContent=sz[0]+' × '+sz[1]+' px · '+Math.round(1/Math.max(sz[2],.001))+' cuadros por segundo, con resolución adaptativa.';
    };
  });
})();

/* ===== carrera de neón: muros de luz y ciudad de letreros ===== */
(function(){
  const go=$('#rc-go'),tb=$('#rc-tb'),read=$('#rc-read');let run=false,boost=false,pos=0,sp=40,px=0,lt=0,best=0,lapT=0,lapN=0,hit=0,last='',hue=.56,hitT=-9;
  go.addEventListener('click',()=>{run=!run;go.textContent=run?'Pausar':'Arrancar'});
  const b1=()=>{boost=true;run=true;go.textContent='Pausar'},b0=()=>{boost=false};tb.addEventListener('pointerdown',b1);['pointerup','pointerleave','pointercancel'].forEach(e=>tb.addEventListener(e,b0));
  const curve=z=>Math.sin(z*.0045)*1.1+Math.sin(z*.0123+1.3)*.6,LAP=3600,hx=x=>{const q=Math.sin(x*127.137)*43758.5453;return q-Math.floor(q)},
        hl=(h,s,l,a)=>'hsla('+Math.round((((h%1)+1)%1)*360)+','+s+'%,'+l+'%,'+a+')';
  const RV=[{z:20,x:-.6,v:118,h:.5,ph:.4},{z:36,x:.55,v:134,h:.88,ph:2.3},{z:54,x:-.1,v:104,h:.07,ph:4.6}];RV.forEach(v=>{v.hist=[]});
  bg('neon',(cv,S)=>{
    const r=rng(7),CITY=[...Array(34)].map(()=>({x:r()*2.2,w:.016+r()*.052,h:.045+r()*.3,d:r(),hue:r(),win:.25+r()*.5,crown:r()<.5,sign:r()<.3,ant:r()<.35,s:r()*9}));
    CITY.sort((a,b)=>a.d-b.d);const refs=[];
    return two(cv,(c,w,H,t)=>{
      const dt=Math.min(.05,Math.max(0,t-lt));lt=t;hue=.73+.23*Math.sin(t*.22);
      const off=Math.abs(px)>1.05,tgt=off?70:run?(boost?320:195):48;sp+=(tgt-sp)*dt*(sp>tgt?1.8:.7);
      const cu=curve(pos);if(S.px>=0)px+=((S.px-.5)*2.7-px)*Math.min(1,dt*5);else px+=((run?Math.sin(t*.27)*.5:Math.sin(t*.4)*.35)-px)*dt*(run?1.6:1);
      px=clamp(px-cu*sp*dt*.0032,-1.7,1.7);pos+=sp*dt*.28;if(run){lapT+=dt;if(pos-lapN*LAP>LAP){lapN++;if(!best||lapT<best)best=lapT;lapT=0}}
      const y0=H*.45,N=46,zs=[],of=[];let o=0,dx=0,pz=1,g;
      for(let i=0;i<=N;i++){const z=Math.pow(70,i/N),dz=z-pz;dx=clamp(dx+curve(pos+z*6)*dz*.011,-1.3,1.3);o=clamp(o+dx*dz,-3,3);zs.push(z);of.push(o);pz=z}
      const OF=z=>{const f=clamp(N*Math.log(z)/Math.log(70),0,N),i=Math.floor(f);return of[i]+(of[Math.min(N,i+1)]-of[i])*(f-i)},LS=Math.min(w*.46,H*.4),P=(X,z)=>[w/2+(X-px+OF(z))*LS/z,y0+(H-y0)/z],
            gw=(col,bl,lw,fn)=>{c.strokeStyle=bl;c.lineWidth=lw*5;c.beginPath();fn();c.stroke();c.strokeStyle=col;c.lineWidth=lw;c.beginPath();fn();c.stroke()};
      /* cielo y resplandor del fondo */
      g=c.createLinearGradient(0,0,0,y0);g.addColorStop(0,'#04010a');g.addColorStop(.5,'#110730');g.addColorStop(1,'#3b1055');c.fillStyle=g;c.fillRect(0,0,w,y0);
      const vpx=w/2+(OF(70)-px)*LS/70;g=c.createRadialGradient(vpx,y0,2,vpx,y0,w*.85);g.addColorStop(0,hl(hue,100,72,.6));g.addColorStop(.3,hl(hue+.15,100,52,.2));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,y0+1);
      /* ciudad: ventanas, coronas, anuncios */
      refs.length=0;
      for(const b of CITY){
        const k=.35+b.d,par=(cu*.09+px*.045)*w*k,x=(((b.x*w-par)%(w*2.2))+w*2.2)%(w*2.2)-w*.6,bw=Math.max(6,b.w*w*k),bh=b.h*H*k,top=y0-bh;
        if(x>w+30||x+bw<-30)continue;
        c.fillStyle='rgba(4,1,12,'+(.62+.38*b.d)+')';c.fillRect(x,top,bw,bh);
        const cols=Math.max(2,Math.round(bw/8)),rows=Math.max(3,Math.round(bh/10)),cw=bw/cols*.52,rh=bh/rows*.42;
        for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const q=hx(i*7.3+j*3.17+b.s);if(q<1-b.win)continue;c.fillStyle=hl(b.hue+(q>.95?.5:0),85,q>.95?74:56,.22+.62*b.d);c.fillRect(x+bw*(i+.24)/cols,top+bh*(j+.3)/rows,Math.max(1,cw),Math.max(1,rh))}
        c.fillStyle=hl(b.hue+.5,100,62,.45+.35*b.d);c.fillRect(x+bw-2,top,2,bh);c.fillStyle=hl(b.hue+.5,100,62,.12);c.fillRect(x+bw-5,top,8,bh);
        if(b.crown){c.fillStyle=hl(b.hue,100,66,.85);c.fillRect(x,top-2,bw,3);c.fillStyle=hl(b.hue,100,60,.22);c.fillRect(x-6,top-8,bw+12,12)}
        if(b.ant){const ay=top-bh*.22;c.strokeStyle=hl(b.hue,80,62,.4);c.lineWidth=1;c.beginPath();c.moveTo(x+bw/2,top);c.lineTo(x+bw/2,ay);c.stroke();c.fillStyle='rgba(255,80,70,'+(.25+.75*Math.abs(Math.sin(t*2+b.s)))+')';c.beginPath();c.arc(x+bw/2,ay,2.2,0,TAU);c.fill()}
        if(b.sign&&bh>H*.1){const sy=top+bh*.26,sw=bw*.82,sh2=Math.max(8,bh*.16);c.fillStyle=hl(b.hue+.32,100,46,.5);c.fillRect(x+bw*.09,sy,sw,sh2);c.strokeStyle=hl(b.hue+.32,100,76,.9);c.lineWidth=1;c.strokeRect(x+bw*.09,sy,sw,sh2);c.fillStyle=hl(b.hue+.32,100,86,.85);for(let kk=0;kk<3;kk++)c.fillRect(x+bw*.12+((t*22+kk*11)%(sw*.62)),sy+sh2*(kk+.5)/3-1,sw*.22,2)}
        refs.push([x,bw,Math.min(bh*.5,(H-y0)*.3),b.hue,.05+.09*b.d]);
      }
      /* piso reflejante */
      c.fillStyle='#05020c';c.fillRect(0,y0,w,H-y0);
      g=c.createLinearGradient(0,y0,0,y0+(H-y0)*.4);g.addColorStop(0,hl(hue+.15,100,52,.16));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,y0,w,(H-y0)*.4);
      for(const q of refs){g=c.createLinearGradient(0,y0,0,y0+q[2]);g.addColorStop(0,hl(q[3],100,58,q[4]));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(q[0],y0,q[1],q[2])}
      for(let k=0;k<7;k++){const y=y0+(H-y0)*Math.pow((k+1)/8,2.2);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,y,w,1.5)}
      g=c.createLinearGradient(0,y0+(H-y0)*.1,0,H);g.addColorStop(0,'rgba(3,0,10,0)');g.addColorStop(1,'rgba(3,0,10,.88)');c.fillStyle=g;c.fillRect(0,y0,w,H-y0);
      /* trazo */
      c.lineJoin='round';
      for(const X of [-1,1])gw(hl(hue,100,74,1),hl(hue,100,58,.2),3,()=>{for(let i=0;i<=N;i++){const q=P(X,zs[i]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}});
      c.setLineDash([10,14]);c.lineDashOffset=-pos*2;gw(hl(hue+.15,100,76,.9),hl(hue+.15,100,58,.16),1.8,()=>{for(let i=0;i<=N;i++){const q=P(0,zs[i]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])}});c.setLineDash([]);
      c.strokeStyle=hl(hue+.15,95,62,.5);c.lineWidth=1.2;c.beginPath();for(let p=Math.ceil(pos/12)*12;p<pos+420;p+=12){const z=(p-pos)/6;if(z<1)continue;const a=P(-1,z),b=P(1,z);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}c.stroke();
      for(let p=Math.ceil(pos/240)*240;p<pos+420;p+=240){const z=(p-pos)/6;if(z<1.1)continue;const a=P(-1.4,z),b=P(1.4,z),hh=(H-y0)*1.8/z,hz=hue+.16*(Math.round(p/240)%3);
        gw(hl(hz,100,70,.95),hl(hz,100,55,.16),Math.max(1,4.5/z),()=>{c.moveTo(a[0],a[1]);c.lineTo(a[0],a[1]-hh*.78);c.quadraticCurveTo((a[0]+b[0])/2,a[1]-hh,b[0],b[1]-hh*.78);c.lineTo(b[0],b[1])})}
      /* rivales: posición, estela y choque */
      RV.forEach(v=>{
        v.z+=(v.v-sp)*dt*.045;if(v.z<.7){v.z=60+Math.random()*8;v.hist.length=0}if(v.z>69)v.z=69;v.h=(v.h+dt*.04)%1;
        const wz=pos+v.z*6;v.x=clamp(Math.sin(wz*.0035+v.ph)*1.1-curve(wz)*.2,-1.25,1.25);
        if(!v.hist.length||wz-v.hist[v.hist.length-1].w>1.8)v.hist.push({w:wz,x:v.x});
        while(v.hist.length>1&&(v.hist[0].w-pos)/6<.5)v.hist.shift();
        const hh=v.hist;
        for(let i=hh.length-1;i>0;i--){const za=(hh[i].w-pos)/6,zb=(hh[i-1].w-pos)/6;
          if((za-1)*(zb-1)<0&&t-hitT>1.6){const f=(1-za)/(zb-za),wx=hh[i].x+(hh[i-1].x-hh[i].x)*f;if(Math.abs(wx-px)<.15){sp*=.55;hit=1;hitT=t}}
          if(zb<.55||za>70)continue;const A=P(hh[i].x,za),B=P(hh[i-1].x,zb),ha=(H-y0)*.3/za,hb=(H-y0)*.3/zb;
          c.fillStyle=hl(v.h,100,58,.2);c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(B[0],B[1]-hb);c.lineTo(A[0],A[1]-ha);c.closePath();c.fill();
          c.strokeStyle=hl(v.h,100,78,.9);c.lineWidth=Math.max(1,2.4/zb);c.beginPath();c.moveTo(A[0],A[1]-ha);c.lineTo(B[0],B[1]-hb);c.stroke();
          c.strokeStyle=hl(v.h,100,62,.35);c.lineWidth=Math.max(2,7/zb);c.beginPath();c.moveTo(A[0],A[1]-ha);c.lineTo(B[0],B[1]-hb);c.stroke()}
      });
      RV.slice().sort((a,b)=>b.z-a.z).forEach(v=>{const q=P(v.x,v.z),s=LS*.22/v.z;if(q[1]<y0)return;
        c.fillStyle='#07030f';c.beginPath();c.moveTo(q[0],q[1]-s*.62);c.lineTo(q[0]-s*.42,q[1]);c.lineTo(q[0]+s*.42,q[1]);c.closePath();c.fill();
        gw(hl(v.h,100,76,.95),hl(v.h,100,58,.2),Math.max(1,2.2/v.z),()=>{c.moveTo(q[0],q[1]-s*.62);c.lineTo(q[0]-s*.42,q[1]);c.lineTo(q[0]+s*.42,q[1]);c.closePath()});
        c.strokeStyle=hl(v.h,100,85,.8);c.lineWidth=Math.max(1,1.6/v.z);c.beginPath();c.ellipse(q[0],q[1]-s*.1,s*.34,s*.12,0,Math.PI,TAU);c.stroke()});
      /* tu moto: aros de luz y estela que cambia de color */
      const sx=w/2,sy=H*.86,s=Math.min(LS*.26,62),tilt=clamp(S.px>=0?((S.px-.5)*2.7-px)*.5:0,-.45,.45);
      g=c.createLinearGradient(sx,sy,sx,H);g.addColorStop(0,hl(hue,100,62,.5));g.addColorStop(1,hl(hue,100,62,0));c.fillStyle=g;c.beginPath();c.moveTo(sx-s*.3,sy);c.lineTo(sx-s*.62,H);c.lineTo(sx+s*.62,H);c.lineTo(sx+s*.3,sy);c.fill();
      c.save();c.translate(sx,sy);c.rotate(tilt*.45);
      g=c.createLinearGradient(0,0,0,s*.95);g.addColorStop(0,hl(hue+.15,100,70,.9));g.addColorStop(1,hl(hue+.15,100,70,0));c.fillStyle=g;const fl=s*(.3+sp/340*(.8+.2*Math.sin(t*40)));c.beginPath();c.moveTo(-s*.2,s*.1);c.lineTo(0,s*.1+fl);c.lineTo(s*.2,s*.1);c.fill();
      c.fillStyle='#07030f';c.beginPath();c.moveTo(0,-s*.8);c.lineTo(-s*.46,s*.08);c.lineTo(-s*.2,s*.2);c.lineTo(s*.2,s*.2);c.lineTo(s*.46,s*.08);c.closePath();c.fill();
      gw(hl(hit>.1?0:hue,100,78,.95),hl(hit>.1?0:hue,100,60,.22),2.2,()=>{c.moveTo(0,-s*.8);c.lineTo(-s*.46,s*.08);c.lineTo(-s*.2,s*.2);c.lineTo(s*.2,s*.2);c.lineTo(s*.46,s*.08);c.closePath()});
      for(const sd of [-1,1]){c.strokeStyle=hl(hue+.15,100,80,.95);c.lineWidth=2.4;c.beginPath();c.ellipse(sd*s*.34,s*.02,s*.2,s*.3,sd*.22,0,TAU);c.stroke();c.strokeStyle=hl(hue+.15,100,62,.3);c.lineWidth=7;c.beginPath();c.ellipse(sd*s*.34,s*.02,s*.2,s*.3,sd*.22,0,TAU);c.stroke()}
      c.fillStyle=hl(hue,100,90,.9);c.beginPath();c.moveTo(0,-s*.5);c.lineTo(-s*.09,-s*.14);c.lineTo(s*.09,-s*.14);c.closePath();c.fill();c.restore();
      if(hit>.02){c.fillStyle='rgba(255,60,60,'+(hit*.2)+')';c.fillRect(0,0,w,H)}hit*=.9;
      if(boost){c.strokeStyle=hl(hue,100,80,.35);c.lineWidth=1;c.beginPath();for(let k=0;k<16;k++){const a=k*2.4+t,rr=w*(.2+.55*((t*2.2+k*.37)%1));c.moveTo(w/2+Math.cos(a)*rr,y0+Math.sin(a)*rr*.55+H*.2);c.lineTo(w/2+Math.cos(a)*rr*1.18,y0+Math.sin(a)*rr*.64+H*.2)}c.stroke()}
      const tm=x=>Math.floor(x/60)+':'+(x%60).toFixed(1).padStart(4,'0'),txt=Math.round(sp*1.6)+' km/h · vuelta '+(lapN+1)+' · '+tm(lapT)+(best?' · mejor '+tm(best):'')+(off?' · fuera del trazo':'');
      if(txt!==last){last=txt;read.textContent=txt}
    });
  });
})();

/* ===== el cine: telones que se abren al bajar y haz de proyector ===== */
bg('cine',(cv,S)=>{
  const r=rng(88),D=[...Array(70)].map(()=>[r(),r(),r()]);
  return two(cv,(c,w,H,t)=>{
    const op=.14+.86*S.p,cx=w/2;
    let g=c.createRadialGradient(cx,H*.42,10,cx,H*.42,w*.75);g.addColorStop(0,rgba('a3',.2+.04*Math.sin(t*23)));g.addColorStop(1,rgba('paper',0));c.fillStyle=g;c.fillRect(0,0,w,H);
    c.globalCompositeOperation='lighter';g=c.createLinearGradient(cx,0,cx,H*.62);g.addColorStop(0,rgba('a3',.3));g.addColorStop(1,rgba('a3',0));c.fillStyle=g;c.beginPath();c.moveTo(cx-6,0);c.lineTo(cx-w*.42,H*.62);c.lineTo(cx+w*.42,H*.62);c.lineTo(cx+6,0);c.fill();
    for(const d of D){const y=((d[1]+t*.012*(.5+d[2]))%1)*H*.6,x=cx+(d[0]-.5)*w*.8*(y/(H*.6));c.fillStyle=rgba('a3',.25+.45*d[2]);c.fillRect(x,y,1.5,1.5)}
    if(S.px>=0){g=c.createRadialGradient(S.px*w,S.py*H,0,S.px*w,S.py*H,90);g.addColorStop(0,rgba('a3',.22));g.addColorStop(1,rgba('a3',0));c.fillStyle=g;c.fillRect(S.px*w-90,S.py*H-90,180,180)}
    c.globalCompositeOperation='source-over';
    for(const sd of [-1,1]){ /* telón de terciopelo: pliegues que se recogen */
      const edge=cx+sd*w*.5*op,n=Math.ceil((w/2-Math.abs(edge-cx))/13)+2;
      for(let k=0;k<n;k++){const x0=edge+sd*k*13*(.55+.45*(1-op)),sh=.5+.5*Math.sin(k*1.9+t*.5+sd);c.fillStyle=mixa('paper','a2',.16+.5*sh,1);c.fillRect(sd>0?x0:x0-13,0,14,H)}
      c.fillStyle=rgba('a1',.9);c.fillRect(edge-(sd>0?0:4),0,4,H);
    }
    c.fillStyle=mixa('paper','a2',.6,1);c.fillRect(0,0,w,58);c.fillStyle=C.a1;for(let x=0;x<w+30;x+=30){c.beginPath();c.arc(x,58,15,0,Math.PI);c.fill()}c.fillStyle=mixa('paper','a2',.6,1);for(let x=0;x<w+30;x+=30){c.beginPath();c.arc(x,56,13,0,Math.PI);c.fill()}
  });
});
(function(){
  const cv=$('#cv-cine'),ctx=cv.getContext('2d'),read=$('#cn-read'),eraT=$('#cn-era-t'),FOV=112;
  const ERA=[['Teatro','Siglo XIX. La orquesta suena desde el foso, sin amplificar: una sola dirección, y la sala entera es el instrumento.',0],['Cine mudo','Hacia 1900. La pantalla no suena; un músico acompaña en vivo desde el frente.',0],['Sonoro','1927. Llega el sonido sincronizado, con un solo canal detrás de la pantalla: todo viene del centro.',1],['Estéreo','Décadas de 1950 a 1970. Izquierda, centro y derecha, más un canal envolvente compartido por los muros.',3],['5.1','1992. Cinco canales digitales independientes y uno de graves.',5],['7.2','Siete canales y dos subwoofers, con laterales y traseros separados. Es una configuración doméstica; las salas actuales añaden canales de altura.',7]];
  const SPK=[0,-30,30,-90,90,-150,150];let era=5,yaw=0,src='',W=300,HH=260,drag=null,N=null,hAz=40,lt=0,ch=0,cht=0,song=null;
  const wrap=a=>((a+540)%360)-180,X=az=>W/2+wrap(az-yaw)/FOV*W;
  function graph(){
    const a=AU.get();if(!a||N)return a;
    const rev=a.createConvolver(),n=a.sampleRate*2.2|0,ib=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=ib.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
    rev.buffer=ib;const rg=a.createGain();rg.gain.value=.2;rev.connect(rg);rg.connect(AU.master);
    const mk=()=>{const p=a.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=2;p.connect(AU.master);p.connect(rev);return p};
    const nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const ns=a.createBufferSource(),lp=a.createBiquadFilter(),bp=a.createBiquadFilter(),b2=a.createGain(),chop=a.createGain(),lfo=a.createOscillator(),ld=a.createGain(),th=a.createOscillator(),tg=a.createGain(),hg=a.createGain(),hp=mk();
    ns.buffer=nb;ns.loop=true;lp.type='lowpass';lp.frequency.value=260;bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.8;b2.gain.value=.12;chop.gain.value=.5;lfo.type='sawtooth';lfo.frequency.value=11;ld.gain.value=.5;th.frequency.value=48;tg.gain.value=.5;hg.gain.value=0;
    ns.connect(lp);lp.connect(chop);ns.connect(bp);bp.connect(b2);b2.connect(chop);th.connect(tg);tg.connect(chop);lfo.connect(ld);ld.connect(chop.gain);chop.connect(hg);hg.connect(hp);ns.start();lfo.start();th.start();
    const secs=[[-32,1500,.05,'sawtooth',3],[0,2400,.07,'triangle',1],[32,1000,.06,'sawtooth',2]].map(q=>{const p=mk(),f=a.createBiquadFilter(),g=a.createGain();f.type='lowpass';f.frequency.value=q[1];g.gain.value=0;f.connect(g);g.connect(p);
      const os=[...Array(q[4])].map((_,i)=>{const o=a.createOscillator();o.type=q[3];o.detune.value=(i-1)*7;o.connect(f);o.start();return o});return{p,g,os,az:q[0],lv:q[2]}});
    const sl=mk(),sr=mk(),sg=a.createGain();sg.gain.value=0;N={a,hp,hg,secs,sl,sr,sg};return a;
  }
  const CHD=[[146.83,174.61,220],[116.54,146.83,174.61],[174.61,220,261.63],[130.81,164.81,196]];
  function place(p,az,rad,y){ /* la época decide cuánta dirección sobrevive */
    const mode=ERA[era][2];let a=mode<=1?0:mode===3?30*Math.sin(az*Math.PI/180):az;p.panningModel=mode>=5?'HRTF':'equalpower';
    const x=Math.sin(a*Math.PI/180)*rad,z=-Math.cos(a*Math.PI/180)*rad;if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z);
  }
  function setSrc(s){
    src=s;$$('#cn-src button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===s));if(!s&&!N)return;const a=graph();if(!a)return;const n=a.currentTime;
    N.hg.gain.setTargetAtTime(s==='heli'?.9:0,n,.2);N.secs.forEach(q=>q.g.gain.setTargetAtTime(s==='sinf'?q.lv:0,n,.4));N.sg.gain.setTargetAtTime(s==='song'?.8:0,n,.2);m.dirty=true;
  }
  $$('#cn-src button').forEach(b=>b.addEventListener('click',()=>setSrc(b.dataset.s)));
  $('#cn-file').addEventListener('change',e=>{
    const f=e.target.files[0];if(!f)return;const a=graph();if(!a){read.textContent='Este navegador no permite reproducir audio aquí.';return}
    read.textContent='Leyendo '+f.name+'…';f.arrayBuffer().then(b=>a.decodeAudioData(b)).then(buf=>{
      if(song)try{song.stop()}catch(_){}
      song=a.createBufferSource();song.buffer=buf;song.loop=true;const sp=a.createChannelSplitter(2);song.connect(N.sg);N.sg.connect(sp);sp.connect(N.sl,0);sp.connect(N.sr,buf.numberOfChannels>1?1:0);song.start();setSrc('song');read.textContent='Tu canción suena desde el frente de la sala. Gira la cámara para moverla de oído.';
    }).catch(()=>{read.textContent='No pude leer ese archivo. Prueba con MP3, M4A o WAV.'});
  });
  setInterval(()=>{if(N&&src&&!here('cine'))setSrc('')},600);
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;yaw=wrap(yaw-(e.clientX-drag.x)*.45);drag.x=e.clientX;m.dirty=true});
  const up=()=>{drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const m=reg(cv,t=>{
    const q=fit(cv,ctx);W=q.w;HH=q.h;if(!W)return;const w=W,H=HH,dt=Math.min(.1,Math.max(0,t-lt)),mode=ERA[era][2],c=ctx;lt=t;
    if(src==='heli')hAz=wrap(hAz+dt*38);
    if(N){const l=N.a.listener,fx=Math.sin(yaw*Math.PI/180),fz=-Math.cos(yaw*Math.PI/180);if(l.forwardX){l.forwardX.value=fx;l.forwardY.value=0;l.forwardZ.value=fz;l.upX.value=0;l.upY.value=1;l.upZ.value=0}else l.setOrientation(fx,0,fz,0,1,0);
      place(N.hp,hAz,4,1.6);N.secs.forEach(s=>place(s.p,s.az,5,0));place(N.sl,-30,4,0);place(N.sr,30,4,0);
      if(src==='sinf'&&t-cht>2.6){cht=t;ch=(ch+1)%4;const n=N.a.currentTime,cd=CHD[ch];N.secs[0].os.forEach((o,i)=>o.frequency.setTargetAtTime(cd[i]*2,n,.15));N.secs[2].os.forEach((o,i)=>o.frequency.setTargetAtTime(cd[i*2]/(i?1:2),n,.2))}
      if(src==='sinf')N.secs[1].os[0].frequency.setTargetAtTime(CHD[ch][Math.floor(t*2.2)%3]*4,N.a.currentTime,.03)}
    /* sala: muro de terciopelo, plafón con casetones y butacas */
    let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#150809');g.addColorStop(.6,'#3a0f18');g.addColorStop(1,'#12060a');c.fillStyle=g;c.fillRect(0,0,w,H);
    c.strokeStyle='rgba(217,164,65,.35)';c.lineWidth=1;for(let a=-180;a<180;a+=15){const x=X(a);if(x>-20&&x<w+20){c.beginPath();c.moveTo(x,0);c.lineTo(x,H*.12);c.stroke();c.fillStyle='rgba(255,231,176,.8)';c.fillRect(x+w*.03,H*.05,2,2)}}
    c.fillStyle='rgba(217,164,65,.5)';c.fillRect(0,H*.12,w,2);
    for(const a of [-58,58,-122,122]){const x=X(a);g=c.createLinearGradient(x-7,0,x+7,0);g.addColorStop(0,'#6d4f14');g.addColorStop(.5,'#f3d77a');g.addColorStop(1,'#7a5a17');c.fillStyle=g;c.fillRect(x-7,H*.12,14,H*.62)}
    for(const a of [-75,75,-105,105,-135,135]){const x=X(a);g=c.createRadialGradient(x,H*.3,0,x,H*.3,46);g.addColorStop(0,'rgba(255,200,110,.55)');g.addColorStop(1,'rgba(255,200,110,0)');c.fillStyle=g;c.fillRect(x-46,H*.3-46,92,92);c.fillStyle='#f3d77a';c.fillRect(x-2,H*.27,4,10)}
    /* frente: escenario o pantalla */
    const xl=X(-36),xr=X(36),sy=H*.2,sh=H*.44;
    if(xr>0&&xl<w){
      if(mode===0&&era===0){c.fillStyle='#231016';c.fillRect(xl,sy,xr-xl,sh);g=c.createLinearGradient(0,sy+sh*.5,0,sy+sh);g.addColorStop(0,'rgba(255,190,90,0)');g.addColorStop(1,'rgba(255,190,90,.55)');c.fillStyle=g;c.fillRect(xl,sy,xr-xl,sh);c.fillStyle='#ffd27a';for(let k=0;k<9;k++){c.beginPath();c.arc(xl+(xr-xl)*(k+.5)/9,sy+sh-4,3,0,TAU);c.fill()}}
      else{const fl=.82+.18*Math.sin(t*31)*(era===1?1:.25);c.fillStyle=era===1?'rgba(226,205,160,'+fl+')':'rgba(236,240,246,'+fl+')';c.fillRect(xl,sy,xr-xl,sh);c.save();c.beginPath();c.rect(xl,sy,xr-xl,sh);c.clip();
        if(src==='heli'){const hx=X(hAz),hy=sy+sh*.35;c.strokeStyle='#1b1f26';c.lineWidth=3;c.beginPath();c.ellipse(hx,hy,22,8,0,0,TAU);c.moveTo(hx-34*Math.cos(t*30),hy-12);c.lineTo(hx+34*Math.cos(t*30),hy-12);c.moveTo(hx+20,hy);c.lineTo(hx+44,hy-6);c.stroke()}
        else{c.strokeStyle='rgba(20,24,32,.75)';c.lineWidth=2;c.beginPath();for(let x=xl;x<xr;x+=6){const y=sy+sh/2+Math.sin(x*.05+t*3)*sh*.22*(src?.3+AU.level*2:.12);x===xl?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
        c.restore()}
      c.strokeStyle='#d9a441';c.lineWidth=3;c.strokeRect(xl,sy,xr-xl,sh);
    }
    for(const sd of [-1,1])for(let k=0;k<5;k++){const x=X(sd*(38+k*3));c.fillStyle=k%2?'#7d1626':'#a51e33';c.fillRect(x-(sd<0?W*.03:0),sy-8,W*.03,sh+16)}
    /* cabina y haz */
    if(era>=1){const x=X(180);c.fillStyle='#0c0507';c.fillRect(x-40,H*.2,80,36);c.fillStyle='rgba(255,240,200,'+(.7+.3*Math.sin(t*31))+')';c.beginPath();c.arc(x,H*.2+18,7,0,TAU);c.fill();g=c.createRadialGradient(x,H*.2+18,0,x,H*.2+18,90);g.addColorStop(0,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(x-90,H*.2-72,180,180)}
    /* bocinas: se encienden según por dónde pasa el sonido */
    const sAz=src==='heli'?hAz:0,lv=src?clamp(.35+AU.level*2.5,0,1):0,sprd=src==='heli'?1:0;
    SPK.forEach((az,i)=>{if(i>=mode&&!(mode===3&&i<5&&i>2))return;const x=X(az);if(x<-30||x>w+30)return;const gn=src?(sprd?Math.pow(Math.max(0,Math.cos((sAz-az)*Math.PI/180)),6):(Math.abs(az)<=30?1:.25))*lv:0,y=i?H*.33:sy-14;
      c.fillStyle='#0b0b0d';c.fillRect(x-11,y-15,22,30);c.strokeStyle='#d9a441';c.lineWidth=1;c.strokeRect(x-11,y-15,22,30);c.fillStyle='rgba(255,231,176,'+(.15+.85*gn)+')';c.beginPath();c.arc(x,y+4,6+gn*3,0,TAU);c.fill();c.beginPath();c.arc(x,y-8,2.5,0,TAU);c.fill()});
    if(mode===7)for(const a of [-20,20]){const x=X(a);c.fillStyle='#0b0b0d';c.fillRect(x-16,H*.66,32,24);c.strokeStyle='#d9a441';c.strokeRect(x-16,H*.66,32,24);c.fillStyle='rgba(255,122,26,'+(.2+.8*clamp(AU.level*3,0,1))+')';c.beginPath();c.arc(x,H*.66+12,8,0,TAU);c.fill()}
    for(let rw=0;rw<3;rw++){const y=H*(.8+rw*.075),sw=34+rw*10,offx=((-yaw*W/FOV)%sw+sw)%sw;for(let x=-sw+offx;x<w+sw;x+=sw){c.fillStyle=rw%2?'#6d1422':'#8a1a2b';c.beginPath();c.arc(x,y,sw*.42,Math.PI,0);c.fill();c.fillRect(x-sw*.42,y,sw*.84,H)}}
    /* brújula de la sala */
    const mx=w-40,my=38;c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(mx,my,30,0,TAU);c.fill();c.strokeStyle='rgba(217,164,65,.8)';c.lineWidth=1;c.stroke();
    SPK.forEach((az,i)=>{if(i>=mode&&!(mode===3&&i<5&&i>2))return;const a=(az-yaw-90)*Math.PI/180;c.fillStyle='#ffe7b0';c.fillRect(mx+Math.cos(a)*24-2,my+Math.sin(a)*24-2,4,4)});
    c.fillStyle='#fff';c.beginPath();c.moveTo(mx,my-9);c.lineTo(mx-5,my+5);c.lineTo(mx+5,my+5);c.closePath();c.fill();
    if(src){const a=((mode<=1?0:mode===3?30*Math.sin(sAz*Math.PI/180):sAz)-yaw-90)*Math.PI/180;c.fillStyle='#ff5a3c';c.beginPath();c.arc(mx+Math.cos(a)*16,my+Math.sin(a)*16,4,0,TAU);c.fill()}
    if(src==='heli'&&mode>=5){const d=wrap(hAz-yaw),where=Math.abs(d)<35?'al frente':Math.abs(d)>145?'detrás de ti':(d>0?'a tu derecha':'a tu izquierda')+(Math.abs(d)>100?', atrás':'');const txt='Miras a '+Math.round((yaw+360)%360)+'°. El helicóptero pasa '+where+'.';if(read.textContent!==txt)read.textContent=txt}
    else if(src==='heli'){const txt=mode<=1?'En esta época el helicóptero da vueltas, pero el sonido no se mueve del frente.':'El sonido solo se desplaza entre izquierda y derecha, al frente.';if(read.textContent!==txt)read.textContent=txt}
    if(src)m.dirty=true;
  });
  seg($('#cn-era'),ERA.map(e=>e[0]),i=>{era=i;eraT.textContent=ERA[i][1];m.dirty=true},5);
})();

/* ===== la galería: losas de mármol en galón, vetas por red de fracturas ===== */
bg('galeria',(cv,S)=>{
  const fs=[
    'uniform vec2 R;uniform float T;uniform float Sy;uniform float La;uniform sampler2D TX;',
    'float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*ns(p);p=p*2.11+vec2(4.1,2.2);a*=.5;}return s;}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
    'float crk(vec2 p){vec2 i=floor(p),f=p-i;float d1=9.,d2=9.;',
    ' for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hs(i+g),hs(i+g+31.));float d=length(g+o-f);',
    '  if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;}}return d2-d1;}',
    'float vein(vec2 p,float sc,float wd,vec2 wa){vec2 q=p*sc;q+=vec2(fb3(q*.45),fb3(q*.45+7.3))*wa;return 1.-smoothstep(0.,wd,crk(q));}',
    'void main(){vec2 uv=gl_FragCoord.xy/R;float ar=R.x/R.y;vec2 Pp=vec2(uv.x*ar,uv.y-Sy*.55);',
    ' float bc=Pp.x*2.3+abs(Pp.y-.5)*2.5+40.;float per=3.92,u=mod(bc,per),rep=floor(bc/per);',
    ' float m,bf,bw;if(u<1.35){m=0.;bf=u/1.35;bw=1.35;}else if(u<1.97){m=1.;bf=(u-1.35)/.62;bw=.62;}else if(u<3.07){m=2.;bf=(u-1.97)/1.1;bw=1.1;}else{m=3.;bf=(u-3.07)/.85;bw=.85;}',
    ' float bi=rep*4.+m;vec2 sp=Pp*.62+vec2(bi*4.7,bi*2.3);',
    ' float blk=step(.5,m)*step(m,1.5),crm=step(2.5,m);',
    ' vec2 rr=vec2(.8253,.5646);vec2 sv=vec2(dot(sp,rr),dot(sp,vec2(-rr.y,rr.x)));sv=mix(sv,sp,blk);',
    ' vec2 wa=mix(vec2(2.5,.55),vec2(1.25),blk);',
    ' float sc=mix(mix(3.2,7.2,blk),3.,crm),wd=mix(mix(.009,.027,blk),.008,crm);',
    ' float v=max(vein(sv,sc,wd,wa),vein(sv,sc*2.8,wd*.55,wa)*mix(.45,.8,blk));v=max(v,vein(sv,sc*6.3,wd*.4,wa)*mix(.25,.45,blk));v*=mix(mix(.8,1.,blk),.55,crm);',
    ' float cl=fbm(sp*1.5);',
    ' vec3 base=mix(mix(vec3(.903,.893,.875),vec3(.975,.968,.955),cl),vec3(.043,.044,.052)+vec3(.012)*cl,blk);',
    ' base=mix(base,mix(vec3(.838,.757,.598),vec3(.906,.845,.706),cl),crm);',
    ' vec3 vc=mix(mix(vec3(.36,.355,.385),vec3(.945,.952,.975),blk),vec3(.55,.47,.36),crm);',
    ' float gv=v*smoothstep(.56,.82,fb3(sp*.62+3.1))*(1.-blk);',
    ' vec3 col=mix(base,vc,clamp(v,0.,1.)*.95);col=mix(col,vec3(.80,.62,.24),gv*.9);',
    ' float ed=min(bf,1.-bf)*bw,pin=1.-smoothstep(.0025,.007,ed),gl=smoothstep(.0075,.0095,ed)*(1.-smoothstep(.011,.015,ed));',
    ' vec2 tuv=vec2(uv.x,1.-uv.y+Sy);float d=tuv.y>1.?0.:texture2D(TX,tuv).r;',
    ' float hgt=v*.16-pin*.9-d*2.4+(fbm(sp*22.)-.5)*.05;',
    ' vec3 n=vec3(0.,0.,1.);',
    '#ifdef DER',
    ' n=normalize(vec3(-dFdx(hgt)*R.y*.0045,-dFdy(hgt)*R.y*.0045,1.));',
    '#endif',
    ' vec3 L=normalize(vec3(cos(La),sin(La),.72)),Hv=normalize(L+vec3(0.,0.,1.));float dif=dot(n,L),spc=pow(max(dot(n,Hv),0.),mix(70.,34.,blk));',
    ' col=mix(col,vec3(.028,.028,.034),pin*.92);col=mix(col,vec3(.93,.76,.34),gl*.9);',
    ' float dd=smoothstep(.12,.62,d);col=mix(col,col*.28,dd);col=mix(col,vec3(.72,.54,.19)*(.5+.9*dif)+vec3(1.,.92,.6)*spc*1.4,smoothstep(.5,.88,d));',
    ' col*=.74+.5*dif;col+=vec3(1.,.985,.96)*spc*mix(.3,.5,blk);',
    ' float sh=exp(-pow((bc-mod(T*.22+40.,per*3.)-40.)*.55,2.));col+=vec3(1.,.99,.97)*sh*mix(.05,.12,blk);',
    ' col*=.965+.07*hs(gl_FragCoord.xy);col=mix(col,mix(col,vec3(.96,.945,.93),.5),smoothstep(.68,1.,uv.y)*.75);',
    ' col*=1.-.28*dot(uv-.5,uv-.5);gl_FragColor=vec4(clamp(col,0.,1.),1.);}'].join('\n');
  const G=glq(cv,fs,['R','T','Sy','La','TX'],'OES_standard_derivatives');if(!G)return null;
  const {gl,u}=G,tc=document.createElement('canvas'),tx=tc.getContext('2d'),tex=gl.createTexture(),slot=cv.parentElement,page=$('.page',slot),box=$('#carve');let key='',la=2.2;
  gl.bindTexture(gl.TEXTURE_2D,tex);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]));
  function carve(){
    const w=cv.clientWidth,hh=cv.clientHeight;if(!w||ov)return;const k=768/w,pad=parseFloat(getComputedStyle(box.parentElement).paddingLeft)||16;tc.width=768;tc.height=Math.round(hh*k);
    tx.fillStyle='#000';tx.fillRect(0,0,tc.width,tc.height);tx.font='900 100px Cinzel,"Times New Roman",serif';const fz=Math.min((w-pad*2)/(tx.measureText('GALERÍA').width/100),150);box.style.setProperty('--ch',(fz*2.35)+'px');
    const top=box.getBoundingClientRect().top-slot.getBoundingClientRect().top+page.scrollTop,left=box.getBoundingClientRect().left-slot.getBoundingClientRect().left;
    tx.fillStyle='#fff';tx.shadowColor='#fff';tx.shadowBlur=fz*k*.05;tx.textBaseline='alphabetic';
    [['GALERÍA',1,.86],['VIVA',1,1.76],['ANNO · MMXXVI',.19,2.12]].forEach(q=>{tx.font='900 '+(fz*k*q[1])+'px Cinzel,"Times New Roman",serif';if('letterSpacing' in tx)tx.letterSpacing=q[1]<1?(fz*k*.06)+'px':'0px';tx.fillText(q[0],left*k,(top+fz*q[2])*k);tx.fillText(q[0],left*k,(top+fz*q[2])*k)});
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tc);
  }
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{key=''});
  return t=>{
    const sz=G.size(t);if(!sz)return;const k2=cv.clientWidth+'x'+cv.clientHeight+(ov?'o':'');if(k2!==key&&!ov&&slot.getBoundingClientRect().width>0){key=k2;carve()}
    la+=((2.2+S.p*3.4+(S.px>=0?(S.px-.5)*1.6:0))-la)*.08;
    gl.uniform2f(u.R,sz[0],sz[1]);gl.uniform1f(u.T,t);gl.uniform1f(u.Sy,S.y/Math.max(1,cv.clientHeight));gl.uniform1f(u.La,la);gl.uniform1i(u.TX,0);gl.drawArrays(gl.TRIANGLES,0,3);
  };
});
/* cuadros vivos: cuatro estudios de técnica */
function paint(id,fn){
  const cv=$(id),ctx=cv.getContext('2d');let p=null;const pos=e=>{const r=cv.getBoundingClientRect();p=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
  cv.addEventListener('pointerdown',pos);cv.addEventListener('pointermove',pos);cv.addEventListener('pointerleave',()=>{p=null});cv.addEventListener('pointercancel',()=>{p=null});
  reg(cv,t=>{const {w,h:H}=fit(cv,ctx);if(!w)return;fn(ctx,w,H,t,p)});
}
paint('#pt-1',(c,w,H,t,p)=>{ /* perspectiva lineal */
  const vx=w*(p?p[0]:.5+.14*Math.sin(t*.3)),vy=H*(p?clamp(p[1],.28,.6):.44);
  let g=c.createLinearGradient(0,0,0,vy);g.addColorStop(0,'#7fa3c2');g.addColorStop(1,'#f0dcc0');c.fillStyle=g;c.fillRect(0,0,w,vy);c.fillStyle='#cdb89a';c.fillRect(0,vy,w,H-vy);
  for(let r=0;r<9;r++){const y0=vy+(H-vy)*Math.pow(r/9,1.9),y1=vy+(H-vy)*Math.pow((r+1)/9,1.9);for(let k=-9;k<9;k++){if((k+r)&1)continue;const xa=k*w*.16,xb=(k+1)*w*.16,f0=(y0-vy)/(H-vy),f1=(y1-vy)/(H-vy);c.fillStyle='#8d5a44';c.beginPath();c.moveTo(vx+xa*f0,y0);c.lineTo(vx+xb*f0,y0);c.lineTo(vx+xb*f1,y1);c.lineTo(vx+xa*f1,y1);c.fill()}}
  c.fillStyle='#e9dcc6';c.strokeStyle='#5d4a3a';c.lineWidth=1;c.fillRect(vx-w*.07,vy-H*.16,w*.14,H*.16);c.strokeRect(vx-w*.07,vy-H*.16,w*.14,H*.16);c.beginPath();c.arc(vx,vy-H*.16,w*.06,Math.PI,0);c.fill();c.stroke();c.fillStyle='#4a3a2e';c.fillRect(vx-w*.012,vy-H*.07,w*.024,H*.07);
  for(const sd of [-1,1])for(let i=5;i>=0;i--){const s=1/(1+i*.75),s2=1/(1+(i+1)*.75),x=vx+sd*w*.72*s,x2=vx+sd*w*.72*s2,top=vy-H*.62*s,top2=vy-H*.62*s2,bot=vy+(H-vy)*1.05*s;
    c.fillStyle=i%2?'#e3d3b8':'#d5c2a2';c.beginPath();c.moveTo(x,top);c.lineTo(x2,top2);c.lineTo(x2,vy+(H-vy)*1.05*s2);c.lineTo(x,bot);c.closePath();c.fill();c.stroke();
    c.fillStyle='#6b5646';c.beginPath();const ax=(x+x2)/2,aw=Math.abs(x-x2)*.32,ay=vy-H*.2*s;c.moveTo(ax-aw,bot-(bot-ay)*.02);c.lineTo(ax-aw,ay);c.arc(ax,ay,aw,Math.PI,0);c.lineTo(ax+aw,bot-(bot-ay)*.04);c.fill()}
  c.strokeStyle='rgba(180,40,30,.35)';c.beginPath();for(const q of [[0,H],[w,H],[0,0],[w,0],[w*.25,H],[w*.75,H]]){c.moveTo(vx,vy);c.lineTo(q[0],q[1])}c.stroke();c.fillStyle='#b4281e';c.beginPath();c.arc(vx,vy,3,0,TAU);c.fill();
});
paint('#pt-2',(c,w,H,t,p)=>{ /* claroscuro */
  const lx=w*(p?p[0]:.5+.3*Math.sin(t*.5)),ly=H*(p?p[1]:.3+.08*Math.cos(t*.7)),fl=.9+.1*Math.sin(t*17)*Math.sin(t*7.3);
  c.fillStyle='#0a0705';c.fillRect(0,0,w,H);let g=c.createRadialGradient(lx,ly,0,lx,ly,w*.8);g.addColorStop(0,'rgba(120,70,30,'+(.55*fl)+')');g.addColorStop(1,'rgba(10,7,5,0)');c.fillStyle=g;c.fillRect(0,0,w,H);
  const ty=H*.72;g=c.createLinearGradient(0,ty,0,H);g.addColorStop(0,'#3a2414');g.addColorStop(1,'#120a06');c.fillStyle=g;c.fillRect(0,ty,w,H-ty);
  const ball=(x,y,r,col,dk)=>{const dx=x-lx,dy=y-ly,d=Math.hypot(dx,dy)||1,it=clamp(1.5-d/(w*.7),.15,1)*fl;
    c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.ellipse(x+dx/d*r*.9,ty+r*.1+(y+r-ty)*.2,r*(1.1+d/w),r*.22,0,0,TAU);c.fill();
    g=c.createRadialGradient(x-dx/d*r*.55,y-dy/d*r*.55,r*.05,x,y,r*1.05);g.addColorStop(0,col);g.addColorStop(.55,dk);g.addColorStop(1,'#050302');c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    c.fillStyle='rgba(255,240,210,'+(.5*it)+')';c.beginPath();c.arc(x-dx/d*r*.6,y-dy/d*r*.6,r*.12,0,TAU);c.fill()};
  ball(w*.34,ty-H*.13,H*.14,'#e9b25a','#7a3c12');ball(w*.56,ty-H*.1,H*.11,'#c8433a','#4d120f');ball(w*.72,ty-H*.07,H*.075,'#9fb35a','#2f3a14');
  c.fillStyle='#efe6d2';c.fillRect(lx-3,ly,6,H*.12);g=c.createRadialGradient(lx,ly-6,0,lx,ly-6,26);g.addColorStop(0,'rgba(255,240,190,1)');g.addColorStop(.3,'rgba(255,170,60,.8)');g.addColorStop(1,'rgba(255,120,20,0)');c.fillStyle=g;c.beginPath();c.ellipse(lx,ly-8,9*fl,20*fl,0,0,TAU);c.fill();
});
paint('#pt-3',(c,w,H,t,p)=>{ /* sfumato y perspectiva aérea */
  const sh=p?(p[0]-.5):.2*Math.sin(t*.2);let g=c.createLinearGradient(0,0,0,H*.7);g.addColorStop(0,'#5d7f9c');g.addColorStop(.6,'#c9cdbf');g.addColorStop(1,'#e8d5a8');c.fillStyle=g;c.fillRect(0,0,w,H);
  for(let k=0;k<6;k++){const f=k/5,base=H*(.34+.1*k),amp=H*(.1+.05*k),par=sh*w*(.02+.1*f);c.beginPath();c.moveTo(0,H);for(let x=0;x<=w+6;x+=6){const u=(x+par)/w*(2+k*.8)+k*13;c.lineTo(x,base-amp*(n1(u,k)*.7+n1(u*3.1,k+9)*.3))}c.lineTo(w,H);c.closePath();
    const r=Math.round(150-110*f),gg=Math.round(170-105*f),b=Math.round(185-125*f);c.fillStyle='rgb('+r+','+gg+','+b+')';c.fill();
    g=c.createLinearGradient(0,base-amp,0,base+H*.12);g.addColorStop(0,'rgba(205,215,220,0)');g.addColorStop(1,'rgba(205,215,220,'+(.75*(1-f))+')');c.fillStyle=g;c.fillRect(0,base-amp,w,amp+H*.12);
    const mx=((t*.012*(1+k)+k*.3)%1.4-.2)*w;g=c.createRadialGradient(mx,base,0,mx,base,w*.3);g.addColorStop(0,'rgba(235,238,235,'+(.3*(1-f))+')');g.addColorStop(1,'rgba(235,238,235,0)');c.fillStyle=g;c.fillRect(mx-w*.3,base-H*.1,w*.6,H*.2)}
  c.strokeStyle='rgba(200,215,225,.7)';c.lineWidth=3;c.beginPath();c.moveTo(w*.55,H*.74);c.bezierCurveTo(w*.3,H*.8,w*.75,H*.88,w*.4,H);c.stroke();
});
paint('#pt-4',(c,w,H,t)=>{ /* proporción */
  c.fillStyle='#e9dcc0';c.fillRect(0,0,w,H);for(let k=0;k<40;k++){c.fillStyle='rgba(120,90,50,'+(.03+.03*n1(k,3))+')';c.fillRect(n1(k,1)*w,n1(k,2)*H,30+n1(k,5)*60,1+n1(k,7)*10)}
  const cx=w/2,cy=H*.52,r=Math.min(w,H)*.4,sq=r*.82;c.strokeStyle='#5a3a1c';c.lineWidth=1.2;c.strokeRect(cx-sq,cy-sq*.92,sq*2,sq*1.92);c.beginPath();c.arc(cx,cy-sq*.14,r,0,TAU);c.stroke();
  const a=.5+.5*Math.sin(t*.7),arm=r*.92,leg=r*.98,hy=cy-sq*.55,py=cy+sq*.1;c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(cx,hy-r*.16,r*.11,0,TAU);c.moveTo(cx,hy-r*.05);c.lineTo(cx,py);
  for(const sd of [-1,1]){const aa=(-.05-.42*a),la=(1.57-.36*a);c.moveTo(cx,hy+r*.06);c.lineTo(cx+sd*Math.cos(aa)*arm,hy+r*.06+Math.sin(aa)*arm);c.moveTo(cx,py);c.lineTo(cx+sd*Math.cos(la)*leg,py+Math.sin(la)*leg)}c.stroke();
  /* espiral áurea que se despliega */
  const n=Math.floor((t*.9)%9)+1;let x=cx-sq,y=cy-sq*.92,s=sq*1.19,d=0;c.strokeStyle='#a0401c';c.lineWidth=1.4;
  for(let k=0;k<n;k++){c.strokeStyle='rgba(160,64,28,.35)';c.strokeRect(x,y,s,s);c.strokeStyle='#a0401c';c.beginPath();const q=[[x+s,y+s,Math.PI,1.5*Math.PI],[x,y+s,1.5*Math.PI,TAU],[x,y,0,.5*Math.PI],[x+s,y,.5*Math.PI,Math.PI]][d];c.arc(q[0],q[1],s,q[2],q[3]);c.stroke();
    const ns=s/1.618;if(d===0){x+=s;}else if(d===1){x+=s-ns;y+=s}else if(d===2){x-=ns;y+=s-ns}else{y-=ns}s=ns;d=(d+1)%4}
  c.strokeStyle='rgba(90,58,28,.5)';c.lineWidth=1;for(let k=0;k<4;k++){c.beginPath();for(let xx=w*.06;xx<w*.3;xx+=3)c.lineTo(xx,H*.08+k*7+Math.sin(xx*.6+k)*1.6);c.stroke()}
});

/* ===== cíborg: brazo articulado por trazado de rayos, con cinemática inversa hacia tu dedo ===== */
bg('cyborg',(cv,S)=>{
  const fs=[
    'uniform vec2 R;uniform float T;uniform float F;uniform float G;uniform vec2 J1;uniform vec2 J2;uniform vec2 D1;uniform vec2 D2;uniform vec2 M;uniform float Lv;',
    'const vec2 J0=vec2(0.,.62);const vec3 LD=vec3(-.4082,.7711,.4899);',
    'float sdB(vec3 p,vec3 b,float r){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}',
    'float cZ(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}',
    'float cY(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}',
    'vec3 loc(vec3 p,vec2 o,vec2 d){vec2 q=p.xy-o;return vec3(dot(q,d),dot(q,vec2(-d.y,d.x)),p.z);}',
    'vec2 mA(vec3 p){vec2 r=vec2(p.y,1.);float l1=length(J1-J0),l2=length(J2-J1);',
    ' float d=min(cY(p-vec3(0.,.07,0.),.5,.07)-.02,cY(p-vec3(0.,.34,0.),.2,.26));if(d<r.x)r=vec2(d,2.);',
    ' vec3 a=loc(p,J0,D1),b=loc(p,J1,D2);',
    ' d=max(sdB(a-vec3(l1*.5,0.,0.),vec3(l1*.5,.1,.11),.035),-sdB(a-vec3(l1*.5,0.,.15),vec3(l1*.3,.04,.03),.01));if(d<r.x)r=vec2(d,3.);',
    ' d=max(sdB(b-vec3(l2*.5,0.,0.),vec3(l2*.5,.08,.09),.03),-sdB(b-vec3(l2*.45,0.,.12),vec3(l2*.26,.032,.03),.01));if(d<r.x)r=vec2(d,3.);',
    ' d=min(min(cZ(vec3(p.xy-J0,p.z),.2,.19),cZ(vec3(p.xy-J1,p.z),.17,.17)),cZ(vec3(p.xy-J2,p.z),.12,.13))-.012;if(d<r.x)r=vec2(d,4.);',
    ' float o=.05+G*.1;d=min(sdB(b-vec3(l2+.2,o,0.),vec3(.14,.022,.05),.012),sdB(b-vec3(l2+.2,-o,0.),vec3(.14,.022,.05),.012));if(d<r.x)r=vec2(d,4.);',
    ' d=length(b-vec3(l2*.5,.15,0.))-.075;if(d<r.x)r=vec2(d,5.);return r;}',
    'vec3 nA(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*mA(p+e.xyy).x+e.yyx*mA(p+e.yyx).x+e.yxy*mA(p+e.yxy).x+e.xxx*mA(p+e.xxx).x);}',
    'vec2 tr(vec3 ro,vec3 rd,float mx){float t=.02;float id=0.;for(int i=0;i<64;i++){vec2 h=mA(ro+rd*t);if(h.x<.0014*t+.0006){id=h.y;break;}t+=h.x*.85;if(t>mx)break;}return vec2(t,id);}',
    'float shd(vec3 ro){float r=1.,t=.05;for(int i=0;i<16;i++){float h=mA(ro+LD*t).x;r=min(r,9.*h/t);t+=clamp(h,.05,.3);if(r<.02||t>4.)break;}return clamp(r,0.,1.);}',
    'vec3 env(vec3 d){vec3 c=vec3(.01,.016,.022)+vec3(.02,.05,.06)*smoothstep(-.2,.8,d.y);',
    ' c+=vec3(.7,.95,1.)*1.7*smoothstep(.55,.85,abs(d.x))*(1.-smoothstep(.1,.7,abs(d.y-.3)))*step(-.5,d.z);',
    ' c+=vec3(1.,.5,.15)*.9*exp(-pow((d.y-.75)*9.,2.))*step(0.,d.z)+vec3(.2,.9,1.)*.5*exp(-pow((d.y-.05)*30.,2.))*step(d.z,0.);return c;}',
    'vec3 obj(vec3 p,vec3 rd,float id,vec3 n){vec3 Rf=reflect(rd,n),er=env(Rf);float dif=max(dot(n,LD),0.),fr=pow(1.-max(dot(n,-rd),0.),5.),l1=length(J1-J0),l2=length(J2-J1);',
    ' if(id<2.5)return vec3(.03,.035,.04)*(.3+dif)+er*(.12+.6*fr);',
    ' if(id<3.5){vec3 a=loc(p,J0,D1),b=loc(p,J1,D2);float ga=step(abs(a.y),.05)*step(.11,p.z)*step(abs(a.x-l1*.5),l1*.31),gb=step(abs(b.y),.042)*step(.09,p.z)*step(abs(b.x-l2*.45),l2*.27);',
    '  float br=.9+.1*ns(vec2(a.x*60.,a.y*4.));vec3 c=vec3(.05,.058,.066)*br*(.3+.9*dif)+er*(.18+.7*fr)+vec3(1.)*pow(max(dot(Rf,LD),0.),50.)*.5;',
    '  return c+vec3(.22,.9,1.)*(ga*(.6+.4*sin(T*4.-a.x*9.))+gb*(.6+.4*sin(T*4.-b.x*9.+2.)))*(1.+2.*Lv);}',
    ' if(id<4.5){float rg=0.;vec2 q=p.xy-J0;rg=max(rg,(1.-smoothstep(0.,.012,abs(length(q)-.13)))*step(.18,abs(p.z)));q=p.xy-J1;rg=max(rg,(1.-smoothstep(0.,.012,abs(length(q)-.11)))*step(.16,abs(p.z)));',
    '  return er*vec3(.82,.85,.9)*(.45+.55*fr)*(.88+.12*ns(p.xy*70.))+vec3(.06)*dif+vec3(1.,.48,.1)*rg*1.6;}',
    ' float ir=smoothstep(.72,.9,n.z);return vec3(.01)+er*(.25+.7*fr)+vec3(1.,.15,.1)*ir*(1.2+.6*sin(T*5.))+vec3(1.)*pow(max(dot(Rf,LD),0.),80.);}',
    'void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;vec3 ro=vec3(M.x,1.5+M.y,6.2),ta=vec3(0.,1.25,0.),ww=normalize(ta-ro),uu=normalize(cross(ww,vec3(0.,1.,0.))),vv=cross(uu,ww),rd=normalize(uv.x*uu+uv.y*vv+F*ww);',
    ' vec2 h=tr(ro,rd,26.);vec3 col=env(rd)*.6;',
    ' if(h.y>1.5){vec3 p=ro+rd*h.x;col=obj(p,rd,h.y,nA(p));}',
    ' else if(h.y>.5){vec3 p=ro+rd*h.x;float fr=pow(1.-max(-rd.y,0.),5.);vec2 gq=abs(fract(p.xz*1.2)-.5);float gl=1.-smoothstep(0.,.02,min(gq.x,gq.y));',
    '  float ao=clamp(mA(p+vec3(0.,.16,0.)).x/.16,0.,1.);col=(vec3(.012,.016,.02)+vec3(.1,.5,.6)*gl*.25*exp(-length(p.xz)*.22))*(.4+.9*shd(p+vec3(0.,.01,0.)))*ao;',
    '  vec3 rr=reflect(rd,vec3(0.,1.,0.));vec2 h2=tr(p+vec3(0.,.01,0.),rr,8.);vec3 rc=h2.y>1.5?obj(p+rr*h2.x,rr,h2.y,nA(p+rr*h2.x)):env(rr);col=mix(col,rc,.12+.6*fr);}',
    ' col*=1.-.4*dot(uv*.5,uv*.5);col=1.-exp(-col*1.9);gl_FragColor=vec4(pow(col,vec3(.4545)),1.);}'].join('\n');
  const G=glq(cv,fs,['R','T','F','G','J1','J2','D1','D2','M','Lv']);if(!G)return null;
  const {gl,u}=G,L1=1.15,L2=1,J0=[0,.62];let tx=1.1,ty=1.7,g=1,mx=0;
  return t=>{
    const sz=G.size(t);if(!sz)return;const a=cv.clientWidth/cv.clientHeight,F=Math.min(3.9,4.9*a);
    let wx=1.2*Math.sin(t*.5),wy=1.6+.55*Math.sin(t*.8);if(S.px>=0){wx=(S.px*2-1)*a*6.2/F;wy=1.25+(1-2*S.py)*6.2/F}
    tx+=(wx-tx)*.09;ty+=(clamp(wy,.25,2.9)-ty)*.09;
    let dx=tx-J0[0],dy=ty-J0[1],d=clamp(Math.hypot(dx,dy),.3,L1+L2-.03),a2=-Math.acos(clamp((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1))*(dx<0?-1:1),a1=Math.atan2(dy,dx)-Math.atan2(L2*Math.sin(a2),L1+L2*Math.cos(a2));
    const j1=[J0[0]+L1*Math.cos(a1),J0[1]+L1*Math.sin(a1)],j2=[j1[0]+L2*Math.cos(a1+a2),j1[1]+L2*Math.sin(a1+a2)];
    let tap=false;for(const p of S.taps)if(t-p.t<.6&&t>=p.t)tap=true;g+=((tap?0:1)-g)*.2;mx+=((S.p-.5)*2.4-mx)*.05;
    gl.uniform2f(u.R,sz[0],sz[1]);gl.uniform1f(u.T,t);gl.uniform1f(u.F,F);gl.uniform1f(u.G,g);gl.uniform2f(u.J1,j1[0],j1[1]);gl.uniform2f(u.J2,j2[0],j2[1]);
    gl.uniform2f(u.D1,Math.cos(a1),Math.sin(a1));gl.uniform2f(u.D2,Math.cos(a1+a2),Math.sin(a1+a2));gl.uniform2f(u.M,mx,0);gl.uniform1f(u.Lv,AU.level);gl.drawArrays(gl.TRIANGLES,0,3);
  };
});

/* ===== monitor de barrido: cinco canales de 0 a 999 Hz, con silencios ===== */
(function(){
  const cv=$('#cv-mon'),ctx=cv.getContext('2d'),read=$('#mn-read'),onB=$('#mn-on');
  const CH=INK.map((k,i)=>({k,f:[55,110,220,440,880][i],mute:false,ph:0,osc:null,g:null}));let sil=30,bpm=72,vol=50,audio=false,gate=null,lt=0,last='';
  CH.forEach((c,i)=>knob($('#kn-f'),{label:'Canal '+(i+1),min:0,max:999,val:c.f,unit:'Hz',color:c.k,on:v=>{c.f=v;if(c.osc)c.osc.frequency.setTargetAtTime(v,AU.ctx.currentTime,.02)},tap:el=>{c.mute=!c.mute;el.dataset.mute=c.mute?1:0;if(c.g)c.g.gain.setTargetAtTime(c.mute?0:.16,AU.ctx.currentTime,.02)}}));
  knob($('#kn-g'),{label:'Silencios',min:0,max:90,val:sil,unit:'%',step:5,color:'a2',on:v=>{sil=v}});knob($('#kn-g'),{label:'Ritmo',min:30,max:180,val:bpm,unit:'ppm',color:'a3',on:v=>{bpm=v}});knob($('#kn-g'),{label:'Volumen',min:0,max:100,val:vol,unit:'%',step:5,color:'a1',on:v=>{vol=v}});
  onB.addEventListener('click',()=>{
    audio=!audio;onB.setAttribute('aria-pressed',audio);onB.textContent=audio?'Apagar sonido':'Encender sonido';const a=AU.get();if(!a)return;
    if(audio&&!gate){gate=a.createGain();gate.gain.value=0;gate.connect(AU.master);CH.forEach(c=>{c.osc=a.createOscillator();c.osc.frequency.value=c.f;c.g=a.createGain();c.g.gain.value=c.mute?0:.16;c.osc.connect(c.g);c.g.connect(gate);c.osc.start()})}
    if(!audio&&gate)gate.gain.setTargetAtTime(0,a.currentTime,.02);
  });
  setInterval(()=>{if(gate&&audio&&!here('cyborg'))gate.gain.setTargetAtTime(0,AU.ctx.currentTime,.03)},500);
  const open=tt=>((tt*bpm/60)%1+1)%1<1-sil/100,SW=5;
  reg(cv,t=>{
    const {w,h:H}=fit(cv,ctx);if(!w)return;const c=ctx,dt=Math.min(.1,Math.max(0,t-lt));lt=t;const on=open(t);
    if(gate&&audio&&here('cyborg'))gate.gain.setTargetAtTime(on?vol/100*.5:0,AU.ctx.currentTime,.012);
    c.fillStyle='#020a08';c.fillRect(0,0,w,H);c.lineWidth=1;
    for(let x=0;x<w;x+=12){c.strokeStyle=x%60?'rgba(40,120,90,.14)':'rgba(40,120,90,.32)';c.beginPath();c.moveTo(x+.5,0);c.lineTo(x+.5,H);c.stroke()}
    for(let y=0;y<H;y+=12){c.strokeStyle=y%60?'rgba(40,120,90,.14)':'rgba(40,120,90,.32)';c.beginPath();c.moveTo(0,y+.5);c.lineTo(w,y+.5);c.stroke()}
    const tw=w-74,th=H*.7,lane=th/5,sx=(t/SW%1)*tw;c.font='600 9px "JetBrains Mono",monospace';
    CH.forEach((ch,i)=>{
      ch.ph+=dt*Math.min(ch.f,60)*.35;const cy=lane*(i+.5),A=lane*.4;
      for(let s=0;s<4;s++){c.strokeStyle=rgba(ch.k,[1,.5,.3,.18][s]);c.lineWidth=[1.8,1.2,1,1][s];c.beginPath();let pen=false;
        for(let x=0;x<tw;x+=2){const gap=(x-sx+tw)%tw;if(gap<16){pen=false;continue}const age=((sx-x+tw)%tw)/tw*SW,e=ch.mute||!open(t-age)?0:1,y=cy+A*e*(1-s*.2)*Math.sin(TAU*ch.f*.02*x/tw+ch.ph+s*.5)+(e?0:(s?0:0));pen?c.lineTo(x,y):c.moveTo(x,y);pen=true}
        c.stroke()}
      c.fillStyle=C[ch.k];c.fillText('C'+(i+1),4,cy-lane*.32);c.font='600 15px "JetBrains Mono",monospace';c.textAlign='right';c.fillText(ch.mute?'---':ch.f,w-22,cy+3);c.font='600 8px "JetBrains Mono",monospace';c.fillText('Hz',w-4,cy+3);c.textAlign='start';c.font='600 9px "JetBrains Mono",monospace';
    });
    c.fillStyle='rgba(2,10,8,.9)';c.fillRect(sx,0,3,th);
    /* espectro 0–999 Hz */
    const sy=th+8,sh=H-sy-16,fx=f=>8+(w-16)*f/999;c.strokeStyle='rgba(120,255,190,.5)';c.beginPath();c.moveTo(8,sy+sh);c.lineTo(w-8,sy+sh);c.stroke();c.fillStyle='rgba(120,255,190,.75)';
    [0,250,500,750,999].forEach(f=>{c.textAlign=f?(f>900?'right':'center'):'left';c.fillText(f,fx(f),H-4)});c.textAlign='start';c.fillText('ESPECTRO · Hz',8,sy+8);
    CH.forEach(ch=>{if(ch.mute||!ch.f)return;const x=fx(ch.f),hh=sh*(on?.9:.08);const g=c.createLinearGradient(0,sy+sh-hh,0,sy+sh);g.addColorStop(0,C[ch.k]);g.addColorStop(1,rgba(ch.k,.1));c.fillStyle=g;c.fillRect(x-3,sy+sh-hh,6,hh);c.fillStyle=rgba(ch.k,.18);c.fillRect(x-9,sy+sh-hh,18,hh)});
    c.fillStyle=on?'#7cffb2':'#ff5a3c';c.beginPath();c.arc(w-12,sy+4,4,0,TAU);c.fill();
    const act=CH.filter(x=>!x.mute&&x.f>0).map(x=>x.f).sort((a,b)=>a-b);let beat=0;for(let i=1;i<act.length;i++){const d=act[i]-act[i-1];if(d>0&&(!beat||d<beat))beat=d}
    const txt=(act.length?act.length+' canales activos · batido más lento '+(beat||0)+' Hz':'Todos los canales en silencio')+' · '+bpm+' pulsos por minuto con '+sil+' % de silencio';if(txt!==last){last=txt;read.textContent=txt}
  });
})();

/* ===== la barra del tirador: raymarching con espejo, bartender y botellas que se rompen ===== */
(function(){
  const NB=7,BX=i=>-1.5+i*.5,BZ=-1.28,BY=1.55,BH=i=>.5+.2*hsx(i,1),BR=i=>.085+.035*hsx(i,2);
  function hsx(i,k){const q=Math.sin(i*127.1+k*311.7)*43758.5453;return q-Math.floor(q)}
  const COL=[[.85,.1,.08],[.1,.55,.25],[.95,.62,.12],[.2,.35,.9],[.6,.15,.7],[.95,.85,.55],[.1,.8,.85]];
  const sEl=$('#tr-s'),hEl=$('#tr-h'),bEl=$('#tr-b'),read=$('#tr-read'),rst=$('#tr-reset'),snd=$('#tr-snd');
  let shots=0,hits=0,brk=new Float32Array(NB),fw=0,fwT=-99,K=0,Fl=0,sound=true,parts=[],rockets=[],tracer=null,cross=[-1,-1],lastRead='';
  const fs=[
    'uniform vec2 R;uniform float T;uniform vec2 M;uniform float K;uniform float Fl;uniform float Pr;uniform float Lv;uniform float Fw;uniform float B[7];uniform vec3 S0;uniform vec3 S1;uniform vec3 HD;uniform float PA;',
    'float sdB(vec3 p,vec3 b,float r){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}',
    'float cY(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}',
    'float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}',
    'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
    'vec3 bcol(float i){if(i<.5)return vec3(.85,.1,.08);if(i<1.5)return vec3(.1,.55,.25);if(i<2.5)return vec3(.95,.62,.12);if(i<3.5)return vec3(.2,.35,.9);if(i<4.5)return vec3(.6,.15,.7);if(i<5.5)return vec3(.95,.85,.55);return vec3(.1,.8,.85);}',
    'float bot(vec3 p,float h,float r,float brk){if(brk>.5){float hh=.16+.08*ns(p.xz*34.+h*9.)+.03*ns(p.xz*90.);return max(cY(p-vec3(0.,hh*.5,0.),r,hh*.5),-cY(p-vec3(0.,hh*.5+.02,0.),r-.012,hh*.5));}',
    ' float body=cY(p-vec3(0.,h*.5,0.),r,h*.5)-.012;float neck=cY(p-vec3(0.,h+.1,0.),r*.36,.12);float d=smin(body,neck,.1);float cp=cY(p-vec3(0.,h+.22,0.),r*.4,.025);return min(d,cp);}',
    'vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}',
    'vec2 mp(vec3 p){vec2 r=vec2(p.y,1.);float d;',
    ' d=sdB(p-vec3(0.,.92,.45),vec3(2.8,.045,.5),.012);if(d<r.x)r=vec2(d,2.);',
    ' d=sdB(p-vec3(0.,.45,.45),vec3(2.8,.45,.45),0.);if(d<r.x)r=vec2(d,3.);d=cap(p,vec3(-2.8,.22,1.02),vec3(2.8,.22,1.02),.022);if(d<r.x)r=vec2(d,14.);',
    ' d=sdB(p-vec3(0.,1.52,-1.3),vec3(2.3,.025,.24),.004);if(d<r.x)r=vec2(d,2.);',
    ' d=sdB(p-vec3(0.,2.3,-1.3),vec3(2.3,.025,.24),.004);if(d<r.x)r=vec2(d,2.);',
    ' d=sdB(p-vec3(0.,1.49,-1.08),vec3(2.2,.004,.006),0.);if(d<r.x)r=vec2(d,12.);d=sdB(p-vec3(0.,2.27,-1.08),vec3(2.2,.004,.006),0.);if(d<r.x)r=vec2(d,12.);',
    ' d=abs(p.z+1.62)-.01;if(p.y>.95&&p.y<3.1&&abs(p.x)<2.5&&d<r.x)r=vec2(d,9.);',
    ' d=p.z+1.75;if(d<r.x)r=vec2(d,4.);',
    ' for(int i=0;i<7;i++){float fi=float(i);vec3 q=p-vec3(-1.5+fi*.5,1.55,-1.28);float h=.5+.2*hs(vec2(fi,1.)),rr=.085+.035*hs(vec2(fi,2.));d=bot(q,h,rr,B[i]);if(d<r.x)r=vec2(d,(B[i]>.5?30.:10.)+fi);}',
    ' for(int i=0;i<3;i++){vec3 st=vec3(-1.5+float(i)*1.5,0.,1.7);d=cY(p-st-vec3(0.,.02,0.),.2,.02);d=min(d,cY(p-st-vec3(0.,.36,0.),.025,.34));d=min(d,cY(p-st-vec3(0.,.73,0.),.19,.04)-.02);if(d<r.x)r=vec2(d,i==1?15.:3.);vec3 c=vec3(-1.2+float(i)*1.2,2.75,.3);d=length(p-c)-.065;if(d<r.x)r=vec2(d,11.);d=max(cY(p-c-vec3(0.,.08,0.),.16,.07),-cY(p-c-vec3(0.,.07,0.),.145,.08));if(d<r.x)r=vec2(d,5.);d=cap(p,c+vec3(0.,.1,0.),c+vec3(0.,.6,0.),.006);if(d<r.x)r=vec2(d,5.);}',
    ' vec3 hd=vec3(0.,1.72-.06*Fl,-.3);d=length((p-hd)*vec3(1.,.92,1.))-.125;if(d<r.x)r=vec2(d,6.);',
    ' d=max(length(p-hd-vec3(0.,.03,-.01))-.132,-(p.y-hd.y-.02)-(p.z-hd.z)*.6);if(d<r.x)r=vec2(d,7.);',
    ' d=cap(p,hd-vec3(0.,.1,0.),hd-vec3(0.,.22,0.),.045);if(d<r.x)r=vec2(d,6.);',
    ' d=cap(p,vec3(0.,1.02,-.3),vec3(0.,1.46,-.3),.19);d=smin(d,length(p-vec3(-.23,1.45,-.3))-.085,.06);d=smin(d,length(p-vec3(.23,1.45,-.3))-.085,.06);if(d<r.x)r=vec2(d,8.);',
    ' d=sdB(p-vec3(0.,1.52,-.17),vec3(.012,.01,.008),.003);d=min(d,sdB(p-vec3(-.03,1.52,-.17),vec3(.02,.016,.006),.004));d=min(d,sdB(p-vec3(.03,1.52,-.17),vec3(.02,.016,.006),.004));if(d<r.x)r=vec2(d,13.);',
    ' d=cap(p,vec3(-.26,1.42,-.3),vec3(-.34,1.18,-.05),.05);d=min(d,cap(p,vec3(-.34,1.18,-.05),vec3(-.24,1.0,.2),.045));if(d<r.x)r=vec2(d,8.);d=length(p-vec3(-.22,.99,.24))-.055;if(d<r.x)r=vec2(d,6.);',
    ' d=cap(p,vec3(.26,1.42,-.3),vec3(.44,1.22,.0),.05);d=min(d,cap(p,vec3(.46,1.25,.1),HD,.045));if(d<r.x)r=vec2(d,8.);d=length(p-HD)-.058;if(d<r.x)r=vec2(d,6.);',
    ' vec3 q=rz(p-HD,-PA);q.y+=.15;d=bot(q,.4,.062,0.);if(d<r.x)r=vec2(d,20.);',
    ' vec3 g=p-vec3(-.08,.965,.3);d=max(cY(g-vec3(0.,.065,0.),.072,.065),-cY(g-vec3(0.,.085,0.),.062,.07));if(d<r.x)r=vec2(d,21.);',
    ' d=cY(g-vec3(0.,.015+.055*Lv,0.),.06,.055*Lv+.001);if(d<r.x)r=vec2(d,22.);',
    ' d=cap(p,S0,S1,.011);if(d<r.x)r=vec2(d,22.);return r;}',
    'vec3 nm(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*mp(p+e.xyy).x+e.yyx*mp(p+e.yyx).x+e.yxy*mp(p+e.yxy).x+e.xxx*mp(p+e.xxx).x);}',
    'float gS=1.;vec2 tr(vec3 ro,vec3 rd,float mx){float t=.01,id=0.;for(int i=0;i<64;i++){vec2 h=mp(ro+rd*t);if(h.x<.0012*t+.0005){id=h.y;break;}t+=h.x*.9;if(t>mx)break;}return vec2(t,id);}',
    'float shd(vec3 ro,vec3 L,float mx){if(gS<.5)return 1.;float r=1.,t=.04;for(int i=0;i<11;i++){float h=mp(ro+L*t).x;r=min(r,10.*h/t);t+=clamp(h,.03,.25);if(r<.02||t>mx)break;}return clamp(r,0.,1.);}',
    'float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.1+5.;a*=.5;}return s;}',
    'vec3 env(vec3 d){return mix(vec3(.018,.011,.008),vec3(.1,.065,.04),smoothstep(-.3,.9,d.y))+vec3(1.,.75,.45)*pow(max(d.y,0.),10.)*.4;}',
    'vec3 lit(vec3 p,vec3 n,vec3 rd,vec3 alb,float rough,float spec){vec3 c=alb*env(n)*1.3;',
    ' for(int i=0;i<3;i++){vec3 L=vec3(-1.2+float(i)*1.2,2.72,.3)-p;float dd=length(L);L/=dd;float dif=max(dot(n,L),0.);float sh=i==1?shd(p+n*.01,L,dd):1.;float at=2.1/(1.+dd*dd*.35)*(1.-.75*Fw);',
    '  c+=alb*vec3(1.,.8,.55)*dif*at*sh;c+=vec3(1.,.9,.7)*pow(max(dot(n,normalize(L-rd)),0.),mix(220.,24.,rough))*spec*at*sh;}',
    ' vec3 Lp=vec3(clamp(p.x,-2.2,2.2),1.49,-1.08);vec3 L=Lp-p;float dd=length(L);L/=dd;c+=alb*vec3(1.,.62,.25)*max(dot(n,L),0.)*.9/(1.+dd*dd*6.);c+=vec3(1.,.7,.35)*pow(max(dot(n,normalize(L-rd)),0.),mix(160.,20.,rough))*spec*.5/(1.+dd*dd*6.);',
    ' Lp=vec3(clamp(p.x,-2.2,2.2),2.27,-1.08);L=Lp-p;dd=length(L);L/=dd;c+=alb*vec3(1.,.62,.25)*max(dot(n,L),0.)*.6/(1.+dd*dd*6.);',
    ' c+=alb*vec3(.4,.7,1.)*max(dot(n,vec3(.7,.3,.6)),0.)*.08;return c;}',
    'vec3 mat(vec3 p,vec3 rd,float id,vec3 n,out float refl){refl=0.;float fr=pow(1.-max(dot(n,-rd),0.),5.);',
    ' if(id<1.5){float ch=mod(floor(p.x*2.5)+floor(p.z*2.5),2.);return lit(p,n,rd,mix(vec3(.05,.04,.035),vec3(.09,.075,.06),ch),.6,.3);}',
    ' if(id<2.5){float g=fbm2(vec2(p.x*3.+p.z*.4,p.z*22.+p.x*.2));vec3 a=mix(vec3(.26,.13,.06),vec3(.42,.22,.1),g);',
    '  for(int i=0;i<7;i++){float fi=float(i);if(B[i]>.5){float dd=length(p.xz-vec2(-1.5+fi*.5,-1.28))-.07-.07*ns(p.xz*25.+fi);float w=1.-smoothstep(0.,.03,dd);a=mix(a,bcol(fi)*.6,w*.7*step(1.4,p.y));refl=max(refl,w*.5);}}',
    '  refl=max(refl,.18+.5*fr);return lit(p,n,rd,a,.35,.8);}',
    ' if(id<3.5){float pn=step(.04,abs(fract(p.x*1.2+.5)-.5))*step(.05,abs(p.y-.45)-.33);return lit(p,n,rd,mix(vec3(.05,.03,.02),vec3(.16,.09,.05),pn)*(.8+.4*fbm2(vec2(p.x*2.,p.y*14.))),.6,.35);}',
    ' if(id<4.5)return lit(p,n,rd,vec3(.12,.07,.045)*(.85+.3*ns(p.xy*6.)),.9,.05);',
    ' if(id<5.5)return lit(p,n,rd,vec3(.06,.055,.05),.3,.9)+vec3(1.,.8,.5)*.15*(1.-Fw);',
    ' if(id<6.5)return lit(p,n,rd,vec3(.78,.55,.4),.6,.25);',
    ' if(id<7.5)return lit(p,n,rd,vec3(.07,.05,.04),.5,.5);',
    ' if(id<8.5){float shirt=step(abs(p.x),.045+.05*smoothstep(1.46,1.1,p.y))*step(-.12,p.z+.3)*step(p.y,1.5)*step(1.05,p.y);vec3 a=mix(vec3(.06,.05,.07),vec3(.9,.88,.84),shirt);return lit(p,n,rd,a,mix(.75,.5,shirt),mix(.15,.3,shirt));}',
    ' if(id<9.5){refl=.92;return vec3(0.);}',
    ' if(id>13.5&&id<14.5){vec3 c=lit(p,n,rd,vec3(.55,.42,.18),.25,1.2);c+=env(reflect(rd,n))*.5+vec3(1.,.8,.5)*fr*.5;refl=.3;return c;}',
    ' if(id>14.5&&id<15.5)return lit(p,n,rd,vec3(.3,.08,.05),.6,.3);',
    ' if(id>29.5){float fi=id-30.;vec3 bc=bcol(fi);float edge=smoothstep(.3,.95,n.y);vec3 c=lit(p,n,rd,bc*.5,.2,1.4);c+=bc*(.25+.5*(1.-fr))+vec3(1.)*(fr*.4+edge*.5);refl=.1+.4*fr;return c;}',
    ' if(id<17.5){float fi=id-10.;vec3 bc=bcol(fi);vec3 q=p-vec3(-1.5+fi*.5,1.55,-1.28);float h=.5+.2*hs(vec2(fi,1.));',
    '  float lab=step(h*.3,q.y)*step(q.y,h*.52);float stripe=step(abs(q.y-h*.41),h*.022);',
    '  vec3 a=mix(bc*.55,mix(vec3(.9,.86,.74),bc*.5,stripe),lab);float gl=1.-lab;',
    '  vec3 c=lit(p,n,rd,a,mix(.15,.5,lab),mix(1.6,.3,lab));c+=bc*gl*(.45+.8*(1.-fr))*(.6+.6*max(dot(n,vec3(0.,.6,.8)),0.))*(1.-.7*Fw);c+=vec3(1.)*fr*gl*.35;refl=gl*(.08+.5*fr);return c;}',
    ' if(id<20.5){vec3 bc=vec3(.95,.62,.12);vec3 c=lit(p,n,rd,bc*.5,.15,1.6);c+=bc*(.3+.5*(1.-fr));refl=.1+.4*fr;return c;}',
    ' if(id<21.5){vec3 c=lit(p,n,rd,vec3(.08),.1,2.);c+=vec3(.5,.55,.6)*fr*.9+env(reflect(rd,n))*.6;refl=.1+.5*fr;return c;}',
    ' vec3 c=lit(p,n,rd,vec3(.9,.55,.12),.1,1.5);c+=vec3(.95,.6,.15)*.35;return c;}',
    'vec3 shade(vec3 ro,vec3 rd,out vec3 nro,out vec3 nrd,out float refl){vec2 h=tr(ro,rd,30.);refl=0.;nro=ro;nrd=rd;if(h.y<.5)return env(rd);vec3 p=ro+rd*h.x,n=nm(p);vec3 c;',
    ' if(h.y>10.5&&h.y<11.5)c=vec3(1.,.85,.6)*(6.-4.5*Fw);else if(h.y>11.5&&h.y<12.5)c=vec3(1.,.6,.22)*(5.-3.5*Fw);else c=mat(p,rd,h.y,n,refl);',
    ' nro=p+n*.004;nrd=reflect(rd,n);return c;}',
    'void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/R.y;vec3 ro=vec3(M.x*.3,1.66+M.y*.1-K*.05,5.),ta=vec3(M.x*.1,1.46+K*.06,-.4),ww=normalize(ta-ro),uu=normalize(cross(ww,vec3(0.,1.,0.))),vv=cross(uu,ww),rd=normalize(uv.x*uu+uv.y*vv+1.9*ww);',
    ' vec3 r1,d1;float f1;vec3 c=shade(ro,rd,r1,d1,f1);',
    ' if(f1>.02){gS=0.;vec3 r2,d2;float f2;vec3 c2=shade(r1,d1,r2,d2,f2);c=mix(c,c2,min(f1,.95));}',
    ' c+=vec3(1.,.7,.4)*K*.25*exp(-length(uv-vec2(.45,-.55))*2.5);',
    ' c*=1.-.35*dot(uv*.6,uv*.6);c=1.-exp(-c*1.1);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}'].join('\n');
  const slot=slots.find(s=>s.dataset.id==='tiro'),fx=h('<canvas class="bg fx" aria-hidden="true"></canvas>'),fc=fx.getContext('2d');
  let cam=null,lastT=0;
  const proj=(x,y,z,w,H)=>{if(!cam)return null;const d=[x-cam.ro[0],y-cam.ro[1],z-cam.ro[2]],dz=d[0]*cam.ww[0]+d[1]*cam.ww[1]+d[2]*cam.ww[2];if(dz<.1)return null;
    const ux=(d[0]*cam.uu[0]+d[1]*cam.uu[1]+d[2]*cam.uu[2])/dz*1.9,uy=(d[0]*cam.vv[0]+d[1]*cam.vv[1]+d[2]*cam.vv[2])/dz*1.9;return[(ux*H+w)/2,H-(uy*H+H)/2,dz]};
  function pop(kind,x,y,col){const a=sound&&AU.get();if(!a)return;const n=a.currentTime,nb=a.createBuffer(1,a.sampleRate*.5|0,a.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=nb;f.type=kind==='glass'?'bandpass':'lowpass';f.frequency.value=kind==='glass'?3800:kind==='fw'?900:1400;f.Q.value=kind==='glass'?.7:.5;g.gain.setValueAtTime(kind==='shot'?.5:.32,n);g.gain.exponentialRampToValueAtTime(.001,n+(kind==='glass'?.42:kind==='fw'?.6:.16));s.connect(f);f.connect(g);g.connect(AU.master);s.start(n);s.stop(n+.7);
    if(kind==='glass')for(let k=0;k<4;k++){const o=a.createOscillator(),og=a.createGain();o.frequency.value=2400+Math.random()*3600;og.gain.setValueAtTime(.05,n+.01*k);og.gain.exponentialRampToValueAtTime(.001,n+.35+.2*Math.random());o.connect(og);og.connect(AU.master);o.start(n+.01*k);o.stop(n+.7)}
    if(kind==='shot'){const o=a.createOscillator(),og=a.createGain();o.frequency.setValueAtTime(140,n);o.frequency.exponentialRampToValueAtTime(40,n+.12);og.gain.setValueAtTime(.4,n);og.gain.exponentialRampToValueAtTime(.001,n+.14);o.connect(og);og.connect(AU.master);o.start(n);o.stop(n+.2)}}
  function shatter(i,sx,sy,sz){const col=COL[i],s=4.5/sz;for(let k=0;k<46;k++){const a=Math.random()*TAU,v=(60+Math.random()*260)*s;parts.push({x:sx,y:sy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-180*s,r:Math.random()*TAU,vr:(Math.random()-.5)*14,s:(2+Math.random()*7)*s,l:1,k:'g',c:col})}
    for(let k=0;k<30;k++){const a=Math.random()*TAU,v=(30+Math.random()*180)*s;parts.push({x:sx,y:sy-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*s,s:(1+Math.random()*3)*s,l:1,k:'d',c:col})}
    parts.push({x:sx,y:sy,s:8*s,l:1,k:'ring',c:col})}
  function launch(w,H){const x=w*(.15+Math.random()*.7),hue=Math.random();rockets.push({x,y:H,vx:(Math.random()-.5)*60,vy:-(H*.55+Math.random()*H*.4),hue,t:0,T:1+Math.random()*.6});pop('fw')}
  function burst(r,w,H){const n=90+Math.random()*60|0,sp=H*(.18+Math.random()*.22),ring=Math.random()<.4;for(let k=0;k<n;k++){const a=k/n*TAU+Math.random()*.1,v=sp*(ring?1:.3+Math.random()*.7);parts.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:2+Math.random()*2,l:1,k:'fw',hue:r.hue+(Math.random()<.2?.5:0),tr:[]})}pop('fw')}
  const S=bg('tiro',(cv,S)=>{
    const G=glq(cv,fs,['R','T','M','K','Fl','Pr','Lv','Fw','B[0]','S0','S1','HD','PA']);if(!G){read.textContent='Este navegador no expone WebGL: la barra no puede dibujarse aquí.';return null}
    const {gl,u}=G;slot.insertBefore(fx,cv.nextSibling);let mx=0,my=0;
    return t=>{
      const sz=G.size(t);if(!sz)return;const dt=clamp(t-lastT,0,.1);lastT=t;
      mx+=((S.px>=0?S.px-.5:0)-mx)*.06;my+=((S.py>=0?.5-S.py:0)-my)*.06;K*=Math.exp(-dt*9);Fl*=Math.exp(-dt*4);
      /* el bartender sirve en bucle: inclina, llena, vuelve, la copa se vacía */
      const cyc=(t%9)/9,pr=cyc<.4?sst(.08,.3,cyc):cyc<.6?1-sst(.42,.58,cyc):0,lv=cyc<.6?clamp((cyc-.2)/.3,0,1):1-sst(.7,.95,cyc);
      const pa=.2+1.25*pr,HD=[.3,1.38+.025*Math.sin(t*1.7),.3],mouth=[HD[0]-Math.sin(pa)*.47,HD[1]+Math.cos(pa)*.47,HD[2]];
      const on=pr>.85;const S0=on?mouth:[0,-9,0],S1=on?[-.08,1.02+.055*lv,.3]:[0,-9.1,0];
      const ro=[mx*.3,1.66+my*.1-K*.05,5.],ta=[mx*.1,1.46+K*.06,-.4];let ww=[ta[0]-ro[0],ta[1]-ro[1],ta[2]-ro[2]];const l=Math.hypot(...ww);ww=ww.map(v=>v/l);let uu=[ww[2],0,-ww[0]];const lu=Math.hypot(...uu);uu=uu.map(v=>v/lu);const vv=[uu[1]*ww[2]-uu[2]*ww[1],uu[2]*ww[0]-uu[0]*ww[2],uu[0]*ww[1]-uu[1]*ww[0]];cam={ro,ww,uu,vv};
      if(fw>0&&t-fwT>7){fw=0}
      gl.uniform2f(u.R,sz[0],sz[1]);gl.uniform1f(u.T,t);gl.uniform2f(u.M,mx,my);gl.uniform1f(u.K,K);gl.uniform1f(u.Fl,Fl);gl.uniform1f(u.Pr,pr);gl.uniform1f(u.Lv,lv);gl.uniform1f(u.Fw,fw);gl.uniform1fv(u['B[0]'],brk);
      gl.uniform3f(u.S0,S0[0],S0[1],S0[2]);gl.uniform3f(u.S1,S1[0],S1[1],S1[2]);gl.uniform3f(u.HD,HD[0],HD[1],HD[2]);gl.uniform1f(u.PA,pa);gl.drawArrays(gl.TRIANGLES,0,3);
      /* capa 2D: mira, trazador, esquirlas, gotas y fuegos */
      const q=fit(fx,fc),w=q.w,H=q.h;if(!w)return;const c=fc;c.clearRect(0,0,w,H);
      if(S.px>=0&&!reduced){const x=S.px*w,y=S.py*H;c.strokeStyle='rgba(242,181,68,.8)';c.lineWidth=1.2;c.beginPath();c.arc(x,y,14,0,TAU);c.moveTo(x-22,y);c.lineTo(x-8,y);c.moveTo(x+8,y);c.lineTo(x+22,y);c.moveTo(x,y-22);c.lineTo(x,y-8);c.moveTo(x,y+8);c.lineTo(x,y+22);c.stroke()}
      if(tracer&&t-tracer.t<.12){const a=1-(t-tracer.t)/.12;c.strokeStyle='rgba(255,230,170,'+a+')';c.lineWidth=2;c.beginPath();c.moveTo(w*.72,H*1.02);c.lineTo(tracer.x,tracer.y);c.stroke();const g=c.createRadialGradient(w*.72,H,0,w*.72,H,90*a);g.addColorStop(0,'rgba(255,220,150,'+(.8*a)+')');g.addColorStop(1,'rgba(255,160,60,0)');c.fillStyle=g;c.fillRect(w*.72-90,H-90,180,180);
        c.fillStyle='rgba(255,240,200,'+a+')';c.beginPath();c.arc(tracer.x,tracer.y,5*a,0,TAU);c.fill()}
      const gy=H*.0009;
      for(let i=parts.length-1;i>=0;i--){const p=parts[i];
        if(p.k==='ring'){p.l-=dt*3;if(p.l<=0){parts.splice(i,1);continue}c.strokeStyle='rgba(255,255,255,'+(p.l*.8)+')';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,p.s+(1-p.l)*60,0,TAU);c.stroke();continue}
        if(p.k==='fw'){p.vy+=gy*600*dt;p.vx*=.985;p.vy*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*(.45+Math.random()*.2);if(p.l<=0){parts.splice(i,1);continue}p.tr.push([p.x,p.y]);if(p.tr.length>7)p.tr.shift();
          c.strokeStyle='hsla('+Math.round(p.hue*360)+',100%,'+Math.round(55+40*p.l)+'%,'+p.l+')';c.lineWidth=p.s*p.l;c.beginPath();c.moveTo(p.tr[0][0],p.tr[0][1]);for(const q of p.tr)c.lineTo(q[0],q[1]);c.stroke();continue}
        p.vy+=gy*1500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*(p.k==='g'?.55:.9);if(p.l<=0||p.y>H+20){parts.splice(i,1);continue}
        const col='rgb('+Math.round(p.c[0]*255)+','+Math.round(p.c[1]*255)+','+Math.round(p.c[2]*255)+')';
        if(p.k==='g'){p.r+=p.vr*dt;const gl2=.5+.5*Math.sin(p.r*3+p.x*.1);c.save();c.translate(p.x,p.y);c.rotate(p.r);c.globalAlpha=p.l;c.fillStyle=gl2>.7?'#fff':'rgba(220,235,245,.55)';c.beginPath();c.moveTo(-p.s,-p.s*.4);c.lineTo(p.s*.7,-p.s*.6);c.lineTo(p.s*.3,p.s*.8);c.closePath();c.fill();c.strokeStyle=col;c.lineWidth=1;c.globalAlpha=p.l*.7;c.stroke();c.restore()}
        else{c.globalAlpha=p.l*.9;c.fillStyle=col;c.beginPath();c.ellipse(p.x,p.y,p.s*.7,p.s*(1+Math.abs(p.vy)*.004),0,0,TAU);c.fill();c.globalAlpha=1}}
      for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t+=dt;r.vy+=H*.45*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;c.fillStyle='rgba(255,230,180,.9)';c.beginPath();c.arc(r.x,r.y,2,0,TAU);c.fill();c.strokeStyle='rgba(255,200,120,.35)';c.lineWidth=1.5;c.beginPath();c.moveTo(r.x,r.y);c.lineTo(r.x-r.vx*.06,r.y-r.vy*.06);c.stroke();if(r.t>r.T||r.vy>-H*.05){rockets.splice(i,1);burst(r,w,H)}}
      if(fw>0&&!reduced&&Math.random()<dt*1.6&&t-fwT<6)launch(w,H);
            const txt=fw>0?'¡Las siete! Fuegos artificiales sobre la barra.':shots?Math.round(hits/shots*100)+' % de puntería · toca otra botella':'Apunta con el dedo y toca una botella.';if(txt!==lastRead){lastRead=txt;read.textContent=txt}
    };
  });
  S.onTap=e=>{if(!cam||!here('tiro'))return;const r=slot.getBoundingClientRect(),w=r.width,H=r.height,x=S.px*w,y=S.py*H;if(y>H*.86||y<H*.06)return;
    shots++;K=1;Fl=1;tracer={x,y,t:S.t};pop('shot');let hit=-1,bd=1e9;
    for(let i=0;i<NB;i++){if(brk[i])continue;const p=proj(BX(i),BY+BH(i)*.42,BZ,w,H);if(!p)continue;const rad=Math.max(16,BR(i)*2.6*H/p[2]*1.9),d=Math.hypot(p[0]-x,(p[1]-y)*.6);if(d<rad&&d<bd){bd=d;hit=i}}
    if(hit>=0){brk[hit]=1;hits++;const p=proj(BX(hit),BY+BH(hit)*.45,BZ,w,H);shatter(hit,p[0],p[1],p[2]);pop('glass');const left=NB-hits%NB;if(brk.every(v=>v)){fw=1;fwT=S.t;for(let k=0;k<3;k++)launch(w,H)}}
    sEl.textContent=shots;hEl.textContent=hits;bEl.textContent=NB-brk.reduce((a,b)=>a+b,0)};
  rst.addEventListener('click',()=>{brk.fill(0);fw=0;parts.length=0;rockets.length=0;shots=0;hits=0;sEl.textContent=0;hEl.textContent=0;bEl.textContent=NB;lastRead='';read.textContent='Botellas repuestas. Apunta y toca.'});
  snd.addEventListener('click',()=>{sound=!sound;snd.setAttribute('aria-pressed',sound);snd.textContent='Sonido: '+(sound?'sí':'no')});
})();
