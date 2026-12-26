'use strict';
// Solar navigation. Positions are shared by hit areas, trails and heading particles.
const Celestial=(()=>{
 const groups=[
  {key:'brand',category:'品牌',name:'太阳',title:'Brand Identity.',rgb:[1,.72,.39]},
  {key:'poster',category:'海报',name:'地球',title:'Posters.',rgb:[.44,.72,1]},
  {key:'type',category:'字体',name:'月亮',title:'Typography.',rgb:[.84,.87,.94]}
 ];
 const key=()=>groups.find(g=>g.key===new URLSearchParams(location.search).get('group')&&works.some(w=>w.category===g.category))?.key||'';
 function heading(k){const g=groups.find(g=>g.key===k);return g?p[k+'Title']?.trim()||g.title:p.workHead}
 const enabled=()=>!!groupKey||(new URLSearchParams(location.search).get('intro')||p.worksIntro||'system')==='system';
 function markup(){
  if(!enabled())return '';
  return '<nav class="celestial" aria-label="按星体浏览作品"><canvas aria-hidden="true"></canvas>'+groups.map(g=>{
   const n=works.filter(w=>w.category===g.category).length;
   return '<button type="button" data-body="'+g.key+'" aria-label="'+g.name+' · '+g.category+' '+n+' 个项目"'+(!n?' disabled':'')+'><span>'+g.category+'<sup>'+num(n)+'</sup></span></button>'
  }).join('')+'</nav><button type="button" id="skySwitch" aria-pressed="false">星图分类 ↗</button>'
 }
 const {sin,cos,PI,hypot,sqrt,min,max,abs,floor}=Math,TAU=PI*2;
 const limit=x=>max(0,min(1,x)),ease=x=>(x=limit(x),x*x*(3-2*x));
 function rand(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 function layer(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // The surface is drawn once in orthographic projection. No maps or texture images.
 function surface(id,n,atlas=false,west=false){
  const c=layer(n,n),ctx=c.getContext('2d'),im=ctx.createImageData(n,n),v=im.data,R=rand(66+id);
  const noiseGrid=Float32Array.from({length:65536},R);
  function noise(x,y){
   const i=floor(x),j=floor(y),a=ease(x-i),b=ease(y-j),k=(i&255)+((j&255)<<8);
   const r=m=>noiseGrid[m&65535];
   return (r(k)*(1-a)+r(k+1)*a)*(1-b)+(r(k+256)*(1-a)+r(k+257)*a)*b;
  }
  const cloud=(x,y)=>.47*noise(x,y)+.28*noise(2.3*x,2.3*y)+.16*noise(4.7*x,4.7*y)+.09*noise(12*x,12*y);
  let land;
  if(id===1){
   ctx.fillStyle='#fff';
   // Stylized projected continental silhouettes, drawn for this site.
   const coast=west?[
    [-.89,-.6,-.54,-.79,-.12,-.69,.16,-.55,-.11,-.22,-.25,-.18,-.24,-.06,-.11,.11,-.36,-.05,-.58,-.36,-.73,-.35],
    [-.21,.08,-.03,.04,.33,.24,.19,.43,-.06,.61,-.11,.81,-.21,.45,-.32,.25],
    [.18,-.78,.42,-.84,.39,-.62,.22,-.45,.09,-.68],
    [-.54,.86,-.23,.81,.18,.91,.52,.86,.06,1.1]
   ]:[[-1,-.35,-.78,-.71,-.37,-.88,.06,-.83,.21,-.69,.49,-.76,.8,-.56,.57,-.49,.69,-.34,.36,-.32,.19,-.12,.09,.04,.17,.17,.05,.13,-.05,.02,-.2,.24,-.29,-.04,-.41,-.03,-.38,.1,-.6,.2,-.76,-.13,-1,-.05],[-.94,-.1,-.72,-.12,-.56,.12,-.46,.19,-.62,.37,-.59,.55,-.72,.68,-.9,.51], [.24,.54,.41,.43,.57,.42,.65,.29,.82,.52,.71,.74,.57,.69,.43,.61,.28,.67], [.06,.21,.21,.31,.43,.38,.13,.33], [.19,.24,.26,.1,.39,.14,.36,.28],[.45,-.08,.48,-.16,.57,-.27,.56,-.18],[-.5,.86,-.22,.84,.04,.94,.55,.82,0,1.2]];
   for(const pts of coast){ctx.beginPath();for(let j=0;j<pts.length;j+=2)ctx.lineTo((1+pts[j])*n/2,(1+pts[j+1])*n/2);ctx.closePath();ctx.fill()}
   land=ctx.getImageData(0,0,n,n).data;ctx.clearRect(0,0,n,n)
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=2*(i+.5)/n-1,y=2*(j+.5)/n-1,d=hypot(x,y);if(d>1&&!atlas)continue;
   const z=sqrt(max(0,1-d*d)),k=(j*n+i)*4,l=atlas?1:limit(.52*z-.82*x-.32*y),rim=atlas?0:(1-z)**2;
   const u=x*8+14,vv=y*8+14,f=cloud(u,vv),gr=R()-.5;
   let r,g,b;
   if(!id){
    const cell=cloud(u*4+f*3,vv*4),heat=.45*f+.55*cell+gr*.24;
    const glow=1.01-.86*rim;
    r=254;g=(76+heat*196)*glow;b=(14+heat*140)*glow;
   }else if(id===1){
    const dx=floor(i+(f-.5)*n*.19),dy=floor(j+(cloud(vv,u)-.5)*n*.19);
    const rock=land[(dy*n+dx)*4+3]>90;
    const haze=cloud(1.4*u+3*f,2.4*vv+2.2*cos(u*.7)+3*f);
    const fog=limit((haze-.525)*3.5+gr*.12+max(0,abs(y)-.78)*4);
    const light=.045+Math.pow(l,.66)*1.01,atmos=.11+rim*(.42+l*.93);
    r=((rock?70+76*f:6+22*f)+fog*187)*light+atmos*50;
    g=((rock?104+83*f:49+50*f)+fog*149)*light+atmos*102;
    b=((rock?48+47*f:155+56*f)+fog*102)*light+atmos*135;
   }else if(id>2){
    const band=y+.067*(x*x-.4)+.028*(f-.5)+.005*sin(10*x);
    const storm=hypot((x+.27)*.61,y-.24);
    const eddy=.5+.5*sin(22*band+4*f+(id===5?Math.exp(-storm*storm*32)*3:0));
    const belt=.64*sin(band*43+f)+.42*sin(band*77)+.42*eddy;
    const palette=[[0],[0],[0],[246,181,95],[222,93,43],[245,173,114],[248,212,149],[109,225,223],[60,128,252]][id];
    const giant=id===5||id===6;
    const cream=giant?.13+.53*eddy:0,ochre=id===5?1-ease((storm-.065)*22):0;
    const light=(.12+.98*sqrt(l))*(.76+f*.39+gr*.19+(giant?.22:.07)*belt);
    r=(palette[0]+cream*29+ochre*25)*light+rim*20;
    g=(palette[1]+cream*78-ochre*95)*light+rim*20;
    b=(palette[2]+cream*109-ochre*66)*light+rim*28;
   }else{
    const light=.115+.92*sqrt(l),m=(149+106*f+30*gr-99*ease((f-.48)*9))*light+20*rim;
    r=m;g=m*.99;b=m*.96+6
   }
   v[k]=r;v[k+1]=g;v[k+2]=b;v[k+3]=atlas?255:255*limit((1-d)*n*.5);
  }
  ctx.putImageData(im,0,0);
  if(id===2){
   ctx.globalCompositeOperation='source-atop';
   for(let k=0;k<240;k++){
    const x=R()*n,y=R()*n,r=(.002+.039*R()**7)*n;
    ctx.fillStyle='#17172547';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    ctx.strokeStyle='#ffffff68';ctx.lineWidth=r*.19;ctx.beginPath();ctx.arc(x,y,r,0,PI*.62);ctx.stroke()
   }
  }
  return c
 }
 // Colour references for individual particles only. No planet bitmap is composited.
 const samples=new Map();
 function field(id){
  if(!samples.has(id)){
   const n=id===0?320:id===1?240:144;
   const pixels=surface(id,n).getContext('2d').getImageData(0,0,n,n).data;
   samples.set(id,(out,k,x,y)=>{
    const u=min(n-1,max(0,floor((x+1)*n*.5))),v=min(n-1,max(0,floor((y+1)*n*.5))),q=(v*n+u)*4;
    out[k]=pixels[q]/255;out[k+1]=pixels[q+1]/255;out[k+2]=pixels[q+2]/255
   })
  }
  return samples.get(id)
 }
 // Separate unlit samples for the two hemispheres. The home page still uses field().
 const shellMaps=[];
 function albedo(id){
  if(shellMaps[id])return shellMaps[id];
  const n=[320,240,144][id];
  const textures=[false,true].map(back=>surface(id,n,true,back).getContext('2d').getImageData(0,0,n,n).data);
  return shellMaps[id]=(out,k,x,y,z)=>{
   const u=Math.atan2(x,abs(z))/PI+.5,v=Math.asin(y)/PI+.5;
   const q=4*(min(n-1,floor(u*n))+n*min(n-1,floor(v*n)));
   const img=textures[z<0?1:0];
   for(let j=0;j<3;j++)out[k+j]=img[q+j]/255
  }
 }
 function mount(change,reveal){
  const nav=$('.celestial');if(!nav)return null;
  document.body.classList.add('system');
  const intro=$('.worksIntro'),toggle=$('#skySwitch'),buttons=[...nav.querySelectorAll('button')];
  const canvas=nav.querySelector('canvas'),ctx=canvas.getContext('2d'),R=rand(552);
  const dust=Array.from({length:2200},()=>[R()*TAU,R(),R(),R()]);
  let w=0,h=0,base=0,extra=0,dpr=1,compact=false,bodies=[],mix=0,goal=0,hot=-1,last=0,sequence=null,park=false;
  const state={mix:0,burst:0,from:[0,0],tint:[1,.74,.39]};
  // Times in seconds. Axial clocks run independently from the damped orbital clock.
  const periods={sun:120,earth:40,year:150,month:24};
  let axial=0,travel=0,rate=1,track,lunar,unitR,wideAxis,shortAxis,project=null;
  let pointer=null,aiming=false,held=false,focus=-1,returnTimer=0,upper,lower;
  const lift=[0,0,0];
  function ellipse(rx,ry,angle){
   const c=cos(angle),s=sin(angle);
   return (a,scale=1)=>{
    const x=rx*cos(a),y=ry*sin(a);
    return [(c*x-s*y)*scale,(s*x+c*y)*scale]
   }
  }
  // The resting pose matches the selected composition as the type finishes gathering.
  let depthYear,depthMonth,homeX,homeY;
  const sizes=[1,.56,.278];
  const query=new URLSearchParams(location.search);
  const views=[
   {scale:1,   x:.5,  y:.513, major:.589,minor:.55, tilt:-.175,year:-.30,luna:.404,band:.323,slant:.37,month:.596,ring:.38},
   {scale:1.01,x:.478,y:.46,  major:.59, minor:.47, tilt:.232, year:.21,luna:.345,band:.121,slant:-.52,month:.26,ring:.25},
   {scale:1.09,x:.461,y:.539, major:.626,minor:.29, tilt:-.37, year:.82, luna:.39, band:.195,slant:.46,month:.18,ring:.20}
  ];
  let variant=/^[123]$/.test(query.get('orbit'))?Number(query.get('orbit')):1,profile=views[variant-1];
  function locate(){
   const year=(compact?[1.06,-.89,.61][variant-1]:profile.year)+TAU*travel/periods.year;
   const month=(compact?[2.29,-1.89,2.96][variant-1]:profile.month)+TAU*travel/periods.month;
   const [ex,ey]=track(year),[mx,my]=lunar(month);
   const depth=compact?-cos(year):sin(year),near=compact?-cos(month):sin(month);
   const sun=bodies[0],earth=bodies[1],moon=bodies[2];
   sun.r=unitR;earth.r=unitR*sizes[1]*(1+.054*depth);
   moon.r=unitR*sizes[2]*(1+.043*depth+.053*near);
   sun.z=0;earth.z=depthYear*depth;moon.z=earth.z+depthMonth*near;
   // Only reframe when an outer limb approaches the edge of the viewing area.
   function frameAxis(start,low,high,e,m){
    const lo=low+max(sun.r,earth.r-e,moon.r-e-m);
    const hi=high-max(sun.r,earth.r+e,moon.r+e+m);
    const pad=min(unitR*.3,(hi-lo)*.5);
    if(pad<.01)return (lo+hi)*.5;
    const soft=d=>d>=pad?d:d<=-pad?0:(d+pad)**2/(4*pad);
    return start<lo+pad?lo+soft(start-lo):hi-soft(hi-start)
   }
   sun.x=frameAxis(homeX,12,w-12,ex,mx);
   sun.y=frameAxis(homeY,upper,lower,ey,my);
   earth.x=sun.x+ex;earth.y=sun.y+ey;
   moon.x=earth.x+mx;moon.y=earth.y+my;
   earth.depth=depth;moon.depth=near;
   sun.angle=TAU*axial/periods.sun;earth.angle=TAU*axial/periods.earth;moon.angle=month;
   for(const b of bodies){
    b.front=bodies.filter(o=>o.z>b.z);
    b.covers=b.front.filter(o=>hypot(o.x-b.x,o.y-b.y)<o.r+b.r*1.09+2);
    b.hidden=b.covers.some(o=>hypot(o.x-b.x,o.y-b.y)+b.r<o.r+2)
   }
  }
  function placeLabels(){
   const placed=[];
   for(let i=0;i<3;i++){
    const b=bodies[i],btn=buttons[i],hit=max(44,2*b.r+14);
    btn.style.zIndex=String(3-b.front.length);
    btn.classList.toggle('behind',b.hidden);
    btn.style.left=b.x+'px';btn.style.top=b.y+'px';
    btn.style.setProperty('--hit',hit+'px');
    const dx=max(17,b.r)+37,dy=max(18,b.r)+22;
    const offsets=[[0,dy],[0,-dy],[dx,0],[-dx,0],[dx*.81,dy*.71],[-dx*.81,dy*.71],[dx*.81,-dy*.71],[-dx*.81,-dy*.71]];
    // Extra tangential positions keep the three live labels apart at conjunctions.
    for(const sign of [-1,1])for(const a of [-1,1]){
     offsets.push([sign*dx,a*24],[sign*32,a*dy],[sign*dx,a*49],[sign*55,a*dy],[sign*dx,a*70])
    }
    // When a disc disappears, keep its category beside the visible silhouette.
    for(const o of b.covers){
     for(const sign of [-1,1]){
      const reach=o.r+23,side=o.r+38;
      for(const f of [0,.54,-.54]){
       offsets.push([o.x-b.x+f*o.r,o.y-b.y+sign*reach],[o.x-b.x+sign*side,o.y-b.y+f*o.r])
      }
     }
    }
    let best=Infinity,choice;
    offsets.forEach(([u,v],j)=>{
     const x=b.x+u,y=b.y+v;
     let loss=max(0,35-x,x+35-w,upper+14-y,y+15-lower)*4;
     for(const o of bodies){
      if(o===b&&j<28)continue;
      const d=hypot(max(0,abs(x-o.x)-30),max(0,abs(y-o.y)-13));
      loss+=max(0,max(26,o.r+10)-d)*4
     }
     for(const [sx,sy] of placed)loss+=max(0,min(68-abs(x-sx),33-abs(y-sy)))*4;
     loss+=min(j,26)*.38-(b.slot===j?1.12:0);
     if(loss<best){best=loss;choice=j}
    });
    if(best>9.6){
     // A narrow viewport may only have space diagonally beyond the conjunction.
     for(let ring=1;ring<=7;ring++)for(let n=0;n<24;n++){
      const d=b.r+25+ring*unitR*.35;
      const x=max(35,min(w-35,b.x+cos(PI*n/12)*d)),y=max(upper+16,min(lower-16,b.y+sin(PI*n/12)*d));
      if(placed.some(([px,py])=>abs(x-px)<69&&abs(y-py)<34))continue;
      if(bodies.some(o=>hypot(max(0,abs(x-o.x)-31),max(0,abs(y-o.y)-13))<max(24,o.r+6)))continue;
      const loss=9+hypot(x-b.x,y-b.y)/unitR*.3;
      if(loss<best){best=loss;choice=offsets.length;offsets.push([x-b.x,y-b.y])}
     }
    }
    if(best>13){
     for(let y=upper+16;y<lower-14;y+=12)for(let x=36;x<=w-35;x+=14){
      if(placed.some(([px,py])=>abs(x-px)<69&&abs(y-py)<34))continue;
      if(bodies.some(o=>hypot(max(0,abs(x-o.x)-31),max(0,abs(y-o.y)-13))<max(24,o.r+6)))continue;
      const loss=11+hypot(x-b.x,y-b.y)/unitR*.16;
      if(loss<best){best=loss;choice=offsets.length;offsets.push([x-b.x,y-b.y])}
     }
    }
    const [u,v]=offsets[choice];
    if(b.slot!==undefined&&choice!==b.slot&&!reduced&&state.mix>.85){
     btn.firstChild.animate([{opacity:.68},{opacity:1}],{duration:180})
    }
    b.slot=choice;b.lx=b.x+u;b.ly=b.y+v;
    placed.push([b.lx,b.ly]);
    btn.firstChild.style.transform='translate(-50%,-50%) translate('+u+'px,'+v+'px)'
   }
  }
  function layout(){
   const bounds=intro.getBoundingClientRect(),top=bounds.top-app.getBoundingClientRect().top;
   w=app.clientWidth;base=Math.round(top+bounds.height);
   h=max(innerHeight,base);extra=h-base;
   Object.assign(nav.style,{width:w+'px',height:h+'px',left:-bounds.left+'px',top:-top+'px'});
   dpr=min(2,devicePixelRatio);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   upper=max($('header').offsetHeight,toggle.offsetHeight?top+toggle.offsetTop+toggle.offsetHeight:0)+5;
   lower=h-intro.querySelector('.bar').offsetHeight-12;
   const vertical=max(96,(lower-upper)*.5),horizontal=w*.5-12;
   compact=horizontal<vertical;
   // Project two circular orbits onto inclined planes. Screen units are CSS pixels.
   const long=compact?vertical:horizontal,short=compact?horizontal:vertical;
   unitR=min(compact?.208*w:.114*w,compact?.127*h:.193*h,short*.46)*profile.scale;
   const span=min(long,short*2.45);
   const a=span*profile.major*(compact?1.27:1),b=min(a*.88,short*profile.minor*(compact?1.27:1));
   wideAxis=span*profile.luna*(compact?1.28:1);shortAxis=min(wideAxis*.88,short*profile.band*(compact?1.57:1));
   track=ellipse(compact?b:a,compact?a:b,profile.tilt);
   lunar=ellipse(compact?shortAxis:wideAxis,compact?wideAxis:shortAxis,profile.slant);
   depthYear=sqrt(max(0,a*a-b*b));
   depthMonth=sqrt(max(0,wideAxis**2-shortAxis**2));
   homeX=w*(compact?[.39,.44,.5][variant-1]:profile.x);homeY=compact?upper+vertical*[.58,1.36,.83][variant-1]:h*profile.y;
   bodies=buttons.map(()=>({depth:0}));
   locate();placeLabels();
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(groupKey===groups[i].key)));
   paint(performance.now())
  }
  function seed(N,W,H,route,pigment){
   layout();
   const random=rand(4118),maps=groups.map((_,i)=>albedo(i));
   const unit=max(.77,min(1.45,H/880));
   const cuts=[0,.49,.659,.711,.755,.8,1].map(v=>Math.floor(v*N));
   const point=new Float32Array(4*N);
   const brightness=sizes.map((s,i)=>PI*(s*unitR)**2/(unit*unit*(cuts[i+1]-cuts[i]))*[.99,.69,.65][i]);
   // Equal-area Fibonacci shells. Each grain carries its own surface colour through a full turn.
   for(let id=0;id<3;id++){
    const end=cuts[id+1],start=cuts[id],count=end-start;
    for(let i=start;i<end;i++){
     const k=i*4,y=(i-start+.5)*2/count-1,rr=sqrt(1-y*y);
     const a=i*2.39996323+(random()-.5)*.047;
     const x=sin(a)*rr,z=cos(a)*rr;
     point[k]=x;point[k+1]=y;point[k+2]=z;
     point[k+3]=brightness[id]*(.65+.7*random());
     maps[id](pigment,k,x,y,z)
    }
   }

   for(let i=cuts[3];i<N;i++){
    const k=i*4,a=random()*TAU,u=random();
    if(i<cuts[4]){
     const d=bodies[0].r*(1+.5*u**3*(.58+.39*cos(a*9+sin(a*3))));
     point[k]=d*cos(a);point[k+1]=d*sin(a);point[k+3]=-(.18+.95*(1-u));
     pigment.set([1,.47+.35*random(),.14,-(.18+.95*(1-u))],k);
     continue
    }
    const local=i<cuts[5],j=local?1:floor(random()*8);
    const spread=1+(u-.5)*(.008+.075*random()**3+.255*random()**14);
    const [xx,yy]=local?lunar(a,spread):track(a,spread*[1,1,1.036,1.34,1.47,1.87,2.04,.713][j]);
    point[k]=xx;point[k+1]=yy;
    pigment.set(local?[.68,.77,.87]:j%3===0?[.86,.79,.68]:[1,.85,.61],k);
    point[k+3]=-profile.ring*(local?.59:2.05)*(.24+1.10*random())*(j>5?.75:1)*min(1.42,138000/N);

   }
   project=()=>{
    const [sun,earth,moon]=bodies;
    const cx=(sun.x-W*.5)/H,cy=sun.y/H-.452;
    const phase=moon.angle;
    const [ax,ay]=lunar(phase+PI/2);
    const sideX=-ax/wideAxis,sideY=-ay/wideAxis;
    const sideZ=(compact?-sin(phase):-cos(phase))*sqrt(max(0,1-(shortAxis/wideAxis)**2));
    for(let id=0;id<3;id++){
     const b=bodies[id],end=cuts[id+1],c=cos(b.angle),s=sin(b.angle);
     const tilt=id===1?-.325:id===0?.12:0,C=cos(tilt),S=sin(tilt);
     const dx=sun.x-b.x,dy=sun.y-b.y,dist=max(1,hypot(dx,dy));
     const alignment=ease((sun.r+b.r-dist)/(2*b.r));
     const lx=dx/dist*.84,ly=dy/dist*.84,lz=.53-.23*b.depth-(b.z>0?.62:0)*alignment;
     const x0=(b.x-W*.5)/H,y0=b.y/H-.452,rad=b.r/H;
     // The lunar prime meridian points back to Earth along the inclined orbital plane.
     const tx=(earth.x-moon.x),ty=earth.y-moon.y;
     const tz=(compact?c:-s)*sqrt(max(0,wideAxis**2-shortAxis**2));
     const md=hypot(tx,ty,tz)||1,mx=tx/md,my=ty/md,mz=tz/md;
     const fade=1+.08*b.depth;
     const occ=b.covers,first=occ[0],second=occ[1];
     const behind=(o,x,y)=>(x-o.x)**2+(y-o.y)**2<o.r*o.r;
     for(let i=cuts[id];i<end;i++){
      const k=i*4,u=point[k],v=point[k+1],z=point[k+2];
      let X,Y,Z;
      if(id===2){
       X=u*sideX+v*(my*sideZ-mz*sideY)+z*mx;
       Y=u*sideY+v*(mz*sideX-mx*sideZ)+z*my;
       Z=u*sideZ+v*(mx*sideY-my*sideX)+z*mz;
      }else{
       const rot=c*u+s*z;
       X=C*rot-S*v;Y=S*rot+C*v;Z=c*z-s*u
      }
      const liftScale=rad*(1+lift[id]*(.005+.065*(i%19===0?1:0)));
      route[k]=x0+X*liftScale;route[k+1]=y0+Y*liftScale;
      // Orthographic foreshortening and a soft terminator, independent of the texture.
      let alpha=0;
      if(Z>0){
       const edge=(1-Z)*(1-Z);
       const light=id?.13+.94*sqrt(max(0,X*lx+Y*ly+Z*lz))+.38*edge:1-.44*edge;
       alpha=point[k+3]*min(5,4*Z*light*fade)*(1+.12*lift[id])
      }
      if(alpha&&first){
       const px=b.x+X*liftScale*H,py=b.y+Y*liftScale*H;
       if(behind(first,px,py)||second&&behind(second,px,py))alpha=0
      }
      pigment[k+3]=alpha
     }
    }
    const ex=earth.x-sun.x,ey=earth.y-sun.y,mx=moon.x-sun.x,my=moon.y-sun.y;
    const r0=sun.r**2,r1=earth.r**2,r2=moon.r**2;
    for(let i=cuts[3];i<cuts[4];i++){
     const k=4*i,x=point[k],y=point[k+1];
     route[k]=cx+x/H;route[k+1]=cy+y/H;
     const hidden=earth.z>0&&(x-ex)**2+(y-ey)**2<r1||moon.z>0&&(x-mx)**2+(y-my)**2<r2;
     pigment[k+3]=hidden?0:point[k+3]
    }
    for(let i=cuts[4];i<N;i++){
     const k=i*4,local=i<cuts[5],x=point[k]+(local?ex:0),y=point[k+1]+(local?ey:0);
     route[k]=cx+x/H;route[k+1]=cy+y/H;
     const hidden=x*x+y*y<r0||(x-ex)**2+(y-ey)**2<r1||(x-mx)**2+(y-my)**2<r2;
     pigment[k+3]=hidden?0:point[k+3]
    }
   };
   project()
  }
  function glow(x,y,r,col,strength){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   for(const [s,a] of [[0,.2],[.29,.32],[.345,.24],[.42,.115],[.65,.031],[1,0]])g.addColorStop(s,'rgba('+col+','+a*strength+')');
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  function paint(now){
   const m=state.mix,shine=ease((m-.64)/.36),t=axial;
   const rise=extra*ease(m*1.32);
   intro.style.setProperty('--rise',rise+'px');
   intro.style.setProperty('--caption',1-ease(m*1.8));
   nav.dataset.view=sequence?'entering':m>.98?'system':m<.02?'type':'moving';
   nav.style.setProperty('--labels',String(shine*(1-ease(state.burst*2))));
   if(toggle.getAttribute('aria-pressed')!==String(!!goal))toggle.textContent=goal?'返回文字 ↙':'星图分类 ↗';
   toggle.setAttribute('aria-pressed',String(!!goal));
   if(!m){canvas.hidden=true;return}
   canvas.hidden=false;
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const colors=['255,157,55','83,168,255','198,207,241'];
   bodies.forEach(({x,y,r},i)=>{
    const chosen=sequence?.i===i,col=colors[i],opacity=shine*(1-ease(state.burst*1.6));
    ctx.save();
    // Clip halos and solar flares as well as the individual grains at a transit.
    for(const o of bodies[i].front){
     if(hypot(o.x-x,o.y-y)>o.r+3*r)continue;
     ctx.beginPath();ctx.rect(0,0,w,h);ctx.moveTo(o.x+o.r,o.y);
     ctx.arc(o.x,o.y,o.r,0,TAU);ctx.clip('evenodd')
    }
    ctx.globalAlpha=opacity;
    glow(x,y,3*r,col,i?.5:1.23+.06*sin(t*2));
    if(!i){
     // Broad light from the photosphere, confined to the visible part of the Sun.
     const core=ctx.createRadialGradient(x,y,0,x,y,r);
     core.addColorStop(0,'rgba(255,206,128,.47)');
     core.addColorStop(.62,'rgba(255,186,96,.31)');
     core.addColorStop(.98,'rgba(255,134,54,.085)');
     core.addColorStop(1,'rgba(255,119,40,0)');
     ctx.fillStyle=core;ctx.fillRect(x-r,y-r,2*r,2*r);
     for(let n=0;n<dust.length;n++){
      const [angle,z,v,q]=dust[n],a=angle+t*.047;
      const rad=r*(1+z**3*(.08+.64*v)*(.64+.24*sin(11*a+t*.61)));
      ctx.globalAlpha=opacity*(.21+.7*q)*(1-z*.74);
      ctx.fillStyle=n%4?'#ffcd83':'#fff0c9';ctx.fillRect(x+rad*cos(a),y+rad*sin(a),.47+q,.47+q)
     }
    }
    if(chosen&&state.burst>0){
     ctx.save();ctx.globalAlpha=1;ctx.translate(x,y);ctx.scale(1,.54);
     glow(0,0,r*(2.1+state.burst*4),col,sin(state.burst*PI)*.95+state.burst*.24);ctx.restore()
    }
    if(!i&&opacity>0){
     // Particles stream in short arcs along the solar limb.
     ctx.fillStyle='#ffad54';
     for(let j=0;j<14;j++){
      const phi=2.4*j+t*.009,span=.045+.105*dust[j][1];
      for(let k=0;k<125;k++){
       const z=dust[120+j*125+k],f=(z[1]+t*.08)%1;
       const a=phi+cos(f*PI)*span+z[2]*.017;
       const d=r*(1+span*1.1*sin(f*PI)*(.86+.16*cos(t*.45+j)+.13*z[2]));
       ctx.globalAlpha=opacity*(.17+.38*z[3]);ctx.fillRect(x+d*cos(a),y+d*sin(a),1,1)
      }
     }
    }
    ctx.restore();
    if(!bodies[i].hidden&&(hot===i||focus===i||buttons[i].getAttribute('aria-pressed')==='true')){
     ctx.globalAlpha=opacity;ctx.strokeStyle='rgba('+col+',.82)';ctx.lineWidth=.8;
     ctx.beginPath();ctx.arc(x,y,r+7,0,TAU);ctx.stroke()
    }
   });
   ctx.globalAlpha=1
  }
  function proximity(x,y){
   let gap=Infinity;
   for(const b of bodies){
    gap=min(gap,hypot(x-b.x,y-b.y)-max(23,b.r),hypot(max(0,abs(x-b.lx)-32),max(0,abs(y-b.ly)-16)))
   }
   return gap
  }
  function advance(dt){
   if(!reduced&&!sequence&&scrollY<h){
    const distance=pointer?proximity(pointer.x,pointer.y+scrollY):Infinity;
    // A planet crossing an idle cursor should not get trapped in its orbit.
    const active=pointer&&axial-pointer.at<1.1;
    if(hot<0)aiming=false;
    if(hot>=0&&active)aiming=true;
    const stop=held||focus>=0||aiming;
    const speed=stop?0:!active?1:ease((distance-5)/min(95,unitR*.78));
    rate+=(speed-rate)*(1-Math.exp(-dt*(speed<rate?14:3.6)));
    axial+=dt;travel+=dt*(stop?0:rate)*ease((mix-.82)/.18);
    for(let i=0;i<3;i++)lift[i]+=((hot===i||focus===i?1:0)-lift[i])*(1-Math.exp(-dt*6));
    locate();placeLabels();project?.()
   }
  }
  function frame(now){
   const dt=min(.09,max(0,(now-last)*.001));last=now;
   if(reduced)mix=goal;
   if(!mix&&!goal&&!sequence){if(state.mix){state.mix=0;paint(now)}return state}
   advance(dt);
   if(sequence){
    const s=sequence,t=(now-s.start)/1000;
    const out=ease((t-.06)/.78),back=ease((t-.84)/1.06);
    mix=(s.mix+(1-s.mix)*ease(t/.2))*(1-back);
    state.burst=out*(1-back);state.tint=groups[s.i].rgb;
    const b=bodies[s.i];state.from=[(b.x-w*.5)/base,b.y/base-.452];
    if(t>=.84&&!s.changed){s.changed=true;change(groups[s.i].key)}
    if(t>=1.9){sequence=null;goal=mix=0;state.burst=0;park=true;requestAnimationFrame(reveal)}
   }else{
    mix+=Math.sign(goal-mix)*min(abs(goal-mix),dt/(goal?1.46:1.24));
    state.burst=0
   }
   state.mix=mix;paint(now);return state
  }
  function aim(value){
   if(sequence||goal===value)return;
   goal=value;
   if(reduced){
    state.mix=mix=value;paint(0);stars.redraw()
   }
  }
  function cancelReturn(){clearTimeout(returnTimer);returnTimer=0}
  function reset(){
   cancelReturn();focus=-1;pointer=null;held=false;
   sequence=null;park=false;mix=goal=0;state.burst=state.mix=0;hot=-1;
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(groupKey===groups[i].key)));paint(0)
  }
  function choose(i){
   if(sequence||!w)return;
   if(reduced||document.hidden){reset();change(groups[i].key);stars.redraw();reveal();return}
   cancelReturn();sequence={start:performance.now(),mix,i,changed:false}
  }
  buttons.forEach((b,i)=>{
   b.addEventListener('pointerenter',()=>{hot=i;cancelReturn()});
   b.addEventListener('pointerdown',()=>{held=true;cancelReturn()});
   b.addEventListener('pointerleave',()=>{hot=-1;aiming=false});
   b.addEventListener('focus',()=>{if(b.matches(':focus-visible')){focus=i;cancelReturn();park=false;aim(1)}});
   b.addEventListener('blur',()=>{focus=-1;hot=-1});
   b.onclick=()=>choose(i)
  });
  for(const event of ['pointerup','pointercancel'])addEventListener(event,()=>held=false);
  document.addEventListener('pointerleave',()=>{pointer=null;aiming=false;hot=-1;held=false;cancelReturn()});
  toggle.onclick=()=>{park=false;aim(goal?0:1)};
  addEventListener('pointermove',ev=>{
   if(sequence||ev.pointerType==='touch'||ev.target===toggle)return;
   const y=ev.clientY+scrollY;
   if(y>base+extra*ease(state.mix*1.32)||scrollY>base*.6)return;
   const x=ev.clientX;
   const approaching=pointer&&bodies.some((b,i)=>i&&b.x<w*.48&&
    hypot(b.x-x,b.y-y)<hypot(b.x-pointer.x,b.y-pointer.y-scrollY)-.25);
   pointer={x,y:ev.clientY,at:axial,approaching};
   if(x<w*.47){
    park=false;
    if(ev.target.closest('[data-body]')||goal&&proximity(x,y)<min(40,unitR*.34)){
     cancelReturn();if(mix>.55)aim(1);return
    }
    // Give the pointer time to cross the text zone en route to a moving planet.
    if(goal&&mix>.82&&bodies.some((b,i)=>i&&b.x<w*.48)){
     if(pointer.approaching)cancelReturn();
     if(!returnTimer)returnTimer=setTimeout(()=>{returnTimer=0;if(pointer&&pointer.x<w*.47&&hot<0&&!held)aim(0)},570)
    }else aim(0)
   }else{cancelReturn();if(x>w*.53&&!park)aim(1)}
  },{passive:true});
  nav.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!nav.contains(ev.relatedTarget)&&!sequence)aim(0)});
  addEventListener('keydown',ev=>{if(ev.key==='Escape'&&(mix||sequence)){reset();stars.remeasure()}});
  function switchView(id){
   if(sequence||!views[id-1])return;
   variant=id;profile=views[id-1];travel=axial=0;park=false;pointer=null;
   cancelReturn();aiming=false;rate=1;
   const url=new URL(location.href);url.searchParams.set('orbit',id);history.replaceState(history.state,'',url);
   nav.dataset.orbit=String(id);stars.remeasure();aim(1)
  }
  addEventListener('keydown',ev=>{
   if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.repeat||scrollY>base*.5||ev.target.closest('input,textarea,select,[contenteditable]'))return;
   if(/^[123]$/.test(ev.key))switchView(+ev.key)
  });
  nav.dataset.orbit=String(variant);
  if(/^[123]$/.test(query.get('orbit'))&&!groupKey&&!location.hash){
   document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(!scrollY)aim(1)}))
  }
  layout();return {frame,seed,reset,layout,busy:()=>!!sequence||mix>.01}
 }
 return {key,groups,heading,markup,mount,field}
})();
