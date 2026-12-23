{
// بيانات تجريبية بالكامل. في الموقع الحقيقي تأتي من واجهة النظام.
const TYPES=[{n:['ديلوكس','Deluxe'],img:'deluxe',max:6,p:[40,45,55]},{n:['رويال','Royal'],img:'royal',max:8,p:[60,70,90]}];
const PER=[{n:['صباحي','Morning'],t:['11:00 صباحاً','11:00 AM'],h:11,i:'sunrise'},{n:['مسائي','Evening'],t:['11:00 مساءً','11:00 PM'],h:23,i:'moon'},{n:['يوم كامل','Full day'],t:['3:00 بعد الظهر','3:00 PM'],h:15,i:'sun'}],PORD=[0,2,1];
// الخدمات بأسعارها من النظام، مرتبة في مجموعات. البنود الداخلية مثل "فرق حجز" لا تظهر للعميل.
const GROUP=[{n:['الزينة والمناسبات','Decor and occasions'],i:'gift'},{n:['الضيافة','Food and drinks'],i:'cup'},{n:['الجلسة والتوصيل','Evening and transfer'],i:'flame'}];
const EXTRA=[[0,'زينة عادية بدون كيك','Simple decor, no cake',15],[0,'زينة ملوكية','Regal decor',30],[0,'زينة فخمة','Luxury decor',50],[0,'زينة VIP','VIP decor',80],[0,'زينة كاملة','Complete decor',100],[0,'طاولة زينة','Decorated table',40],[0,'بالونات','Balloons',5],[0,'كتابة على السرير','Message on the bed',5],[0,'بوكيه ورد','Flower bouquet',5],[0,'بوكيه ورد كبير','Large bouquet',20],[1,'فطور بلدي (3 أشخاص)','Local breakfast (3 people)',10],[1,'قالب كيك','Cake',10],[1,'عصير مع شموع','Juice with candles',5],[1,'صحن فواكه','Fruit plate',15],[1,'صحن فواكه كبير','Large fruit plate',30],[1,'صحن مكس','Mixed platter',15],[1,'صينية البركة','Baraka tray',35],[2,'أرجيلة','Shisha',7],[2,'فحم','Charcoal',5],[2,'توصيل عمّان','Amman transfer',30]].map(([g,a,e,p])=>({g,n:[a,e],p}));
const MON=[['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'],['January','February','March','April','May','June','July','August','September','October','November','December']],DAY=[['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']];
const HOLD=15,$=i=>document.getElementById(i),app=$('app'),home=$('home'),KEY='ghazal-demo-3';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),jod=n=>`${Number.isInteger(n)?n:n.toFixed(2)} ${_('د.أ','JOD')}`,r2=n=>Math.round(n*100)/100;
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,parse=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const nice=(k,short)=>{const d=parse(k),D=DAY[LN][d.getDay()],M=MON[LN][d.getMonth()];return short?(LN?`${D.slice(0,3)} ${d.getDate()} ${M.slice(0,3)}`:`${D} ${d.getDate()} ${M}`):`${D} ${d.getDate()} ${M} ${d.getFullYear()}`};
const gst=n=>LN?`${n} guest${n>1?'s':''}`:n===1?'ضيف واحد':n===2?'ضيفان':n+' ضيوف';
const now=new Date(),first=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
const fresh=()=>({type:0,per:2,date:null,guests:2,ex:{},notes:'',mon:0,cart:[],orders:[],wallet:20,led:[{k:'hi',a:20,d:key(now)}],user:null,otp:false,useW:true,taken:[],seq:1,pay:null,last:null});
let S=fresh();try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let tt;const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)};

