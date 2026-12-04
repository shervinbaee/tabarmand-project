/* Storefront behaviour: products, cart, recommendations, similarity map, theme, pages and forms. */
(function(){
  'use strict';
  var KEY='tabarmand-cart-v1';
  var io=null,reduce=false;
  try{reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  if('IntersectionObserver' in window&&!reduce){
    document.documentElement.classList.add('js');
    io=new IntersectionObserver(function(ents){
      ents.forEach(function(en){if(en.isIntersecting){io.unobserve(en.target);done(en.target);}});
    },{rootMargin:'0px 0px -6% 0px',threshold:0.08});
  }
  function done(el){
    el.classList.add('in');
    if(el.classList.contains('card'))setTimeout(function(){el.classList.remove('rv','in');},1500);
    else if(el.classList.contains('tcard'))setTimeout(function(){el.classList.remove('rv');},1500);
  }
  function reveal(root,now){
    var els=root.querySelectorAll('.rv');
    Array.prototype.forEach.call(els,function(el){
      if(now){requestAnimationFrame(function(){requestAnimationFrame(function(){done(el);});});}
      else if(io){io.observe(el);}
    });
  }

  var D=Tabarmand.data,Art=Tabarmand.art,Sim=Tabarmand.similarity;
  var artSvg=Art.artSvg,miniSvg=Art.miniSvg,typeArt=Art.typeArt,radarSvg=Art.radarSvg;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var PRODUCTS=D.PRODUCTS,TYPES=D.TYPES,MONTHS=D.MONTHS,TEX=D.TEX,FEATS=D.FEATS;
  var byId={};PRODUCTS.forEach(function(p){byId[p.id]=p;});

  var cart={};
  try{
    var raw=localStorage.getItem(KEY);
    if(raw){var o=JSON.parse(raw)||{};Object.keys(o).forEach(function(k){var q=parseInt(o[k],10);if(byId[k]&&q>0)cart[k]=Math.min(q,byId[k].stock);});}
  }catch(e){}

  function $(id){return document.getElementById(id);}
  function fa(n){try{return Number(n).toLocaleString('fa-IR');}catch(e){return String(n);}}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(cart));}catch(e){}}

  /* products */
  var filter='all',query='',sortBy='def';
  function norm(s){return String(s).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[‌‏]/g,' ').toLowerCase().trim();}
  function stockHtml(p){
    if(p.stock<=0)return '<p class="stock out">ناموجود</p>';
    if(p.stock<=5)return '<p class="stock low">فقط '+fa(p.stock)+' بسته مانده</p>';
    return '<p class="stock ok">موجود در انبار</p>';
  }
  function visible(){
    var qn=norm(query);
    var list=PRODUCTS.filter(function(p){
      if(filter!=='all'&&p.cat!==filter)return false;
      if(qn&&norm(p.name+' '+p.origin+' '+p.desc+' '+p.tag).indexOf(qn)<0)return false;
      return true;
    });
    if(sortBy==='asc')list.sort(function(a,b){return a.price-b.price;});
    else if(sortBy==='desc')list.sort(function(a,b){return b.price-a.price;});
    return list;
  }
  /* mode: 'init' (observer reveals later), 'now' (animate right away), 'quiet' (no animation) */
  function renderGrid(mode){
    var list=visible(),h='',n=0,anim=mode!=='quiet';
    list.forEach(function(p){
      h+='<article class="card'+(anim?' rv':'')+'" data-pid="'+p.id+'"'+(anim?' style="--i:'+(n++%4)+'"':'')+'>'+
        '<div class="tile" style="--tile:'+p.art.tile+'"><svg viewBox="0 0 240 180" aria-hidden="true">'+artSvg(p)+'</svg><span class="tag">'+p.tag+'</span></div>'+
        '<div class="card-body"><h3>'+p.name+'</h3><p class="meta">'+p.origin+' · '+p.size+'</p><p class="desc">'+p.desc+'</p>'+stockHtml(p)+
        '<div class="buy"><span class="price"><b>'+fa(p.price)+'</b><small>تومان</small></span>'+
        '<button class="btn btn-add" type="button" data-add="'+p.id+'"'+(p.stock<=0?' disabled':'')+'>افزودن</button></div></div></article>';
    });
    $('grid').innerHTML=h||'<p class="empty-grid">محصولی با این مشخصات پیدا نشد.</p>';
    $('resCount').textContent=fa(list.length)+' محصول';
    if(mode==='now')reveal($('grid'),true);
  }
  function syncChips(){
    var all=$('chips').querySelectorAll('button');
    for(var i=0;i<all.length;i++)all[i].setAttribute('aria-pressed',all[i].getAttribute('data-filter')===filter?'true':'false');
  }
  function resetProducts(){
    filter='all';query='';sortBy='def';
    $('q').value='';$('sort').value='def';
    syncChips();renderGrid('quiet');
  }
  $('chips').addEventListener('click',function(e){
    var b=e.target.closest('button[data-filter]');if(!b)return;
    filter=b.getAttribute('data-filter');
    syncChips();renderGrid('now');
  });
  $('q').addEventListener('input',function(){query=this.value;renderGrid('quiet');});
  $('sort').addEventListener('change',function(){sortBy=this.value;renderGrid('quiet');});

  /* adding to the cart */
  function addToCart(id,btn){
    var p=byId[id];if(!p)return false;
    if(p.stock<=0){toast('«'+p.name+'» فعلاً ناموجود است');return false;}
    if((cart[id]||0)>=p.stock){toast('بیشتر از '+fa(p.stock)+' بسته از «'+p.name+'» موجود نیست');return false;}
    cart[id]=(cart[id]||0)+1;
    save();renderCart();
    if(btn)fly(btn);else bump();
    return true;
  }
  $('grid').addEventListener('click',function(e){
    var b=e.target.closest('button[data-add]');if(!b)return;
    var id=b.getAttribute('data-add');
    if(addToCart(id,b)&&!showRec(id))toast('«'+byId[id].name+'» به سبد اضافه شد');
  });

  /* date types */
  var TIDX={};TYPES.forEach(function(v,i){TIDX[v.id]=i;});
  function nowMonth(){
    try{
      var parts=new Intl.DateTimeFormat('en-u-ca-persian',{month:'numeric'}).formatToParts(new Date());
      for(var i=0;i<parts.length;i++)if(parts[i].type==='month')return parseInt(parts[i].value,10)||0;
    }catch(e){}
    return 0;
  }
  function dots(n,label){
    var s='<span class="dots" role="img" aria-label="'+label+' '+fa(n)+' از ۵">';
    for(var i=1;i<=5;i++)s+='<i'+(i<=n?' class="on"':'')+' style="--k:'+i+'"></i>';
    return s+'</span>';
  }
  var texFilter='all';
  function renderTypes(now){
    var m=nowMonth(),cur=(m>=5&&m<=9)?m-5:-1,h='',n=0;
    TYPES.forEach(function(v,idx){
      if(texFilter!=='all'&&v.tex!==texFilter)return;
      var cells='',labels='',k;
      for(k=0;k<5;k++){cells+='<i style="grid-column:'+(k+1)+'"></i>';labels+='<span'+(k===cur?' class="now"':'')+'>'+MONTHS[k]+'</span>';}
      var range=MONTHS[v.from-1]+(v.to-2>v.from-1?' تا '+MONTHS[v.to-2]:''),near=ranked(idx)[0];
      h+='<article class="tcard rv" style="--i:'+(n++%2)+'">'+
        '<div class="t-top"><div class="t-art" style="--tile:'+v.tile+'">'+typeArt(v)+'</div>'+
        '<div class="t-id"><h3>'+v.n+'</h3><p dir="ltr">'+v.en+'</p></div><span class="tex">'+TEX[v.tex]+'</span></div>'+
        '<p class="t-taste">'+v.taste+'</p>'+
        '<dl class="facts"><div><dt>منطقه‌ی کشت</dt><dd>'+v.region+'</dd></div><div><dt>رنگ و شکل</dt><dd>'+v.look+'</dd></div>'+
        '<div><dt>نگهداری</dt><dd>'+v.store+'</dd></div><div><dt>مناسب برای</dt><dd>'+v.use+'</dd></div></dl>'+
        '<div class="meters"><div><span class="lab">نرمی</span>'+dots(v.soft,'نرمی')+'</div><div><span class="lab">شیرینی</span>'+dots(v.sweet,'شیرینی')+'</div></div>'+
        '<div><span class="lab">فصل برداشت: '+range+'</span><div class="track">'+cells+'<span class="bar" style="grid-column:'+v.from+' / '+v.to+'"></span></div><div class="months">'+labels+'</div></div>'+
        '<div class="t-foot"><p class="near">مشابه‌ترین: <b>'+TYPES[near.j].n+'</b></p><button class="btn btn-line" type="button" data-goto="'+v.id+'">مشاهده در فروشگاه</button></div>'+
        '</article>';
    });
    $('tgrid').innerHTML=h;
    if(now)reveal($('tgrid'),true);
  }
  $('tchips').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tex]');if(!b)return;
    texFilter=b.getAttribute('data-tex');
    var all=$('tchips').querySelectorAll('button');
    for(var i=0;i<all.length;i++)all[i].setAttribute('aria-pressed',all[i]===b?'true':'false');
    renderTypes(true);
  });
  $('tgrid').addEventListener('click',function(e){
    var b=e.target.closest('button[data-goto]');if(!b)return;
    resetProducts();
    var el=document.querySelector('[data-pid="'+b.getAttribute('data-goto')+'"]');if(!el)return;
    el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
    el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');
  });

  /* similarity: pure maths lives in js/similarity.js */
  var SIM=Sim.build(TYPES,FEATS);
  var pct=Sim.pct,whyText=Sim.whyText,pickGood=Sim.pickGood,MIN_SIM=Sim.MIN_SIM;
  function ranked(i){return Sim.rank(SIM.S,i);}
  function why(i,j){return Sim.why(TYPES,FEATS,i,j);}

  /* recommendation panel after adding a date */
  var recS=null,recTimer=0;
  function candidates(id,k){
    var i=TIDX[id],out=[];
    if(i===undefined)return out;
    TYPES.forEach(function(v,j){
      if(j===i||cart[v.id]||byId[v.id].stock<=0)return;
      out.push({id:v.id,j:j,s:SIM.S[i][j]});
    });
    out.sort(function(a,b){return b.s-a.s;});
    return pickGood(out).slice(0,k);
  }
  function renderRec(){
    var s=recS,c=s.list[s.idx],p=byId[c.id],w=why(TIDX[s.id],c.j),more='';
    s.list.forEach(function(r,k){
      if(k!==s.idx)more+='<button class="chip" type="button" data-rec-pick="'+k+'">'+byId[r.id].name+'</button>';
    });
    $('rec').innerHTML='<button class="x" type="button" data-rec-close aria-label="بستن">×</button>'+
      '<p class="rec-added">«'+byId[s.id].name+'» به سبد اضافه شد.</p>'+
      '<span class="lab">نزدیک‌ترین خرما از نظر کیفیت</span>'+
      '<div class="rec-main"><div class="rec-art">'+miniSvg(p)+'</div><div class="rec-info"><b>'+p.name+'</b><span class="rec-pct">'+p.origin+' · '+p.size+'</span></div></div>'+
      '<p class="rec-why">'+whyText(w)+'</p>'+
      '<div class="rec-act"><span class="price"><b>'+fa(p.price)+'</b><small>تومان</small></span><button class="btn btn-add" type="button" data-rec-add="'+p.id+'">افزودن</button></div>'+
      (more?'<div class="rec-more"><span class="lab">گزینه‌های دیگر</span>'+more+'</div>':'');
  }
  function showRec(id){
    var list=candidates(id,3);
    if(!list.length)return false;
    recS={id:id,list:list,idx:0};
    renderRec();
    $('rec').hidden=false;
    clearTimeout(recTimer);recTimer=setTimeout(hideRec,20000);
    return true;
  }
  function hideRec(){clearTimeout(recTimer);$('rec').hidden=true;recS=null;}
  $('rec').addEventListener('pointerenter',function(){clearTimeout(recTimer);});
  $('rec').addEventListener('pointerleave',function(){if(recS){clearTimeout(recTimer);recTimer=setTimeout(hideRec,8000);}});
  $('rec').addEventListener('click',function(e){
    if(!recS)return;
    if(e.target.closest('[data-rec-close]')){hideRec();return;}
    var pick=e.target.closest('[data-rec-pick]');
    if(pick){recS.idx=parseInt(pick.getAttribute('data-rec-pick'),10);renderRec();return;}
    var add=e.target.closest('[data-rec-add]');
    if(add){
      var id=add.getAttribute('data-rec-add');
      if(addToCart(id,add)){hideRec();toast('«'+byId[id].name+'» به سبد اضافه شد');}
      return;
    }
  });

  /* similarity heat map */
  var mxSel=0,mxPair=1;
  function renderMatrix(){
    var h='<colgroup><col style="width:78px">',i,j;
    for(j=0;j<TYPES.length;j++)h+='<col>';
    h+='</colgroup><thead><tr><th></th>';
    TYPES.forEach(function(v){h+='<th scope="col"><span>'+v.n+'</span></th>';});
    h+='</tr></thead><tbody>';
    TYPES.forEach(function(a,i){
      h+='<tr><th scope="row"><button type="button" data-mi="'+i+'">'+a.n+'</button></th>';
      TYPES.forEach(function(b,j){
        var c=SIM.S[i][j],p=pct(c);
        if(i===j)h+='<td class="self" data-i="'+i+'" data-j="'+j+'">—</td>';
        else h+='<td class="'+(c>0.55?'hi':'')+'" style="--v:'+Math.max(0,c).toFixed(2)+'" data-i="'+i+'" data-j="'+j+'" title="'+a.n+' و '+b.n+': '+fa(p)+'٪">'+fa(p)+'</td>';
      });
      h+='</tr>';
    });
    $('mx').innerHTML=h+'</tbody>';
    selectPair(0,ranked(0)[0].j);
  }
  function selectPair(i,j){
    mxSel=i;mxPair=j;
    var rows=$('mx').querySelectorAll('tbody tr');
    Array.prototype.forEach.call(rows,function(tr,r){
      tr.classList.toggle('sel',r===i);
      Array.prototype.forEach.call(tr.querySelectorAll('td'),function(td,c){td.classList.toggle('pick',r===i&&c===j);});
    });
    var near=ranked(i).slice(0,3),w=why(i,j),h='<span class="lab">خرمای انتخاب‌شده</span><h3 class="mi-name">'+TYPES[i].n+'</h3><span class="lab">نزدیک‌ترین‌ها</span><ol class="mi-list">';
    near.forEach(function(r){
      h+='<li><button type="button" data-j="'+r.j+'"'+(r.j===j?' aria-current="true"':'')+'><span>'+TYPES[r.j].n+'</span><span class="simbar"><i style="width:'+pct(r.s)+'%"></i></span><span class="mi-p">'+fa(pct(r.s))+'٪</span></button></li>';
    });
    h+='</ol>'+(radarSvg?'<div class="mi-radar"><span class="lab">نمودار مقایسه‌ی ۵ ویژگی</span>'+radarSvg(TYPES[i],TYPES[j],FEATS)+'</div>':'')+'<div class="mi-pair"><p><b>'+TYPES[i].n+'</b> و <b>'+TYPES[j].n+'</b>: '+fa(pct(SIM.S[i][j]))+'٪ شباهت</p><p>'+whyText(w)+'</p></div>';
    $('mxInfo').innerHTML=h;
  }
  $('mx').addEventListener('click',function(e){
    var td=e.target.closest('td[data-i]');
    if(td){
      var i=parseInt(td.getAttribute('data-i'),10),j=parseInt(td.getAttribute('data-j'),10);
      selectPair(i,i===j?ranked(i)[0].j:j);return;
    }
    var b=e.target.closest('button[data-mi]');
    if(b){var r=parseInt(b.getAttribute('data-mi'),10);selectPair(r,ranked(r)[0].j);}
  });
  $('mxInfo').addEventListener('click',function(e){
    var b=e.target.closest('button[data-j]');if(!b)return;
    selectPair(mxSel,parseInt(b.getAttribute('data-j'),10));
  });

  /* cart */
  var FREE_SHIP=1500000;
  function count(){var n=0;for(var k in cart)n+=cart[k];return n;}
  function total(){var t=0;for(var k in cart)t+=cart[k]*byId[k].price;return t;}
  function cartRecs(){
    var ids=Object.keys(cart).filter(function(id){return TIDX[id]!==undefined;}),out=[];
    if(!ids.length)return out;
    TYPES.forEach(function(v,j){
      if(cart[v.id]||byId[v.id].stock<=0)return;
      var s=0;ids.forEach(function(id){s+=SIM.S[TIDX[id]][j];});
      out.push({id:v.id,s:s/ids.length});
    });
    out.sort(function(a,b){return b.s-a.s;});
    return out.filter(function(r){return r.s>=MIN_SIM;}).slice(0,2);
  }
  function renderShip(t){
    var left=FREE_SHIP-t;
    $('shipText').textContent=t===0?'ارسال رایگان برای خرید بالای '+fa(FREE_SHIP)+' تومان':(left>0?'تا ارسال رایگان '+fa(left)+' تومان مانده است.':'ارسال سفارش شما رایگان است.');
    $('shipFill').style.width=Math.min(100,Math.round(t/FREE_SHIP*100))+'%';
  }
  function renderCart(){
    var n=count(),b=$('badge');
    b.hidden=n===0;b.textContent=fa(n);
    $('cartBtn').setAttribute('aria-label',n?'سبد خرید، '+fa(n)+' کالا':'سبد خرید');
    var h='';
    Object.keys(cart).forEach(function(id){
      var p=byId[id],q=cart[id];
      h+='<div class="ci" data-id="'+id+'"><div class="ci-art">'+miniSvg(p)+'</div>'+
        '<div class="ci-main"><b>'+p.name+'</b><span>'+p.size+' · '+fa(p.price)+' تومان</span></div>'+
        '<div class="qty"><button type="button" data-q="-1" aria-label="کم کردن">−</button><output>'+fa(q)+'</output><button type="button" data-q="1" aria-label="زیاد کردن">+</button><button type="button" class="rm" data-q="rm">حذف</button></div>'+
        '<span class="ci-sum">'+fa(p.price*q)+'</span></div>';
    });
    if(!h)h='<p class="empty">سبد خرید خالی است.<br>از بخش محصولات، خرما اضافه کنید.</p>';
    else{
      var rs=cartRecs();
      if(rs.length){
        h+='<div class="d-rec"><span class="lab">شبیه خرماهای سبد شما</span>';
        rs.forEach(function(r){
          var p=byId[r.id];
          h+='<div class="dr"><div class="dr-art">'+miniSvg(p)+'</div><div><b>'+p.name+'</b><span>'+fa(p.price)+' تومان</span></div>'+
            '<button class="btn btn-add btn-sm" type="button" data-add="'+p.id+'">افزودن</button></div>';
        });
        h+='</div>';
      }
    }
    $('cartBody').innerHTML=h;
    var t=total();
    $('cartTotal').textContent=fa(t)+' تومان';
    renderShip(t);
    $('pay').disabled=n===0;
    if(n===0)$('demo').hidden=true;
  }
  $('cartBody').addEventListener('click',function(e){
    var a=e.target.closest('button[data-add]');
    if(a){
      var aid=a.getAttribute('data-add');
      if(addToCart(aid,null))toast('«'+byId[aid].name+'» به سبد اضافه شد');
      return;
    }
    var b=e.target.closest('button[data-q]');if(!b)return;
    var row=b.closest('.ci'),id=row.getAttribute('data-id'),q=b.getAttribute('data-q');
    if(q==='rm')delete cart[id];
    else{
      cart[id]=(cart[id]||0)+parseInt(q,10);
      if(cart[id]<=0)delete cart[id];
      else if(cart[id]>byId[id].stock){cart[id]=byId[id].stock;toast('موجودی همین‌قدر است');}
    }
    save();renderCart();
  });
  function openCart(){hideRec();$('scrim').hidden=false;$('drawer').hidden=false;document.body.classList.add('lock');$('cartClose').focus();}
  function closeCart(){$('scrim').hidden=true;$('drawer').hidden=true;document.body.classList.remove('lock');$('cartBtn').focus();}
  $('cartBtn').addEventListener('click',openCart);
  $('cartClose').addEventListener('click',closeCart);
  $('scrim').addEventListener('click',closeCart);
  $('pay').addEventListener('click',function(){$('demo').hidden=false;});
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(!$('drawer').hidden)closeCart();
    else if(!$('rec').hidden)hideRec();
  });

  function bump(){var bd=$('badge');bd.classList.remove('pop');void bd.offsetWidth;bd.classList.add('pop');}
  function fly(btn){
    if(reduce||!btn.animate){bump();return;}
    try{
      var f=btn.getBoundingClientRect(),c=$('cartBtn').getBoundingClientRect();
      var d=document.createElement('div');d.className='fly';
      d.style.left=(f.left+f.width/2-12)+'px';d.style.top=(f.top+f.height/2-7)+'px';
      document.body.appendChild(d);
      var dx=(c.left+c.width/2)-(f.left+f.width/2),dy=(c.top+c.height/2)-(f.top+f.height/2);
      var a=d.animate([
        {transform:'translate(0,0) scale(1) rotate(-20deg)',opacity:1},
        {transform:'translate('+(dx*0.5)+'px,'+(dy*0.5-70)+'px) scale(1.25) rotate(20deg)',opacity:1,offset:0.5},
        {transform:'translate('+dx+'px,'+dy+'px) scale(.4) rotate(70deg)',opacity:0.3}
      ],{duration:750,easing:'cubic-bezier(.5,0,.4,1)'});
      a.onfinish=function(){d.remove();bump();};
    }catch(e){bump();}
  }
  var head=document.querySelector('.site-head');
  function onScroll(){head.classList.toggle('scrolled',window.scrollY>8);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  var tt;
  function toast(msg){
    var t=$('toast');t.firstElementChild.textContent=msg;t.classList.add('show');
    clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show');},1800);
  }

  /* theme */
  var THEME_KEY='tabarmand-theme';
  var themeBtn=$('themeBtn'),mq=null;
  try{mq=window.matchMedia('(prefers-color-scheme: dark)');}catch(e){}
  function effTheme(){
    var d=document.documentElement.getAttribute('data-theme');
    return d==='light'?'light':'dark';
  }

  var motionBtn=$('motionBtn');
  function syncMotion(paused){
    document.documentElement.classList.toggle('motion-paused',!!paused);
    if(!motionBtn)return;
    motionBtn.setAttribute('aria-pressed',paused?'true':'false');
    var lbl=paused?'پخش حرکت‌ها':'توقف حرکت‌ها';
    motionBtn.setAttribute('aria-label',lbl);
    motionBtn.setAttribute('title',lbl);
  }
  if(motionBtn){
    var initPaused=document.documentElement.classList.contains('motion-paused');
    try{if(localStorage.getItem('tabarmand-motion')==='paused')initPaused=true;}catch(e){}
    syncMotion(initPaused);
    motionBtn.addEventListener('click',function(){
      var next=!document.documentElement.classList.contains('motion-paused');
      syncMotion(next);
      try{localStorage.setItem('tabarmand-motion',next?'paused':'playing');}catch(e){}
    });
  }
  function syncTheme(){
    var tm=effTheme(),l=tm==='dark'?'تغییر به حالت روز':'تغییر به حالت شب';
    themeBtn.setAttribute('data-mode',tm);
    themeBtn.setAttribute('aria-label',l);
    themeBtn.setAttribute('title',l);
  }
  themeBtn.addEventListener('click',function(){
    var next=effTheme()==='dark'?'light':'dark',root=document.documentElement;
    if(!reduce){root.classList.add('theme-anim');setTimeout(function(){root.classList.remove('theme-anim');},500);}
    root.setAttribute('data-theme',next);
    try{localStorage.setItem(THEME_KEY,next);}catch(e){}
    themeBtn.classList.remove('spin');void themeBtn.offsetWidth;themeBtn.classList.add('spin');
    syncTheme();
  });
  if(mq){
    if(mq.addEventListener)mq.addEventListener('change',syncTheme);
    else if(mq.addListener)mq.addListener(syncTheme);
  }
  syncTheme();

  /* pages: store, sign-in, sign-up */
  var view='home';
  function setTab(name,focusTitle){
    ['login','register'].forEach(function(k){
      var on=k===name;
      $('tab-'+k).setAttribute('aria-selected',on?'true':'false');
      $('panel-'+k).hidden=!on;
    });
    if(focusTitle){try{$('t-'+name).focus({preventScroll:true});}catch(e){}}
  }
  function show(name){
    var auth=(name==='login'||name==='register'),was=view;
    view=(auth||name==='map')?name:'home';
    $('viewHome').hidden=view!=='home';
    $('viewMap').hidden=view!=='map';
    $('viewAuth').hidden=!auth;
    if(auth)setTab(name,was==='home');
    try{window.scrollTo({top:0,behavior:'instant'});}catch(e){window.scrollTo(0,0);}
  }
  function navigate(name){
    if(name!==view)show(name);
    try{
      if(name==='home'){if(location.hash)history.pushState(null,'',location.pathname+location.search);}
      else if(location.hash!=='#'+name)history.pushState(null,'','#'+name);
    }catch(e){}
  }
  function route(){
    var h=(location.hash||'').replace('#','');
    var name=(h==='login'||h==='register'||h==='map')?h:'home';
    if(name!==view)show(name);
  }
  window.addEventListener('popstate',route);
  window.addEventListener('hashchange',route);
  $('authTabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]');if(!b)return;
    navigate(b.getAttribute('data-tab'));
  });
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
    var id=a.getAttribute('href').slice(1);
    e.preventDefault();
    if(id==='login'||id==='register'||id==='map'){navigate(id);return;}
    var wasAuth=view!=='home';
    if(wasAuth)navigate('home');
    if(id==='top'){window.scrollTo({top:0,behavior:wasAuth?'instant':'smooth'});return;}
    var el=$(id);if(!el)return;
    if(wasAuth)requestAnimationFrame(function(){el.scrollIntoView({behavior:'instant',block:'start'});});
    else el.scrollIntoView({behavior:'smooth',block:'start'});
  });

  /* forms (demo: no server yet) */
  var EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function enDigits(s){
    return s.replace(/[۰-۹]/g,function(c){return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c));}).replace(/[٠-٩]/g,function(c){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));});
  }
  function vEmail(v){
    v=v.trim();
    if(!v)return 'ایمیل را وارد کنید.';
    if(!EMAIL_RE.test(v))return 'ایمیل معتبر نیست. مثال: name@example.com';
    return '';
  }
  function vPhone(v){
    v=enDigits(v).replace(/[\s\-()]/g,'').replace(/^\+98/,'0').replace(/^0098/,'0');
    if(!v)return 'شماره‌ی موبایل را وارد کنید.';
    if(!/^09\d{9}$/.test(v))return 'شماره‌ی موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.';
    return '';
  }
  function vPassLogin(v){return v?'':'رمز عبور را وارد کنید.';}
  function vPassNew(v){
    if(!v)return 'رمز عبور را وارد کنید.';
    if(v.length<8)return 'رمز عبور حداقل ۸ نویسه باشد.';
    if(!/\p{L}/u.test(v)||!/[0-9۰-۹]/.test(v))return 'رمز عبور باید شامل حرف و عدد باشد.';
    return '';
  }
  var RULES={'l-email':vEmail,'l-pass':vPassLogin,'r-email':vEmail,'r-phone':vPhone,'r-pass':vPassNew};
  function setErr(el,msg){
    el.setAttribute('aria-invalid',msg?'true':'false');
    $(el.id+'-err').textContent=msg||'';
    return !msg;
  }
  function meter(v){
    var s=0;
    if(v.length>=8)s++;
    if(/\p{L}/u.test(v)&&/[0-9۰-۹]/.test(v))s++;
    if(v.length>=12)s++;
    if(/[^\p{L}\p{N}\s]/u.test(v))s++;
    if(!v)s=0;
    $('pwMeter').setAttribute('data-s',String(s));
    $('pwLabel').textContent=['','ضعیف','متوسط','خوب','قوی'][s];
  }
  Object.keys(RULES).forEach(function(id){
    var el=$(id);
    el.addEventListener('blur',function(){el.setAttribute('data-t','1');setErr(el,RULES[id](el.value));});
    el.addEventListener('input',function(){
      if(el.getAttribute('data-t')==='1')setErr(el,RULES[id](el.value));
      if(id==='r-pass')meter(el.value);
    });
  });
  function submitForm(form,ids,okMsg){
    var first=null,st=form.querySelector('.status');
    ids.forEach(function(id){
      var el=$(id);el.setAttribute('data-t','1');
      if(!setErr(el,RULES[id](el.value))&&!first)first=el;
    });
    if(first){st.hidden=true;first.focus();return;}
    st.textContent=okMsg;st.hidden=false;
  }
  $('loginForm').addEventListener('submit',function(e){
    e.preventDefault();
    submitForm(this,['l-email','l-pass'],'فرم درست پر شده است. چون سایت هنوز به سرور وصل نیست، وارد حسابی نشدید و اطلاعاتی ذخیره نشد.');
  });
  $('regForm').addEventListener('submit',function(e){
    e.preventDefault();
    submitForm(this,['r-email','r-phone','r-pass'],'فرم درست پر شده است. چون سایت هنوز به سرور وصل نیست، حسابی ساخته نشد و اطلاعاتی ذخیره نشد.');
  });
  Array.prototype.forEach.call(document.querySelectorAll('.pw-btn'),function(b){
    b.addEventListener('click',function(){
      var inp=$(b.getAttribute('data-pw')),show=inp.type==='password';
      inp.type=show?'text':'password';
      b.textContent=show?'پنهان':'نمایش';
      b.setAttribute('aria-pressed',show?'true':'false');
      b.setAttribute('aria-label',show?'پنهان کردن رمز عبور':'نمایش رمز عبور');
    });
  });

  $('bunch').innerHTML=Art.bunch();
  (function initHarvest(){
    var bunchEl=$('bunch');
    if(!bunchEl)return;
    var hud=$('harvestHud');
    if(!hud){
      bunchEl.insertAdjacentHTML('afterend','<div class="harvest-hud" id="harvestHud" aria-live="polite" hidden></div>');
      hud=$('harvestHud');
    }
    function toFa(v){
      return typeof fa==='function'?fa(v):String(v).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d];});
    }
    function totalDates(){
      return bunchEl.querySelectorAll('.pick-date').length||29;
    }
    function renderHud(picked,total){
      if(!hud)return;
      if(picked<=0){hud.hidden=true;hud.innerHTML='';return;}
      hud.hidden=false;
      if(picked<total){
        var pct=Math.min(100,Math.round((picked/total)*100));
        hud.innerHTML=
          '<div class="harvest-prog">'+
            '<div class="harvest-top">'+
              '<span>برداشت خوشه: <b>'+toFa(picked)+' از '+toFa(total)+'</b></span>'+
              '<span class="harvest-hint">خرماها را بچینید تا هدیه باز شود</span>'+
            '</div>'+
            '<div class="harvest-bar"><i style="width:'+pct+'%"></i></div>'+
          '</div>';
      }else{
        hud.innerHTML=
          '<div class="harvest-reward">'+
            '<div class="harvest-top">'+
              '<b>برداشت کامل شد! ('+toFa(total)+' از '+toFa(total)+')</b>'+
              '<span class="harvest-demo">کد تخفیف نمایشی است</span>'+
            '</div>'+
            '<p class="harvest-msg">۲۰٪ تخفیف برداشت نخلستان تبارمند:</p>'+
            '<div class="harvest-actions">'+
              '<code class="coupon-code" dir="ltr">NAKHL20</code>'+
              '<button class="btn btn-sm btn-copy-code" type="button" data-harvest-act="copy">کپی کد</button>'+
              '<button class="btn btn-sm btn-ghost btn-regrow" type="button" data-harvest-act="regrow">چیدن دوباره</button>'+
            '</div>'+
          '</div>';
      }
    }
    bunchEl.addEventListener('click',function(e){
      var t=e.target&&e.target.closest?e.target.closest('.pick-date'):null;
      if(!t||t.classList.contains('picked'))return;
      t.classList.add('picked');
      var st=t.closest?t.closest('.strand'):null;
      if(st){
        st.classList.remove('kick');
        void st.offsetWidth;
        st.classList.add('kick');
      }
      var picked=bunchEl.querySelectorAll('.pick-date.picked').length;
      renderHud(picked,totalDates());
    });
    if(hud){
      hud.addEventListener('click',function(e){
        var btn=e.target&&e.target.closest?e.target.closest('[data-harvest-act]'):null;
        if(!btn)return;
        var act=btn.getAttribute('data-harvest-act');
        if(act==='copy'){
          var code='NAKHL20';
          if(navigator.clipboard&&navigator.clipboard.writeText){
            navigator.clipboard.writeText(code).catch(function(){});
          }
          btn.textContent='کپی شد ✓';
          if(typeof toast==='function')toast('کد تخفیف NAKHL20 کپی شد (نمایشی)');
        }else if(act==='regrow'){
          bunchEl.innerHTML=Art.bunch();
          renderHud(0,totalDates());
        }
      });
    }
  })();
  $('drift').innerHTML=Art.drift();
  renderGrid('init');
  renderTypes();
  renderMatrix();
  renderCart();
  route();
  reveal(document,false);
})();
