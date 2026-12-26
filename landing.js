{
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,rtl=()=>!LN;
if(!still)document.documentElement.classList.add('js');

// فيديو المطر: نسخة عرضية للكمبيوتر وطولية للموبايل، وصورة ثابتة عند تقليل الحركة أو توفير البيانات
const v=$('#rain'),tall=matchMedia('(max-aspect-ratio:4/5)');let seen=true,away=false;const pic=new Image();
const src=()=>{const n=tall.matches?'tall':'hero';v.poster=pic.src=`img/${n}.jpg`;if(still||navigator.connection?.saveData)return;v.src=`img/${n}.mp4`;play()};
const play=()=>{if(seen&&!away&&!$('#home').hidden)v.play().catch(()=>{});else v.pause()};
tall.addEventListener('change',src);src();new IntersectionObserver(e=>{seen=e[0].isIntersecting;play()}).observe($('#hero'));
document.addEventListener('visibilitychange',()=>document.hidden?v.pause():play());

// جولة داخل الكوخ: لقطة واحدة متصلة. الصالة هي المشهد الأساسي، والجاكوزي والعلّية موضوعان داخلها في مكانهما،
// فالكاميرا تقترب من الأول ثم ترتفع إلى الثانية دون قطع. spa وloft مكان المشهد داخل الصالة، وglass وpane منطقة المطر على الزجاج، وhub مركز كشف المشهد
const ROOM={tall:{s:'t',w:864,h:1536,spa:[0,693,311,553],loft:[203,150,458,814],glass:[0,150,246,925],pane:[155,240,864,860],hub:[.45,.72,.5,.52],f:[.5,.5,.5,.5,.5,.42]},wide:{s:'w',w:1536,h:864,spa:[0,372,662,372],loft:[434,101,691,389],glass:[0,95,440,640],pane:[400,60,1450,520],hub:[.42,.8,.5,.56],f:[.5,.5,.5,.5,.5,.5]}};
const smooth=x=>x*x*(3-2*x),cam=$('#cam'),chs=[...document.querySelectorAll('.ch')];let ch=-2,inS=false,set=null,door=null,now={s:0};
// حركة كاميرا طبيعية بين كادرين: تبتعد قليلاً في المنتصف ثم تقترب (Van Wijk)
const path=(a,b,rho=1.15)=>{const [x0,y0,w0]=a,[x1,y1,w1]=b,dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),r2=rho*rho,b0=(w1*w1-w0*w0+r2*r2*d*d)/(2*w0*r2*d),b1=(w1*w1-w0*w0-r2*r2*d*d)/(2*w1*r2*d),q0=Math.log(Math.sqrt(b0*b0+1)-b0),q1=Math.log(Math.sqrt(b1*b1+1)-b1),S=(q1-q0)/rho;
 return t=>{const c=Math.cosh(q0),u=w0/(r2*d)*(c*Math.tanh(rho*t*S+q0)-Math.sinh(q0));return [x0+u*dx,y0+u*dy,w0*c/Math.cosh(rho*t*S+q0)]}};
