// صوت الموقع: مطر خفيف وموسيقى هادئة يُولَّدان في المتصفح، فلا ملفات صوت ولا حقوق استخدام.
// المتصفحات تمنع الصوت قبل أول لمسة، لذلك نحاول عند الفتح ثم نبدأ مع أول لمسة في أي مكان
// أوتار غيتار خشبي بطيئة: لكل مقطع نغمات الوتر، ثم ترتيب النقر (الرقم موضع النغمة، و-1 سكوت)
const SCORE={step:.92,chords:[[48,55,60,64,67],[45,52,57,60,64],[41,53,57,60,64],[43,50,55,59,62]],
 picks:[[0,2,3,4,-1,3,2,-1],[0,1,3,4,-1,2,-1,-1],[0,2,4,3,-1,2,3,-1],[0,2,3,-1,4,-1,-1,-1]]};
const soundGraph=(c,out)=>{
 const R=c.sampleRate,gain=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g},filter=(type,f,to)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=.3;b.connect(to);return b};
 // المطر: همس بعيد متصل خلف الجدران، بلا قطرات ولا حدّة، في حلقة تلتحم نهايتها ببدايتها
 const n=R*11,x=R*2,rain=c.createBuffer(2,n+x,R);
 for(let ch=0;ch<2;ch++){const d=rain.getChannelData(ch);let a=0,b=0;for(let i=0;i<n+x;i++){const w=Math.random()*2-1;a+=.03*(w-a);b+=.12*(w-b);d[i]=a+b*.3}for(let i=0;i<x;i++){const k=i/x;d[i]=d[i]*Math.sqrt(k)+d[n+i]*Math.sqrt(1-k)}}
 const s=c.createBufferSource();s.buffer=rain;s.loop=true;s.loopEnd=11;s.connect(filter('highpass',180,filter('lowpass',1300,gain(.06,out))));s.start();
 // صدى غرفة خشبية صغيرة
 const m=R*2|0,ir=c.createBuffer(2,m,R);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let l=0;for(let i=0;i<m;i++){l+=.22*(Math.random()*2-1-l);d[i]=l*(1-i/m)**3}}
 const rev=c.createConvolver();rev.buffer=ir;rev.connect(gain(.35,out));const body=filter('lowpass',1700,c.createGain()),mix=c.createGain();body.disconnect();body.connect(mix);mix.connect(gain(.13,out));mix.connect(gain(.13,rev));
 // نقرة وتر بخوارزمية كاربلس-سترونغ: نبضة ناعمة تدور في خط تأخير وتخفت كوتر حقيقي
 const notes={},pluck=p=>notes[p]??=(()=>{const f=440*2**((p-69)/12),T=R/f-.5,N=Math.floor(T),fr=T-N,len=R*5|0,buf=c.createBuffer(1,len,R),d=buf.getChannelData(0),e=new Float32Array(N+1);let l=0,avg=0;
  for(let i=0;i<=N;i++){l+=.18*(Math.random()*2-1-l);e[i]=l;avg+=l/(N+1)}let pk=0;for(let i=0;i<=N;i++){e[i]-=avg;pk=Math.max(pk,Math.abs(e[i]))}
  const loss=10**(-3/(f*4.2));for(let i=0;i<len;i++){if(i<=N)d[i]=e[i]/pk;else{const u=d[i-N]*(1-fr)+d[i-N-1]*fr,v=i>N+1?d[i-N-1]*(1-fr)+d[i-N-2]*fr:u;d[i]=loss*(u+v)*.5}}
  for(let i=0;i<R*.012;i++)d[i]*=i/(R*.012);for(let i=0;i<R;i++)d[len-1-i]*=i/R;return buf})();
 let bar=0;
 return t=>{const {step,chords,picks}=SCORE,ch=chords[bar%4],pt=picks[(bar+(bar>>2))%4];
  pt.forEach((k,i)=>{if(k<0)return;const b=c.createBufferSource(),g=gain((k?.62:.8)+Math.random()*.16,body);b.buffer=pluck(ch[k]);b.connect(g);b.onended=()=>g.disconnect();b.start(t+i*step+Math.random()*.035)});
  bar++;return t+step*8}};
{
 const b=document.getElementById('snd'),key='ghazal-sound';let c=null,vol,next,play,timer=0,off=false;try{off=localStorage.getItem(key)==='0'}catch(e){}
 const live=()=>!!c&&c.state==='running'&&!off,show=()=>b.setAttribute('aria-pressed',live());
 // نكتب النغمات قبل موعدها بوقت كافٍ حتى لا يؤثر التمرير في الإيقاع
 const feed=()=>{if(!live())return;if(next<c.currentTime)next=c.currentTime+.1;while(next<c.currentTime+5)next=play(next)};
 const start=()=>{if(off)return;try{if(!c){c=new (window.AudioContext||webkitAudioContext)();vol=c.createGain();vol.gain.value=0;vol.connect(c.destination);play=soundGraph(c,vol);next=c.currentTime+1.2;c.onstatechange=sync}
  if(c.state!=='running')c.resume().then(sync,()=>{});else sync()}catch(e){}};
 const sync=()=>{show();if(!live())return;unwait();vol.gain.cancelScheduledValues(c.currentTime);vol.gain.setTargetAtTime(1,c.currentTime,2.2);feed();clearInterval(timer);timer=setInterval(feed,1500)};
 const ev=['pointerup','touchend','click','keydown'],first=e=>{if(!b.contains(e.target))start()},wait=()=>ev.forEach(n=>addEventListener(n,first,{capture:true,passive:true})),unwait=()=>ev.forEach(n=>removeEventListener(n,first,{capture:true}));
 b.onclick=()=>{if(live()){off=true;vol.gain.cancelScheduledValues(c.currentTime);vol.gain.setTargetAtTime(0,c.currentTime,.18);clearInterval(timer);setTimeout(()=>{if(off)c.suspend()},900)}else{off=false;start()}try{localStorage.setItem(key,off?'0':'1')}catch(e){}show()};
 // يتوقف الصوت عند مغادرة الصفحة ويعود معها
 document.addEventListener('visibilitychange',()=>{if(!c||off)return;if(document.hidden){clearInterval(timer);c.suspend()}else{wait();start()}});
 if(!off){wait();if(document.readyState==='complete')start();else addEventListener('load',start,{once:true})}
}
