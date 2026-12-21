(function(g){
'use strict';
const meters=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const inside=(x,y)=>((x-358)/270)**2+((y-300)/173)**2<=1;
const home={x:269,y:433,r:31}, limit=45;
const bushes=[{x:239,y:224,r:23},{x:436,y:388,r:22},{x:190,y:366,r:22},{x:503,y:384,r:23},{x:509,y:200,r:24},{x:375,y:295,r:25}];
const coords=[[171,268],[533,223],[459,424]];
const routes=[
 {x:340,y:239,a:.7,s:.72,p:0,color:'#f39673'},
 {x:490,y:311,a:2.7,s:.93,p:1.6,color:'#9875aa'},
 {x:298,y:359,a:-1.15,s:-.82,p:2.2,color:'#5a9cb5'}
];
function make(hard=false){return {hard,x:home.x,y:home.y,t:0,lock:0,phase:'play',got:0,photos:0,exposure:0,carry:null,notice:null,foods:coords.map(([x,y])=>({x,y,done:false})),campers:routes.map((o,i)=>({...o,angle:o.a,range:hard?125:105,half:hard?.52:.47,cool:0,patrol:hard?[[[320,239],[388,252]],[[486,307],[511,351]],[[295,340],[343,371]]][i]:null}))};}
function safe(s){return meters(s,home)<=home.r||bushes.some(b=>meters(s,b)<=b.r);}
function sees(o,s){const a=Math.atan2(s.y-o.y,s.x-o.x)-o.angle;return meters(o,s)<o.range && Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<o.half;}
function update(s,dx,dy,dt){
 if(s.phase!=='play')return;
 s.t+=dt;
 if(s.t>=limit){s.t=limit;s.phase='lose';return 'lose';}
 s.lock=Math.max(0,s.lock-dt);
 s.campers.forEach(o=>{
  o.angle=o.a+Math.sin(s.t*o.s+o.p)*1.35;
  o.cool=Math.max(0,o.cool-dt);
  if(o.patrol){const [a,b]=o.patrol,f=(1+Math.sin(s.t*.82+o.p))/2;o.x=a[0]+(b[0]-a[0])*f;o.y=a[1]+(b[1]-a[1])*f;}
 });
 if(s.lock>0)return;
 const l=Math.max(1,Math.hypot(dx,dy)),speed=s.carry?137:164,nx=s.x+dx/l*speed*dt,ny=s.y+dy/l*speed*dt;
 if(inside(nx,s.y))s.x=nx;if(inside(s.x,ny))s.y=ny;
 const watcher=!safe(s)&&s.campers.find(o=>o.cool<=0&&sees(o,s));
 s.exposure=watcher?Math.min(.43,s.exposure+dt):Math.max(0,s.exposure-dt*3.8);
 if(watcher&&s.exposure>=(s.hard?.33:.42)){
  s.exposure=0;s.lock=1.05;watcher.cool=2.25;s.photos++;s.notice=Boolean(s.carry);
  if(s.carry){s.carry.x=s.x;s.carry.y=s.y;s.carry=null;}
  if(s.hard&&s.photos>=2)s.phase='caught';
  return 'photo';
 }
 if(s.carry&&meters(s,home)<=home.r){s.carry.done=true;s.carry=null;s.got++;if(s.got===s.foods.length)s.phase='win';return 'deposit';}
 if(!s.carry){const food=s.foods.find(f=>!f.done&&meters(s,f)<22);if(food){s.carry=food;return 'pickup';}}
}
const api={meters,inside,home,bushes,limit,make,safe,sees,update};if(typeof module!=='undefined')module.exports=api;else g.QuokkaStealth=api;
})(globalThis);
