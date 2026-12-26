'use strict';
function setMotion(reduce){
 const root=document.documentElement;
 root.dataset.motion=reduce?'off':'on';
 root.classList.toggle('still',reduce);
 if(reduce)document.getAnimations().forEach(a=>{if(a.effect?.target?.closest('#app,dialog'))a.cancel()});
}
let plate=0;
function swapBackdrop(w,desktop){
 const stage=$('#exhibit'),layers=all('.scape div');
 stage.style.setProperty('--wash',w.color);stage.dataset.active=w.slug;stage.classList.toggle('lines',!w.backdrop&&!w.cover);
 const next=layers[plate=1-plate];
 next.style.backgroundImage=(w.backdrop||w.cover)?'url("/'+(w.backdrop||w.cover)+'")':'none';
 layers.forEach(l=>l.classList.toggle('live',l===next));
}
function positionPreview(side,w,i,previous){
 // The photograph moves as a single unit with its caption and link.
 const poses={'city-curtain':[510,0],'pixel-seabreeze':[550,0]};
 const [size,shift]=poses[w.slug]||[650,0];
 side.style.setProperty('--span',size/1440*100+'vw');
 side.style.setProperty('--inset',(620-size+shift)/1440*100+'vw');
 side.classList.toggle('portrait',(w.preview?w.previewRatio:w.ratio)<1.17);
 if(!reduced&&previous>=0&&matchMedia('(min-width:801px)').matches){
   side.querySelector('.sample').animate([{opacity:.35},{opacity:1}],{duration:245,easing:'ease-out'});
 }
}
function setupMotion(){
 if(index){
   const dir=$('#directory'),list=$('.catalog');
   dir.addEventListener('toggle',()=>{
     if(dir.open&&!reduced)list.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:250,easing:'ease-out'});
   });
   const jump=()=>$('#exhibit').scrollIntoView({behavior:reduced?'instant':'smooth'});
   all('a[href="#exhibit"]').forEach(a=>a.onclick=ev=>{ev.preventDefault();jump()});
 }
 if(home){
   const frames=$('.frames');
   if(frames){
     let from;
     frames.addEventListener('touchstart',ev=>from=ev.touches[0],{passive:true});
     frames.addEventListener('touchend',ev=>{
       if(!from)return;
       const dx=ev.changedTouches[0].clientX-from.clientX;
       if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(ev.changedTouches[0].clientY-from.clientY))$(dx<0?'#forward':'#back').click();
       from=null;
     });
   }
 }
}