const slot=(d,t,p)=>`${d}|${t}|${p}`,same=(i,d,t,p)=>slot(i.d,i.t,i.p)===slot(d,t,p);
const base=(d,t,p)=>{let h=7;for(const c of slot(d,t,p))h=(h*31+c.charCodeAt(0))%9973;const w=parse(d).getDay();return Math.max(0,h%6-(w===5||w===6?1:0))};
const free=(d,t,p)=>S.taken.includes(slot(d,t,p))?0:Math.max(0,base(d,t,p)-S.orders.flatMap(o=>o.items).filter(i=>i.st!=='x'&&same(i,d,t,p)).length);
const left=(d,t,p)=>Math.max(0,free(d,t,p)-S.cart.filter(i=>same(i,d,t,p)).length);
const price=(d,t,p)=>TYPES[t].p[p]+([5,6].includes(parse(d).getDay())?10:0);
const exSum=x=>Object.entries(x).reduce((a,[i,q])=>a+q*EXTRA[i].p,0),exTxt=x=>Object.entries(x).map(([i,q])=>pk(EXTRA[i].n)+(q>1?` ×${q}`:'')).join(_('، ',', '));
const srv=n=>LN?`${n} service${n>1?'s':''} selected`:n===1?'خدمة واحدة مختارة':n===2?'خدمتان مختارتان':n<11?n+' خدمات مختارة':n+' خدمة مختارة';
let dd=false;
const total=i=>i.reduce((a,x)=>a+x.price,0);
const okItem=(it,ix)=>free(it.d,it.t,it.p)>S.cart.slice(0,ix).filter(x=>same(x,it.d,it.t,it.p)).length;
const start=i=>{const d=parse(i.d);d.setHours(PER[i.p].h);return d},canCancel=i=>start(i)-Date.now()>864e5;
const kv=(a,b,c='')=>`<div class="kv ${c}"><span>${a}</span><b>${b}</b></div>`,btn=(a,l,c='',v='')=>`<button class="btn ${c}" data-a="${a}" data-v="${v}">${l}</button>`,lk=(a,l,v='')=>`<button class="lk" data-a="${a}" data-v="${v}">${l}</button>`;
const ttl=i=>`${pk(TYPES[i.t].n)}${_('، ',', ')}${pk(PER[i.p].n)}`,arr=p=>_('الدخول ','Arrival ')+pk(PER[p].t);
const item=(i,side,extra='',cls='')=>`<div class="card it ${cls}"><img src="img/${TYPES[i.t].img}.jpg" alt=""><div><b>${ttl(i)}</b><small>${nice(i.d)}</small><small>${arr(i.p)}${_('، ',', ')}${gst(i.g)}</small>${exTxt(i.x)?`<small>${exTxt(i.x)}</small>`:''}</div><div class="side">${side}</div>${extra}</div>`;
const nil=(t,p,h,l)=>`<div class="mid big"><h1>${t}</h1><p>${p}</p><p style="margin-top:24px"><a class="btn" href="#${h}">${l}</a></p></div>`;
const step=(a,b,v,q,l)=>`<span class="stp"><button data-a="${a}" data-v="${v[0]}" aria-label="${_('تقليل','Less')} ${l}">${icon('minus')}</button><b>${q}</b><button data-a="${b}" data-v="${v[1]}" aria-label="${_('زيادة','More')} ${l}">${icon('plus')}</button></span>`;

// بطاقة الحجز السريع في الصفحة الرئيسية
const quick=()=>{const t=TYPES[S.type],ds=[];for(let i=0;i<45&&ds.length<21;i++){const k=key(new Date(first.getFullYear(),first.getMonth(),first.getDate()+i));if(left(k,S.type,S.per))ds.push(k)}
 if(!S.qd||!ds.includes(S.qd))S.qd=ds[0];
 $('quick').innerHTML=`<div class="qh"><h2>${_('كوخ ','')}${pk(t.n)}${_('',' cabin')}<small>${S.type?_('مسبح خاص وسط الغابة','Private pool in the woods'):_('تراس مغطى على الحديقة','Covered garden terrace')}</small></h2><button type="button" class="ic" id="qs" aria-label="${_('تبديل الكوخ','Switch cabin')}">${icon('swap')}</button></div>
 <div class="two2"><div class="sel">${icon('cal')}<select id="qd" aria-label="${_('التاريخ','Date')}">${ds.map(d=>`<option value="${d}" ${d===S.qd?'selected':''}>${nice(d,1)}</option>`).join('')}</select>${icon('down')}</div><div class="sel">${icon(PER[S.per].i)}<select id="qp" aria-label="${_('الفترة','Stay')}">${PORD.map(p=>`<option value="${p}" ${p===S.per?'selected':''}>${pk(PER[p].n)}</option>`).join('')}</select>${icon('down')}</div></div>
 <div class="info"><div><small>${_('موعد الدخول','Check-in')}</small>${pk(PER[S.per].t)}</div><div><small>${_('السعة','Capacity')}</small>${_(`حتى ${t.max} ضيوف`,`Up to ${t.max}`)}</div></div>
 <div class="pr"><b>${jod(price(S.qd,S.type,S.per))}</b><span>${left(S.qd,S.type,S.per)===1?_('بقي كوخ واحد','1 cabin left'):_('متاح','Available')}</span></div><button class="btn full">${_('احجز','Reserve')}</button>`};
