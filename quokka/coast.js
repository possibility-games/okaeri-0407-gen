(function(root){
'use strict';
const S=.055,meters=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const WATER=-.184, WADING_FLOOR=-.326;
const X=x=>(x-358)*S,Z=x=>(x-300)*S, TW=16.3,TH=10.65;
const bounds={left:-102,right:818,top:-160,bottom:760};
const places=[{key:'ridge',name:'北の尾根',x:353,y:-49},{key:'ferns',name:'西のシダ林道',x:9,y:357},{key:'east',name:'東の岩棚',x:796,y:227},{key:'inlet',name:'小さな入江',x:531,y:429}];
function region(x,y){
 if(x>744&&y>120&&y<322)return '東の岩棚';
 if(y<16&&x>218&&x<492)return '北の尾根';
 if(x<43&&y>200&&y<503)return '西のシダ林道';
 if(isBay(X(x),Z(y)))return '小さな入江';
 return '';
}
const bayMid=x=>.72*x+1.1+.20*Math.sin(x*.70);
const channelWidth=x=>2.45+.066*Math.max(0,x-9);
const isBay=(x,z)=>x>8.55&&z>5.7&&Math.abs(z-bayMid(x))<channelWidth(x)+.74;
function legacyGround(x,z){
 const r=Math.hypot(x/TW,z/TH);
 const west=2.24*Math.exp(-((x+8.2)**2/21+(z+4.4)**2/10));
 const rim=1.60*Math.exp(-((x-8.7)**2/19+(z+3.1)**2/13));
 const ridge=.66*Math.exp(-(((z+.48*x-1.1)/1.73)**2))*Math.exp(-(((x-2)/12)**2));
 const dips=.30*Math.sin(x*.48+z*.37)+.22*Math.cos(z*.74-x*.43)+.10*Math.sin(x*1.24-z*.87);
 const base=.48+west+rim+ridge+dips;
 const border=Math.max(Math.abs(x)/25.30,Math.abs(z)/25.30);
 const highland=smooth(.78,1.08,border)*(.32+.18*Math.cos(x*.56+z*.43)+.14*Math.cos(z*.86));
 const d=Math.abs(z-bayMid(x)),w=channelWidth(x);
 const ridgeRise=smooth(11.9,19.1,-z)*(1-smooth(1.6,9.2,Math.abs(x+.48+.89*Math.sin((z+14)*.49))))*2.63;
 const fernBasin=smooth(14.9,21.2,-x)*(1-smooth(2.4,7.2,Math.abs(z-3.2)))*.39;
 const eastShelf=smooth(19.7,24.3,x)*(1-smooth(1.6,5.18,Math.abs(z+4.02)))*1.85;
 const channel=smooth(8.55,11.88,x)*(1-smooth(w*.55,w+.66,d));
 const sandbar=.105*smooth(10.1,11.8,x)*(1-smooth(13.15,15.5,x));
 return Math.max(.04,base+highland+ridgeRise-fernBasin+eastShelf)*(1-channel)-(.38-sandbar)*channel;
}
const ground=(x,z)=>globalThis.QuokkaOutskirts?.extraGround(x,z,legacyGround(x,z))??legacyGround(x,z);
const height=(x,y)=>ground(X(x),Z(y)),
 depth=(x,y)=>Math.max(0,WATER-height(x,y)),
 inside=(x,y,wade=false)=>x>=bounds.left&&x<=bounds.right&&y>=bounds.top&&y<=bounds.bottom&&height(x,y)>(wade?WADING_FLOOR:-.14);
const waterDrag=(x,y)=>1-.37*smooth(0,WATER-WADING_FLOOR,depth(x,y));
const limit=45,home={x:269,y:433,r:31};
const bushes=[{x:239,y:224,r:23},{x:436,y:388,r:22},{x:190,y:366,r:22},{x:503,y:384,r:23},{x:509,y:200,r:24},{x:375,y:295,r:25},{x:293,y:278,r:18},{x:459,y:265,r:19}];
const obstacles=[
 {x:218,y:278,r:15,h:1.26,kind:'rock'},{x:452,y:334,r:18,h:1.61,kind:'rock'},
 {x:566,y:279,r:15,h:1.68,kind:'rock'},{x:407,y:418,r:13,h:.96,kind:'rock'},
 {x:608,y:479,r:8,h:.92,kind:'rock'},
 {x:580,y:324,r:13,h:1.17,kind:'rock'},{x:340,y:198,r:14,h:.82,kind:'rock'},
 {x:191,y:247,r:8,h:2.65,kind:'tree'},{x:204,y:231,r:6,h:3.4,kind:'tree'},
 {x:186,y:220,r:6,h:2.9,kind:'tree'},{x:245,y:205,r:7,h:2.8,kind:'tree'},
 {x:271,y:218,r:6,h:3.4,kind:'tree'},{x:243,y:252,r:6,h:2.6,kind:'tree'},
 {x:173,y:294,r:7,h:3.12,kind:'tree'},{x:216,y:315,r:7,h:2.98,kind:'tree'}
];
const trails=[
 [[269,433],[160,322],[153,276],[171,268]],
 [[269,433],[361,450],[459,424],[453,454]],
 [[269,433],[334,381],[408,368],[538,360],[533,223]],
 [[269,433],[269,376],[529,376]],[[459,424],[535,432],[553,443]],
 [[272,118],[298,44],[326,12],[348,-20],[353,-49],[393,-75]],
 [[157,394],[95,376],[59,363],[9,357],[-25,355]],
 [[557,234],[621,258],[679,256],[733,237],[768,219],[796,227],[804,259]],


];
const passage=(x,y)=>trails.some(path=>path.slice(1).some(([xx,yy],i)=>{
 const [a,b]=path[i],u=xx-a,v=yy-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v),0,1);
 return Math.hypot(x-a-u*t,y-b-v*t)<15;
}));
const footpath=(x,z)=>passage(x/S+358,z/S+300)||
 (Math.max(Math.abs(x),Math.abs(z))<24.85&&!isBay(x,z)&&Math.abs(Math.max(Math.abs(x+.5),Math.abs(z-.05))-23.01)<.51);
