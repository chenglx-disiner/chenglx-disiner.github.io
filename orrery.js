'use strict';
// Celestial data from Fang Shi Si's solar_system_os_three_device_adaptive_v7.html.
const makeOrrery=(()=>{
const CONFIG={BASE:.65,MAX:260,DAMP_SCALE:.095,DAMP_ROT:.11,PLANETS:[
{name:'Sun',type:'Star',r:4.25,orbit:0,year:0,day:25.4,tilt:7.25,count:38000,c1:0xead7b6,c2:0xb88f61,glow:0xd3aa74},
{name:'Mercury',type:'Rocky',r:.31,orbit:8,year:88,day:58.6,tilt:.03,count:2200,c1:0x97938d,c2:0x67635e},
{name:'Venus',type:'Terrestrial',r:.7,orbit:12,year:224.7,day:-243,tilt:177.4,count:4400,c1:0xc6b79d,c2:0x8e806c,glow:0xbca27d},
{name:'Earth',type:'Ocean World',r:.82,orbit:16,year:365.25,day:.997,tilt:23.44,count:12500,c1:0x6686a6,c2:0x35516f,glow:0x567da1},
{name:'Mars',type:'Desert World',r:.52,orbit:21,year:687,day:1.026,tilt:25.2,count:4700,c1:0xa46c58,c2:0x724436,glow:0x8e5a48},
{name:'Jupiter',type:'Gas Giant',r:2.2,orbit:33,year:4332.6,day:.414,tilt:3.13,count:17000,c1:0xb6a590,c2:0x806f62,glow:0x9e8976,ring:{inner:2.55,outer:3.15,count:1700,opacity:.08,color:0x776e65}},
{name:'Saturn',type:'Ringed Giant',r:1.82,orbit:45,year:10759,day:.444,tilt:26.73,count:13500,c1:0xbeb39e,c2:0x887e6c,ring:{inner:2.45,outer:4.55,count:12000,opacity:.65,color:0x9b9183,gap:[3.32,3.62]},glow:0x9f927e},
{name:'Uranus',type:'Ice Giant',r:1.22,orbit:56,year:30687,day:-.718,tilt:97.77,count:7800,c1:0x99babb,c2:0x607d80,glow:0x7fa4a7,ring:{inner:1.55,outer:2.25,count:2600,opacity:.18,color:0x718487,narrow:true}},
{name:'Neptune',type:'Ice Giant',r:1.12,orbit:65,year:60190,day:.671,tilt:28.32,count:7800,c1:0x617da5,c2:0x344d73,glow:0x4d6d99,ring:{inner:1.45,outer:1.9,count:1900,opacity:.12,color:0x60748a,arcs:true}},
{name:'Ceres',type:'Dwarf Planet',r:.19,orbit:26.3,year:1682,day:.378,tilt:4,count:1350,c1:0xa6a39c,c2:0x5e5b56,glow:0x85827c},
{name:'Pluto',type:'Dwarf Planet',r:.24,orbit:78,year:90560,day:-6.39,tilt:119.6,count:1800,c1:0xb09a87,c2:0x665247,glow:0x8c7464},
{name:'Haumea',type:'Dwarf Planet',r:.22,orbit:88,year:103774,day:.163,tilt:28,count:1500,c1:0xc5c1b7,c2:0x73716c,shape:[1.5,.72,.72]},
{name:'Makemake',type:'Dwarf Planet',r:.21,orbit:96,year:112897,day:.95,tilt:29,count:1450,c1:0xa97966,c2:0x63473e},
{name:'Eris',type:'Dwarf Planet',r:.23,orbit:108,year:203830,day:1.08,tilt:44,count:1600,c1:0xd0d0c8,c2:0x777b7c,glow:0x9da4a7}]};
const COMETS=[
 {name:'1P/Halley',a:36,e:.78,inc:162.3,node:58,period:75.3,phase:.16,color:0x9fc1d5},
 {name:'2P/Encke',a:20,e:.68,inc:11.8,node:334,period:3.30,phase:.58,color:0xb6c5c7},
 {name:'C/1995 O1 Hale–Bopp',a:68,e:.88,inc:89.4,node:283,period:2533,phase:.72,color:0xd0c3a8},
 {name:'67P/Churyumov–Gerasimenko',a:27,e:.64,inc:7.0,node:50,period:6.45,phase:.36,color:0x9eaaa9}
];
const MOONS=[
 {name:'Moon',parent:3,r:.22,d:1.75,period:27.3,tilt:5.1,c1:0xb8b5ad,c2:0x77746f,count:1100},
 {name:'Phobos',parent:4,r:.085,d:.86,period:.32,tilt:1.1,c1:0x9a7d6c,c2:0x5e493f,count:360},
 {name:'Deimos',parent:4,r:.065,d:1.18,period:1.26,tilt:1.8,c1:0x9d8878,c2:0x67574d,count:280},
 {name:'Io',parent:5,r:.17,d:3.15,period:1.77,tilt:.1,c1:0xd0b46e,c2:0x8c7043,count:720},
 {name:'Europa',parent:5,r:.15,d:3.85,period:3.55,tilt:.5,c1:0xc9c4b0,c2:0x79766d,count:680},
 {name:'Ganymede',parent:5,r:.21,d:4.65,period:7.15,tilt:.2,c1:0x958b7d,c2:0x56504a,count:900},
 {name:'Callisto',parent:5,r:.20,d:5.55,period:16.7,tilt:.3,c1:0x766b62,c2:0x3f3a36,count:850},
 {name:'Mimas',parent:6,r:.075,d:2.65,period:.94,tilt:1.5,c1:0xbcb9b0,c2:0x77756f,count:300},
 {name:'Enceladus',parent:6,r:.095,d:3.05,period:1.37,tilt:.1,c1:0xd9d9d2,c2:0x8c9294,count:420,glow:true},
 {name:'Rhea',parent:6,r:.13,d:3.55,period:4.52,tilt:.3,c1:0xb1ada5,c2:0x6d6963,count:520},
 {name:'Titan',parent:6,r:.20,d:4.35,period:15.95,tilt:.3,c1:0xc3a16e,c2:0x775d3d,count:850,glow:true},
 {name:'Iapetus',parent:6,r:.11,d:5.25,period:79.3,tilt:8.3,c1:0xa7a29a,c2:0x403d39,count:440},
 {name:'Ariel',parent:7,r:.105,d:2.15,period:2.52,tilt:.3,c1:0xb9c7c6,c2:0x667978,count:430},
 {name:'Titania',parent:7,r:.14,d:2.85,period:8.71,tilt:.2,c1:0xa8b6b5,c2:0x5d6c6c,count:560},
 {name:'Oberon',parent:7,r:.135,d:3.55,period:13.46,tilt:.1,c1:0x929b99,c2:0x505756,count:540},
 {name:'Triton',parent:8,r:.16,d:2.55,period:-5.88,tilt:157,c1:0xa7b7bd,c2:0x596d78,count:680,glow:true},
 {name:'Charon',parent:10,r:.13,d:.78,period:6.39,tilt:.1,c1:0xaaa49c,c2:0x5b5753,count:560,glow:true}
];
const {cos,sin,sqrt,PI,abs,min,max,random:R}=Math,T=2*PI,golden=PI*(3-sqrt(5));
const phases=[0,-.8,2.16,3.63,1.02,.37,2.84,3.87,5.02,2.0,5.63,.19,2.49,3.28];
const aug=[1.17,1.64,1.4,1.65,1.48,1.32,1.27,1.28,1.26];
const bodies=CONFIG.PLANETS.map((p,i)=>({...p,r:p.r*(aug[i]||1),angle:phases[i],speed:p.year?1.6/sqrt(p.year):0}));
const rgb=n=>[(n>>16)/255,(n>>8&255)/255,(n&255)/255];
// Homepage only. The last two columns control native colour and surface light.
const portraitTones=[
 [1.13,1.037,.84,.09,.68],  // solar ivory
 [1,.985,.957,.11,1],          // Mercury
 [1.08,1.007,.89,.12,.92],     // Venus
 [.77,.937,1.115,.23,1.18],     // Earth
 [1.15,.969,.863,.24,1.06],    // Mars
 [1.058,1.014,.952,.33,.83],   // Jupiter
 [1.07,1.035,.951,.15,.87],    // Saturn
 [.83,.997,1.058,.14,1.00],    // Uranus
 [.81,.936,1.156,.17,1.26]     // Neptune
];
const deg=PI/180;
function comet(c,E){
 const x=c.a*(cos(E)-c.e),z=c.a*sqrt(1-c.e*c.e)*sin(E),q=c.inc*deg,n=c.node*deg;
 return [x*cos(n)+z*cos(q)*sin(n),-z*sin(q),z*cos(q)*cos(n)-x*sin(n)];
}
return function makeMap(count,mid,W,H,el,route,pigment){
 const xyz=new Float32Array(count*3),groups=[];
 const quiet=document.body.classList.contains('home');
 // Give each grain a permanent exposure. A muted point still returns to the title.
 const grain=new Float32Array(count);
 if(quiet){
  let seed=61837;
  for(let i=0;i<count;i++){
   const u=(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
   grain[i]=u<.24?.13:.84+.29*u;
  }
 }
 // Frame the near planets. The outer belts continue past the viewport.
 const unit=min(W/83,max(W/115,H*.0108),H*.016)/H;
 const density=min(3.55,max(.18,(unit*H/5)**1.52*(115000/count)));
 function group(weight,opts,gen){groups.push({weight,...opts,gen})}
 bodies.forEach((p,id)=>{
  const base=rgb(p.c1),rim=rgb(p.c2),tilt=p.tilt*deg,spin=.9/p.day;
  const samples=id===0?.8:.56;
  const detail=quiet&&W<670&&[0,5,6].includes(id)?1.37:1;
  group(p.count*samples*detail,{p,tilt,spin,surface:id>0,id,
   shade:id<9?Celestial.field([0,2,3,1,4,5,6,7,8][id]):null},(i,n)=>{
   const y=1-2*(i+.5)/n,rr=sqrt(1-y*y),a=i*golden,r=p.r*(1+(R()-.5)*.012);
   const x=rr*cos(a),z=rr*sin(a),sh=p.shape||[1,1,1];
   const mix=abs(y)*.8+R()*.12;
   let col=base.map((v,j)=>v+(rim[j]-v)*mix);
   if(id===3&&sin(8*x+3*z)+sin(11*y+5*x)+cos(10*z+y)>.53)col=[.42,.61,.46];
   if(id===5||id===6)col=col.map(v=>v*(.85+.15*sin(y*32+sin(5*x))));
   if(!id)col=[1,.74,.39];
   const sun=.09+.23*abs(z);
   const alpha=(id===0?sun:id>4?.137:.077)*density*(.78+.38*R());
   return [x*r*sh[0],y*r*sh[1],z*r*sh[2],col,alpha];
  });
  if(p.ring){
   const rg=p.ring,color=rgb(rg.color);
   group(rg.count*.51,{p,tilt,spin},()=>{
    let r=rg.inner+R()*(rg.outer-rg.inner);
    if(rg.gap&&r>rg.gap[0]&&r<rg.gap[1])r=rg.gap[1]+R()*(rg.outer-rg.gap[1]);
    const a=R()*T;
    r*=aug[id]||1;
    return [cos(a)*r,(R()-.5)*.018,sin(a)*r,color,rg.opacity*density*.74*(1-.57*(r/(aug[id]||1)-rg.inner)/(rg.outer-rg.inner))];
   })
  }
  if(p.orbit)group(600+p.orbit*10,{orbit:true},(i,n)=>{
   const a=T*i/n,r=p.orbit;
   return [r*cos(a),0,r*sin(a),[.91,.84,.73],(.18+.002*r)*min(1.75,138000/count)]
  });
 });
 MOONS.forEach((m,i)=>{
  const p=bodies[m.parent],color=rgb(m.c1);
  group(m.count*.16,{p,moon:m,phase:i*golden},(j,n)=>{
   const y=1-2*(j+.5)/n,r=m.r*sqrt(1-y*y);
   return [cos(j*golden)*r,m.r*y,sin(j*golden)*r,color,.14*density]
  })
 });
 function belt(n,r1,r2,h,color,alpha,speed,arc=0){
  const col=rgb(color);
  group(n,{speed},i=>{
   const a=arc?(i%2?1:-1)*PI/3+(R()-.5)*arc:R()*T,r=r1+R()*(r2-r1);
   return [r*cos(a),(R()-.5)*h,r*sin(a),col,alpha*(.45+R())*min(1.5,110000/count)]
  })
 }
 belt(16000,24,29,.72,0xe0ccb5,.50,.158);
 belt(26000,68,88,1.4,0x8da7c1,.40,.031);
 belt(4200,30.75,35.25,1.6,0xe6ceb9,.48,.025,.48);
 belt(2200,36,61,2.5,0x8895a5,.12,.003);
 belt(5200,72,135,10,0x708599,.185,.001);
 belt(2800,5,82,3.5,0xb08b63,.075,-.012);
 COMETS.forEach((c,i)=>{
  const color=rgb(c.color);
  group(2100,{},(j,n)=>[...comet(c,j*T/n),color,.29]);
  group(330,{comet:c},(j,n)=>{
   const f=(j/n)**2;
   return [f,(R()-.5)*(.12+f*.62),(R()-.5)*(.12+f*.62),color,.94-.49*f]
  })
 });
 group(2900,{aura:true},()=>{
  const r=4+R()**3*5,a=R()*T;
  return [r*cos(a),r*sin(a),0,[1,.73,.41],.094*(9-r)/5]
 });
 // Coronal plasma remains part of the dust that falls into the title.
 group(6400,{speed:.052,limb:true},i=>{
  const u=R(),a=R()*T,r=bodies[0].r*(1+u**2*(.19+.18*cos(9*a)));
  return [cos(a)*r,sin(a)*r,(R()-.5)*2,[1,.53,.21],.52*(1-u*.8)]
 });
 const total=groups.reduce((n,g)=>n+g.weight,0);
 let index=0,acc=0;
 for(const g of groups){
  g.start=index;acc+=g.weight;g.end=Math.round(acc*count/total);
  for(;index<g.end;index++){
   const [x,y,z,col,opacity]=g.gen(index-g.start,g.end-g.start);
   const k=index*4,j=index*3;
   xyz[j]=x;xyz[j+1]=y;xyz[j+2]=z;
   pigment.set(col,k);pigment[k+3]=opacity;
   if(quiet&&!g.shade){
    if(g.limb||g.aura){
     pigment[k]=1; pigment[k+1]=.903; pigment[k+2]=.73;
     pigment[k+3]*=.60*grain[index]
    }else if(g.moon){
     pigment[k]=.81; pigment[k+1]=.832; pigment[k+2]=.86;
     pigment[k+3]*=.92
    }else if(g.p){
     pigment[k+3]*=1.045*grain[index]
    }else if(g.orbit){
     pigment[k+3]*=1.24
    }else if(g.speed){
     pigment[k+3]*=.98*grain[index]
    }
   }
   // Small residual cloud round the focus instead of a single overexposed point.
   const a=T*R(),r=(.004+.085*R()**2)*min(1,W/H);
   route[k+2]=r*cos(a);route[k+3]=mid+r*sin(a)*.44;
  }
 }
 const initialAlpha=Float32Array.from({length:count},(_,i)=>pigment[i*4+3]);
 const tilt=.61,cp=cos(tilt),sp=sin(tilt);
 function project(time){
  const yaw=.063*time;
  for(const g of groups){
   // Keep Saturn's ring inside portrait frames and the ice giant clear of the caption.
   const portrait=max(0,min(1,(1.35-W/H)/.48));
   const offset=g.p===bodies[6]? .90*portrait : g.p===bodies[7]? .32-.35*portrait : 0;
   const theta=yaw+offset+(g.p?g.p.angle+g.p.speed*time:(g.speed||0)*time);
   const ct=cos(theta),st=sin(theta),ax=(g.spin||0)*time,ca=cos(ax),sa=sin(ax),l=g.tilt||0,cl=cos(l),sl=sin(l);
   let X=g.p?g.p.orbit:0,Y=0,Z=0,tail=0;
   if(g.moon){
    const m=g.moon,ma=g.phase+time*.9/sqrt(m.period);
    const distance=m.d*(aug[m.parent]||1);X+=distance*cos(ma);Y=distance*sin(ma)*sin(m.tilt*deg);Z=distance*sin(ma)*cos(m.tilt*deg)
   }
   if(g.comet){
    const c=g.comet,M=c.phase*T+.18*time/sqrt(max(.7,c.period));let E=M;
    for(let j=0;j<6;j++)E-=(E-c.e*sin(E)-M)/(1-c.e*cos(E));
    [X,Y,Z]=comet(c,E);
    const dist=max(2.5,sqrt(X*X+Y*Y+Z*Z));tail=(.8+13.5*max(0,min(1,(c.a*(1+c.e)-dist)/(c.a*1.25))))/dist;
   }
   const center=unit/(1-cp*X*st/208),ox=X*ct*center,oy=sp*X*st*center;
   const tone=quiet&&g.shade?portraitTones[g.id]:null;
   const radius=g.shade?center*g.p.r:1;
   const gain=min(3.5,PI*(radius*H/max(.77,min(1.45,H/880)))**2/(g.end-g.start)*1.75);
   const compactLight=1-.29*min(1,max(0,(880-W)/460));
   const rotation=g.id===0?time*.038:g.id===3?.03*sin(time*.45):g.id===6?.26:.087;
   const ca2=cos(rotation),sa2=sin(rotation);
   for(let i=g.start;i<g.end;i++){
    const k=i*4,j=i*3,x=xyz[j],y=xyz[j+1],z=xyz[j+2],rx=x*ca-z*sa;
    const lx=tail?X*(1+tail*x):X+rx*cl-y*sl,ly=Y*(1+tail*x)+y*cl+rx*sl,lz=Z*(1+tail*x)+x*sa+z*ca;
    const wx=lx*ct-lz*st,wz=lx*st+lz*ct;
    const depth=unit/(1-(cp*wz+sp*ly)/208);
    if(g.limb){
     const a=.041*time;
     route[k]=(x*cos(a)-y*sin(a))*unit;
     route[k+1]=mid+(x*sin(a)+y*cos(a))*unit;
     continue
    }
    if(g.shade){
     // Project each orbiting point onto the lit disc. Retain the same particle for the fall.
     const dx=(wx*depth-ox)/radius,dy=((sp*wz-cp*ly)*depth-oy)/radius;
     const left=ct<0&&g.id!==0,edge=sqrt(max(0,1-dx*dx-dy*dy));
     const s=1/max(1,sqrt(dx*dx+dy*dy)*1.012);
     g.shade(pigment,k,s*(dx*ca2-dy*sa2)*(left?-1:1),s*(dy*ca2+dx*sa2));
     pigment[k+3]=gain*(.074+1.75*edge)*(g.id===0?1.28:g.id===5||g.id===6?.82:1.1);
     if(tone){
      // Preserve projected bands, cloud breaks and limb shading in the cooler palette.
      const y=.23*pigment[k]+.64*pigment[k+1]+.13*pigment[k+2];
      const value=g.id===0?.285+.86*y:.045+.97*y;
      const s=tone[3],base=value*(1-s);
      pigment[k]=min(1,base*tone[0]+s*pigment[k]);
      pigment[k+1]=min(1,base*tone[1]+s*pigment[k+1]);
      pigment[k+2]=min(1,base*tone[2]+s*pigment[k+2]);
      // Fine reflected rim, especially on the night side and ringed planets.
      const limb=max(0,1-edge*2.55)**2;
      const rim=limb*(g.id===0?.26:.52);
      pigment[k]+=rim*(.98-pigment[k]);
      pigment[k+1]+=rim*(.96-pigment[k+1]);
      pigment[k+2]+=rim*((g.id===0?.81:.93)-pigment[k+2]);
      pigment[k+3]*=tone[4]*grain[i]*compactLight;
      pigment[k+3]+=gain*(g.id===0?.25:.29)*limb*compactLight;
     }
    }else if(g.surface){
     // The Sun is always on the negative radial axis in the planet frame.
     const light=max(0,(X-lx)/g.p.r);
     const front=cp*((lx-X)*st+lz*ct)+sp*ly;
     pigment[k+3]=initialAlpha[i]*(.47+1.15*light)*(front<0?.54:1.32);
    }
    route[k]=wx*depth;
    route[k+1]=mid+(sp*wz-cp*ly)*depth;
   }
  }
 }
 project(0);
 return {route,pigment,mid,project,radius:unit*H*bodies[0].r}
}
})();
