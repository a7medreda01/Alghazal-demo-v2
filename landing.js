{
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,rtl=()=>!LN;
if(!still)document.documentElement.classList.add('js');

// فيديو المطر: نسخة عرضية للكمبيوتر وطولية للموبايل، وصورة ثابتة عند تقليل الحركة أو توفير البيانات
const v=$('#rain'),tall=matchMedia('(max-aspect-ratio:4/5)');let seen=true;
const src=()=>{const n=tall.matches?'tall':'hero';v.poster=`img/${n}.jpg`;if(still||navigator.connection?.saveData)return;v.src=`img/${n}.mp4`;play()};
const play=()=>{if(seen&&!$('#home').hidden)v.play().catch(()=>{});else v.pause()};
tall.addEventListener('change',src);src();new IntersectionObserver(e=>{seen=e[0].isIntersecting;play()}).observe($('#hero'));
document.addEventListener('visibilitychange',()=>document.hidden?v.pause():play());

// صوت المطر يُولَّد في المتصفح عند الطلب فقط
let au;$('#snd').onclick=e=>{const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);
 try{if(!au){const c=new AudioContext(),n=c.sampleRate*6,f=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=f.getChannelData(ch);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=.97*l+.03*w;d[i]=l*2.2+w*.09+(Math.random()>.9994?Math.random()*.35:0)}for(let i=0;i<4000;i++)d[i]=d[i]*i/4000+d[n-4000+i]*(1-i/4000)}
 const s=c.createBufferSource(),p=c.createBiquadFilter(),g=c.createGain();s.buffer=f;s.loop=true;s.loopEnd=6-4000/c.sampleRate;p.type='lowpass';p.frequency.value=5200;g.gain.value=0;s.connect(p).connect(g).connect(c.destination);s.start();au={c,g}}
 au.c.resume();au.g.gain.setTargetAtTime(on?.32:0,au.c.currentTime,.5)}catch(x){b.setAttribute('aria-pressed',false)}};
window.rainOff=()=>{if(au){au.g.gain.setTargetAtTime(0,au.c.currentTime,.3);$('#snd').setAttribute('aria-pressed',false)}};

// داخل الكوخ: كاميرا تتنقل داخل صورة واحدة. النقاط بإحداثيات الصورة الأصلية، ومكان ظهورها على الشاشة
const IW=1536,IH=864,cam=$('#cam'),chs=[...document.querySelectorAll('.ch')],gls=[...document.querySelectorAll('.gl')],sFrame=$('.story .frame');let ch=-2;
const SHOT={wide:[[790,300,1.04,.36,.4],[250,470,1.42,.33,.5],[900,640,1.62,.36,.62]],tall:[[745,250,1.06,.5,.33],[150,470,1.2,.4,.42],[880,690,1.34,.5,.7]]};
const smooth=x=>x*x*(3-2*x);
const shoot=s=>{const K=SHOT[innerWidth<innerHeight?'tall':'wide'],t=clamp((s-.36)/.16),u=clamp((s-.64)/.16),f=K[0].map((v,i)=>mix(mix(v,K[1][i],smooth(t)),K[2][i],smooth(u)));
 const vw=win.clientWidth,vh=win.clientHeight,z=Math.max(vw/IW,vh/IH)*(f[2]+(still?0:.05*s)),flip=!rtl(),sx=flip?1-f[3]:f[3],fx=flip?IW-f[0]:f[0];
 const x=clamp(vw*sx-fx*z,vw-IW*z,0),y=clamp(vh*f[4]-f[1]*z,vh-IH*z,0);cam.style.transform=flip?`translate3d(${x+IW*z}px,${y}px,0) scale(${-z},${z})`:`translate3d(${x}px,${y}px,0) scale(${z})`};
// قطرات تنساب على الزجاج، داخل حدود النافذة فقط
const dc=$('#drops'),dx=dc.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a);let inS=false,dt0=0;
const fall=Array.from({length:70},()=>({x:rnd(100,700),y:rnd(0,330),v:rnd(260,420),l:rnd(9,22),a:rnd(.05,.16)})),run=Array.from({length:22},()=>({x:rnd(110,690),y:rnd(-60,320),v:rnd(4,26),p:rnd(0,9),r:rnd(.45,.85)}));
const wet=new Path2D('M239 0H562L690 220 657 330H450L410 318 350 304 272 300 270 274 200 272 165 245 102 248Z');
const rain=t=>{if(!inS)return;const d=Math.min(.05,(t-dt0)/1e3||0);dt0=t;dx.clearRect(0,0,768,432);dx.save();dx.clip(wet);dx.lineCap='round';
 for(const p of fall){p.y+=p.v*d;p.x-=p.v*d*.06;if(p.y>345){p.y=-20;p.x=rnd(100,720)}dx.strokeStyle=`rgba(214,228,218,${p.a})`;dx.lineWidth=.6;dx.beginPath();dx.moveTo(p.x,p.y);dx.lineTo(p.x+p.l*.06,p.y-p.l);dx.stroke()}
 for(const p of run){const go=Math.max(0,Math.sin(t/900+p.p))*p.v*2.4;p.y+=go*d;p.x+=Math.sin(p.y/9+p.p)*go*d*.09;if(p.y>335){p.y=-10;p.x=rnd(110,690)}const g=dx.createLinearGradient(0,p.y-26,0,p.y);g.addColorStop(0,'rgba(255,226,180,0)');g.addColorStop(1,'rgba(255,232,196,.2)');dx.strokeStyle=g;dx.lineWidth=p.r;dx.beginPath();dx.moveTo(p.x,p.y-26);dx.lineTo(p.x,p.y);dx.stroke();dx.fillStyle='rgba(255,240,215,.34)';dx.beginPath();dx.arc(p.x,p.y,p.r,0,7);dx.fill()}
 dx.restore();dx.clearRect(239,0,17,340);dx.clearRect(544,0,17,340);requestAnimationFrame(rain)};
