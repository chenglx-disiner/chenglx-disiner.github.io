(()=>{
const $=s=>document.querySelector(s), video=$('video'), play=$('.watch'),error=$('#missing'), strip=$('.reelstrip');
const films={breath:['我从未有过的呼吸',0],sync:['同频',1]};
let current='';
const time=n=>[Math.floor(n/60),Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(':');
function choose(key){
 if(!films[key]||key===current)return;
 current=key;
 const [title,num]=films[key];
 video.pause();video.src='/film/'+key+'.mp4';video.poster='frame'+num+'-'+(num?130:76)+'.jpg';
 video.setAttribute('aria-label',title);video.controls=false;play.hidden=false;play.setAttribute('aria-label','播放'+title);
 $('#filmname').textContent='0'+(2+num)+'　'+title;
 $('#clock').textContent='00:00　/　03:00';error.hidden=true;
 document.querySelectorAll('[data-film]').forEach(a=>a.setAttribute('aria-current',a.dataset.film===key));
 strip.replaceChildren();
 for(const sec of [22,76,130]){
  const btn=document.createElement('button');
  btn.innerHTML='<img loading="lazy" decoding="async" alt="" src="frame'+num+'-'+sec+'.jpg"><span>'+time(sec)+'</span>';
  btn.setAttribute('aria-label','从 '+time(sec)+' 播放');
  btn.onclick=()=>{video.currentTime=sec;start()};strip.append(btn);
 }
}
function start(){video.controls=true;play.hidden=true;video.play().catch(e=>{if(e.name!=='AbortError'){error.hidden=false;play.hidden=false}})}
play.onclick=start;
video.onplaying=()=>{error.hidden=true;play.hidden=true;video.controls=true};
video.ontimeupdate=()=>$('#clock').textContent=time(video.currentTime)+'　/　03:00';
video.onerror=()=>{error.hidden=false;play.hidden=false};
$('#missing button').onclick=()=>{video.load();start()};
function route(){
 const key=location.hash.slice(1);
 if(Object.hasOwn(films,key)){choose(key);$('#index').scrollIntoView({behavior:'instant'})}
 else if(key!=='index')video.pause();
}
document.querySelectorAll('[data-film]').forEach(a=>a.onclick=e=>{e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);route()});
choose(Object.hasOwn(films,location.hash.slice(1))?location.hash.slice(1):'breath');
addEventListener('hashchange',route);addEventListener('load',route);
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&!document.fullscreenElement&&!document.pictureInPictureElement)video.pause()}).observe(video);
const chats=[
 ['阿禾',[[3,'09:12','今天的雾很重，桥只剩下一半。'],[3,'09:15','拍下来了吗？'],[9,'18:21','拍了。洗出来才发现，另一半在水里。'],[15,'11:02','想把这两张放在一起。'],[23,'17:42','那就留一页空白，翻过去再看倒影。']]],
 ['林川',[[4,'13:06','那本小册子用哪张纸？'],[4,'13:12','米白的那张，背面能透一点字。'],[18,'16:40','好，周五一起去看打样。']]],
 ['小满',[[7,'21:30','你听见窗外的雨了吗？'],[7,'21:31','听见了，刚刚录了一小段。'],[12,'08:12','开头那几秒好像海浪。'],[21,'19:10','我把它放在了片尾。']]]
];
let who=0,list=[];
const from=$('#from'),to=$('#to'),pad=n=>String(n).padStart(2,'0');
function draw(){
 const [name,rows]=chats[who];
 $('#person').textContent=name;
 [...$('#people').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',i===who));
 const invalid=!from.value||!to.value||from.value>to.value||!from.validity.valid||!to.validity.valid;
 list=invalid?[]:rows.map(([day,t,text],i)=>({date:'2026-12-'+pad(day),time:t,sender:i%2?'我':name,text})).filter(r=>r.date>=from.value&&r.date<=to.value);
 $('#total').textContent=list.length+' 条消息';
 $('#lines').replaceChildren();$('#save').disabled=!list.length;
 if(!list.length)$('#lines').textContent=invalid?'请选择 2026 年 12 月内有效的起止日期。':'这段时间没有消息，试试重置日期。';
 for(const r of list){
 const row=document.createElement('div');for(const str of [r.date.slice(5).replace('-','/')+'　'+r.time,r.sender,r.text]){const s=document.createElement('span');s.textContent=str;row.append(s)}$('#lines').append(row)}
}
chats.forEach(([name,rows],i)=>{const btn=document.createElement('button');btn.innerHTML=name+'<small>'+pad(rows.length)+'</small>';btn.onclick=()=>{who=i;draw()};$('#people').append(btn)});
from.oninput=to.oninput=draw;
$('#restore').onclick=()=>{from.value=from.defaultValue;to.value=to.defaultValue;draw()};
$('#save').onclick=()=>{
 if(!list.length)return;
 const ext=$('#format').value,name='示例会话_'+chats[who][0],txt=list.map(r=>r.date+' '+r.time+'　'+r.sender+'　'+r.text).join('\n');
 const data=ext==='jsonl'?list.map(r=>JSON.stringify(r)).join('\n')+'\n':ext==='html'?'<!doctype html><meta charset="utf-8"><title>'+name+'</title><h1>'+name+'</h1>'+txt.split('\n').map(line=>'<p>'+line+'</p>').join(''):txt;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=name+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
};
draw()
})();