const FS=`precision highp float;varying vec2 p;uniform vec2 V,H;uniform vec3 C,D;uniform vec4 S,L,M,G,W,B;uniform vec2 Q[6];uniform vec3 O;uniform float F,t,A;uniform sampler2D a,b,c;
float hs(float n){return fract(sin(n*127.1)*43758.5);}
vec3 pic(sampler2D s,vec2 u){vec3 k=texture2D(s,u).rgb;float w=smoothstep(.05,.22,min(k.g,k.b)-k.r)*A;
 vec2 o=vec2(sin(u.y*150.+t*1.7+sin(u.x*40.+t)),cos(u.x*95.-t*1.3+sin(u.y*60.)))*vec2(.0019,.0013)*w;vec3 m=texture2D(s,u+o).rgb;k=mix(k,m,step(.01,w));k*=1.+.08*w*sin(u.x*70.+u.y*110.+t*2.1);
 float g=smoothstep(.5,.95,k.r)*smoothstep(.12,.5,k.r-k.b)*A;return k*(1.+g*(.07*sin(t*7.3+u.x*23.)+.05*sin(t*11.7+u.y*17.)+.05*sin(t*2.9+u.x*9.)));}
float drop(vec2 q,vec3 k,float z){float c=floor(q.x/z),h=hs(c),y=fract(q.y/(z*42.)-t*(.55+h*.5)+h*7.),e=smoothstep(.86,.985,y)*(1.-smoothstep(.985,1.,y)),x=abs(fract(q.x/z)-.5);
 return e*(1.-smoothstep(.08,.22,x))*step(.45,h)*(1.-smoothstep(.02,.16,k.r-k.b))*smoothstep(.03,.12,k.b)*A;}
float box(vec2 q,vec4 r){vec2 m=smoothstep(r.xy,r.xy+8.,q)*(1.-smoothstep(r.zw-8.,r.zw,q));return m.x*m.y;}
float gate(vec2 z){float d=dot(z-Q[0],z-Q[0]),s=1.;vec2 j=Q[5];for(int i=0;i<6;i++){vec2 a=Q[i],e=j-a,w=z-a,b=w-e*clamp(dot(w,e)/max(dot(e,e),.001),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(z.y>=a.y,z.y<j.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;j=a;}return s*sqrt(d);}
float bloom(vec2 q,vec2 h,float asp,float m){float d=length((q-h)*vec2(asp,1.)),R=1.7*asp;return smoothstep(0.,1.,(m*(R+.55)-d)/.55);}
float edge(vec2 q,float f,float l){vec2 e=smoothstep(vec2(0.),vec2(f),1.-q);float x=mix(smoothstep(0.,f,q.x),step(0.,q.x),l);return x*smoothstep(0.,f,q.y)*e.x*e.y;}
void main(){vec2 s=p*V;float a1=1.,hz=0.;if(O.x>0.){float g=gate(s);a1=smoothstep(-O.x*.5,O.x*.5,-g);hz=exp(-max(g,0.)/(O.x*2.2))*O.y;if(a1<.003){gl_FragColor=vec4(vec3(1.,.62,.26)*hz,hz);return;}}s=V*.5+(s-D.xy)/D.z;if(F>.5)s.x=V.x-s.x;vec2 P=C.xy+s*C.z,u=P/H;
 vec3 k=pic(a,u);k+=vec3(.62,.72,.78)*drop(P,k,3.2)*box(P,G)*.34;
 if(M.x>.001){vec2 q=(P-S.xy)/S.zw;float m=edge(q,M.y,1.)*bloom(q,B.xy,S.z/S.w,M.x);if(m>.001){vec3 n=pic(b,q);n+=vec3(.62,.72,.78)*drop(q*H,n,5.)*box(q*H,W)*.3;k=mix(k,n,m);}}
 if(M.z>.001){vec2 q=(P-L.xy)/L.zw;float m=edge(q,M.w,0.)*bloom(q,B.zw,L.z/L.w,M.z);if(m>.001)k=mix(k,pic(c,q),m);}
 float a2=a1+hz*(1.-a1);gl_FragColor=vec4(k*a1+vec3(1.,.62,.26)*hz*(1.-a1),a2);}`;