$('quick').addEventListener('click',e=>{if(e.target.closest('#qs')){S.type=1-S.type;quick();save();$('qs').focus()}});
$('quick').addEventListener('change',e=>{if(e.target.id==='qd')S.qd=e.target.value;else S.per=+e.target.value;const f=e.target.id;quick();save();$(f).focus()});
$('quick').addEventListener('submit',e=>{e.preventDefault();S.date=S.qd;const d=parse(S.qd);S.mon=(d.getFullYear()-now.getFullYear())*12+d.getMonth()-now.getMonth();S.guests=Math.min(S.guests,TYPES[S.type].max);go('book')});

const V={
 book(){
  const t=TYPES[S.type],m=new Date(now.getFullYear(),now.getMonth()+S.mon,1),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
  if(S.date&&(parse(S.date)<first||!left(S.date,S.type,S.per)))S.date=null;
  let c=DAY[LN].map(d=>`<span>${LN?d.slice(0,3):d.replace(/^ال/,'')}</span>`).join('')+'<i></i>'.repeat(m.getDay());
  for(let i=1;i<=n;i++){const d=new Date(m.getFullYear(),m.getMonth(),i),k=key(d),past=d<first,f=past?0:left(k,S.type,S.per);
   c+=`<button data-a="date" data-v="${k}" aria-pressed="${S.date===k}" class="${f===1?'low':''}" ${f?'':'disabled'} aria-label="${nice(k)}, ${past?_('غير متاح','unavailable'):f?jod(price(k,S.type,S.per)):_('محجوز','full')}">${i}<small>${past?'&nbsp;':f?price(k,S.type,S.per):_('محجوز','Full')}</small></button>`}
  const x=exSum(S.ex),on=Object.keys(S.ex),p=S.date?price(S.date,S.type,S.per):0;
  return `<h1>${_('احجز إقامتك','Reserve your retreat')}</h1><div class="two"><div class="st">
  <div class="pick im">${TYPES.map((y,i)=>`<button data-a="type" data-v="${i}" aria-pressed="${S.type===i}"><img src="img/${y.img}.jpg" alt=""><span>${pk(y.n)}<small>${_(`حتى ${y.max} ضيوف`,`Up to ${y.max} guests`)}</small></span></button>`).join('')}</div>
  <div class="pick">${PORD.map(i=>`<button data-a="per" data-v="${i}" aria-pressed="${S.per===i}">${icon(PER[i].i)}${pk(PER[i].n)}<small>${pk(PER[i].t)}</small></button>`).join('')}</div>
  <div class="card"><div class="mon"><button class="ic" data-a="mon" data-v="-1" aria-label="${_('الشهر السابق','Previous month')}" ${S.mon?'':'disabled'}>${icon('prev','fl-x')}</button><h2>${MON[LN][m.getMonth()]} ${m.getFullYear()}</h2><button class="ic" data-a="mon" data-v="1" aria-label="${_('الشهر التالي','Next month')}" ${S.mon<5?'':'disabled'}>${icon('next','fl-x')}</button></div><div class="cal">${c}</div></div>
  <div class="card"><h2>${_('الضيوف والخدمات','Guests and services')}</h2><div class="ln"><span class="nm">${icon('users')}<span>${_('عدد الضيوف','Guests')}<small>${_('الحد الأقصى','Maximum')} ${t.max}</small></span></span>${step('g','g',[-1,1],S.guests,_('الضيوف','guests'))}</div>
  <div class="dd"><button class="ddb" data-a="dd" data-v="" aria-expanded="${dd}" aria-controls="ddl">${icon('gift')}<span>${on.length?srv(on.length):_('أضف خدمات إلى إقامتك','Add services to your stay')}</span>${x?`<b>${jod(x)}</b>`:''}${icon('down')}</button>
  ${dd?`<div class="ddl" id="ddl">${GROUP.map((y,g)=>`<div role="group" aria-label="${pk(y.n)}"><p>${icon(y.i)}${pk(y.n)}</p>${EXTRA.map((e,i)=>e.g===g?`<button data-a="pick" data-v="${i}" role="checkbox" aria-checked="${!!S.ex[i]}"><i>${icon('check')}</i><span>${pk(e.n)}</span><b>${jod(e.p)}</b></button>`:'').join('')}</div>`).join('')}</div>`:''}</div>
  ${on.map(i=>`<div class="ln"><span>${pk(EXTRA[i].n)}<small>${jod(EXTRA[i].p*S.ex[i])}</small></span>${step('x-','x+',[i,i],S.ex[i],pk(EXTRA[i].n))}</div>`).join('')}
  <label for="notes">${_('ملاحظات (اختياري)','Notes (optional)')}</label><textarea id="notes" rows="2" maxlength="200" placeholder="${_('أي تفاصيل تود إخبارنا بها','Anything you would like us to know')}">${esc(S.notes)}</textarea></div></div>
  <aside><div class="card"><h2>${_('ملخص الحجز','Your stay')}</h2>${S.date?`<p>${ttl({t:S.type,p:S.per})}</p><div class="info"><div><small>${_('التاريخ','Date')}</small>${nice(S.date,1)}</div><div><small>${_('الدخول','Check-in')}</small>${pk(PER[S.per].t)}</div></div>${left(S.date,S.type,S.per)===1?`<p class="tag w">${_('بقي كوخ واحد','1 cabin left')}</p>`:`<p class="tag">${_('متاح','Available')}</p>`}${kv(_('سعر الكوخ','Cabin'),jod(p))}${x?kv(_('الخدمات','Services'),jod(x)):''}${kv(_('الإجمالي','Total'),jod(p+x),'t')}`:`<p style="margin-bottom:16px">${_('اختر يوماً متاحاً من التقويم ليظهر السعر.','Pick an available day in the calendar to see the price.')}</p>`}
  <button class="btn full" data-a="add" ${S.date?'':'disabled'}>${_('أضف إلى السلة','Add to cart')}</button></div><p class="nt">${_(`السلة لا تحجز الموعد. نحفظه لك ${HOLD} دقيقة عند الانتقال إلى الدفع.`,`The cart does not hold your date. We hold it for ${HOLD} minutes once you go to payment.`)}</p></aside></div>`},
 cart(){
  if(!S.cart.length)return nil(_('سلتك فارغة','Your cart is empty'),_('اختر موعداً وسيظهر هنا.','Pick a date and it will appear here.'),'book',_('اختر موعداً','Pick a date'));
  const bad=S.cart.filter((i,k)=>!okItem(i,k)).length,t=total(S.cart);
  return `<h1>${_('سلة الحجوزات','Your cart')}</h1><div class="two"><div class="st">${bad?`<p class="nt r">${_('حُجز أحد مواعيدك من عميل آخر. أزله أو اختر موعداً بديلاً للمتابعة.','Another guest has just booked one of your dates. Remove it or pick a new date to continue.')}</p>`:''}
  ${S.cart.map((i,k)=>okItem(i,k)?item(i,`<b>${jod(i.price)}</b><br>${lk('rm',_('إزالة','Remove'),k)}`):item(i,`<span class="tag r">${_('غير متاح','Taken')}</span>`,`<div class="full2">${lk('alt',_('اختر موعداً بديلاً','Pick a new date'),k)}${lk('rm',_('إزالة','Remove'),k)}</div>`,'x')).join('')}
  <p><a class="lk" href="#book">${_('إضافة حجز آخر','Add another stay')}</a></p>
  <div class="sim"><b>${_('للتجربة','Try it')}</b><p>${_('شاهد ما يحدث إذا سبقك عميل آخر إلى الموعد وهو في سلتك.','See what happens when another guest books your date while it sits in the cart.')}</p>${btn('steal',_('احجز الموعد من عميل آخر','Book it as another guest'),'line sm')}</div></div>
  <aside><div class="card"><h2>${_('الملخص','Summary')}</h2>${kv(_('عدد الحجوزات','Stays'),S.cart.length)}${kv(_('المبلغ المطلوب','Amount to pay'),jod(t),'t')}<button class="btn full" data-a="go" ${bad?'disabled':''}>${_('المتابعة إلى الدفع','Continue to payment')}</button></div><p class="nt g">${_('إلغاء مجاني حتى 24 ساعة قبل موعد الدخول.','Free cancellation up to 24 hours before arrival.')}</p></aside></div>`},
 login(){return `<div class="mid card st"><h1 style="margin:0">${S.otp?_('أدخل رمز التأكيد','Enter your code'):_('سجّل الدخول للمتابعة','Sign in to continue')}</h1>${S.otp?`<p>${_('أرسلنا رمزاً إلى واتساب على الرقم','We sent a code on WhatsApp to')} <bdi dir="ltr">+962 7 5550 0123</bdi></p><div class="otp" role="img" aria-label="482913">${[...'482913'].map(c=>`<b>${c}</b>`).join('')}</div>${btn('verify',_('تأكيد الدخول','Confirm'),'full')}${lk('back',_('رجوع','Back'))}`:`<p>${_('سلتك محفوظة. نطلب رقم الهاتف لتأكيد الحجز وإرسال تفاصيله.','Your cart is saved. We use your phone number to confirm the booking and send its details.')}</p><div><label for="nm">${_('الاسم','Name')}</label><input id="nm" type="text" value="${_('ضيف تجريبي','Sample guest')}" maxlength="40"><label for="ph">${_('رقم الهاتف','Phone number')}</label><input id="ph" type="text" value="+962 7 5550 0123" readonly dir="ltr" style="text-align:start"></div>${btn('otp',_('أرسل الرمز عبر واتساب','Send code on WhatsApp'),'full')}`}<p class="nt">${_('الرقم والرمز تجريبيان، ولا تُرسل أي رسالة فعلية.','The number and code are samples. No message is sent.')}</p></div>`},
 pay(){const o=S.pay;if(!o)return nil(_('لا يوجد طلب بانتظار الدفع','Nothing to pay'),_('ابدأ باختيار موعد جديد.','Start by picking a date.'),'book',_('اختر موعداً','Pick a date'));
  const w=S.useW?Math.min(S.wallet,o.total):0;
  return `<h1>${_('إتمام الدفع','Payment')}</h1><div class="two"><div class="st"><div class="tm"><div><b>${_('مواعيدك محفوظة','Your dates are held')}</b>${_('أتمّ الدفع قبل انتهاء الوقت.','Pay before the time runs out.')}</div><b id="clk"></b></div>${o.fail?`<p class="nt r">${_('لم تكتمل عملية الدفع، ولم يُخصم أي مبلغ. مواعيدك ما زالت محفوظة.','The payment did not go through and nothing was charged. Your dates are still held.')}</p>`:''}
  ${o.items.map(i=>item(i,`<b>${jod(i.price)}</b>`)).join('')}
  <button class="card sw" role="switch" aria-checked="${S.useW}" data-a="w" ${S.wallet?'':'disabled'}><span class="nm">${icon('wallet')}<span>${_('استخدام رصيد المحفظة','Use wallet balance')}<small>${_('المتاح','Available')} ${jod(S.wallet)}</small></span></span><i></i></button>
  <div class="sim"><b>${_('بوابة دفع تجريبية','Sample payment page')}</b><p>${_('لا تُدخل أي بيانات بطاقة. اختر النتيجة التي تريد مشاهدتها.','No card details needed. Choose the outcome you want to see.')}</p><div class="row">${btn('ok',o.total-w?`${_('ادفع','Pay')} ${jod(r2(o.total-w))}`:_('أكّد من المحفظة','Confirm with wallet'))}${btn('fail',_('جرّب فشل الدفع','Try a failed payment'),'bad')}${btn('exp',_('جرّب انتهاء الوقت','Let the time run out'),'line')}</div></div></div>
  <aside><div class="card"><h2>${_('الطلب','Order')} <bdi>${o.id}</bdi></h2>${kv(_('إجمالي الطلب','Order total'),jod(o.total))}${w?kv(_('خصم من المحفظة','Paid from wallet'),jod(w)):''}${kv(_('المطلوب الآن','Due now'),jod(r2(o.total-w)),'t')}</div>${lk('drop',_('إلغاء الطلب والعودة إلى السلة','Cancel and return to cart'))}</aside></div>`},
 expired(){return `<div class="mid big"><h1>${_('انتهى وقت الدفع','Time ran out')}</h1><p>${_('عادت المواعيد متاحة للجميع، ولم يُخصم أي مبلغ. أبقينا اختياراتك في السلة لتكمل متى شئت.','Your dates are open to everyone again and nothing was charged. Your choices are still in the cart whenever you are ready.')}</p><p style="margin-top:24px"><a class="btn" href="#cart">${_('العودة إلى السلة','Back to cart')}</a></p></div>`},
 done(){const o=S.orders.find(x=>x.id===S.last);if(!o)return V.orders();
  return `<div class="mid st"><div class="big"><svg viewBox="0 0 120 120" aria-hidden="true"><path pathLength="1" d="M60 12a48 48 0 1 1-.1 0"/><path pathLength="1" d="M39 62L54 77L82 46"/></svg><h1 style="margin:10px 0 4px">${_('تم تأكيد حجزك','Your stay is confirmed')}</h1><p>${_('نتطلع إلى استقبالكم. في الموقع الفعلي تصلك التفاصيل عبر واتساب.','We look forward to welcoming you. On the live site the details arrive on WhatsApp.')}</p></div>${o.items.map(i=>item(i,`<span class="tag">${_('مؤكد','Confirmed')}</span>`)).join('')}<div class="card">${kv(_('رقم الطلب','Order number'),`<bdi>${o.id}</bdi>`)}${kv(_('المدفوع بالكامل','Paid in full'),jod(o.total),'t')}<a class="btn full" href="#orders">${_('عرض حجوزاتي','View my bookings')}</a></div></div>`},
 orders(){if(!S.orders.length)return nil(_('لا توجد حجوزات بعد','No bookings yet'),_('ستظهر حجوزاتك هنا بعد إتمام الدفع.','Your bookings appear here after payment.'),'book',_('احجز إقامتك','Book your stay'));
  return `<div class="mid st" style="max-width:820px"><h1 style="margin:0">${_('حجوزاتي','My bookings')}</h1>${S.orders.map(o=>{const live=o.items.filter(i=>i.st!=='x'),t=total(live),back=o.total-t;return `<div class="st"><div class="ln"><h2 style="margin:0">${_('الطلب','Order')} <bdi>${o.id}</bdi></h2><span class="tag ${live.length?(live.length<o.items.length?'w':''):'r'}">${live.length?(live.length<o.items.length?_('ملغى جزئياً','Partly cancelled'):_('مؤكد','Confirmed')):_('ملغى','Cancelled')}</span></div>${o.items.map((i,k)=>item(i,i.st==='x'?`<span class="tag r">${_('ملغى','Cancelled')}</span>`:`<b>${jod(i.price)}</b>`,i.st==='x'?'':S.ask===o.id+k?`<div class="full2 nt r"><span>${_(`يعود ${jod(i.price)} إلى محفظتك. هل تريد إلغاء هذا الحجز؟`,`${jod(i.price)} returns to your wallet. Cancel this stay?`)}</span><span class="row">${btn('cx',_('نعم، ألغِ الحجز','Yes, cancel it'),'bad sm',o.id+','+k)}${btn('ask',_('تراجع','Keep it'),'line sm','')}</span></div>`:`<div class="full2"><small>${_('كود الحجز','Booking code')} <bdi>${i.code}</bdi></small>${canCancel(i)?lk('ask',_('إلغاء الحجز','Cancel stay'),o.id+k):`<small>${_('انتهت مهلة الإلغاء المجاني','Free cancellation has ended')}</small>`}</div>`)).join('')}<div class="card">${kv(_('المدفوع بالكامل','Paid in full'),jod(o.total))}${back?kv(_('عاد إلى المحفظة','Returned to wallet'),jod(back)):''}</div></div>`}).join('')}<p><a class="lk" href="#wallet">${_('عرض المحفظة','Open wallet')}</a></p></div>`},
 wallet(){const nm=l=>l.k==='hi'?_('رصيد ترحيبي','Welcome credit'):l.k==='pay'?_('دفع الطلب ','Payment for order ')+l.o:_('استرجاع من الطلب ','Refund from order ')+l.o;
  return `<div class="mid st"><h1 style="margin:0">${_('المحفظة','Wallet')}</h1><div class="card bal">${_('رصيدك المتاح','Available balance')}<b>${jod(S.wallet)}</b>${_('يمكنك استخدامه في حجزك القادم.','Use it on your next stay.')}</div><div class="card"><h2>${_('سجل الحركات','Activity')}</h2>${S.led.map(l=>`<div class="ln"><span>${nm(l)}<small>${nice(l.d)}</small></span><b style="color:var(${l.a>0?'--good':'--bad'})">${l.a>0?_('إضافة','Added'):_('خصم','Used')} ${jod(Math.abs(l.a))}</b></div>`).join('')}</div></div>`},
 policy(){return `<div class="mid st"><h1 style="margin:0">${_('سياسة الإلغاء','Cancellation policy')}</h1>${[[_('إلغاء مجاني','Free cancellation'),_('حتى 24 ساعة قبل موعد الدخول، ويعود المبلغ المدفوع كاملاً إلى محفظتك.','Up to 24 hours before arrival. Everything you paid returns to your wallet.')],[_('إلغاء حجز من عدة حجوزات','Cancelling one of several stays'),_('يمكنك إلغاء حجز واحد من الطلب، ويبقى الباقي مؤكداً. يعود المبلغ المدفوع عن الحجز الملغى كاملاً إلى محفظتك.','You can cancel one stay and keep the rest. Everything you paid for it returns to your wallet.')],[_('بعد انتهاء المهلة','After that'),_('لا يتاح الإلغاء من الموقع. تواصل معنا وسنبحث عن الحل الأنسب.','Online cancellation closes. Contact us and we will look for the best solution.')]].map(x=>`<div class="card"><h2>${x[0]}</h2><p>${x[1]}</p></div>`).join('')}<p class="nt">${_('نص تجريبي بانتظار اعتماد الإدارة.','Sample text, pending approval by management.')}</p></div>`}
};
let view='';
const route=()=>location.hash.slice(1);
const draw=anim=>{
 const c=$('count');c.hidden=!S.cart.length;c.textContent=S.cart.length;
 if(!view){quick();return}
 const f=document.activeElement?.dataset||{},a=f.a,v=f.v;
 const top=$('ddl')?.scrollTop;app.innerHTML=`<div class="${anim?'new':''}">${V[view]()}</div>`;if(top)$('ddl')?.scrollTo(0,top);
 if(!anim&&a)[...app.querySelectorAll('[data-a]')].find(b=>b.dataset.a===a&&b.dataset.v===v)?.focus({preventScroll:true});
 clock();save()};
