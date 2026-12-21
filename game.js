/* eng3000 ver107Meta — game.js : گیمیفیکیشن (زنجیره، سپر، XP، هدف روزانه)، خانه نئونی، مرور، پیشرفت، بیشتر، SRS، مکالمه سریع */
var KG={xp:'eng3000_xp',streak:'eng3000_streak',daily:'eng3000_daily',goal:'eng3000_goal',srs:'eng3000_srs',rate:'eng3000_rate'};
var TSHORT=['سفر','خرید','کار','سلامت','اجتماعی'];
TITLES.review='مرور';TITLES.progress='پیشرفت';TITLES.more='بیشتر';TITLES.srs='مرور لغات';TITLES.roleplay='مکالمه سریع';
function dkey(o){var d=new Date();d.setDate(d.getDate()+(o||0));return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function addXP(n){Store.set(KG.xp,Store.get(KG.xp,0)+n);}
function dailySec(){var D=Store.get(KG.daily,{d:'',s:0});return D.d===dkey(0)?D.s:0;}
function bumpStreak(){
  var S=Store.get(KG.streak,{last:'',n:0,shield:1}),t=dkey(0);if(S.last===t)return;
  if(S.last===dkey(-1))S.n++;else if(S.last===dkey(-2)&&S.shield>0){S.shield--;S.n++;}else S.n=1;
  S.last=t;if(S.n%7===0&&S.shield<2)S.shield++;Store.set(KG.streak,S);
}
function streakNow(){var S=Store.get(KG.streak,{last:'',n:0,shield:1});return{n:(S.last===dkey(0)||S.last===dkey(-1))?S.n:0,shield:S.shield};}
setInterval(function(){
  if(document.visibilityState!=='visible')return;
  var D=Store.get(KG.daily,{d:'',s:0});if(D.d!==dkey(0))D={d:dkey(0),s:0};
  D.s+=5;Store.set(KG.daily,D);if(D.s>=60)bumpStreak();
},5000);
function level(){var n=Store.get(K.studied,[]).length;return n<1?['A1','مبتدی']:n<12?['A2','مقدماتی']:n<30?['B1','متوسط']:n<60?['B2','بالاتر از متوسط']:['C1','پیشرفته'];}
function rnd(a){return a.slice().sort(function(){return Math.random()-.5;});}
function byId(id){for(var i=0;i<DATA.length;i++)if(DATA[i].id===id)return DATA[i];return null;}
function ring(p,sz,txt,col){var r=sz/2-6,c=2*Math.PI*r,m=sz/2;return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 '+sz+' '+sz+'" role="img" aria-label="'+fa(p)+' درصد"><circle cx="'+m+'" cy="'+m+'" r="'+r+'" fill="none" stroke="#26302B" stroke-width="7"/><circle cx="'+m+'" cy="'+m+'" r="'+r+'" fill="none" stroke="'+(col||'#22E58B')+'" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+(c*p/100).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 '+m+' '+m+')"/><text x="'+m+'" y="'+m+'" text-anchor="middle" dominant-baseline="central" font-size="'+Math.round(sz/3.4)+'" font-weight="800" fill="#F2F5F3">'+txt+'</text></svg>';}
function srsDue(){var M=Store.get(KG.srs,{}),now=Date.now();return Store.get(K.learned,[]).filter(function(id){var r=M[id];return byId(id)&&(!r||r.d<=now);});}
function refreshQuick(){var e=$('#srsn');if(e)e.textContent=fa(srsDue().length)+' جمله آماده برای مرور';}
function sv(p){return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var NI={done:sv('<path d="M6 12l4 4 8-8"/>'),cur:sv('<path d="M12 5l2 5 5 .5-4 3.5 1.3 5L12 16l-4.3 3 1.3-5-4-3.5 5-.5z"/>'),open:sv('<path d="M8 5l11 7-11 7z"/>'),lock:sv('<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 016 0v3"/>')};

/* ---- خانه ---- */
Pages.home=function(el){
  var C=window.CUR||{topics:[],lessons:[]},S=Store.get(K.studied,[]),L=Store.get(K.learned,[]),t=Store.get('eng3000_ht',0);
  if(!C.topics[t])t=0;
  var P=Store.get(K.profile,{}),lv=level(),sk=streakNow(),xp=Store.get(KG.xp,0),rate=Store.get(KG.rate,1);
  var goal=Store.get(KG.goal,10),sec=dailySec(),pct=Math.min(100,Math.round(sec*100/(goal*60))),mins=Math.floor(sec/60),left=Math.max(0,goal-mins);
  var ls=C.lessons.filter(function(l){return l.t===t;}),col=(C.topics[t]||{}).color||'#22E58B',cur=null;
  ls.forEach(function(l){if(!cur&&l.n>0&&S.indexOf(l.name)<0)cur=l;});
  var next=C.lessons.filter(function(l){return l.n>0&&S.indexOf(l.name)<0;})[0],cont;
  if(next){
    var se=DATA.filter(function(x){return x.lesson===next.code;}),un=se.filter(function(x){return L.indexOf(x.id)<0;}),smp=un[0]||se[0],ix=C.lessons.filter(function(l){return l.t===next.t;}).indexOf(next)+1;
    cont='<div class="card cont"><div class="ct"><button class="play" data-code="'+next.code+'" aria-label="ادامه درس">▶</button><div><b>ادامه درس بعدی</b><span class="muted">درس '+fa(ix)+': '+next.name+' ('+TSHORT[next.t]+')</span></div></div>'+(smp?'<div class="smp" dir="ltr">'+esc(smp.en)+'</div>':'')+'<div class="meta"><span>'+fa(un.length)+' جمله باقی‌مانده</span><span>'+fa(Math.max(1,Math.round(un.length*.3)))+' دقیقه</span></div></div>';
  }else cont='<div class="card cont"><b>همه درس‌های موجود را خوانده‌اید</b><span class="muted"> درس‌های بیشتر به‌زودی اضافه می‌شود.</span></div>';
  el.innerHTML=
   '<div class="gh"><button class="av" id="av" aria-label="پروفایل">'+(P.name?esc(P.name.charAt(0)):'👤')+'<small>'+lv[0]+'</small></button><div class="gt"><b>سلام'+(P.name?'، '+esc(P.name):'')+'!</b><span>'+lv[1]+'</span></div>'+
   '<button class="cap c1" id="c1">🔥 '+fa(sk.n)+'</button><button class="cap c2" id="c2">🛡️ '+fa(sk.shield)+'</button><button class="cap c3" id="c3">⭐ '+fa(xp)+'</button><button class="cap c4" id="c4">🔊 '+fa(rate.toFixed(1))+'x</button></div>'+
   '<div class="card dg"><div><b>هدف روزانه</b><div class="muted">٪'+fa(pct)+' انجام شد</div><div class="gl">'+(left>0?fa(left)+' دقیقه تا تکمیل هدف امروز!':'هدف امروز کامل شد!')+'</div></div>'+ring(pct,66,fa(mins))+'</div>'+cont+
   '<div class="sh">مسیر یادگیری</div><div class="htabs">'+C.topics.map(function(x,i){return '<button class="'+(i===t?'on':'')+'" data-t="'+i+'" style="--c:'+x.color+'">'+TSHORT[i]+'</button>';}).join('')+'</div>'+
   '<div class="path">'+ls.map(function(l,i){var s2=S.indexOf(l.name)>-1?'done':l===cur?'cur':l.n>0?'open':'lock',off=[0,50,86,50,0,50][i%6];
     var sub=s2==='done'?'<em class="ok">٪۱۰۰ تکمیل شد</em>':s2==='cur'?'<em class="tag">گره فعلی</em><em>'+fa(l.n)+' از ۱۰۰ جمله</em>':s2==='open'?'<em>'+fa(l.n)+' جمله</em>':'<em>به‌زودی</em>';
     return '<button class="nd '+s2+'" style="margin-inline-start:'+off+'px;--c:'+col+'" data-code="'+l.code+'" data-st="'+s2+'"><span class="ci">'+NI[s2]+'</span><span class="nl"><b>'+l.name+'</b>'+sub+'</span></button>';}).join('')+'</div>';
  function open(code,tt){Store.set('eng3000_nav',{t:tt,l:code,m:'s'});go('learn');}
  $('#av',el).onclick=function(){openSection('profile');};
  $('#c1',el).onclick=function(){go('progress');};$('#c3',el).onclick=function(){go('progress');};
  $('#c2',el).onclick=function(){alert('سپر محافظ: اگر یک روز را از دست بدهید، زنجیره شما حفظ می‌شود. هر ۷ روز پیاپی یک سپر جدید می‌گیرید.');};
  $('#c4',el).onclick=function(){var r=[.8,1,1.2],n=r[(r.indexOf(Store.get(KG.rate,1))+1)%3];Store.set(KG.rate,n);this.textContent='🔊 '+fa(n.toFixed(1))+'x';speak('Hello');};
  el.querySelectorAll('.htabs button').forEach(function(b){b.onclick=function(){Store.set('eng3000_ht',+b.dataset.t);go('home');};});
  el.querySelectorAll('.nd').forEach(function(b){b.onclick=function(){if(b.dataset.st==='lock')alert('جمله‌های این درس به‌زودی افزوده می‌شود.');else open(b.dataset.code,t);};});
  var pl=$('.play',el);if(pl)pl.onclick=function(){open(next.code,next.t);};
  refreshQuick();
};

/* ---- مرور (مرکز تمرین) ---- */
function hub(i,t,s,g){return '<button class="hubc" data-go="'+g+'"><span class="hi">'+i+'</span><span><b>'+t+'</b><small>'+s+'</small></span></button>';}
Pages.review=function(el){
  el.innerHTML='<div class="hub">'+hub('📝','آزمون','از پکیج‌های مطالعه‌شده؛ نمره‌ها ثبت می‌شود','quiz')+hub('🗂️','مرور لغات (SRS)',fa(srsDue().length)+' جمله آماده مرور','srs')+hub('🎙️','مکالمه سریع (Roleplay)','تمرین گفتاری با جمله‌های درس','roleplay')+'</div>';
  el.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go);};});
};