const gl=cam.getContext('webgl',{alpha:true,antialias:false}),cx=gl?null:cam.getContext('2d'),U={};
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 v;varying vec2 p;void main(){p=vec2(v.x*.5+.5,.5-v.y*.5);gl_Position=vec4(v,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const v=gl.getAttribLocation(P,'v');gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
 for(const n of ['V','H','C','D','S','L','M','G','W','B','Q','O','F','t','A','a','b','c'])U[n]=gl.getUniformLocation(P,n)}
// الصور الثلاث تُحمَّل بعد ظهور الصفحة حتى لا تؤخر البداية
const load=()=>{const o=ROOM[tall.matches?'tall':'wide'];if(set?.o===o)return;const me=set={o,n:0,im:[]};['hall','spa','loft'].forEach((n,i)=>{const im=new Image();im.onload=()=>{if(set!==me)return;me.im[i]=im;if(gl){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const [k,x] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x)}me.n++;room(performance.now())};im.src=`img/${n}-${o.s}.jpg`})};
tall.addEventListener('change',load);if(document.readyState==='complete')load();else addEventListener('load',load);
const room=T=>{if(!set?.im[0]||!cam.clientWidth)return;const o=set.o,vw=cam.clientWidth,vh=cam.clientHeight,asp=vw/vh,d=Math.min(devicePixelRatio||1,2,Math.sqrt(2.2e6/(vw*vh))),w=Math.round(vw*d),h=Math.round(vh*d);if(cam.width!==w||cam.height!==h){cam.width=w;cam.height=h}
 const dt=Math.min(60,T-(now.t||T));now.t=T;now.v=now.v===undefined||still||door||Math.abs(now.s-now.v)>.5?now.s:now.v+(now.s-now.v)*(1-Math.exp(-dt/130));const s=now.v,view=(r,fx,fy,m)=>{const W=Math.min(r[2],r[3]*asp)/m,X=W/2,Y=W/asp/2;return [clamp(r[0]+fx*r[2],r[0]+X,r[0]+r[2]-X),clamp(r[1]+fy*r[3],r[1]+Y,r[1]+r[3]-Y),W]};
 const t1=clamp((s-.35)/.2),t2=clamp((s-.655)/.225),A0=view([0,0,o.w,o.h],o.f[0],o.f[1],1+.1*clamp((s-.13)/.22)),A1=view(o.spa,o.f[2],o.f[3],1.01+.07*clamp((s-.5)/.18)),A2=view(o.loft,o.f[4],o.f[5],1.02+.08*clamp((s-.84)/.16));
 const c=t2>0?path(A1,A2)(smooth(t2)):t1>0?path(A0,A1)(smooth(t1)):A0,fit=Math.min(c[2],o.w,o.h*asp),k=fit/vw,x=clamp(c[0]-fit/2,0,o.w-fit),y=clamp(c[1]-fit/asp/2,0,o.h-fit/asp);
 const as=smooth(clamp((t1-.3)/.42))*(1-smooth(clamp((t2-.12)/.34))),fs=t2>0?mix(.001,.3,smooth(clamp(t2/.3))):mix(.3,.001,smooth(clamp((t1-.55)/.42))),al=smooth(clamp((t2-.5)/.34)),fl=mix(.3,.001,smooth(clamp((t2-.66)/.3)));
 const S=set.im[1]?as:0,Lf=set.im[2]?al:0,flip=!rtl(),D=[vw/2,vh/2,1],J=door;
 // أثناء الدخول: تُكبَّر الصالة بالقدر الذي يملأ فتحة النافذة دائماً
 if(J){const L=(flip?o.w-x-fit:x)/k+vw/2,Rr=(flip?x:o.w-x-fit)/k+vw/2,U1=y/k+vh/2,D1=(o.h-y)/k-vh/2,g=J.o*.5,b=J.b;D[0]=J.x;D[1]=J.y;D[2]=Math.max(J.q,(J.x-Math.max(0,b[0]-g))/L,(Math.min(vw,b[2]+g)-J.x)/Rr,(J.y-Math.max(0,b[1]-g))/U1,(Math.min(vh,b[3]+g)-J.y)/D1)}
 if(gl){gl.viewport(0,0,w,h);gl.uniform2f(U.V,vw,vh);gl.uniform2f(U.H,o.w,o.h);gl.uniform3f(U.C,x,y,k);gl.uniform3f(U.D,...D);gl.uniform4f(U.S,...o.spa);gl.uniform4f(U.L,...o.loft);gl.uniform4f(U.M,S,fs,Lf,fl);gl.uniform4f(U.G,...o.glass);gl.uniform4f(U.W,...o.pane);gl.uniform4f(U.B,...o.hub);if(J)gl.uniform2fv(U.Q,J.p);gl.uniform3f(U.O,J?J.o:0,J?J.h:0,0);gl.uniform1f(U.F,flip?1:0);gl.uniform1f(U.t,T/1e3%1e3);gl.uniform1f(U.A,still?0:1);gl.uniform1i(U.a,0);gl.uniform1i(U.b,1);gl.uniform1i(U.c,2);gl.drawArrays(gl.TRIANGLES,0,3)}
 else{cx.setTransform(flip?-d:d,0,0,d,flip?w:0,0);const put=(im,r,a)=>{if(!im||!a)return;cx.globalAlpha=a;cx.drawImage(im,(r[0]-x)/k,(r[1]-y)/k,r[2]/k,r[3]/k)};put(set.im[0],[0,0,o.w,o.h],1);put(set.im[1],o.spa,S);put(set.im[2],o.loft,Lf);cx.globalAlpha=1}};