const go=h=>{$('toast').classList.remove('on');if(route()===h)nav();else location.hash=h};
const nav=()=>{const h=route(),was=view;view=V[h]?h:'';dd=false;
 home.hidden=!!view;app.hidden=!view;landingFrame();
 if(view){rainOff();$('top').classList.add('on');scrollTo({top:0,behavior:'instant'});draw(true)}
 else{draw();if(was)requestAnimationFrame(()=>{const e=h&&$(h);if(e&&h!=='home')e.scrollIntoView({behavior:'instant'});else scrollTo({top:0,behavior:'instant'});landingFrame()})}};
const release=()=>{S.cart=[...S.pay.items,...S.cart];S.pay=null};
const clock=()=>{if(!S.pay)return;const s=Math.ceil((S.pay.exp-Date.now())/1e3);if(s<=0){release();save();if(view==='pay')go('expired');else{draw();toast(_('انتهى وقت حفظ المواعيد','The hold on your dates has ended'))}return}
 const e=$('clk');if(e){e.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;e.parentNode.classList.toggle('hot',s<120)}};
const hold=()=>{if(S.pay)return go('pay');const t=total(S.cart);S.pay={id:'GZ-'+(1040+S.seq++),items:S.cart,total:t,exp:Date.now()+HOLD*6e4};S.cart=[];save();go('pay')};
const A={
 type(v){S.type=+v;S.guests=Math.min(S.guests,TYPES[S.type].max)},per(v){S.per=+v},mon(v){S.mon=Math.min(5,Math.max(0,S.mon+ +v))},date(v){S.date=v},
 g(v){S.guests=Math.min(TYPES[S.type].max,Math.max(1,S.guests+ +v))},'x-'(v){if(--S.ex[v]<1)delete S.ex[v]},'x+'(v){S.ex[v]=Math.min(9,S.ex[v]+1)},dd(){dd=!dd},pick(v){if(S.ex[v])delete S.ex[v];else S.ex[v]=1},
 add(){S.cart.push({t:S.type,p:S.per,d:S.date,g:S.guests,x:{...S.ex},notes:S.notes,price:price(S.date,S.type,S.per)+exSum(S.ex)});S.date=null;S.ex={};S.notes='';go('cart');toast(_('أضفنا الحجز إلى سلتك','Added to your cart'));return 1},
 rm(v){S.cart.splice(v,1)},alt(v){const i=S.cart.splice(v,1)[0];Object.assign(S,{type:i.t,per:i.p,guests:i.g,ex:i.x,notes:i.notes,date:null});go('book');return 1},
 steal(){const i=S.cart.find((x,k)=>okItem(x,k));if(i)S.taken.push(slot(i.d,i.t,i.p));$('toast').classList.remove('on')},
 go(){if(S.pay){go('pay');toast(_('لديك طلب بانتظار الدفع','You already have an order waiting for payment'))}else if(S.user)hold();else{S.otp=false;go('login')}return 1},
 otp(){S.nm=$('nm').value.trim()||_('ضيف','Guest');S.otp=true},back(){S.otp=false},verify(){S.user=S.nm;S.otp=false;if(S.cart.length)hold();else go('orders');return 1},
 w(){S.useW=!S.useW},fail(){S.pay.fail=true},exp(){S.pay.exp=0;clock();return 1},drop(){release();go('cart');return 1},
 ok(){const o=S.pay,w=S.useW?Math.min(S.wallet,o.total):0;if(w){S.wallet=r2(S.wallet-w);S.led.unshift({k:'pay',o:o.id,a:-w,d:key(new Date())})}
  o.items.forEach((i,k)=>i.code=o.id.slice(3)+'-'+(k+1));
  S.orders.unshift({id:o.id,items:o.items,total:o.total});S.last=o.id;S.pay=null;go('done');return 1},
 ask(v){S.ask=v},cx(v){const[id,k]=v.split(','),o=S.orders.find(x=>x.id===id),i=o.items[k];if(i.st!=='x'&&canCancel(i)){i.st='x';S.wallet=r2(S.wallet+i.price);S.led.unshift({k:'back',o:id,a:i.price,d:key(new Date())});toast(_(`أُلغي الحجز وعاد ${jod(i.price)} إلى محفظتك`,`Cancelled. ${jod(i.price)} is back in your wallet`))}S.ask=''}
};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(!A[b.dataset.a](b.dataset.v))draw();save()});
app.addEventListener('input',e=>{if(e.target.id==='notes'){S.notes=e.target.value;save()}});
document.addEventListener('click',e=>{const l=e.target.closest('[data-pre],[data-per]');if(!l||app.contains(l))return;if(l.dataset.pre)S.type=+l.dataset.pre;if(l.dataset.per)S.per=+l.dataset.per;save()});
document.addEventListener('click',e=>{if(dd&&!e.target.closest('.dd')){dd=false;draw()}});
document.addEventListener('keydown',e=>{if(dd&&e.key==='Escape'){dd=false;draw();app.querySelector('.ddb').focus()}});
langHooks.push(()=>draw());
addEventListener('hashchange',nav);setInterval(clock,1000);setLang(LN);nav();
}
