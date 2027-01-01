const range=document.querySelector('input'), stage=document.querySelector('.stage'), still=stage.firstElementChild;
const sliced=document.querySelector('.samples figure:last-child svg').cloneNode(true);
const pieces=[...sliced.querySelectorAll('[data-move]')].map(el=>[el,...el.dataset.move.split(' ').map(Number)]);
// Keep the source pixels intact. Composite only on input, using integral
// coordinates so fractional SVG viewport edges cannot leave seams.
const source=new Image();
const composite=document.createElement('canvas');
composite.width=1560;composite.height=760;composite.className='type';
composite.setAttribute('role','img');
function paint(canvas,t){
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,1560,760);
 for(const [el,x,y,c,d] of pieces){
  const [sx,sy,w,h]=el.getAttribute('viewBox').split(' ').map(Number);
  const f=Math.pow(Math.abs(t),Math.abs(y)>40?.8:1.5);
  const dx=Math.round(t<0?c*f:x*f),dy=Math.round(t<0?d*f:y*f);
  ctx.drawImage(source,sx,sy,w,h,sx-112+dx,sy-501+dy,w,h);
 }
}
source.onload=()=>{
 for(const [i,t] of [[0,-1],[2,1]]){
  const sample=document.querySelectorAll('figure')[i].querySelector('.type');
  const copy=composite.cloneNode(false);
  copy.setAttribute('aria-label',sample.getAttribute('aria-label'));
  paint(copy,t);sample.replaceWith(copy);
 }
 render(+range.value);
};
source.src='/media/pixel-seabreeze.jpg';
const buttons=[...document.querySelectorAll('[data-value]')],motion=document.querySelector('#motion');
const mq=matchMedia('(prefers-reduced-motion: reduce)');
function preference(){
 let pref;try{pref=localStorage.motion}catch{}
 const off=pref?pref==='off':mq.matches;
 document.documentElement.dataset.motion=off?'off':'on';
 motion.setAttribute('aria-pressed',off);motion.textContent=off?'恢复动态':'减少动态';
}
function render(value){
 const t=document.documentElement.dataset.motion==='off'?Math.round(value/100):value/100;
 const label=t===0?'原稿':(t<0?'合拢':'散开')+' '+Math.round(Math.abs(t)*100)+'%';
 range.value=value;range.setAttribute('aria-valuetext',label);
 for(const btn of buttons.slice(0,3))btn.setAttribute('aria-pressed',Number(btn.dataset.value)===t*100);
 if(t&&!source.naturalWidth)for(const [el,x,y,c,d] of pieces){
   const f=Math.pow(Math.abs(t),Math.abs(y)>40?.8:1.5);
   el.setAttribute('transform','translate('+(t<0?c*f:x*f)+' '+(t<0?d*f:y*f)+')');
 }
 sliced.setAttribute('aria-label','像素与海风，'+label);
 const ready=source.complete&&source.naturalWidth;
 if(t&&ready){paint(composite,t);composite.setAttribute('aria-label','像素与海风，'+label)}
 const item=t?(ready?composite:sliced):still;
 if(stage.firstElementChild!==item)stage.replaceChildren(item);
}
range.oninput=()=>render(+range.value);
range.onkeydown=e=>{
 if(document.documentElement.dataset.motion!=='off')return;
 const dir={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
 if(!dir)return;
 e.preventDefault();
 render(Math.max(-100,Math.min(100,(dir>0?Math.floor(range.value/100)+1:Math.ceil(range.value/100)-1)*100)));
};
for(const btn of buttons)btn.onclick=()=>render(+btn.dataset.value);
motion.onclick=()=>{try{localStorage.motion=document.documentElement.dataset.motion==='off'?'on':'off'}catch{}preference();render(+range.value)};
mq.addEventListener('change',preference);
window.addEventListener('pageshow',()=>{preference();render(+range.value)});
preference();render(0);motion.hidden=range.parentElement.hidden=false;