const walk=T=>{if(!inS)return;room(T);requestAnimationFrame(walk)};
const wetOn=on=>{if(still||on===inS)return;inS=on;if(on)requestAnimationFrame(walk)};

// الدخول من نافذة الكوخ: الكاميرا تقترب من زجاج الكوخ في الفيديو، ومن خلاله ينفتح المشهد الداخلي.
// النقاط هي حدود الزجاج بإحداثيات الصورة الأصلية، وbox هي المساحة التي يجب أن تملأ الشاشة في النهاية
const GLASS={tall:{w:720,h:1280,p:[[270,661],[370,663],[396,722],[395,839],[238,842],[238,722]],b:[270,664,372,838]},hero:{w:1920,h:1080,p:[[610,636],[785,641],[852,799],[520,801]],b:[606,642,790,798]}};
const lens=$('#lens'),near=$('#near'),nx=near.getContext('2d');let shot=null,live=0;
// التكبير يُرسم على لوحة بحجم الشاشة، لأن تكبير الفيديو نفسه يبطئ التمرير
const draw=()=>{const q=v.readyState>1?v:pic.complete&&pic.naturalWidth?pic:null;if(!q||!shot)return false;const {G,k,ox,oy,f,z,vw,vh}=shot,d=Math.min(devicePixelRatio||1,1.5),cw=Math.round(vw*d),chh=Math.round(vh*d);
 if(near.width!==cw||near.height!==chh){near.width=cw;near.height=chh}
 const n=(q.videoWidth||q.naturalWidth)/G.w,left=rtl()?vw-(f[0]+(vw-f[0])/z):f[0]*(1-1/z);nx.setTransform(rtl()?-1:1,0,0,1,rtl()?cw:0,0);
 nx.drawImage(q,(left-ox)/k*n,(f[1]*(1-1/z)-oy)/k*n,vw/z/k*n,vh/z/k*n,0,0,cw,chh);return true};
const keep=()=>{if(!shot||away||still||!seen){live=0;return}draw();live=requestAnimationFrame(keep)};
const enter=e=>{const G=GLASS[tall.matches?'tall':'hero'],vw=lens.clientWidth,vh=lens.clientHeight,H=innerHeight,k=Math.max(vw/G.w,vh/G.h),ox=(vw-G.w*k)/2,oy=(vh-G.h*k)/2;
 const at=(x,y)=>[rtl()?vw-(ox+x*k):ox+x*k,oy+y*k],[x0,y0,x1,y1]=G.b,c=at((x0+x1)/2,(y0+y1)/2),Z=Math.max(vw/((x1-x0)*k),H/((y1-y0)*k))*1.12;
 // نقطة ثابتة تجعل مركز الزجاج يصل إلى منتصف الشاشة مع نهاية التكبير
 const f=[c[0]+(c[0]-vw/2)/(Z-1),c[1]+(c[1]-H/2)/(Z-1)],z=Z**(e*(.55+.45*e)),to=(p,i)=>f[i]+(p[i]-f[i])*z;
 shot=e>0&&e<1?{G,k,ox,oy,f,z,vw,vh}:null;const ok=shot&&(live||draw());near.style.visibility=ok?'visible':'hidden';lens.style.visibility=ok?'hidden':'visible';if(shot&&!live&&!away)live=requestAnimationFrame(keep);
 const o=smooth(clamp((e-.12)/.34));win.style.visibility=o?'visible':'hidden';win.style.opacity=o;
 // حدود الزجاج على الشاشة، بست نقاط دائماً. الحافة ناعمة وحولها هالة ضوء تخفّ مع الدخول
 const pt=G.p.map(q=>{const p=at(...q);return [to(p,0),to(p,1)]});if(!gl)win.style.clipPath=e>=1?'none':`polygon(${pt.map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join()})`;
 while(pt.length<6){const i=pt.length===4?0:3,a=pt[i],b=pt[(i+1)%pt.length];pt.splice(i+1,0,[(a[0]+b[0])/2,(a[1]+b[1])/2])}
 const xs=pt.map(p=>p[0]),ys=pt.map(p=>p[1]),near1=smooth(clamp((e-.6)/.4));
 door=e>=1?null:{x:to(c,0),y:to(c,1)+(vh-H)/2*near1,q:(z/Z)**.3,p:new Float32Array(pt.flat()),b:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],o:Math.min(vw,H)*mix(.012,.1,smooth(clamp(e/.8))),h:.34*(1-near1)}};