if(!still)new IntersectionObserver(e=>{const was=inS;inS=e[0].isIntersecting;if(inS&&!was)requestAnimationFrame(rain)}).observe($('#story'));

const P=[{h:11,n:['الفترة الصباحية','Morning'],t:['ضبابٌ على الوادي وقهوة على الشرفة، والنهار كله أمامك.','Mist on the valley, coffee on the deck, and the whole day ahead of you.'],b:['احجز فترة صباحية','Book a morning'],c:'#fbe3b4'},{h:15,n:['اليوم الكامل','Full day'],t:['من بعد الظهر إلى آخر السهرة. وقت يكفي للشواء والجلسة الطويلة.','From afternoon until late. Time enough for a barbecue and a long evening.'],b:['احجز يوماً كاملاً','Book a full day'],c:'#f5ab42'},{h:23,n:['الفترة المسائية','Evening'],t:['ماء دافئ وأضواء خافتة، وليلٌ لا يشارككم فيه أحد.','Warm water, low light, and a night shared with no one else.'],b:['احجز فترة مسائية','Book an evening'],c:'#dbe7e0'}],vals=[0,2,1];
const shots=[...document.querySelectorAll('.day .s')];$('#ticks').innerHTML=P.map(()=>'<i><b></b></i>').join('');const bars=[...document.querySelectorAll('#ticks b')];let cur=-1;
const arc=$('.arc path'),len=arc.getTotalLength(),win=$('#win'),say=$('#say'),base=$('#base'),quick=$('#quick'),wide=$('.hero .wide');
const prog=e=>{const r=e.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};

const frame=()=>{
 if($('#home').hidden)return;
 $('#top').classList.toggle('on',scrollY>innerHeight*.45);
 const p=still?0:prog($('#hero'));v.style.transform=`scale(${1+p*.12})`;
 say.style.opacity=1-clamp(p*2);say.style.transform=`translateY(${-p*120}px)`;for(const e of [base,quick,wide]){e.style.opacity=p?1-clamp(p*2.6-.2):'';e.style.visibility=p>.6?'hidden':''}
 const s=prog($('#story')),a=still?1:smooth(clamp(s/.2)),e=(p,q)=>mix(p,q,a);win.style.clipPath=a>=1?'none':`polygon(50% ${e(17,-125)}%,${50+e(42,112)}% ${e(88,102)}%,${50-e(42,112)}% ${e(88,102)}%)`;sFrame.style.opacity=clamp((a-.8)*5);shoot(s);
 const n=s<.13?-1:s<.44?0:s<.72?1:2;if(n!==ch){ch=n;win.dataset.ch=n;chs.forEach((x,j)=>{x.classList.toggle('on',j===n);x.classList.toggle('past',j<n)});gls.forEach((g,j)=>g.classList.toggle('on',j===n-1))}
 const d=prog($('#day')),i=Math.min(2,Math.floor(d*3)),q=d*3-i;
 if(i!==cur){cur=i;shots.forEach((x,j)=>x.style.opacity=j===i?1:0);$('#sun').style.fill=$('#halo').style.fill=P[i].c;$('#dayText').innerHTML=`<div><h2>${pk(P[i].n)}</h2><p>${pk(P[i].t)}</p><a class="btn" href="#book" data-per="${vals[i]}">${pk(P[i].b)}</a></div>`}
 const nx=P[Math.min(2,i+1)].h,h=mix(P[i].h,nx,clamp((q-.62)/.38)),H=Math.floor(h),m=Math.floor((h%1)*4)*15;$('#clock').textContent=`${H>12?H-12:H}:${String(m).padStart(2,'0')}`;
 const f=mix(.12,.88,(h-11)/12),pt=arc.getPointAtLength(len*(rtl()?1-f:f));for(const c of [$('#sun'),$('#halo')]){c.setAttribute('cx',pt.x);c.setAttribute('cy',pt.y)}
 shots[i].style.transform=`scale(${1+q*.07})`;bars.forEach((b,j)=>b.style.transform=`scaleX(${j<i?1:j>i?0:q})`);
};
let tick=0;const ask=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;frame()})};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
window.landingFrame=()=>{play();ask()};

