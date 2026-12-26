'use strict';
const stars=(()=>{
const vertexSource=`precision highp float;
attribute vec2 before,after;
attribute vec4 r,route,pigment;
uniform vec3 frame;
uniform float elapsed,solar,release;
uniform vec4 transit;
uniform vec3 nova;

uniform vec2 size,mouse;
uniform float exposure,t,heat,unit,sky;
uniform vec3 tint;
varying vec4 rgba;
varying float flare;
varying vec2 streak;
#define TAU 6.2831853
vec2 spin(vec2 v,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*v;}
void main(){
 streak=vec2(0.);
 float seed=r.x*TAU, f=r.y;
 vec2 origin=vec2(size.x*.5,size.y*.452-frame.y);
 vec2 q=before;
 float angle=seed+t*.31;
 vec2 dir=vec2(cos(angle),sin(angle));
 
 float amp=.5+.5*sin(seed*6.+t*(1.+1.2*r.z));
 float px=.72+1.02*pow(f,3.);
 float a=.88;
 vec3 color=mix(vec3(.78,.87,.99),tint,step(.38,r.z));
 if(sky<.5){
  float tail=pow(r.w,6.);
  float wave=sin(q.x*9.+q.y*11.-1.85*t);
  float puff=pow(max(0.,wave),6.);
  float del=tail*(.021+.015*amp+.031*puff)+.0013;
  float mist=smoothstep(.775,1.,r.w);
  q+=mist*vec2(sin(2.1*q.y+q.x*5.-t*.55)*.139+.023*sin(t*.86+seed),.046*cos(q.x*6.-t*.66+seed*.13));
  
  q+=dir*del*(.3+r.z*.9)*min(1.,size.x/size.y*1.55);
  q+=vec2(.0014*sin(t*1.52+q.y*16.+r.z*3.),.0027*cos(t*1.7+q.x*14.+r.y*3.));
  float delay=r.z*.14;
  float fold=0., pull=0., speed=0.;
  vec2 haze=route.zw, incoming;
  if(solar>.5){
   // Project the inflow onto the same inclined plane as the planetary orbits.
   vec2 focus=vec2(0.,frame.z);
   vec2 v=(route.xy-focus)*vec2(1.,1.65);
   float reach=clamp(length(v)/min(.92,size.x/size.y*.73),0.,1.);
   float age=clamp((elapsed-.121*reach-.108*r.w)/(.41+.115*reach+.125*r.z),0.,1.);
   float u=age*age;
   // A nearly free fall at first, then a tighter arc as angular momentum concentrates.
   float fall=u*(.77+.23*u);
   float radius=1.-fall;
   float spinAngle=.21*age+(.92+.24*r.w)*u+2.62*u*u;
   vec2 ray=spin(v,spinAngle);
   vec2 tangent=vec2(-ray.y,ray.x);
   float inward=age*(1.54+.92*u);
   float sideways=radius*(.21+(1.84+.48*r.w)*age+10.48*u*age);
   vec2 velocity=(tangent*sideways-ray*inward)*vec2(1.,.60606);
   speed=length(velocity);
   pull=smoothstep(.03,.65,age)*(1.-smoothstep(.94,1.,age));
   incoming=focus+ray*vec2(1.,.60606)*radius+fall*(haze-focus);
   incoming+=dir*(.003+.008*r.z)*pull;
   fold=smoothstep(.28,1.,age);
   if(r.x>.84&&speed>.035&&pull>.0)streak=velocity/speed*min(12.,speed*11.)*pull*release;
  }else{
   incoming=haze+vec2(.012*sin(elapsed*2.4+seed),.047*elapsed-.031+.008*sin(seed*4.+elapsed*1.7));
  }
  float lock=solar>.5?smoothstep(.88+.05*r.z,1.24+.05*r.z-.055*pow(r.w,4.),elapsed)
                         :smoothstep(.31+delay,1.24+delay-.23*pow(r.w,4.),elapsed);
  float loose=(1.-lock)*release;
  float sphere=solar*(1.-fold)*loose;
  float cloud=max(0.,loose-sphere);
  q=mix(q,incoming,loose);
  q+=4.*loose*(1.-loose)*vec2(.026*sin(seed*3.+elapsed),.035*cos(3.*seed)-.020);
  float settle=1.-loose;
  vec2 delta=q-mouse;float dist=length(delta);
  float field=settle*heat*exp(-75.*dist*dist);
  q+=field*(spin(delta/(dist+.012),.45+sin(seed)*.32)*(.012+.090*r.w*r.w)+.022*dir);
  px+=.64*(1.-r.w)+.7*field+.26*puff;
  a=(.45+.47*amp+.19*puff)*(1.-.69*tail)*(.72+.28*r.z);
  a*=exposure*(1.+.55*puff+.53*field);color=mix(color,vec3(1.,.98,.94),.13+.44*f);
  if(r.w>.55) color=mix(color,tint,.68);if(r.w>.86&&r.z<.43)color=vec3(.51,.71,1.);
  if(f>.996){px+=amp*1.9;a*=1.3;}
  flare=step(.9992,f)*pow(amp,4.)*settle;
  px=mix(px, .77+f*.84,loose);
  a=mix(a,(.28+.68*amp)*(.5+r.y*.5)*(1.0-.29*fold),loose);
  px+=.40*cloud*pow(f,2.);
  flare+=.37*step(.998,f)*cloud*amp;
  px=mix(px,1.02+.89*f,sphere);
  a=mix(a,pigment.a*(.80+.20*amp)*clamp(900./size.x,.98,1.55),sphere);
  a*=1.-.91*fold*loose;
  a+=pull*loose*(.145+.29*min(1.,speed));
  px+=.36*pull*loose;
  color=mix(color,pigment.rgb,sphere+.38*solar*cloud);
  color=mix(color,mix(vec3(.56,.75,1.),vec3(1.,.83,.58),smoothstep(.26,.62,r.z)),.45*pull*loose);
  color+=vec3(.21,.14,.065)*sin(3.14159*lock)*release;
  if(transit.x>0.||transit.y>0.){
   // A single reversible path per grain, through a tilted orbital plane.
   float v=smoothstep(.14*r.z,.82+.18*r.w,transit.x);
   vec2 target=route.xy;
   float spread=sin(3.14159*v);
   vec2 arc=vec2(.56*sin(seed+t*.27),.41*cos(seed)+.41*(r.z-.45))*(.35+r.y);
   arc+=.13*vec2(cos(seed*1.8),sin(seed*1.8));
   vec2 orb=mix(target,transit.zw,smoothstep(.0,.31,transit.y));
   vec2 del=orb-q;
   q=mix(q,orb,v)+spread*(arc+.19*vec2(-del.y,del.x));
   color=mix(color,pigment.rgb,v);
   float hazeAlpha=pigment.a*(.67+.61*amp);
   q+=.00078*v*vec2(cos(t*1.21+seed),sin(t*1.62+seed));
   // Widen bright grains slightly in the expanded spheres, conserving total light.
   float width=1.+.28*smoothstep(.47,2.8,pigment.a);
   hazeAlpha/=width*width;
   px=mix(px,(1.52+1.53*r.w)*width,v);
   if(pigment.a<0.){
    hazeAlpha=-pigment.a*(.42+.62*amp);
    px=mix(px,1.+.96*r.w,v);
    q+=v*(1.-transit.y)*.0016*vec2(sin(t*.84+seed),cos(t*.73+seed));
   }
   a=mix(a,hazeAlpha,v);
   a+=spread*.085;
   if(f>.91&&spread>.01)streak=normalize(del+.001)*spread*6.;
   flare*=1.-.85*v;
   if(transit.y>0.){
    float b=transit.y;
    float ring=step(.48,r.w);
    float r0=mix(.052+.75*pow(f,1.75),.48+.07*(r.z-.5)+.055*sin(3.*seed),ring)*min(1.52,size.x/size.y*.78);
    vec2 jet=spin(vec2(r0,0.),seed+.37*b+.22*r.z)*vec2(1.62,.62);
    q+=jet*b;
    a=mix(a,.14+.36*amp,b);
    px=mix(px,1.12+.96*r.w,b);
    color=mix(color,nova,b);
    if(r.y>.92)streak=normalize(jet)*sin(3.14159*b)*7.;
    color=mix(color,vec3(1.,.91,.73),.27*b);
   }
  }

 }else{
  q=before;
  float layer=after.x;
  float depth=after.y;
  q+=vec2(cos(t*.15+seed),sin(t*.21+seed))*.008*(depth+.3);
  if(layer>0.){q+=vec2(.013*sin(seed+t*.27),.014*sin(q.x*4.-t*.36+seed*.2));}
  q-=mouse*.014*depth*heat;
  float tw=.34+.66*amp;
  px=(.46+1.4*pow(f,4.))*(.62+.72*depth);
  a=(layer>0.?.42:.67)*tw;
  color=mix(vec3(.50,.69,1.),tint,smoothstep(.21,.76,r.z));
  flare=0.;
  if(f>.998&&layer==0.){flare=tw;px=2.8;a=.95;}
  // A passing gravitational wave catches a fraction of the dust between the rings.
  if(solar>.5&&elapsed>0.&&elapsed<1.05&&r.z<.34&&release>.99){
   vec2 center=vec2(0.,frame.z);
   vec2 rel=(q-center)*vec2(1.,1.4);
   float progress=clamp((elapsed-.12*r.y-.15*min(1.,length(rel)))/.57,0.,1.);
   float drop=progress*progress;
   vec2 drift=spin(rel,.083*progress+.79*drop+1.75*drop*drop);
   vec2 pullPoint=center+(1.-drop)*drift*vec2(1.,.7143);
   float rush=sin(3.14159*progress);
   if(progress<.995){
    q=pullPoint;
    a=a*(1.-smoothstep(.86,1.,progress))+.23*rush;
    px+=rush*.69;
    if(r.w>.8)streak=rush*(vec2(-drift.y,drift.x)*1.9-drift)*4.;
   }else a*=smoothstep(.84,1.05,elapsed);
  }
 }
 float extra=1.+5.*flare;
 float point=max(1.1,px*unit*extra);
 if(dot(streak,streak)>0.){
  streak*=unit/point;
  point*=1.+length(streak);a/=sqrt(1.+length(streak));
 }
 gl_PointSize=point;
 gl_Position=vec4((origin+q*size.y)/vec2(size.x,frame.x)*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 rgba=vec4(color,a);
}
`,fragmentSource=`precision mediump float;
varying vec4 rgba;
varying float flare;
varying vec2 streak;
void main(){
 vec2 z=(gl_PointCoord-.5)*2.;
 float length2=dot(streak,streak);
 if(length2>0.){
  z*=1.+sqrt(length2);
  z-=streak*clamp(dot(z,streak)/max(.0001,length2),-1.,1.);
 }
 vec2 d=abs(z);
 float r=length(d);
 float b=exp(-r*r*2.8*(1.+23.*flare));
 b+=flare*(.75*exp(-r*4.)+max(0.,1.-r)*.57*exp(-min(d.x,d.y)*24.));
 gl_FragColor=vec4(rgba.rgb*b*rgba.a,1.);
}
`;
const {sin,cos,PI,abs,exp,min,max,floor,hypot,sqrt}=Math,tau=2*PI;
const canvas=()=>{const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');return c};
let typeGain=1,envSize='',transfer={mix:0,burst:0,from:[0,0]};
const sky=canvas(), hm=canvas(),sun=document.createElement("div");
let V,solar=false,replaying=false,stage,gl,shader,glyph,env,starN,W,H,dpr,N,scale,heading,clock=0,heat=0,hover=false,mouse=[0,0],prev=0,raf=0,topVisible=true,artVisible=false,programStart=0;
function initGL(){
 gl=sky.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return;
 shader=gl.createProgram();
 for(const [src,type] of [[vertexSource,gl.VERTEX_SHADER],[fragmentSource,gl.FRAGMENT_SHADER]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(shader,s);
 }
 gl.linkProgram(shader);if(!gl.getProgramParameter(shader,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(shader));
 gl.useProgram(shader);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,1);
}
const loc={};
function uniform(key,...args){
 loc[key]??=gl.getUniformLocation(shader,key);gl['uniform'+args.length+'f'](loc[key],...args);
}
function buffer(arr,prev){
 let b=prev||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);return b;
}
function bind(key,b,n){
 const a=gl.getAttribLocation(shader,key);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,0,0);
}
function randomData(n,fixed=false){
 const a=new Float32Array(n*4);let seed=643;
 for(let i=0;i<a.length;i++)a[i]=fixed?((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296):Math.random();
 return a
}
function ambient(){
 const R=Math.random,normal=()=>sqrt(-2*Math.log(R()+1e-10))*cos(tau*R());
 const data=new Float32Array(starN*2),depth=new Float32Array(starN*2);
 for(let i=0;i<starN;i++){
  const u=R()-.5,v=R()-.5;let px=u*W/V,py=v+.05;
  if(i>starN*.29){
   const j=i%5,offset=[-.1,.07,-.26,.29,.12][j];
   py=-px*.38+.103*sin(5*px+j*.26)+offset+normal()*(.008+R()**2*.12);
   depth[i*2]=1;
  }
  data[i*2]=px;data[i*2+1]=py;depth[i*2+1]=R();
 }
 return {pos:buffer(data),level:buffer(depth),rand:buffer(randomData(starN))};
}
// Read line breaks and baseline from the live, editable heading.
function sampleMask(ctx,n,w,h,ratio=1){
 const px=ctx.getImageData(0,0,w,h).data,points=[],out=new Float32Array(n*2),R=Math.random;
 for(let i=3;i<px.length;i+=4)if(px[i]>R()*255)points.push(i>>2);
 if(!points.length)return null;
 for(let j=0;j<n;j++){
  let k=points[floor(R()*points.length)];
  out[j*2]=((k%w+R())/w-.5)*ratio;
  out[j*2+1]=(floor(k/w)+R())/h-.5;
 }
 return out;
}
function origins(el,root){
 const route=new Float32Array(N*4),pigment=new Float32Array(N*4);
 const mid=(el.top-root.top+el.height*.5)/H-.452,ratio=W/H;
 if(solar)return makeOrrery(N,mid,W,H,el,route,pigment);
 const R=Math.random,normal=()=>sqrt(-2*Math.log(R()+1e-8))*cos(tau*R());
 for(let i=0;i<N;i++){
   const k=i*4;let x,y;
   // Filaments sweep in from the outer edges, never rotating the line of type.
   const group=i%6,px=R()*1.22-.61,band=min(.36,.49*el.height/H+.085);
   const wave=sin(6.2*px+group*.34),offset=(group-2.5)*.167;
   const depth=.009+R()**3*.49;
   x=px*ratio;
   y=mid+band*(offset+.56*wave-.78*px+normal()*depth)-.005;
   if(i%6===0){x=(R()-.5)*ratio*1.15;y=mid+(R()-.5)*.88}
   route[k+2]=x;route[k+3]=y;
 }
 return {route,pigment,mid};
}
const smooth=(x,a,b)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
// The idle interval starts on the first displayable frame. Input and deadline share one latch.
// Gravity has its own clock. The outermost particles arrive at scene time 0.879.
// Only the final assembly changes. Use ?form=2 for the shorter comparison.
const idleMs=10000, fallMs=1760;
const snapMs=new URLSearchParams(location.search).get('form')==='2'?480:720;
const typeMs=fallMs+snapMs;
function gravityTime(ms){
 if(ms<=fallMs)return ms*.0005;
 return .88+(ms-fallMs)*(.41/snapMs);
}
let openedAt=null,collapseAt=null,deadline=0,startedBy='',frozen=false,lastMapFrame=0;
function armMap(now,replay=false){
 clearTimeout(deadline);openedAt=now;collapseAt=null;startedBy='';frozen=false;
 replaying=replay;hover=false;heat=0;
 deadline=setTimeout(()=>collapse('timeout'),idleMs);
}
function collapse(source){
 if(!solar||reduced||collapseAt!==null||openedAt===null)return;
 collapseAt=Math.min(performance.now(),openedAt+idleMs);
 startedBy=source;clearTimeout(deadline);wake()
}
function phase(){
 if(!solar){
  const age=clock-programStart,release=replaying?smooth(age,0,.55):1;
  const elapsed=max(0,age-(replaying?.55:0));
  app.classList.toggle('forming',!reduced&&(elapsed<1.45||transfer.mix>.005||transfer.burst>.001));
  return {release,elapsed}
 }
 const now=performance.now();
 if(openedAt===null&&!reduced)armMap(now);
 if(!reduced&&collapseAt===null&&now-openedAt>=idleMs)collapse('timeout');
 const since=collapseAt===null?0:max(0,now-collapseAt);
 const elapsed=reduced?2:gravityTime(since);
 const release=replaying?smooth((now-openedAt)/1000,0,.36):1;
 const state=reduced||since>=typeMs?'type':collapseAt===null?'orbit':'collapse';
 app.classList.toggle('forming',state!=='type');
 if(state!=='type'||sun.style.opacity!=='0'){
  const core=1-.82*smooth(elapsed,.04,.52)+.40*smooth(elapsed,.52,.79);
  sun.style.transform='translate(-50%,-50%) scale('+core+','+core*(1-.76*smooth(elapsed,.45,.76))+')';
  sun.style.opacity=String(release*(1-smooth(elapsed,.63,.88))*(.90+.06*cos(clock*3)));
 }
 if(app.dataset.introState!==state)app.dataset.introState=state;
 if(startedBy&&app.dataset.trigger!==startedBy)app.dataset.trigger=startedBy;
 if(state!=='type'&&!frozen){
  if(collapseAt===null||!lastMapFrame){
   stage.project((now-openedAt)/1000);lastMapFrame=now;
   if(gl&&glyph){gl.bindBuffer(gl.ARRAY_BUFFER,glyph.route);gl.bufferSubData(gl.ARRAY_BUFFER,0,stage.route);
    gl.bindBuffer(gl.ARRAY_BUFFER,glyph.pigment);gl.bufferSubData(gl.ARRAY_BUFFER,0,stage.pigment)}
  }else frozen=true
 }
 return {release,elapsed}
}
function measure(){
 if(!heading)return;
 const style=getComputedStyle(heading),el=heading.getBoundingClientRect(),origin=app.getBoundingClientRect();
 W=app.clientWidth;V=innerHeight;H=Math.round(heading.closest('section').getBoundingClientRect().bottom-origin.top);
 if(!W||!H)return;
 dpr=min(2,window.devicePixelRatio||1);scale=dpr*max(.77,min(1.45,H/880));
 sky.width=Math.round(W*dpr);sky.height=Math.round(V*dpr);sky.style.height=V+'px';
 if(gl)gl.viewport(0,0,sky.width,sky.height);
 const probe=document.createElement('span'),pin=document.createElement('i');
 Object.assign(probe.style,{position:'absolute',whiteSpace:'nowrap',fontFamily:style.fontFamily,fontWeight:style.fontWeight,fontSize:style.fontSize,lineHeight:style.lineHeight,visibility:'hidden'});
 pin.style.display='inline-block';probe.append('A',pin);app.append(probe);
 const baseline=pin.getBoundingClientRect().top-probe.getBoundingClientRect().top;probe.remove();
 const c=hm.getContext('2d',{willReadFrequently:true}),sz=min(2,3300/W);
 hm.width=Math.round(W*sz);hm.height=Math.round(H*sz);c.scale(sz,sz);
 c.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;c.fontKerning='normal';
 c.letterSpacing=style.letterSpacing==='normal'?'0px':style.letterSpacing;
 c.wordSpacing=style.wordSpacing==='normal'?'0px':style.wordSpacing;
 const line=parseFloat(style.lineHeight),r=new Range(),node=heading.firstChild;
 if(!node)return;
 let prevY=-Infinity,row=-1,txt='';
 function write(){if(txt)c.fillText(txt.trimEnd(),el.left-origin.left,el.top-origin.top+baseline+line*row);txt=''}
 for(let j=0;j<node.length;j++){
  if(node.data[j]==='\n')continue;
  r.setStart(node,j);r.setEnd(node,j+1);
  let box=r.getBoundingClientRect();
  if(box.top-prevY>line*.54){write();prevY=box.top;row++}
  txt+=node.data[j];
 }
 write();
 // Hold particle identities across a category change. Adjust luminance for shorter lines.
 typeGain=1;
 N=floor(min(125000,max(13500,el.width*el.height*.185)));
 if(skyNav){
  const range=new Range();range.selectNodeContents(heading);
  const area=Array.from(range.getClientRects()).reduce((sum,b)=>sum+b.width*line,0);
  N=floor(min(185000,max(37000,W*min(W,V*1.75)*.066)));
  if(!gl)N=min(N,34500);
  typeGain=min(1.3,max(.024,max(7800,area*.21)/N));
 }
 starN=floor(min(58500,W*V*.036));if(!gl)N=min(N,34500);
 const xy=sampleMask(c,N,hm.width,hm.height,W/H);
 if(!xy){app.classList.remove('dust-ready');glyph=null;return}
 for(let j=1;j<xy.length;j+=2)xy[j]+=.048;
 stage=origins(el,origin);lastMapFrame=0;
 skyNav?.seed(N,W,H,stage.route,stage.pigment);
 if(solar){
  sun.style.top=(stage.mid+.452)*H+'px';
  sun.style.width=10*stage.radius+'px';
 }
 if(!gl){initSoft(xy);drawSoft();return}
 glyph={route:buffer(stage.route,glyph?.route),pigment:buffer(stage.pigment,glyph?.pigment),a:buffer(xy,glyph?.a),r:buffer(randomData(N,!!skyNav),glyph?.r)};
 if(!env||!skyNav||envSize!==W+','+V){
  if(env)Object.values(env).forEach(b=>gl.deleteBuffer(b));
  env=ambient();envSize=W+','+V;
 }
 hm.width=hm.height=1;
 drawSky();
}
// A lighter 2D path keeps the same live type on devices without WebGL.
let soft,softData;
function initSoft(xy){
 soft=sky.getContext('2d');if(!soft)return;
 const base=canvas();base.width=sky.width;base.height=sky.height;
 const c=base.getContext('2d'),R=Math.random;
 c.scale(dpr,dpr);
 for(let j=0;j<min(11200,starN);j++){
  const x=W*R(),y=j%2?V*R():V*.72-x*.31+(R()-.5)*V*.48;
  c.fillStyle=j%3?'#ffe9cd':'#bdd7ff';c.globalAlpha=R()*.47;
  const r=.38+R()**7*1.5;
  c.fillRect(x,y,r,r)
 }
 softData={xy,rand:randomData(N,!!skyNav),base}
}
function drawSoft(){
 if(!soft||!softData)return;
 const {xy,rand,base}=softData,c=soft;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,sky.width,sky.height);c.globalAlpha=1;c.drawImage(base,0,0);
 app.classList.toggle('dust-ready',!reduced);
 const {release,elapsed}=phase(),{route,pigment}=stage;
 if((reduced&&!transfer.mix)||scrollY>=H&&!(transfer.mix&&scrollY<V))return;
 c.setTransform(dpr,0,0,dpr,sky.width*.5,(H*.452-scrollY)*dpr);
 for(let j=0;j<N;j++){
  const k=j*4,x=xy[j*2],y=xy[j*2+1],u=rand[k],v=rand[k+1],f=rand[k+2],a=u*tau+clock*.53;
  const push=heat*exp(-76*((x-mouse[0])**2+(y-mouse[1])**2));
  const drift=.0017+v**6*.06+push*(.011+.055*v);
  const lag=f*.14;
  const loose=release*(1-smooth(elapsed,solar?.88+.05*f:.31+lag,solar?1.24+.05*f-.055*rand[k+3]**4:1.24+lag-.23*rand[k+3]**4));
  let hx=route[k+2],hy=route[k+3],fold=0,pull=0;
  if(solar&&loose>0){
   const X=route[k],Y=(route[k+1]-stage.mid)*1.65,reach=min(1,hypot(X,Y)/min(.92,W/H*.73)),w=rand[k+3];
   const age=min(1,max(0,(elapsed-.121*reach-.108*w)/(.41+.115*reach+.125*f)));
   const h=age*age,fall=h*(.77+.23*h),turn=.21*age+(.92+.24*w)*h+2.62*h*h,cs=cos(turn),sn=sin(turn);
   hx=hx*fall+(X*cs-Y*sn)*(1-fall);
   hy=hy*fall+(stage.mid+(Y*cs+X*sn)/1.65)*(1-fall);
   fold=smooth(age,.28,1);pull=smooth(age,.03,.65)*(1-smooth(age,.94,1));
  }else if(!solar){hx+=.012*sin(a+elapsed);hy+=.047*elapsed-.031}
  const sphere=solar?loose*(1-fold):0;
  let px=((x+cos(a)*drift)*(1-loose)+hx*loose)*H;
  let py=((y+sin(a)*drift)*(1-loose)+hy*loose)*H;
  if(transfer.mix||transfer.burst){
   const m=smooth(transfer.mix,.14*f,.82+.18*rand[k+3]),b=transfer.burst,h=smooth(b,0,.31);
   px=px*(1-m)+H*(m*(route[k]*(1-h)+transfer.from[0]*h)+sin(m*PI)*.15*sin(a)+b*.97*v*cos(u*tau));
   py=py*(1-m)+H*(m*(route[k+1]*(1-h)+transfer.from[1]*h)+sin(m*PI)*.18*cos(a)+b*.5*v*sin(u*tau))
  }
  const s=(.92+1.25*f)*scale/dpr*(1-.35*loose)*(1+transfer.mix*.64);
  c.fillStyle=(sphere>.4||transfer.mix>.48)?'rgb('+floor(255*pigment[k])+','+floor(255*pigment[k+1])+','+floor(255*pigment[k+2])+')':f>.7?'#fffefa':v>.81?'#c5d8ff':'#ffe3ba';
  c.globalAlpha=min(1,((.75+.24*sin(2*clock+u*17))*(1-.61*v**4)*(1-loose)+1.6*sphere*pigment[k+3]+.38*(loose-sphere))*(1-.91*fold*loose)+.27*pull*loose);
  if(skyNav)c.globalAlpha=min(1,c.globalAlpha*min(1,typeGain)*(1-transfer.mix)+min(.91,abs(pigment[k+3])*.84)*transfer.mix+.27*transfer.burst);
  c.fillRect(px,py,s,s)
 }
}
function drawSky(){
 if(!gl)return drawSoft();
 if(!glyph||gl.isContextLost())return;
 const {release,elapsed}=phase();
 gl.clear(gl.COLOR_BUFFER_BIT);uniform('size',W,V);uniform('mouse',...mouse);uniform('t',clock);
 uniform('exposure',(W<800?1.09:1.47)*typeGain);uniform('heat',heat);uniform('unit',dpr*max(.77,min(1.45,V/880)));
 uniform('nova',...(transfer.tint||[1,.74,.39]));
 uniform('transit',transfer.mix,transfer.burst,transfer.from[0],transfer.from[1]);
 uniform('elapsed',elapsed);uniform('solar',solar&&!reduced&&scrollY<H?1:0);uniform('release',release);
 uniform('frame',V,0,((stage.mid+.452)*H-scrollY)/V-.452);uniform('tint',1,.885,.70);
 uniform('sky',1);bind('before',env.pos,2);bind('after',env.level,2);bind('r',env.rand,4);
 bind('route',env.rand,4);bind('pigment',env.rand,4);
 gl.drawArrays(gl.POINTS,0,starN);
 if((!reduced||transfer.mix)&&(scrollY<H||transfer.mix&&scrollY<V)){
  uniform('frame',V,scrollY,stage.mid);uniform('size',W,H);uniform('unit',scale);
  uniform('sky',0);bind('before',glyph.a,2);bind('after',glyph.a,2);bind('r',glyph.r,4);
  if(skyNav&&transfer.mix&&!reduced){
   gl.bindBuffer(gl.ARRAY_BUFFER,glyph.route);gl.bufferSubData(gl.ARRAY_BUFFER,0,stage.route);
   gl.bindBuffer(gl.ARRAY_BUFFER,glyph.pigment);gl.bufferSubData(gl.ARRAY_BUFFER,0,stage.pigment)
  }
  bind('route',glyph.route,4);bind('pigment',glyph.pigment,4);
  gl.drawArrays(gl.POINTS,0,N)
 }
 app.classList.toggle('dust-ready',!reduced);
}
// One movable particle field, one motif per project.
const orbit=canvas(),mask=canvas(),trail=canvas(),ink=orbit.getContext('2d'),small=matchMedia('(max-width:800px)');
orbit.className='orbit-dust';
const motifs={
 'guanlan-chasi':['#27442f','#ba8124',-.57,'seal'],
 shiyum:['#10475d','#049bc1',.26,'stack'],
 'fusheng-fragrance':['#2b393c','#778674',-.34,'scent'],
 'our-city':['#c32c17','#352b22',-.2,'skyline'],
 'half-awake':['#283365','#9283be',-.47,'float'],
 buzzed:['#141826','#2459ac',.38,'spin'],
 'drifting-life':['#304b3b','#be7340',-.75,'ink'],
 'sunny-rainy':['#28599c','#c18f33',.22,'rain'],
 'erhai-walk':['#175169','#508f88',-.32,'wave'],
 'city-curtain':['#262328','#b84315',.14,'fall'],
 'air-creatures':['#285456','#7ca2c7',-.42,'float'],
 'pyrotechnic-planet':['#912b21','#e68026',.54,'burst'],
 'dawn-ranch':['#742532','#b78136',-.24,'wave'],
 'butterfly-tropics':['#1f4339','#a5692c',-.83,'wings'],
 'pixel-seabreeze':['#204672','#6492a8',.26,'pixel'],
 'trend-adlib':['#2e2426','#c64645',-.43,'spin'],
 'spring-return':['#582c29','#b78956',-.6,'ink'],
 zheye:['#202c2a','#79764b',.42,'scent']
};
let current,card,settings,dots,seed,amount,age=0,near=0,point=[1e4,1e4],ready=false;
function paths(c,name,x,y,w,h,left,top,width,height){
 c.save();c.translate(x,y);c.scale(w/width,h/height);c.translate(-left,-top);
 for(const d of brandOutlines[name])c.fill(new Path2D(d),'evenodd');
 c.restore()
}
// The three type studies have original lettering. Sample the authored
// strokes only inside the title rectangle of their local cover.
const studies={
 'media/spring-return.jpg':[230,178,307,337,214],
 'media/zheye.jpg':[215,177,303,336,210],
 'media/pixel-seabreeze.jpg':[80,169,445,352,185]
};
const masks=new Map();
function readMark(w){
 const src=w.symbol||(!w.dust&&studies[w.cover]?w.cover:null);
 if(!src||masks.has(src))return;
 masks.set(src,null);
 const im=new Image();
 im.onload=()=>{
  const area=w.symbol?null:studies[src], [l,t,r,b,limit]=area||[0,0,im.width,im.height,120];
  const scale=624/max(r-l,b-t),width=scale*(r-l),height=scale*(b-t);
  const buf=canvas();buf.width=buf.height=660;
  const ctx=buf.getContext('2d',{willReadFrequently:true});
  const u=area?im.width/530:1,v=area?im.height/530:1;
  ctx.drawImage(im,l*u,t*v,(r-l)*u,(b-t)*v,(660-width)*.5,(660-height)*.5,width,height);
  const pixels=ctx.getImageData(0,0,660,660),px=pixels.data;
  let white=0,black=0,empty=0;
  for(let i=0;i<px.length;i+=4){
   if(px[i+3]===0)empty++;
   else if(min(px[i],px[i+1],px[i+2])>limit)white++;else black++;
  }
  const alpha=!area&&empty>660*660-width*height+width*height*.018;
  for(let i=0;i<px.length;i+=4)if(!alpha&&((min(px[i],px[i+1],px[i+2])>limit)!==(!!area||white<black)))px[i+3]=0;
  ctx.putImageData(pixels,0,0);masks.set(src,buf);
  if(current===w&&ready){makeMask(w);drawMark()}
 };
 im.src='/'+src;
}
function makeMask(w){
 mask.width=mask.height=660;const c=mask.getContext('2d',{willReadFrequently:true});
 readMark(w);
 const original=masks.get(w.symbol||(!w.dust&&w.cover));
 if(original)c.drawImage(original,0,0);
 else if(!w.dust&&w.slug==='guanlan-chasi')paths(c,'tea',24,27,612,606,0,0,67.85,67.2);
 else if(!w.dust&&w.slug==='fusheng-fragrance')paths(c,'fu',12,148,636,365,411,214,85,49);
 else if(!w.dust&&w.slug==='shiyum'){
  paths(c,'yu',13,92,634,317,112,199,24,12);
  for(let i=0;i<3;i++)paths(c,'chip',193+i*99,446-i*15,75,131,49,279,64,112);
 }else{
  const lines=(w.dust?.trim()||w.title).split('\n'),kind=settings[3],offset=kind==='float'||kind==='rain';
  c.translate(330,330);if(kind==='skyline'||kind==='spin')c.rotate(-.12);
  c.textAlign='center';
  c.font=kind==='rain'?'500 250px Cormorant,Han':kind==='ink'||kind==='scent'?'400 250px Song,Han':'700 250px Heavy,Han';
  const ratio=min((offset?530:609)/max(1,...lines.map(l=>c.measureText(l).width)),620/(lines.length*267));
  c.scale(ratio,ratio);
  lines.forEach((l,j)=>{
   const m=c.measureText(l),cy=267*(j-(lines.length-1)/2);
   c.fillText(l,offset?(j?43:-43)/ratio:0,cy+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  });
 }
 amount=small.matches?5300:15600;
 dots=sampleMask(c,amount,660,660);seed=randomData(amount);
}
function makeTrail(){
 const c=trail.getContext('2d'),R=Math.random,gauss=()=>sqrt(-2*Math.log(R()+1e-10))*cos(tau*R());
 trail.width=orbit.width;trail.height=orbit.height;
 c.scale(trail.width/1184,trail.height/928);c.translate(592,464);
 const angle=settings[2],cc=cos(angle),ss=sin(angle);
 for(let i=0;i<(small.matches?7500:34800);i++){
  let x,y,tint,opacity;
  if(i%3===0){
   const f=R(),v=gauss()*(3+f*20);
   x=-980*f+290*f*f+v;y=96+142*f+sin(f*PI)*81+v+sin(f*9)*6;
   opacity=(.18+R()*.35)*(1-f*.89);tint=R()>.59;
  }else{
   const l=i%7,a=tau*R(),spread=gauss()*(2+R()**6*65),
   radius=[252,302,388,413,318,266,173][l]+spread,
   u=radius*cos(a),v=radius*(.46+.02*l)*sin(a)+spread*.55;
   x=cc*u-ss*v;y=ss*u+cc*v;tint=l%2;
   opacity=(.12+.44*R())*(.5+.5*cos(a*2+l*.6))*(1-.55*min(1,abs(spread)/60))*min(1,max(0,(x+310)/130));
  }
  c.fillStyle=settings[+tint];c.globalAlpha=opacity*max(0,min(1,(x+584)/168));
  let s=.48+R()**3*1.18;c.fillRect(x,y,s,s);
 }
}
function locate(){
 if(!current)return;
 const host=small.matches?card.querySelector('h2'):document.querySelector('aside');
 host.append(orbit);
 const box=orbit.getBoundingClientRect(),d=min(2,devicePixelRatio,2100/box.width);
 orbit.width=Math.round(box.width*d);orbit.height=Math.round(box.height*d);
 makeMask(current);makeTrail();drawMark()
}
function project(w,article){
 current=w;card=article;age=0;near=0;point=[1e4,1e4];
 settings=motifs[w.slug]||['#282820','#b27a32',-.55,'ink'];
 if(ready){locate();wake()}
}
function drawMark(){
 if(!dots||!orbit.width){ink.clearRect(0,0,orbit.width,orbit.height);return}
 const c=ink,k=orbit.width/1184,m=orbit.height/928,kind=settings[3],t=reduced?0:clock;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,orbit.width,orbit.height);
 c.setTransform(k,0,0,m,592*k,464*m);
 const bob=sin(t*1.39)*5;
 c.save();c.translate(0,bob);c.rotate(.036*sin(t*.82));
 c.globalAlpha=reduced?1:min(1,.2+age*.89);
 c.drawImage(trail,-592,-464,1184,928);c.restore();
 const a=settings[2],cc=cos(a),ss=sin(a);
 for(let i=0;i<460;i++){
  const q=i*3.883+t*(.29+seed[i]*.18),r=190+seed[i+500]*204;
  const x=r*cos(q),y=r*.49*sin(q);
  c.fillStyle=settings[i%2];c.globalAlpha=(.28+.26*sin(q*3))*min(1,max(0,(x*cc-y*ss+270)/120));
  c.fillRect(x*cc-y*ss,y*cc+x*ss+bob,1.55,1.55)
 }
 const size=small.matches?350:246,s=(small.matches?2.8:1.52)*(kind==='ink'||kind==='scent'?.86:1);
 for(let i=0;i<amount;i++){
  const u=seed[i*4],v=seed[i*4+1],z=seed[i*4+2],p=seed[i*4+3],ph=u*tau;
  let x=dots[i*2]*size,y=dots[i*2+1]*size;
  const d=reduced?0:max(0,1-age*.64+z*.28)**3,
  pulse=sin(t*1.58+ph+y*.024),air=1+p**8*(13+9*pulse)+near*p*p*15;
  let turn=.025*sin(t*1.2);
  switch(kind){
   case 'seal':turn+=.1*sin(t*.8)+d*1.55;break;
   case 'stack':y+=3.2*sin(t*2+floor(x/36))+d*(x>0?-190:190);break;
   case 'scent':x+=3*sin(t*1.45+y*.025);y-=d*165;break;
   case 'wave':y+=5*sin(x*.031+t*1.55);break;
   case 'float':x+=sin(t*1.25)*(y>0?-6:6);break;
   case 'rain':y+=p**8*((t*48+u*122)%82-31);break;
   case 'spin':turn+=.085*sin(t*1.42)+d*1.2;break;
   case 'fall':y+=d*(230+sin(.1*x)*95);break;
   case 'wings':x*=.93+.09*sin(t*2+abs(x)*.007);break;
   case 'burst':x*=1+d*2;y*=1+d*2;break;
   case 'pixel':x+=floor(sin(floor(y/13)+t*1.42)*2)*1.1;break;
   case 'skyline':y+=d*floor(x/30)*70;break;
   case 'ink':y+=sin(t*1.2+x*.035)*2.5;break;
  }
  let dx=cos(turn)*x-sin(turn)*y+cos(ph+t*.64)*air,dy=sin(turn)*x+cos(turn)*y+sin(ph+t*.76)*air+bob;
  if(d){dx+=d*(cos(ph)*153-265*v);dy+=d*(sin(ph)*125+105*v)}
  if(near>.01){
   let xx=dx-point[0],yy=dy-point[1],repel=near*exp(-(xx*xx+yy*yy)/1700)*1.75;
   dx+=xx*repel;dy+=yy*repel;
  }
  const gold=kind==='seal'?(floor((Math.atan2(y,x)+PI)*4/PI)%3===0):kind==='stack'?y>41:sin(.022*x+.019*y+t*.32)> .64;
  c.fillStyle=kind==='stack'&&y>41&&!current.dust&&!current.symbol?
   (x < -18?'#009dd5':x>18?'#00a592':'#e35136'):settings[+(v<(gold?.91:.09))];
  c.globalAlpha=(.44+.36*z+.16*pulse)*(1-p**5*.57)*max(.12,1-d);
  const width=s*(.61+.83*v);c.fillRect(dx,dy,width,width);
 }
 c.globalAlpha=1
}
function showField(){
 const exhibit=document.querySelector('#exhibit');
 if(!exhibit)return true;
 const b=exhibit.getBoundingClientRect();
 return b.top>0||b.bottom<V;
}
function wake(){
 if(!raf&&ready&&!reduced&&!document.hidden)raf=requestAnimationFrame(tick)
}
function tick(now){
 raf=0;
 if(reduced||document.hidden){prev=0;return}
 if(prev&&now-prev<(topVisible||artVisible?16:46)){wake();return}
 const dt=prev?min(.22,(now-prev)/1000):0;prev=now;clock+=dt;
 heat+=((hover?1:0)-heat)*.17;
 if(skyNav)transfer=skyNav.frame(now);
 if(topVisible||!artVisible||showField()||transfer.mix)drawSky();
 if(artVisible&&current){
  // Start when the mark itself enters the viewport, not at the distant section edge.
  const rect=orbit.getBoundingClientRect();
  if(rect.top+rect.height*.41>innerHeight||rect.bottom-rect.height*.41<0){wake();return}
  age+=dt;
  near+=((hypot(...point)<150?1:0)-near)*.145;
  drawMark()
 }
 wake()
}
function motion(){
 if(!heading)return;
 transfer={mix:0,burst:0,from:[0,0]};
 heat=near=0;prev=0;replaying=false;programStart=clock-4;clearTimeout(deadline);openedAt=collapseAt=performance.now()-4500;drawSky();drawMark();wake()
}
function start(){
 heading=document.querySelector('.landing h1,.worksIntro h1');if(!heading)return;
 solar=!skyNav&&(new URLSearchParams(location.search).get('intro')|| (home?p.homeIntro||'planets':p.worksIntro))==='planets';
 sky.className='stars-heading';app.prepend(sky);
 if(solar){sun.className='corona';sun.setAttribute('aria-hidden','true');sky.after(sun)}
 try{initGL()}catch{gl=null}
 sky.addEventListener('webglcontextlost',ev=>{ev.preventDefault();app.classList.remove('dust-ready')});
 sky.addEventListener('webglcontextrestored',()=>{glyph=env=null;Object.keys(loc).forEach(k=>delete loc[k]);initGL();measure()});
 const watcher=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.target===heading.closest('section'))topVisible=entry.isIntersecting;
   else artVisible=entry.isIntersecting
  }
  wake()
 });
 const exhibit=document.querySelector('#exhibit');
 if(exhibit)watcher.observe(exhibit);
 heading.addEventListener('click',()=>{if(!reduced&&!skyNav?.busy()&&!window.getSelection().toString()&&!app.classList.contains("forming")){
   if(solar){
    if(collapseAt===null||performance.now()-collapseAt<typeMs+70)return;
    delete app.dataset.trigger;armMap(performance.now(),true);
   }else{replaying=true;programStart=clock}
   hover=false;heat=0;wake();
  }});
 if(solar){
  const signal=ev=>{
   if(ev.type==='keydown'&&(ev.repeat||['Shift','Alt','Meta','Control'].includes(ev.key)))return;
   collapse(ev.type)
  };
  for(const type of ['pointerdown','pointermove','touchstart','wheel','scroll','keydown','click']){
   addEventListener(type,signal,{capture:true,passive:true});
  }
 }
 addEventListener('pointermove',ev=>{
  if(reduced)return;
  if(topVisible&&(!solar||(collapseAt!==null&&performance.now()-collapseAt>=typeMs))){
   let b=app.getBoundingClientRect();hover=ev.clientY<b.top+H;
   mouse=[(ev.clientX-b.left-W*.5)/H,(ev.clientY-b.top)/H-.452];
  }
  if(artVisible&&current){
   const b=orbit.getBoundingClientRect();point=[((ev.clientX-b.left)/b.width-.5)*1184,((ev.clientY-b.top)/b.height-.5)*928]
  }
 },{passive:true});
 addEventListener('scroll',()=>{if(ready&&!reduced)wake()},{passive:true});
 document.addEventListener('pointerleave',()=>{hover=false;point=[1e4,1e4]});
 document.addEventListener('visibilitychange',()=>{prev=0;wake()});
 let pending;
 addEventListener('resize',()=>{clearTimeout(pending);pending=setTimeout(()=>{if(ready){measure();locate()}},120)});
 if(exhibit)document.fonts.load('400 80px Song').catch(()=>{});
 document.fonts.ready.then(()=>requestAnimationFrame(()=>{
  ready=true;measure();watcher.observe(heading.closest('section'));locate();wake()
 }));
}
return {start,project,motion,redraw(){if(ready){transfer=skyNav.frame(performance.now());drawSky()}},remeasure(){if(ready){programStart=clock-4;replaying=false;if(reduced&&skyNav)transfer=skyNav.frame(performance.now());measure();wake()}}};
})();