/* ---- مرور لغات SRS ---- */
Pages.srs=function(el){
  var q=rnd(srsDue()).slice(0,10),i=0,ok=0;
  function end(t){el.innerHTML='<div class="card" style="text-align:center"><div style="font-size:44px">'+(q.length?'🎉':'📭')+'</div><h3>'+t+'</h3><button class="btn3d" id="bk">بازگشت</button></div>';$('#bk',el).onclick=goHome;refreshQuick();}
  if(!q.length)return end('فعلاً موردی برای مرور نیست. جمله‌ها را در آموزش «یاد گرفتم» بزنید تا وارد مرور شوند.');
  function show(){
    if(i>=q.length){addXP(ok);return end('مرور تمام شد: '+fa(ok)+' از '+fa(q.length)+' را می‌دانستید.');}
    var s=byId(q[i]);
    el.innerHTML='<div class="card"><div class="stats"><span>کارت <b>'+fa(i+1)+'</b> از <b>'+fa(q.length)+'</b></span></div><div class="bar"><i style="width:'+Math.round(i*100/q.length)+'%"></i></div></div><div class="card"><div class="muted">معنی این جمله چیست؟</div><div class="qfa">'+esc(s.fa)+'</div><div id="an"></div><button class="btn3d" id="rv" style="width:100%">نمایش پاسخ</button></div>';
    $('#rv',el).onclick=function(){
      $('#an',el).innerHTML='<div class="smp" dir="ltr">'+esc(s.en)+'</div>';speak(s.en);
      $('#rv',el).outerHTML='<div class="acts"><button class="btn3d" id="no" style="flex:1">نمی‌دانستم</button><button class="btn3d" id="ye" style="flex:1">می‌دانستم</button></div>';
      function rate(k){var M=Store.get(KG.srs,{}),r=M[s.id]||{b:0,d:0};if(k){r.b=Math.min(r.b+1,4);r.d=Date.now()+[1,3,7,14,30][r.b]*864e5;ok++;}else{r.b=0;r.d=Date.now()+6e5;}M[s.id]=r;Store.set(KG.srs,M);i++;show();}
      $('#ye',el).onclick=function(){rate(1);};$('#no',el).onclick=function(){rate(0);};
    };
  }
  show();
};

