const clamp=x=>Math.max(0,Math.min(1,x));
export const soft=x=>{x=clamp(x);return x*x*(3-2*x)};
function windowed(t,a,b,fade){return soft((t-a)/fade)*soft((b-t)/fade);}
export function climate(seconds,choice='auto'){
 const t=seconds%150;
 const formats={sun:[0,0,0],cloud:[.84,0,.13],rain:[1,1,.26],mist:[.4,0,1]};
 const [cloud,rain,mist]=formats[choice]??[windowed(t,28,111,15),windowed(t,49,86,8),windowed(t,88,135,17)];
 return {cloud,rain,mist,kind:rain>.12?'rain':mist>.42?'mist':cloud>.35?'cloud':'sun'};
}
export function manners(age){
 const t=age%32;
 return {sniff:windowed(t,1.2,3.8,.45),groom:windowed(t,5,8.9,.65),yawn:windowed(t,11,13.8,.9),nap:windowed(t,14,23,1.55),ear:windowed(t,3.9,4.53,.23)+windowed(t,25,25.52,.23)};
}
// Samples are spaced by distance. Their life is independent of the frame rate.
export function footprints(n){
 const points=Array.from({length:n},()=>({x:0,y:0,z:0}));
 function reset(){for(const p of points)p.z=0;}
 function step(x,z,dt,down){
  for(const p of points)p.z=Math.max(0,p.z-dt/1.65);
  const last=points[0],d=Math.hypot(last.x-x,last.y-z);
  if(d>3)reset();
  if(!down)return;
  if(d>.235||last.z<=0)points.unshift(points.pop());
  else {last.z=1;return;}
  Object.assign(points[0],{x,y:z,z:1});
 }
 return {points,step,reset};
}
export function footLift(sample,x,z,angle,side,tilt){
 const s=Math.sin(angle),c=Math.cos(angle),offset=side*.17;
 const h=sample(x+c*offset+s*.062,z-s*offset+c*.062)-sample(x,z)-offset*tilt;
 return Math.max(-.042,Math.min(.062,h));
}
