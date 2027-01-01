'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const e=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let groupKey='',skyNav=null;
function scopePath(){return groupKey?'?group='+groupKey:''}
const num=i=>String(i).padStart(2,'0'), url=w=>'/work/'+w.slug+scopePath();
const image=(f,lazy=false)=>'<img '+(lazy?'loading="lazy" decoding="async" ':'')+'src="/'+e(f.src)+'" alt="'+e(f.alt)+'" style="aspect-ratio:'+(Number(f.ratio)||'auto')+'">';
const arrow='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 37 37 3M5 3H37V35" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
const app=$('#app'), contact=$('#contact'), light=$('#light');
const path=(location.pathname.replace(/\/$/,'')||'/'), home=path==='/', index=path==='/works';
let p,works,work,reduced=localStorage.motion==='off'||(!localStorage.motion&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const motion=()=>'<button class="motion" aria-pressed="'+reduced+'">'+T('减少动态')+' '+(reduced?'开':'关')+'</button>';
const nav=(a,b,c)=>'<a href="'+a+'"><strong>'+e(b)+'</strong><span>'+e(c)+'</span></a>';
const header=()=> (index||home)?'<header class="nav-a"><a class="nav-a-brand" href="/">'+symbol('square')+'<strong>'+e(p.roman)+'</strong><span>'+e(p.name)+'</span></a><a class="nav-a-works" href="'+(home?'/works':'#exhibit')+'"><strong>作品</strong><sup>'+num(works.length)+'</sup><span aria-hidden="true">↓</span></a><a class="nav-a-experiments" href="/experiments/">实验 ↗</a><a class="nav-a-home" href="'+(home?'#about':'/')+'">'+(home?'关于我 ↓':'返回首页 ↗')+'</a><details class="nav-more"><summary aria-label="更多导航">＋</summary><a href="'+(home?'#about':'/')+'">'+(home?'关于我 ↓':'返回首页 ↗')+'</a></details></header>':'<header class="three detail-header">'+nav('/',p.roman,p.name).replace('<strong>',symbol('square')+'<strong>')+'<div class="detail-nav">'+nav('/works',W('WORKS'),W('作品 ↗'))+nav('/experiments/',W('EXPERIMENTS'),W('实验 ↗'))+'</div>'+nav('/',W('HOME'),W('返回首页 ↗'))+'</header>';

const copy=()=>'<button class="copy" aria-live="polite">' + T('复制邮箱 ↗') + '</button>';
function footer(){
  contact.innerHTML='<form method="dialog"><h2>'+T('联系我')+'</h2><button>'+T('关闭 ×')+'</button></form><div class="tiny">'+T('CONTACT / 联系方式')+'</div><a href="mailto:'+e(p.email)+'">'+e(p.email)+'</a>'+copy()+'<div class="mail"><a href="mailto:'+e(p.email)+'">'+T('用邮件应用打开')+' ↗</a></div>';
  return '<section class="download"><div><div class="tiny">' + T('下载 / DOWNLOAD') + '</div><h2>'+T('作品与简历')+'</h2></div><a href="/works">'+T('查看作品')+' ↗</a><a href="/resume.pdf" download>' + T('个人简历') + ' <small>PDF</small> ↓</a></section><footer><div class="links"><div>'+e(p.name)+'<br>'+e(p.roman)+'<div class="marks">'+Object.keys(cursorShapes).map(symbol).join('')+'</div>'+'</div><div><a href="mailto:'+e(p.email)+'">'+e(p.email)+'</a><br>'+copy()+'</div><div><a href="/">' + T('首页 ↗') + '</a><br><a href="/works">' + T('作品 ↗') + '</a><br><a href="/experiments/">实验 ↗</a></div><div><a href="/#about">' + T('关于我 ↗') + '</a><br><a href="#app">' + T('回到顶部 ↑') + '</a></div></div><button class="talk"><strong>'+e(p.footer)+'</strong>'+arrow+'</button></footer>';
}
function land(){
 return '<main><section class="landing"><div class="tiny">'+e(p.major)+' / ' + T('VISUAL COMMUNICATION') + '</div><h1>'+e(p.hero)+'</h1><div class="zh">'+e(p.zh)+'</div><div class="three moves"><span class="tiny">'+e(p.line)+'</span><a href="/works">' + T('查看作品') + ' '+arrow+'</a><a href="#about">' + T('认识我 ↓') + '</a></div></section>'+
 (p.slides.length?'<section class="reel"><div class="bar"><span>' + T('影像选集 / SELECTED VIEWS') + '</span><div><button id="back" aria-label="上一帧">←</button><span id="count"></span><button id="forward" aria-label="下一帧">→</button><button id="play"></button>'+motion()+'</div></div><div class="frames">'+p.slides.map((s,i)=>i===0?image(s):image(s,true).replace('src="','data-src="')).join('')+'</div><div class="tiny" id="cap"></div></section>':'')+
 '<section id="about"><div class="bio"><div class="tiny">' + T('关于我 / ABOUT') + '</div><h2>' + T('你好，我是') + e(p.name)+'。</h2><p>'+[p.realName,p.school,p.major,p.status].map(e).filter(Boolean).join(' · ')+'</p><p class="intro">'+e(p.about)+'</p><a href="mailto:'+e(p.email)+'">'+e(p.email)+'</a>　'+copy()+'<a class="about-link" href="/works">'+T('查看作品')+' ↗</a></div><div class="chapters">'+p.bio.map((b,i)=>'<div><h3>'+symbol(Object.keys(cursorShapes)[i%4])+e(b.title)+'</h3><p>'+e(b.text)+'</p></div>').join('')+'</div></section></main>';
}
function reel(){
 if(!$('#play'))return;
 let i=0,timer,paused=reduced,inView=false;
 const watch=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;show(0)});
 const show=step=>{
   i=(i+step+p.slides.length)%p.slides.length;
   const frames=all('.frames img');
   for(const n of (inView||step?[i,(i+1)%frames.length,(i+frames.length-1)%frames.length]:[i])){
     const im=frames[n];if(im.dataset.src){im.loading='eager';im.src=im.dataset.src;delete im.dataset.src}
   }
   frames.forEach((im,n)=>{im.classList.toggle('on',i===n);im.setAttribute('aria-hidden',n!==i)});
   $('#cap').textContent=p.slides[i].caption;
   $('#count').textContent=num(i+1)+' / '+num(p.slides.length);
   $('#play').textContent=W(paused?'播放':'暂停');
   clearTimeout(timer);
   if(inView&&!paused&&!document.hidden)timer=setTimeout(()=>show(1),5000);
 };
 $('#play').onclick=()=>{paused=!paused;show(0)};
 $('#back').onclick=()=>show(-1);$('#forward').onclick=()=>show(1);
 document.onvisibilitychange=()=>show(0);
 document.onmotion=()=>{paused=reduced;show(0)};
 watch.observe($('.frames'));show(0);
}
const cover=w=>w.cover?image({src:w.cover,alt:w.coverAlt,ratio:w.ratio}):'<div class="typeCover" style="background:'+e(w.color)+'"><span>'+e(w.english)+'</span><b>'+e(w.title)+'</b><span>'+e(w.kind)+'　'+e(w.year)+'</span></div>';
function card(w,lazy=false){
 const src=w.preview||w.cover;
 return src?image({src,alt:w.preview?w.previewAlt||w.title:w.coverAlt,ratio:w.preview?w.previewRatio:w.ratio},lazy):cover(w)
}
const label=(w,i)=>'<span class="id">'+symbol(categoryShape(w.category))+num(i+1)+'　/　'+e(w.category)+'</span>';
function listing(){
 const title=Celestial.heading(groupKey);
 return '<main><section class="worksIntro"><div class="tiny">'+e(p.workIntro)+'　/　'+T('SELECTED WORKS') + '</div><div class="type-stage"><h1>'+e(title)+'</h1></div>'+Celestial.markup()+'<div class="bar"><span>'+e(p.field)+'</span><a href="#exhibit">' + T('向下浏览 ↓') + '</a></div></section>'+
 '<div class="index-heading"><a id="showAll" href="/works" hidden>↖ '+T('全部作品')+'</a></div><details id="directory"><summary class="bar"><span>'+T('全部作品')+'　/　'+num(works.length)+' ' + T('PROJECTS') + '</span></summary><div class="catalog">'+works.map((w,i)=>'<a href="#p-'+w.slug+'"><small>'+num(i+1)+'</small>'+e(w.title)+' ↘</a>').join('')+'</div></details>'+
 '<section id="exhibit"><div class="scape" aria-hidden="true"><div></div><div></div></div><div class="bar">' + T('项目浏览 / PROJECTS') + ' '+motion()+'</div><div class="pair"><div class="stream">'+works.map((w,i)=>'<article id="p-'+w.slug+'"><a class="entry" href="'+url(w)+'">'+label(w,i)+'<h2>'+e(w.title)+' '+arrow+'</h2><p>'+e(w.summary)+'</p><small>'+e(w.kind)+'　'+e(w.year)+'</small><div class="mobilePic">'+card(w,true)+'</div></a></article>').join('')+'</div><aside><a id="preview"></a></aside></div></section></main>';
}
function sync(){
 const cards=all('article'),side=$('#preview'),desk=matchMedia('(min-width:801px)');
 if(!cards.length)return;
 let active=-1, lock=0, pointedAt=null;
 const directory=$('#directory'),links=all('.catalog a'),back=$('#showAll');
 function filter(key,expand){
   groupKey=key;
   const cat=Celestial.groups.find(g=>g.key===key);
   let count=0,first=-1;
   cards.forEach((a,i)=>{
     const show=!cat||cat.category===works[i].category;
     a.hidden=links[i].hidden=!show;
     a.firstChild.href=url(works[i]);
     if(show){if(first<0)first=i;count++}
   });
   back.hidden=!cat;
   document.body.classList.toggle('selected-group',!!cat);
   directory.querySelector('summary span').textContent=(cat?W(cat.category):W('全部作品'))+'　/　'+num(count)+' '+W('PROJECTS');
   directory.open=!!cat&&expand;
   $('#exhibit').hidden=!count;
   if(expand||active<0||cards[active]?.hidden){active=-1;pick(first)}
   if(active>=0)side.href=url(works[active]);
   pointedAt=null;
 }
 function change(key,push=true){
   if(push)history.pushState(null,'','/works'+(key?'?group='+key:''));
   filter(key,true);
   $('.worksIntro h1').textContent=Celestial.heading(groupKey);
   stars.remeasure();
   document.title=(key?W(Celestial.groups.find(g=>g.key===key).category)+' · ':'')+'作品 · '+p.name+' / '+p.roman;
 }
 function reveal(){
   if(groupKey){
     const end=directory.getBoundingClientRect().bottom;
     if(end>innerHeight-20)scrollBy({top:Math.min(end-innerHeight+26,Math.max(0,directory.getBoundingClientRect().top-110)),behavior:reduced?'instant':'smooth'});
   }
 }
 skyNav=Celestial.mount(change,reveal);
 filter(groupKey,true);
 back.onclick=ev=>{ev.preventDefault();skyNav?.reset();change('');scrollTo({top:0,behavior:reduced?'instant':'smooth'})};
 addEventListener('popstate',()=>{skyNav?.reset();change(Celestial.key(),false);if(location.hash.startsWith('#p-'))restore();else scrollTo({top:0,behavior:'instant'})});
 function pick(i){
   if(active===i||!cards[i]||cards[i].hidden)return;
   const prev=active;active=i;
   cards.forEach((a,n)=>a.classList.toggle('active',i===n));
   const w=works[i];
   swapBackdrop(w,desk.matches);
   side.href=url(w);
   side.innerHTML='<div class="bar"><span>'+num(i+1)+'　'+e(w.title)+'</span><span>' + T('打开项目 ↗') + '</span></div><div class="sample">'+card(w)+'</div>';
   positionPreview(side,w,i,prev);stars.project(w,cards[i]);
 }
 function update(){
   if(lock||pointedAt===scrollY)return;
   pointedAt=null;
   let min=Infinity,k=0;
   cards.forEach((a,n)=>{
     if(a.hidden)return;
     const box=a.getBoundingClientRect(),d=Math.abs(box.top+box.height*.46-innerHeight*.43);
     if(d<min){min=d;k=n}
   });pick(k);
 }
 function jump(i,keyboard=true){
   if(!cards[i])return;
   pick(i);
   if(i===0&&!keyboard)$('#exhibit').scrollIntoView({block:'start',behavior:'instant'});
   else cards[i].scrollIntoView({block:desk.matches?'center':'start',behavior:'instant'});
   if(keyboard)cards[i].firstChild.focus({preventScroll:true});
 }
 cards.forEach((a,i)=>{
   a.onpointermove=ev=>{
     if(ev.pointerType==='mouse'&&desk.matches&&!lock){
       pointedAt=scrollY;
       pick(i);
     }
   };
   a.addEventListener('focusin',()=>{
     pointedAt=null;pick(i);
     if(!lock&&desk.matches&&!a.matches(':active')){
       a.scrollIntoView({block:'center',behavior:'instant'});
     }
   });
 });
 all('.catalog a').forEach((a,i)=>a.onclick=ev=>{ev.preventDefault();history.replaceState(null,'',a.hash);jump(i)});
 app.addEventListener('click',ev=>{
   const a=ev.target.closest('.entry,#preview');
   if(a){history.replaceState(null,'','/works'+scopePath()+'#p-'+a.pathname.split('/').pop());sessionStorage.where=JSON.stringify({slug:a.pathname.split('/').pop(),y:scrollY,expanded:$('#directory').open,side:a===side,width:innerWidth});}
 });
 function restore(){
   const last=JSON.parse(sessionStorage.where||'null');
   const i=works.findIndex(w=>w.slug===last?.slug);
   if(i>=0&&location.hash==='#p-'+last.slug){
     $('#directory').open=last.expanded;
     if(last.width===innerWidth){
       lock=1;scrollTo({top:last.y,behavior:'instant'});pick(i);
       (last.side&&desk.matches?side:cards[i].firstChild).focus({preventScroll:true});
       requestAnimationFrame(()=>requestAnimationFrame(()=>lock=0));
     }else jump(i);
     sessionStorage.removeItem('where');
   }else if(location.hash.startsWith('#p-'))jump(works.findIndex(w=>'#p-'+w.slug===location.hash),false);
   else update();
 }
 window.onscroll=window.onresize=update;
 window.onpageshow=ev=>{if(ev.persisted)restore()};
 void app.offsetHeight;document.fonts.ready.then(restore);
}
function slips(f){
 const order=f.order.trim().split('\n'),no=order.shift(),end=order.pop(),rows=order.map(s=>s.trim().split(/\s{2,}/));
 const cell=(s)=>'<span>'+e(s)+'</span>';
 return '<div class="slips"><div class="menu"><h3>'+e(work.title)+'　/　'+T('茶单')+'</h3>'+f.menu.split('\n').map(s=>s.includes(' / ')?'<h4>'+s.split(' / ').map(cell).join('')+'</h4>':'<div>'+s.trim().split(/\s{2,}/).map(cell).join('')+'</div>').join('')+'</div><div><div class="receipt"><small>' + T('取饮号') + '</small><strong>'+e(no)+'</strong>'+rows.map(r=>'<p>'+e(r[0])+'<b>'+e(r[2])+'</b><small>'+e(r[1])+'</small></p>').join('')+'<h4>' + T('合计') + ' <span>¥ '+rows.reduce((a,r)=>a+(Number(r[2])||0),0)+'</span></h4>'+e(end)+'</div><div class="stickers">'+rows.slice(0,2).map((r,n)=>'<div>'+e(no)+'　'+(n+1)+'/2<h3>'+e(r[0])+'</h3>'+e(r[1])+'</div>').join('')+'</div></div></div>';
}
function details(){
 const w=work,i=works.indexOf(w),peers=groupKey?works.filter(v=>v.category===w.category):works,next=peers[(peers.indexOf(w)+1)%peers.length];
 const back='<a class="return" href="/works'+scopePath()+'#p-'+w.slug+'">' + T('↖ 返回作品') + '</a>';
 return '<main class="detail">'+
 (w.cover?'<button class="open heroPic '+(w.ratio<1.18?'upright':'')+'" style="--wash:'+e(w.color)+'" aria-label="查看封面大图">'+cover(w)+'</button>':'')+
 (w.cover?'<div class="feature-line"><span>'+e(w.title)+'　/　'+e(w.english)+'</span><button id="enlarge">'+T('全屏查看')+' ↗</button></div>':'')+'<div class="bar">'+back+label(w,i)+'</div><div class="lead"><div><small>'+e(w.kind)+'</small><h1>'+e(w.title)+' <span>'+e(w.english)+'</span></h1></div><div><h2>'+e(w.summary)+'</h2><p>'+e(w.method)+'</p><small>'+e(w.year)+'　'+e(w.disclosure)+'</small></div></div>'+
 '<div class="gallery">'+w.gallery.map((f,n)=> (f.section?'<h2>'+e(f.section)+'</h2>':'')+(f.menu&&f.order?slips(f):'')+'<figure class="'+(f.layout==='half'?'half':'full')+'"><button class="open" aria-label="查看大图 '+(n+1)+'">'+image(f,true)+'</button><figcaption>'+e(f.caption)+'</figcaption></figure>').join('')+'</div>'+
 '<div class="next">'+back+(peers.length>1?'<a href="'+url(next)+'"><small>' + T('下一个项目 / NEXT') + '</small>'+e(next.title)+' '+arrow+'</a>':'')+'</div></main>';
}
function zoom(){
 let items=all('.open'),i=0,trigger;
 light.innerHTML='<div class="bar"><button id="prev">' + T('← 上一张') + '</button><span></span><button id="after">' + T('下一张 →') + '</button><button id="close">' + T('关闭 ×') + '</button></div><div class="zoom"></div>';
 const show=n=>{
   i=(n+items.length)%items.length;
   $('.zoom').replaceChildren(items[i].firstChild.cloneNode(true));
   $('.zoom img').loading='eager';
   $('.zoom').classList.remove('big');
   $('#light span').textContent=num(i+1)+' / '+num(items.length);
 };
 items.forEach((a,n)=>a.onclick=()=>{trigger=a;show(n);light.showModal()});
 if($('#enlarge'))$('#enlarge').onclick=()=>{items[0].click();trigger=$('#enlarge')};
 $('#prev').hidden=$('#after').hidden=items.length<2;
 $('#prev').onclick=()=>show(i-1);$('#after').onclick=()=>show(i+1);
 $('#close').onclick=()=>light.close();
 $('.zoom').onclick=ev=>{if(ev.target.tagName==='IMG')$('.zoom').classList.toggle('big');else light.close()};
 light.onclose=()=>trigger.focus({preventScroll:true});
 light.onkeydown=ev=>{if(ev.key==='ArrowLeft')show(i-1);if(ev.key==='ArrowRight')show(i+1)};
}
let words;
const W=k=>words?.[k]||k,T=k=>e(W(k));
function render(data){
 words=data.words;
 p=data.profile;document.documentElement.style.setProperty('--serif-weight',Math.min(700,Math.max(300,Number(p.weight)||300)));works=data.works.filter(w=>w.visible);work=works.find(w=>'/work/'+w.slug===path);
 groupKey=home?'':Celestial.key();
 if(work&&Celestial.groups.find(g=>g.key===groupKey)?.category!==work.category)groupKey='';
 document.title=(work?work.title+' · ':index?'作品 · ':'')+p.name+' / '+p.roman;
 setMotion(reduced);
 app.innerHTML=header()+(home?land():index?listing():work?details():'<main class="missing"><a href="/works">项目未公开，返回作品 ↗</a></main>')+footer();
 document.body.classList.add(home?'home':index?'portfolio':'case');if(home)reel();else if(index)sync();else if(work)zoom();
 setupMotion();stars.start();
 if(index){
  app.addEventListener('error',ev=>{
   const im=ev.target;if(im.tagName!=='IMG'||im.dataset.tried)return;
   const id=im.closest('article')?.id.slice(2)||$('#exhibit').dataset.active;
   const w=works.find(o=>o.slug===id);
   if(w?.cover&&im.getAttribute('src')!=='/'+w.cover){im.dataset.tried='1';im.src='/'+w.cover;im.alt=w.coverAlt||w.title}
  },true)
 }
 $('.talk').onclick=()=>contact.showModal();
 contact.onclick=ev=>{if(ev.target===contact)contact.close()};
 all('.copy').forEach(b=>b.onclick=async()=>{
   try{await navigator.clipboard.writeText(p.email);b.textContent=W('已复制 ✓')}catch{b.textContent=W('请选中邮箱复制')}
   setTimeout(()=>b.textContent=W('复制邮箱 ↗'),2100);
 });
 all('.motion').forEach(b=>b.onclick=()=>{
   reduced=!reduced;localStorage.motion=reduced?'off':'on';
   setMotion(reduced);
   b.setAttribute('aria-pressed',reduced);b.textContent=W('减少动态')+' '+(reduced?'开':'关');document.onmotion?.();skyNav?.reset();stars.motion();
 });
 function fit(){
   for(const t of all('.landing h1,.talk strong')){
     t.style.fontSize='';const width=t.clientWidth,fs=parseFloat(getComputedStyle(t).fontSize);
     if(width&&t.scrollWidth>width)t.style.fontSize=(fs*width/t.scrollWidth*.995)+'px';
   }
 }
 fit();document.fonts.ready.then(()=>{fit();if(!index&&location.hash==='#about')$('#about')?.scrollIntoView({behavior:'instant'})});
 addEventListener('resize',fit);
}
if(index)history.scrollRestoration='manual';
fetch('/content.json').then(r=>r.json()).then(render).catch(err=>{app.textContent='无法读取作品，请重新启动本地预览。';console.error(err)});