/* ---- مکالمه سریع (تمرین گفتاری خودارزیابی) ---- */
Pages.roleplay=function(el){
  var S=Store.get(K.studied,[]),pool=DATA.filter(function(x){return S.indexOf(x.category)>-1;});if(pool.length<3)pool=DATA;
  var q=rnd(pool).slice(0,6),i=0,ok=0;
  function show(){
    if(i>=q.length){addXP(ok*2);el.innerHTML='<div class="card" style="text-align:center"><div style="font-size:44px">🎙️</div><h3>تمرین تمام شد: '+fa(ok)+' از '+fa(q.length)+' عالی بود</h3><button class="btn3d" id="bk">بازگشت</button></div>';$('#bk',el).onclick=goHome;return;}
    var s=q[i];
    el.innerHTML='<div class="card"><div class="stats"><span>'+s.emoji+' '+s.category+'</span><span>'+fa(i+1)+' از '+fa(q.length)+'</span></div><div class="bar"><i style="width:'+Math.round(i*100/q.length)+'%"></i></div></div><div class="card"><div class="muted">این جمله را به انگلیسی بلند بگویید:</div><div class="qfa">'+esc(s.fa)+'</div><div id="an"></div><button class="btn3d" id="rv" style="width:100%">🎙️ گفتم؛ پاسخ را نشان بده</button></div>';
    $('#rv',el).onclick=function(){
      $('#an',el).innerHTML='<div class="smp" dir="ltr">'+esc(s.en)+'</div>';speak(s.en);
      $('#rv',el).outerHTML='<div class="acts"><button class="btn3d" id="ag" style="flex:1">🔁 دوباره</button><button class="btn3d" id="gd" style="flex:1">عالی بود</button></div>';
      $('#ag',el).onclick=function(){speak(s.en);};$('#gd',el).onclick=function(){ok++;i++;show();};
    };
  }
  show();
};