// خطوط الارتفاع خلف قسم المكان
{const ring=(cx,cy,r,s)=>{let o='';for(let a=0;a<=72;a++){const t=a/72*Math.PI*2,k=r*(1+.16*Math.sin(t*2+s)+.09*Math.sin(t*3-s*1.7)+.05*Math.sin(t*5+s*.6));o+=(a?'L':'M')+(cx+k*1.5*Math.cos(t)).toFixed(1)+' '+(cy+k*Math.sin(t)).toFixed(1)}return o+'Z'};
let o=`<path class="ld" d="${ring(560,430,250,1)}"/>`;for(let i=0;i<17;i++)o+=`<path d="${ring(560-i*3,430+i*2,24+i*36,1+i*.07)}"/>`;$('#topo').innerHTML=o}

const SP=[{x:50,y:30,i:'real2',n:['الأكواخ والوادي','Cabins and valley'],t:['أكواخ بسقوف داكنة على حافة الغابة، وواجهات زجاجية تفتح على التلال.','Dark-roofed cabins at the edge of the woods, with glass fronts open to the hills.']},{x:18,y:58,i:'royal',n:['المسبح الخاص','Private pool'],t:['ماء دافئ وفوانيس على الحجر، ضمن كوخ رويال وحده.','Warm water and lanterns on stone, exclusive to the Royal cabin.']},{x:82,y:52,i:'real1',n:['ممر الحديقة','Garden path'],t:['خطوات حجرية بين العشب وأعمدة الإضاءة، تقودك إلى باب كوخك.','Stepping stones through lawn and lamp posts, leading to your door.']},{x:46,y:84,i:'morning',n:['الشرفة','The deck'],t:['مكان القهوة الأولى، والضباب ما زال نائماً في الوادي.','Where the first coffee happens, while the fog still sleeps in the valley.']}];let sp=0;
const spots=()=>{$('#spots').innerHTML=SP.map((s,i)=>`<button class="dia" data-s="${i}" aria-pressed="${i===sp}" aria-label="${pk(s.n)}" style="left:${s.x}%;top:${s.y}%"><i><img src="img/${s.i}.jpg" alt=""></i></button>`).join('');const s=SP[sp];$('#spot').innerHTML=`<div><div class="im"><img src="img/${s.i}.jpg" alt=""></div><div class="tx2"><h3>${pk(s.n)}</h3><p>${pk(s.t)}</p></div></div>`};
$('#spots').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;sp=+b.dataset.s;for(const x of $('#spots').children)x.setAttribute('aria-pressed',x===b);const s=SP[sp];$('#spot').innerHTML=`<div><div class="im"><img src="img/${s.i}.jpg" alt=""></div><div class="tx2"><h3>${pk(s.n)}</h3><p>${pk(s.t)}</p></div></div>`};

const C=[{i:'deluxe',n:['ديلوكس','Deluxe'],p:40,g:6,t:['كوخ من طابقين بسقف قرميدي وتراس مغطى على الحديقة، للعائلة والأصدقاء.','A two-storey cabin with a tiled roof and a covered terrace on the garden, for family and friends.'],a:[['flame','ركن شواء','Barbecue'],['wood','تراس مغطى','Covered terrace']]},{i:'royal',n:['رويال','Royal'],p:60,g:8,t:['خصوصية كاملة ومسبح خاص وضوء خافت، للمناسبات واللحظات التي تستحق.','Full privacy, a private pool and low light, for occasions worth marking.'],a:[['drop','مسبح خاص','Private pool'],['gift','مناسب للاحتفال','Made for occasions']]}];
const cabs=()=>{$('#cabs').innerHTML=C.map((c,i)=>`<article class="cab"><div class="ph"><img src="img/${c.i}.jpg" alt="${pk(c.n)}"></div><div class="bd"><h3>${pk(c.n)}</h3><p>${pk(c.t)}</p><div class="am-l"><span>${icon('users')}${_(`حتى ${c.g} ضيوف`,`Up to ${c.g} guests`)}</span>${c.a.map(a=>`<span>${icon(a[0])}${_(a[1],a[2])}</span>`).join('')}</div><div class="ft"><b>${_(`${c.p} د.أ`,`${c.p} JOD`)} <small>${_('ابتداءً من','starting price')}</small></b><a class="btn" href="#book" data-pre="${i}">${_('احجز','Reserve')} ${pk(c.n)}</a></div></div></article>`).join('')};
langHooks.push(()=>{cur=-1;spots();cabs();frame()});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});document.querySelectorAll('[data-r]').forEach(e=>io.observe(e));
}