const P=[{h:11,n:['الفترة الصباحية','Morning'],t:['ضبابٌ على الوادي وقهوة على الشرفة، والنهار كله أمامك. متاحة في كوخ رويال.','Mist on the valley, coffee on the deck, and the whole day ahead of you. Available in the Royal cabin.'],b:['احجز فترة صباحية','Book a morning'],c:'#fbe3b4'},{h:15,n:['اليوم الكامل','Full day'],t:['من بعد الظهر إلى آخر السهرة. وقت يكفي للشواء والجلسة الطويلة. متاح في كل الأكواخ.','From afternoon until late. Time enough for a barbecue and a long evening. Available in every cabin.'],b:['احجز يوماً كاملاً','Book a full day'],c:'#f5ab42'},{h:23,n:['الفترة المسائية','Evening'],t:['ماء دافئ وأضواء خافتة، وليلٌ لا يشارككم فيه أحد. متاحة في كوخ رويال.','Warm water, low light, and a night shared with no one else. Available in the Royal cabin.'],b:['احجز فترة مسائية','Book an evening'],c:'#dbe7e0'}],vals=[0,2,1];
const shots=[...document.querySelectorAll('.day .s')];$('#ticks').innerHTML=P.map(()=>'<i><b></b></i>').join('');const bars=[...document.querySelectorAll('#ticks b')];let cur=-1;
const arc=$('.arc path'),len=arc.getTotalLength(),win=$('#win'),say=$('#say'),base=$('#base'),quick=$('#quick'),wide=$('.hero .wide'),hero=$('#hero'),story=$('#story'),cue=$('#cue');
const prog=e=>{const r=e.getBoundingClientRect();return clamp(-r.top/(r.height-e.firstElementChild.offsetHeight))};