/* ---- پیشرفت ---- */
Pages.progress=function(el){
  var C=window.CUR||{topics:[],lessons:[]},S=Store.get(K.studied,[]),sk=streakNow(),xp=Store.get(KG.xp,0),lv=level(),E=Store.get(K.exams,[]),goal=Store.get(KG.goal,10);
  var tc=0,tt=0;E.forEach(function(x){tc+=x.correct;tt+=x.total;});
  var pct=Math.min(100,Math.round(dailySec()*100/(goal*60)));
  el.innerHTML='<div class="card" style="display:flex;gap:14px;align-items:center">'+ring(pct,76,'٪'+fa(pct))+'<div><b>هدف امروز</b><div class="muted">'+fa(Math.floor(dailySec()/60))+' از '+fa(goal)+' دقیقه</div></div></div>'+
  '<div class="sum"><div><b>'+lv[0]+'</b><span>سطح</span></div><div><b>'+fa(xp)+'</b><span>امتیاز XP</span></div><div><b>'+fa(sk.n)+'</b><span>روز پیاپی</span></div><div><b>'+fa(sk.shield)+'</b><span>سپر</span></div></div>'+
  '<div class="card"><b>پیشرفت سفرها</b>'+C.topics.map(function(t){var ls=C.lessons.filter(function(l){return l.t===t.id;}),d=ls.filter(function(l){return S.indexOf(l.name)>-1;}).length;return '<div class="cr"><span style="width:110px">'+t.emoji+' '+t.name+'</span><div class="bar"><i style="width:'+Math.round(d*5)+'%;background:'+t.color+'"></i></div><b>'+fa(d)+'/۲۰</b></div>';}).join('')+'</div>'+
  '<div class="card"><b>یادگیری</b><div class="muted">جمله‌های یادگرفته: '+fa(Store.get(K.learned,[]).length)+' · واژه‌های یادگرفته: '+fa(Store.get(K.wlearned,[]).length)+'</div><div class="muted">آزمون‌ها: '+fa(E.length)+(tt?' · میانگین ٪'+fa(Math.round(tc*100/tt)):'')+'</div><button class="btn3d" id="qz" style="margin-top:10px;width:100%">نتایج و خلاصه آزمون‌ها</button></div>';
  $('#qz',el).onclick=function(){go('quiz');};
};

/* ---- بیشتر (جایگزین منوی کناری) ---- */
Pages.more=function(el){
  var M=[['📚','آموزش','go','learn'],['🗒️','یادداشت و آلارم','go','notes'],['⭐','علاقمندی‌ها','go','favs'],['🔠','همه جمله‌ها','go','all'],['👤','پروفایل','sec','profile'],['🎨','تنظیمات (تم‌ها)','sec','settings'],['🔑','لایسنس','sec','license'],['🛡️','امنیت','sec','security'],['💾','پشتیبان','sec','backup'],['🔀','تجمیع','sec','merge'],['❓','راهنما','sec','help'],['📞','ارتباط','sec','contact'],['ℹ️','درباره','sec','about']];
  el.innerHTML='<div class="mg">'+M.map(function(m,i){return '<button class="mt" data-i="'+i+'"><span>'+m[0]+'</span>'+m[1]+'</button>';}).join('')+'</div>';
  el.querySelectorAll('.mt').forEach(function(b){b.onclick=function(){var m=M[+b.dataset.i];m[2]==='go'?go(m[3]):openSection(m[3]);};});
};
document.querySelectorAll('.quick button').forEach(function(b){b.onclick=function(){go(b.dataset.go);};});