// Edge groves are visible on both sides of the existing walkable trails.
for(const [x,y,h] of [[235,397,3.6],[215,420,3.4],[292,454,4.1],[315,452,4.4],[304,413,3.85],[293,355,4.15],[344,411,3.76],[374,444,3.45],[409,382,3.9],[458,408,4],[485,457,4.3],[543,414,3.55],[556,363,4],[396,302,4.6],[362,283,3.7],[309,318,3.6],[280,295,4.2],[245,348,4.75],[142,291,3.82],[179,325,4.2],[176,224,4.6],[468,240,4.1],[459,202,3.8],[507,248,3.6],[557,234,4.7],[383,210,4.6],[392,244,4.05],[298,207,3.55],[314,178,4.72],[506,322,3.8]]){
 if(!passage(x,y))obstacles.push({x,y,h,r:4.6,kind:'tree',grove:true});
}
for(const [x,y,h,r] of [[75,244,4.1,5.2],[90,174,4.9,4.9],[91,354,5.3,6.4],[107,574,4.4,4.8],[176,573,5.2,5.9],[294,591,4.8,5.2],[398,576,4.6,4.8],[495,579,4.8,4.8],[589,571,5.1,4.8],[102,37,4.1,4.8],[203,32,4.7,5.6],[309,23,4.2,5.3],[435,22,5.6,5],[537,34,4.4,5.3],[627,99,5.2,6],[643,193,4.9,6],[636,293,5,5],[633,545,4.3,4.9]]){
 if(!isBay(X(x),Z(y)))obstacles.push({x,y,h,r,kind:'tree',grove:true});
}
for(const [x,y,h,r] of [[299,-45,4.43,5.4],[409,-52,4.88,5.7],[262,-19,4.56,5.8],[465,-10,5.31,5.1],[477,-69,4.0,5.8],[47,300,4.9,6.0],[-10,290,4.1,5.7],[-22,402,4.4,5.4],[14,414,4.6,5.6],[82,426,5.1,5.7],[724,318,4.9,4.7],[696,150,5.32,5.6],[259,664,4.6,4.9],[111,660,5.15,5.2]]){
 if(!passage(x,y)&&!isBay(X(x),Z(y)))obstacles.push({x,y,h,r,kind:'tree',grove:true});
}
for(const [x,y,h,r] of [[769,186,4.5,5.1],[792,174,5.8,5.2],[801,309,4.6,5.1],[773,289,4.2,4.9],[703,226,4.6,5.3],[747,270,4.8,5.6],[802,60,4.2,5.4],[697,-109,4.7,5.7],[-81,528,4.5,5.3],[402,742,4.1,5.4]]){
 if(!passage(x,y)&&!isBay(X(x),Z(y)))obstacles.push({x,y,h,r,kind:'tree',grove:true});
}
const goals=[[171,268],[533,223],[459,424]],kinds=['leaf','red','sprout'];
const inletFruit={x:599,y:506,kind:'tide',name:'潮風の実',food:.32,energy:.19,opens:0,bonus:true};
const findInlet=(s,f)=>!f.bonus||f.revealed||depth(s.x,s.y)>.02&&s.lift<.22&&meters(s,f)<16;
const revealInlet=(s)=>{const f=s.foods.find(o=>o.bonus&&!o.done);if(f&&findInlet(s,f)){s.inletFound=true;f.revealed=true;}};
const mealEnd=(s,f)=>{s.meal=f.name||({leaf:'木の葉',sprout:'若芽',red:'岩場の赤い実'}[f.kind]);s.mealKind=f.kind;s.mealBonus=!!f.bonus;s.lastMealAt=s.t;if(f.bonus)s.inletEaten=true;};
const routes=[
 [{x:308,y:246},{x:365,y:236},{x:402,y:269},{x:330,y:291}],
 [{x:462,y:291},{x:508,y:281},{x:540,y:331},{x:481,y:355}],
 [{x:309,y:347},{x:350,y:366},{x:380,y:410},{x:322,y:403}]
];
const angles=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function make(kind=false){
 const hard=kind===true,challenge=kind==='zero',walk=kind==='walk'||challenge;
 return {hard,walk,challenge,x:home.x,y:home.y,t:0,lock:0,phase:'play',got:0,photos:0,exposure:0,carry:null,notice:null,hunger:1,h:height(home.x,home.y),lift:0,vy:0,mvx:0,mvy:0,eat:0,travel:0,foods:[...goals.map(([x,y],i)=>({x,y,done:false,kind:kinds[i]})),...(kind==='walk'?[{...inletFruit}]:[])],campers:routes.map((p,i)=>({...p[i===2?1:0],pts:p,index:(i===2?2:1),angle:[.43,1.46,-1.6][i],range:hard?117:99,half:hard?.56:.48,cool:.7+i*.3,charge:0,state:'patrol',wait:0,speed:0}))};
}
function safe(s){return !!s.lodge?.under||meters(s,home)<=home.r||(s.lift||0)<.62&&bushes.some(b=>meters(s,b)<=b.r);}
function occluded(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 if(len<1)return false;
 return obstacles.some(o=>{const t=clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/len,0,1);
  return t>.05&&t<.96&&Math.hypot(a.x+dx*t-o.x,a.y+dy*t-o.y)<o.r*.92;});
}
function sees(o,s){const a=Math.atan2(s.y-o.y,s.x-o.x),d=meters(o,s);return !safe(s)&&d<o.range&&Math.abs(angles(o.angle,a))<o.half&&!occluded(o,s);}
function collision(x,y,r=6,wade=false){return !inside(x,y,wade)||obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+r);}
function strollCollision(x,y,r=6,wade=true){
 const ext=globalThis.QuokkaOutskirts;if(!ext)return collision(x,y,r,wade);
 if(!ext.safeInside(X(x),Z(y))||height(x,y)<=(wade?WADING_FLOOR:-.14))return true;
 return obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+r);
}
let fixtureBlock=()=>false;
function setFixtureBlock(fn){fixtureBlock=fn;}
const visitorCollision=(x,y,r=4)=>collision(x,y,r)||fixtureBlock(x,y);
function slidePlayer(o,dx,dy,blocked){
 const length=Math.hypot(dx,dy);if(length<.0001)return 0;
 const n=Math.ceil(length/2.6),vx=dx/n,vy=dy/n;
 let moved=0;
 for(let j=0;j<n;j++){
  const ox=o.x,oy=o.y;
  if(!blocked(ox+vx,oy+vy)){o.x+=vx;o.y+=vy;moved+=Math.hypot(vx,vy);continue;}
  // Project toward the best clear tangent, not just the map's X/Y axes.
  let best=null,bestScore=.018;
  for(const d of [.45,-.45,.78,-.78,1.07,-1.07,1.30,-1.30,1.52,-1.52]){
   const c=Math.cos(d),sn=Math.sin(d),scale=.49+c*.50,
    x=(vx*c-vy*sn)*scale,y=(vx*sn+vy*c)*scale;
   if(blocked(ox+x,oy+y))continue;
   const score=(x*vx+y*vy)/(vx*vx+vy*vy)+(o.wallSide&&Math.sign(d)===o.wallSide?.19:0);
   if(score>bestScore){bestScore=score;best=[x,y,Math.sign(d)];}
  }
  if(best){o.x+=best[0];o.y+=best[1];o.wallSide=best[2];moved+=Math.hypot(best[0],best[1]);}
  // A state loaded or moved onto the inside of an obstacle must have an exit.
  else if(blocked(ox,oy)){
   const base=Math.atan2(vy,vx);outer:for(let r=1;r<=13;r++)for(const q of [0,.55,-.55,1.2,-1.2,1.9,-1.9,2.7,-2.7]){
    const x=ox+Math.cos(base+q)*r,y=oy+Math.sin(base+q)*r;
    if(!blocked(x,y)){o.x=x;o.y=y;break outer;}
   }
  }
 }
 return moved;
}
function move(o,dx,dy,r){
 if(!visitorCollision(o.x+dx,o.y+dy,r)){o.x+=dx;o.y+=dy;}
 else{if(!visitorCollision(o.x+dx,o.y,r))o.x+=dx;if(!visitorCollision(o.x,o.y+dy,r))o.y+=dy;}
}
function makeSpace(o,s,dt,blocked){
 // Villagers can see, pursue, and photograph, but are never solid to the quokka.
 // Nearby visitors also visibly step aside instead of standing across the trail.
 const d=meters(o,s);if(d>=22)return;
 const a=d<.01?(o.angle||0)+Math.PI/2:Math.atan2(o.y-s.y,o.x-s.x);
 const p=Math.min(22-d,46*dt);
 for(const k of [0,.55,-.55,1.10,-1.10]){
  const x=o.x+Math.cos(a+k)*p,y=o.y+Math.sin(a+k)*p;
  if(!blocked(x,y)&&Math.hypot(x-s.x,y-s.y)>d){o.x=x;o.y=y;break;}
 }
}
function tickTourist(o,s,dt){
 const d=meters(o,s),bearing=Math.atan2(s.y-o.y,s.x-o.x),visibility=!safe(s)&&!occluded(o,s),seen=sees(o,s);
 o.cool=Math.max(0,o.cool-dt);o.speed=0;
 if(o.cool>0&&o.state!=='patrol'){o.state='patrol';o.charge=0;o.wait=0;}
 if(o.state==='patrol'&&o.cool<=0&&seen){o.state='notice';o.wait=s.hard?.27:.42;o.charge=.19;}
 if(o.state==='notice'||o.state==='aim'||o.state==='follow'){
  if(!visibility||d>o.range*1.14){o.state='patrol';o.cool=.56;o.charge=0;return;}
  o.angle+=angles(o.angle,bearing)*(1-Math.exp(-dt*(o.state==='aim'?8:5)));
  if(o.state==='notice'){o.wait-=dt;if(o.wait<=0)o.state=d>47?'follow':'aim';}
  if(o.state==='follow'){
   if(d<43)o.state='aim';
   else{o.speed=s.hard?78:61;move(o,Math.cos(o.angle)*dt*o.speed,Math.sin(o.angle)*dt*o.speed,4);}
   o.charge=.26;
  }
  if(o.state==='aim'){
   if(d>63){o.state='follow';o.charge=.25;}
   else if(Math.abs(angles(o.angle,bearing))<.33)o.charge=Math.min(1,o.charge+dt/(s.hard?.72:1.04));
  }
  return;
 }
 const target=o.pts[o.index];
 if(meters(o,target)<7){o.index=(o.index+1)%o.pts.length;o.wait=.42;}
 if(o.wait>0){o.wait-=dt;return;}
 const a=Math.atan2(target.y-o.y,target.x-o.x);o.angle+=angles(o.angle,a)*(1-Math.exp(-dt*4));
 const old={x:o.x,y:o.y};o.speed=s.hard?38:27;move(o,Math.cos(a)*dt*o.speed,Math.sin(a)*dt*o.speed,4);
 if(meters(o,old)<.08){o.index=(o.index+1)%o.pts.length;o.wait=.22;}
}
function update(s,dx,dy,dt,jump=false,opts={}){
 if(s.phase!=='play')return;
 s.t+=dt;s.eat=Math.max(0,s.eat-dt);s.hunger=Math.max(0,1-s.t/(s.walk?150:limit))*.58+(3-s.got)/3*.42;
 if(!s.walk&&s.t>=limit){s.t=limit;s.phase='lose';return 'lose';}
 s.lock=Math.max(0,s.lock-dt);s.photoPose=Math.max(0,(s.photoPose||0)-dt);
 const prev={x:s.x,y:s.y};
 if(!opts.featureMove?.(s)){
 const input=Math.max(1,Math.hypot(dx,dy)),speed=s.carry?138:161,a=1-Math.exp(-(Math.abs(dx)+Math.abs(dy)>.04?8.9:11.2)*dt);
 s.mvx+=(dx/input*speed*waterDrag(s.x,s.y)-s.mvx)*a;s.mvy+=(dy/input*speed*waterDrag(s.x,s.y)-s.mvy)*a;
 if(jump&&s.lift<=0)s.vy=4.95;
 if(s.lift>0||s.vy){s.vy-=dt*13.1;s.lift+=s.vy*dt;if(s.lift<=0){s.lift=s.vy=0;}}
 const vx=s.mvx*dt,vy=s.mvy*dt,up=height(s.x+vx,s.y+vy)-height(s.x,s.y);
 slidePlayer(s,vx/(1+Math.max(0,up)*5),vy/(1+Math.max(0,up)*5),(x,y)=>(opts.expanded&&s.walk&&!s.challenge?strollCollision:collision)(x,y,6,true));
 }
 s.travel+=meters(s,prev)*S;s.h=height(s.x,s.y);
 for(const o of s.campers){tickTourist(o,s,dt);makeSpace(o,s,dt,(x,y)=>visitorCollision(x,y,4));}
 s.exposure=Math.max(0,...s.campers.map(o=>o.charge||0));
 const watcher=s.lock<=0&&!safe(s)&&s.campers.find(o=>o.state==='aim'&&o.charge>=.999&&!occluded(o,s));
 if(watcher){watcher.state='patrol';watcher.cool=3.4;watcher.charge=0;s.exposure=0;s.lock=1.03;s.photoPose=.28;s.photos++;s.notice=!!s.carry;if(s.carry){s.carry.x=s.x;s.carry.y=s.y;s.lastDrop=s.carry;s.carry=null;}
  if(s.challenge){s.photoAt={x:watcher.x,y:watcher.y};s.phase='caught';}else if(s.hard&&s.photos>=2)s.phase='caught';return 'photo';}
 revealInlet(s);
 if(s.carry&&meters(s,home)<=home.r){const f=s.carry;f.done=true;s.carry=null;mealEnd(s,f);if(!f.bonus)s.got++;s.eat=.75;if(s.got===3)s.phase='win';return 'deposit';}
 if(!s.carry){const f=s.foods.find(q=>!q.done&&findInlet(s,q)&&meters(s,q)<(q.bonus?16:22)&&(q!==s.lastDrop||s.lock<.61));if(f){s.carry=f;return 'pickup';}}
}
const api={S,inletFruit,revealInlet,findInlet,mealEnd,WATER,WADING_FLOOR,depth,waterDrag,TW,TH,bounds,isBay,footpath,places,region,X,Z,ground,height,home,bushes,obstacles,limit,make,safe,sees,inside,meters,update,occluded,collision,strollCollision,visitorCollision,setFixtureBlock,slidePlayer,makeSpace};if(typeof module!=='undefined')module.exports=api;else root.QuokkaStealth=api;
})(globalThis);