const frame=()=>{
 if($('#home').hidden)return;place();
 $('#top').classList.toggle('on',scrollY>innerHeight*.45);
 const R=still?0:hero.offsetHeight-hero.firstElementChild.offsetHeight,sr=story.getBoundingClientRect(),e=still?1:clamp(-sr.top/R),p=still?0:e;
 say.style.opacity=1-clamp(p*3.2);say.style.transform=`translateY(${-p*160}px)`;for(const x of [base,quick,wide,cue]){x.style.opacity=p?1-clamp(p*4-.1):'';x.style.visibility=p>.28?'hidden':''}
 if(sr.bottom>0){enter(e);wetOn(e>.1)}else wetOn(false);
 // بعد الاقتراب من النافذة لا حاجة إلى تشغيل فيديو الخارج
 if(!still&&away!==e>.6){away=e>.6;play()}
 const s=still?clamp(-sr.top/(sr.height-innerHeight)):e<1?0:.13+.87*clamp((-sr.top-R)/(sr.height-R-innerHeight));story.style.setProperty('--a',clamp((e-.7)/.3));now.s=e<1?0:s;
 // عند تقليل الحركة: مشهد ثابت لكل فصل دون طيران الكاميرا
 if(still&&sr.bottom>0){now.s=s<.44?.25:s<.76?.6:.95;room(0)}
 const n=s<.14?-1:s<.365?0:s<.51?.5:s<.67?1:s<.85?1.5:2;if(n!==ch){ch=n;win.dataset.ch=n;chs.forEach((x,j)=>{x.classList.toggle('on',j===n);x.classList.toggle('past',j<n)})}
 const d=prog($('#day')),i=Math.min(2,Math.floor(d*3)),q=d*3-i;
 if(i!==cur){cur=i;shots.forEach((x,j)=>x.style.opacity=j===i?1:0);$('#sun').style.fill=$('#halo').style.fill=P[i].c;$('#dayText').innerHTML=`<div><h2>${pk(P[i].n)}</h2><p>${pk(P[i].t)}</p><a class="btn" href="#book" data-per="${vals[i]}">${pk(P[i].b)}</a></div>`}
 const nx=P[Math.min(2,i+1)].h,h=mix(P[i].h,nx,clamp((q-.62)/.38)),H=Math.floor(h),m=Math.floor((h%1)*4)*15;$('#clock').textContent=`${H>12?H-12:H}:${String(m).padStart(2,'0')}`;
 const f=mix(.12,.88,(h-11)/12),pt=arc.getPointAtLength(len*(rtl()?1-f:f));for(const c of [$('#sun'),$('#halo')]){c.setAttribute('cx',pt.x);c.setAttribute('cy',pt.y)}
 shots[i].style.transform=`scale(${1+q*.07})`;bars.forEach((b,j)=>b.style.transform=`scaleX(${j<i?1:j>i?0:q})`);
};
let tick=0;const ask=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;frame()})};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
// زر «مرّر لتدخل»: حركة هادئة حتى داخل الكوخ، وتتوقف إذا لمس الزائر الشاشة
cue.onclick=ev=>{ev.preventDefault();const from=scrollY,to=still?story.offsetTop:hero.offsetHeight-hero.firstElementChild.offsetHeight+innerHeight*.12;if(still){scrollTo({top:to,behavior:'instant'});return}
 let t0=0,stop=false;const halt=()=>stop=true,ev2=['wheel','touchstart','keydown'];ev2.forEach(n=>addEventListener(n,halt,{once:true,passive:true}));
 const go=t=>{t0||=t;const k=clamp((t-t0)/2600);if(!stop)scrollTo({top:from+(to-from)*smooth(k),behavior:'instant'});if(k<1&&!stop)requestAnimationFrame(go);else ev2.forEach(n=>removeEventListener(n,halt))};requestAnimationFrame(go)};
window.landingFrame=()=>{play();ask()};

