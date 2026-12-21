(function(root){
'use strict';
const Base=typeof module!=='undefined'?require('./coast.js'):root.QuokkaStealth;
const {meters,home,height,occluded,bushes}=Base,limit=300;
const DAY=60,DUSK=140,NIGHT=210;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const burrow={x:526,y:386,x0:505,x1:548,y0:367,y1:405};
const under=(x,y)=>x>=burrow.x0&&x<=burrow.x1&&y>=burrow.y0&&y<=burrow.y1;
// Clearings sampled across the interior forest rather than under rocks, in water or at the den.
const clearings=[[171,268],[236,345],[159,330],[229,478],[305,510],[343,452],[375,436],[455,449],[459,424],[482,393],[461,365],[391,357],[354,326],[278,345],[306,297],[399,271],[440,271],[488,278],[533,223],[458,219],[345,242],[547,350],[566,390],[354,522],[285,532],[188,468],[219,380]];
const safeGroves=[[169,334],[157,394],[159,458],[186,485],[215,522],[262,535],[325,492],[340,479],[225,350],[220,338],[196,354],[300,536],[375,447],[342,345]];
const cameraTrail=[[434,260],[463,262],[481,278],[502,302],[504,328],[482,347],[464,355],[445,309],[412,303],[528,319],[535,293],[530,235],[453,241]];
const values=Object.freeze({leaf:1,sprout:1,red:2,dew:2,moon:3,tide:0});
function nextFood(s,f){
 const pool=f.kind==='red'?cameraTrail:safeGroves;
 const roll=s.foodRandom,near=(q,p,d)=>meters(q,p)<d;
 const safe=p=>!collision(p.x,p.y,9,false)&&!Base.visitorCollision(p.x,p.y,8)&&Base.depth(p.x,p.y)<.002&&!near(p,home,85)&&!near(p,f,20)&&!near(p,s,55)&&!s.foods.some(other=>other!==f&&!other.done&&near(p,other,38));
 let found=null;
 for(let i=0;i<56&&!found;i++){
  const [x,y]=pool[Math.floor(roll()*pool.length)%pool.length];
  const p={x:x+roll()*24-12,y:y+roll()*24-12};if(safe(p))found=p;
 }
 if(!found){const fallback=[...pool,...clearings],offset=Math.floor(roll()*pool.length);for(let n=0;n<fallback.length;n++){
  const [x,y]=fallback[(n+offset)%fallback.length],p={x,y};if(safe(p)){found=p;break;}
 }}
 if(found){Object.assign(f,found,{done:false,dropped:false,blockedUntil:0,refill:false});if(s.lastDrop===f)s.lastDrop=null;}
}
function rankedDay(random){
 const s=start();s.rankedDay=true;s.points=0;s.pointCounts=[0,0,0];s.lastValue=0;s.foodRandom=typeof random==='function'?random:Math.random;
 for(const f of s.foods){f.value=values[f.kind]||0;if(!f.bonus&&!f.secret&&!f.moon){f.renewable=true;nextFood(s,f);}}
 return s;
}
const rounds=[
 [{x:369,y:364},{x:348,y:379},{x:369,y:394},{x:394,y:382}],
 [{x:479,y:433},{x:485,y:409},{x:471,y:390},{x:468,y:423}]
];
const TIMES=[{name:'朝',start:0},{name:'昼',start:DAY},{name:'夕方',start:DUSK},{name:'夜',start:NIGHT}];
const foods=[
 {x:171,y:268,name:'木の葉',kind:'leaf',food:.25,energy:.06,opens:0},
 {x:459,y:424,name:'木漏れ日の若芽',kind:'sprout',food:.18,energy:.49,opens:0},
 {x:533,y:223,name:'岩場の赤い実',kind:'red',food:.40,energy:.15,opens:DAY},
 {x:526,y:385,name:'くぐり穴の夜露の実',kind:'dew',food:.42,energy:.45,opens:NIGHT,secret:true},
 Base.inletFruit,
 {x:438,y:385,name:"月明かりの実",kind:"moon",food:.36,energy:.32,opens:NIGHT,moon:true}
];
const personalities=[
 {name:'散歩客',hear:51,see:102,pace:23,pursuit:53,aim:1.12,check:2.25,start:0},
 {name:'写真好き',hear:72,see:118,pace:32,pursuit:76,aim:.88,check:3.6,start:0},
 {name:'鳥見の人',hear:65,see:94,pace:25,pursuit:61,aim:1.28,check:2.9,start:DAY}
];
const stadium=[
 [{x:286,y:381},{x:331,y:346},{x:390,y:362},{x:343,y:406}],
 [{x:450,y:264},{x:483,y:278},{x:520,y:321},{x:483,y:355},{x:425,y:303}],
 [{x:486,y:419},{x:551,y:424},{x:577,y:390},{x:556,y:363}]
];
function phase(t){return t<DAY?0:t<DUSK?1:t<NIGHT?2:3;}
function start(){const s=Base.make(false);return Object.assign(s,{day:true,walk:false,foods:foods.map(f=>({...f,done:false,dropped:false})),hunger:.62,stamina:1,clock:0,critter:{x:489,y:365,angle:0,state:'sleep',wait:0,speed:0},roaming:rounds.map((route,j)=>({...route[0],route,j,angle:angle(route[0],route[1]),state:'sleep',step:1,wait:0,speed:0})),quiet:false,sprinting:false,noise:0,evaded:0,secretFound:false,restReady:false,alert:'',meal:null,event:null,campers:personalities.map((p,j)=>({...p,range:p.see,half:.55,angle:angle(stadium[j][0],stadium[j][1]),...stadium[j][0],pts:stadium[j],index:1,state:'patrol',wait:.47,charge:0,speed:0,seen:null,active:p.start===0,avoid:0,cool:0}))});}
function hidden(s){return !!s.lodge?.under||under(s.x,s.y)||meters(s,home)<=home.r||(s.lift||0)<.62&&bushes.some(o=>meters(o,s)<=o.r);}
function available(s,f){return !f.done&&s.t>=(f.blockedUntil||0)&&(f.dropped||s.t>=f.opens);}
function info(s){return TIMES[phase(s.t)]}
function collision(x,y,r,low,wade=false){return Base.collision(x,y,r,wade)||!low&&under(x,y);}
function move(o,x,y,r,low){
 const block=(x,y)=>Base.visitorCollision(x,y,r)||(!low&&under(x,y));
 if(!block(o.x+x,o.y+y)){o.x+=x;o.y+=y;}
 else{if(!block(o.x+x,o.y))o.x+=x;if(!block(o.x,o.y+y))o.y+=y;}
}
function face(o,v,dt,rate){o.angle+=delta(o.angle,v)*(1-Math.exp(-dt*rate));}
function follow(o,target,speed,dt){
 const d=meters(o,target),a=angle(o,target);face(o,a,dt,7);const prev={x:o.x,y:o.y};
 move(o,Math.cos(a)*speed*dt,Math.sin(a)*speed*dt,4,false);o.speed=meters(o,prev)/Math.max(.004,dt);
 return d;
}
function beginSearch(o,s,time){if(o.state==='search')return;o.state='search';o.wait=time;o.charge=0;o.avoid=0;o.hadTarget=true;s.alert='見失った。立ち止まってやり過ごそう。';}
function tickVisitor(o,s,dt,crowd){
 o.speed=0;o.cool=Math.max(0,o.cool-dt);o.active=s.t>=o.start;
 if(!o.active)return;
 if(phase(s.t)===3&&o.name!=='写真好き'&&!['aim','pursue','search'].includes(o.state)){o.active=false;o.charge=0;return;}
 const d=meters(o,s), to=angle(o,s), cover=hidden(s), obstructed=occluded(o,s);
 const weather=phase(s.t)===3?.72:phase(s.t)===2?.89:1;
 const visible=!cover&&!obstructed&&d<o.see*weather&&Math.abs(delta(o.angle,to))<o.half;
 const hear=!cover&&!obstructed&&s.noise>.62&&d<o.hear*s.noise;
 const crowdHeard=crowd&&!cover&&!occluded(o,crowd)&&meters(o,crowd)<54&&d<o.see*.77;
 if(o.cool<=0&&o.state==='patrol'&&(visible||hear||crowdHeard)){
    o.seen={x:s.x,y:s.y};o.state='listen';o.wait=visible?.34:.68;o.charge=0;
    if(!s.alert)s.alert=visible?o.name+'がこっちを見た。':o.name+'が音の方を向いた。';
 }
 if(o.state==='listen'){
   face(o,angle(o,o.seen),dt,9);o.wait-=dt;
   if(o.wait<=0){
      if(visible){o.state='pursue';o.seen={x:s.x,y:s.y};o.avoid=0;}
      else beginSearch(o,s,o.check);
   }
   return;
 }
 if(o.state==='pursue'||o.state==='aim'){
   if(cover||obstructed||d>o.see*1.18){beginSearch(o,s,o.check);return;}
   o.seen={x:s.x,y:s.y};
   if(d>49){o.state='pursue';o.charge=.25;follow(o,s,o.pursuit,dt);return;}
   o.state='aim';face(o,to,dt,11);if(Math.abs(delta(o.angle,to))<.31)o.charge=clamp(o.charge+dt/o.aim,0,1);
   return;
 }
 if(o.state==='search'){
   if(visible&&o.cool<=0){o.state='pursue';o.seen={x:s.x,y:s.y};return;}
   o.wait-=dt;
   if(o.seen&&meters(o,o.seen)>14&&(o.avoid||0)<.60){follow(o,o.seen,o.pace*.7,dt);if(o.speed<3)o.avoid+=dt;}
   else{o.angle+=dt*(.97+o.pace*.016);}
   if(o.wait<=0){o.state='leave';o.wait=1.5;o.cool=3.5;o.charge=0;if(o.hadTarget){s.evaded++;o.hadTarget=false;}s.alert='観光客が離れていく。';}
   return;
 }
 if(o.state==='leave'){const target=o.pts[o.index];follow(o,target,o.pace,dt);o.wait-=dt;if(o.wait<=0){o.state='patrol';o.wait=.14;}return;}
 const target=o.pts[o.index];if(o.wait>0){o.wait-=dt;return;}
 const d0=follow(o,target,o.pace,dt);if(d0<7||o.speed<2){o.index=(o.index+1)%o.pts.length;o.wait=.32;}
}
function tickCritter(s,dt){
 const o=s.critter,f=s.foods.find(f=>f.moon);o.speed=0;
 if(s.t<NIGHT+1||!f){o.state='sleep';return;}
 const den={x:489,y:365},turn={x:456,y:373},d=meters(s,o);
 if(f.done||s.carry===f||f.dropped){
  if(o.state!=='wander'){o.state='wander';o.pause=0;o.toDen=true;}
  if(o.pause>0){o.pause-=dt;return;}
  if(follow(o,o.toDen?den:turn,23,dt)<5||o.speed<1){o.toDen=!o.toDen;o.pause=.42;}
  return;
 }
 if(o.state==='sleep'||o.state==='wander'){o.state='seek';o.x=den.x;o.y=den.y;o.angle=angle(den,turn);}
 if(['seek','eat'].includes(o.state)&&s.noise>.72&&d<49&&!occluded(o,s)){
  o.state='scatter';o.wait=4.2;s.alert='ポッサムが足音に驚いて逃げた！';
 }
 if(o.state==='scatter'||o.state==='return'){
  if(meters(o,turn)>5&&o.x<turn.x-4)follow(o,turn,45,dt);
  else if(meters(o,den)>4)follow(o,den,53,dt);
  o.wait-=dt;
  if(o.wait<=0&&s.t>=(f.blockedUntil||0))o.state='seek';
  return;
 }
 if(o.state==='seek'){
  if(o.x>turn.x+4&&meters(o,turn)>5)follow(o,turn,24,dt);
  else if(meters(o,f)>8)follow(o,f,24,dt);
  else{o.state='eat';o.wait=1.95;}
 }
 if(o.state==='eat'){
  if(d<100)s.alert='ポッサムが実を狙ってる。そっと拾うか、ダッシュの足音で追い払おう。';
  o.wait-=dt;
  if(o.wait<=0){f.blockedUntil=s.t+6;o.state='return';o.wait=6;s.moonStolen=(s.moonStolen||0)+1;return 'moon-stolen';}
 }
}
function tickRoaming(s,dt){
 for(const o of s.roaming){
  o.speed=0;
  if(s.t<NIGHT+1+.23*(o.j+1)){o.state='sleep';continue;}
  const target=o.route[o.step];
  if(o.state==='sleep')o.state='roam';
  if(o.state==='roam'&&s.noise>.72&&meters(s,o)<45&&!occluded(o,s)){
   o.state='scatter';o.wait=1.1;o.step=(o.step+1)%o.route.length;
  }
  if(o.state==='scatter'){
   follow(o,o.route[o.step],51,dt);
   if((o.wait-=dt)<=0||meters(o,o.route[o.step])<6){o.state='roam';o.wait=.62;}
   continue;
  }
  if(o.wait>0){o.wait-=dt;continue;}
  const d=follow(o,target,19+o.j*4,dt);
  if(d<5||o.speed<1.2){o.step=(o.step+1)%o.route.length;o.wait=.35+o.j*.21;}
 }
}
function update(s,dx,dy,dt,jump=false,opts={}){
 s.t+=dt;s.clock=phase(s.t);s.lock=Math.max(0,s.lock-dt);s.photoPose=Math.max(0,(s.photoPose||0)-dt);s.eat=Math.max(0,s.eat-dt);
 s.hunger=clamp(s.hunger+dt*.0021,0,1);
 if(s.phase!=='play')return;
 const den=meters(s,home)<=home.r;
 if(s.rankedDay&&s.t>=limit){s.t=limit;s.phase='rank-finish';return s.phase;}
 if(!s.rankedDay&&((opts.rest&&den&&s.got>=3)||s.t>=limit)){s.phase=s.got>=3&&den?'win':'lose';return s.phase;}
 const input=Math.max(1,Math.hypot(dx,dy)),want=Math.min(1,Math.hypot(dx,dy)),forced=!!s.lodge?.under||under(s.x,s.y);
 s.quiet=!!opts.quiet||forced;
 const hadSprint=s.sprinting;
 s.sprinting=Base.depth(s.x,s.y)<.01&&!!opts.sprint&&!s.quiet&&want>.39&&s.stamina>(hadSprint?.035:.13);
 if(s.sprinting)s.stamina=clamp(s.stamina-dt*.235,0,1);
 else s.stamina=clamp(s.stamina+dt*(s.quiet||den?.24:.13),0,1);
 const before={x:s.x,y:s.y};
 if(!opts.featureMove?.(s)){
 if(jump&&!s.quiet&&s.lift<=0){s.vy=4.8;s.stamina=clamp(s.stamina-.08,0,1);}
 if(s.lift>0||s.vy){s.vy-=dt*13.1;s.lift+=s.vy*dt;if(s.lift<=0)s.lift=s.vy=0;}
 const hungerFactor=s.hunger>.84?.92:1,speed=(s.quiet?73:s.sprinting?231:s.carry?132:158)*hungerFactor*Base.waterDrag(s.x,s.y),a=1-Math.exp(-(want>.04?s.quiet?11.2:9.9:14.5)*dt);
 s.mvx+=(dx/input*speed-s.mvx)*a;s.mvy+=(dy/input*speed-s.mvy)*a;
 const vx=s.mvx*dt,vy=s.mvy*dt,up=height(s.x+vx,s.y+vy)-height(s.x,s.y);
 Base.slidePlayer(s,vx/(1+Math.max(0,up)*5),vy/(1+Math.max(0,up)*5),(x,y)=>collision(x,y,s.quiet?4.8:6,s.quiet,true));
 }
 const dist=meters(s,before);s.travel+=dist*Base.S;s.h=height(s.x,s.y);s.noise=s.sprinting&&dist>.28?clamp(dist/dt/207,0,1):s.quiet?.08:clamp(dist/dt/245,0,.57);
 const pursuer=s.campers.find(o=>(o.state==='aim'||o.state==='pursue')&&o.active);
 s.alert='';for(const o of s.campers){tickVisitor(o,s,dt,pursuer&&pursuer!==o?pursuer:null);if(o.active)Base.makeSpace(o,s,dt,(x,y)=>Base.visitorCollision(x,y,4)||under(x,y));}
 s.exposure=Math.max(0,...s.campers.map(o=>!o.active?0:o.state==='pursue'?.27:o.charge||0));
 const critterEvent=tickCritter(s,dt);tickRoaming(s,dt);
 const watcher=s.lock<=0&&!hidden(s)&&s.campers.find(o=>o.active&&o.state==='aim'&&o.charge>=.999&&!occluded(o,s));
 if(watcher){watcher.state='leave';watcher.wait=1.5;watcher.cool=3.5;watcher.charge=0;s.exposure=0;s.lock=1.03;s.photoPose=.28;s.photos++;s.notice=!!s.carry;s.photoAt={x:watcher.x,y:watcher.y};if(s.carry){s.carry.x=s.x;s.carry.y=s.y;s.carry.dropped=true;s.lastDrop=s.carry;s.carry=null;}return 'photo';}
 Base.revealInlet(s);
 if(s.rankedDay&&Math.floor((s.t-dt)*2)!==Math.floor(s.t*2)){
  for(const f of s.foods)if(f.refill)nextFood(s,f);
 }

 if(s.carry&&den){
  const f=s.carry;f.done=true;s.carry=null;Base.mealEnd(s,f);if(!f.bonus)s.got++;s.hunger=clamp(s.hunger-f.food,0,1);s.stamina=clamp(s.stamina+f.energy,0,1);s.eat=.79;s.meal=f.name;if(f.secret)s.secretFound=true;
  if(s.rankedDay){
   s.lastValue=f.value||0;
   if(s.lastValue>0){s.points+=s.lastValue;s.pointCounts[s.lastValue-1]++;}
   if(f.renewable){f.refill=true;nextFood(s,f);}
  }
  s.restReady=!s.rankedDay&&s.got>=3;return 'deposit';
 }
 if(!s.carry){const f=s.foods.find(o=>available(s,o)&&Base.findInlet(s,o)&&meters(s,o)<(o.bonus?16:20)&&(!o.secret||s.quiet)&&(o!==s.lastDrop||s.lock<.61));if(f){s.carry=f;if(f.secret)s.secretFound=true;return 'pickup';}}
 return critterEvent;
}
const wrapper={...Base,dayLimit:limit,nightStart:NIGHT,burrow,under,info,lightPhase:phase,
 make:(k,opt)=>k==='day'?opt?.ranked?rankedDay(opt.random):start():Base.make(k),
 update:(s,x,y,dt,j,opts)=>s.day?update(s,x,y,dt,j,opts):Base.update(s,x,y,dt,j,opts),
 safe:s=>s.day?hidden(s):Base.safe(s),
 available:(s,f)=>(!f.bonus||!!f.revealed)&&(s.day?available(s,f):!f.done),
 dayCollision:collision,personality:personalities};
if(typeof module!=='undefined')module.exports=wrapper;else root.QuokkaStealth=wrapper;
})(globalThis);