// قسم المكان: أربعة مشاهد تذوب في بعضها من النهار إلى الليل، والمفتوح منها يتسع
const SP=[{i:'valley',n:['الأكواخ والوادي','Cabins and valley'],t:['أكواخ بسقوف داكنة على حافة الغابة، والضباب يعبر الوادي أمامها.','Dark-roofed cabins at the edge of the woods, with mist crossing the valley below.']},{i:'sunset',n:['طريق الوصول','The way in'],t:['أشجار سرو وحجر مبلل، وغروب يستقبلك قبل أن تصل إلى بابك.','Cypress trees, wet stone, and a sunset that greets you before your door does.']},{i:'garden',n:['ممر الحديقة','Garden path'],t:['خطوات حجرية بين العشب وأعمدة الإضاءة، تقودك إلى كوخك ليلاً.','Stepping stones through lawn and lamp posts, leading you home at night.']},{i:'table',n:['طاولة لشخصين','A table for two'],t:['شموع وورد إلى جانب الماء، تضيفها من الخدمات عند الحجز.','Candles and roses beside the water, added from the extras when you book.']}],pan=$('#pan');let sp=0,tour=0;
const spots=()=>{pan.innerHTML=SP.map((s,i)=>`<button class="pn" data-s="${i}" aria-pressed="${i===sp}"><i><img src="img/${s.i}.jpg" alt="" loading="lazy"></i><span class="nm" aria-hidden="true">${pk(s.n)}</span><span class="cp"><b>${pk(s.n)}</b><span>${pk(s.t)}</span></span></button>`).join('')};
const openScene=i=>{sp=i;[...pan.children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i))};
// المشاهد تنفتح مع التمرير: القسم يثبت على الشاشة، وكل جزء من التمرير يوسّع المشهد التالي ويضم السابق
const run=$('#run');let pt=0,pv=0,ot=0,ov=0,pl=0,pr=0;
const spread=()=>{const big=innerWidth>860?3:2.7,o=smooth(ov);[...pan.children].forEach((x,i)=>x.style.flexGrow=1+big*o*(1-smooth(clamp((Math.abs(pv-i)-.2)/.6))));const n=ov<.45?-1:Math.round(pv);if(n!==sp)openScene(n)};
const glide=T=>{const k=1-Math.exp(-Math.min(60,T-pr)/110);pr=T;pv+=(pt-pv)*k;ov+=(ot-ov)*k;const end=Math.abs(pt-pv)+Math.abs(ot-ov)<.002;if(end){pv=pt;ov=ot}spread();pl=end?0:requestAnimationFrame(glide)};
const pin=()=>{const r=run.getBoundingClientRect(),vh=innerHeight,h=pan.offsetHeight,top=(vh-h)/2;return{r,top,len:r.height-h,vh}};
const place=()=>{if(still)return;const {r,top,len,vh}=pin();if(r.top>vh*1.3||r.bottom<-vh*.3)return;ot=clamp((vh*.8-r.top)/(vh*.8-top-vh*.06));pt=3*clamp((top-r.top)/len);if(!pl&&Math.abs(pt-pv)+Math.abs(ot-ov)>.001){pr=performance.now()-16;pl=requestAnimationFrame(glide)}};
if(!still){run.classList.add('sc');sp=-1}
pan.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const i=+b.dataset.s;if(still)return openScene(i);const {r,top,len}=pin();scrollTo({top:scrollY+r.top-top+len*i/3,behavior:'smooth'})};

const C=[{i:'deluxe',n:['ديلوكس','Deluxe'],p:100,g:6,t:['كوخ من طابقين بسقف قرميدي وتراس مغطى على الحديقة، للعائلة والأصدقاء.','A two-storey cabin with a tiled roof and a covered terrace on the garden, for family and friends.'],a:[['flame','ركن شواء','Barbecue'],['wood','تراس مغطى','Covered terrace']]},{i:'royal',n:['رويال','Royal'],p:100,g:8,t:['خصوصية كاملة ومسبح خاص وضوء خافت، للمناسبات واللحظات التي تستحق.','Full privacy, a private pool and low light, for occasions worth marking.'],a:[['drop','مسبح خاص','Private pool'],['gift','مناسب للاحتفال','Made for occasions']]}];
const cabs=()=>{$('#cabs').innerHTML=C.map((c,i)=>`<article class="cab"><div class="ph">${gal(i,_('صور كوخ ','Photos of ')+pk(c.n))}<button type="button" class="eyb" data-show="${i}" aria-haspopup="dialog" aria-label="${_('عرض مميزات ','View features of ')}${pk(c.n)}" title="${_('المميزات','Features')}">${icon('eye')}</button></div><div class="bd"><h3>${pk(c.n)}</h3><p>${pk(c.t)}</p><div class="am-l"><span>${icon('users')}${_(`حتى ${c.g} ضيوف`,`Up to ${c.g} guests`)}</span>${c.a.map(a=>`<span>${icon(a[0])}${_(a[1],a[2])}</span>`).join('')}</div><div class="ft"><b>${_(`${c.p} د.أ`,`${c.p} JOD`)} <small>${_('ابتداءً من','starting price')}</small></b><a class="btn" href="#book" data-pre="${i}">${_('احجز','Reserve')} ${pk(c.n)}</a></div></div></article>`).join('');galReady($('#cabs'))};
swipe($('#cabs'),{zone:'.cab'});
siteHooks.push((v,s)=>{const c=C[v];c.g=s.max;c.a=s.f.slice(0,2);if(s.d)c.t=s.d});
langHooks.push(()=>{cur=-1;spots();if(!still)spread();cabs();frame()});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});document.querySelectorAll('[data-r]').forEach(e=>io.observe(e));
}
