import {inletDistance} from './inlet-trail.mjs';
const mix=(a,b,x)=>a+(b-a)*x;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export const trailCamera=(x,y)=>1-smooth(24,52,inletDistance(x,y));
export function foliageOpacity(plant,view,subject){
 const x=subject.x-view.x,y=subject.y-view.y,z=subject.z-view.z,length=x*x+y*y+z*z;
 if(length<.08)return 1;
 const px=plant.x-view.x,py=plant.y-view.y,pz=plant.z-view.z;
 const t=(px*x+py*y+pz*z)/length;
 if(t<=.03||t>=.98)return 1;
 const dist=Math.hypot(px-t*x,py-t*y,pz-t*z);
 const crossing=1-smooth(plant.r*.55,plant.r+.20,dist);
 return 1-.84*crossing*smooth(.028,.15,t)*(1-smooth(.80,.98,t));
}
export function quietEncounter(){
 let started=null;
 return {reset(){started=null;},step({eligible,night,now,distance}){
  if(!eligible||!night){started=null;return null;}
  if(distance>8){started=null;return null;}
  if(started===null){if(distance>5.2)return null;started=now;}
  const stage=(now-started)%20;
  if(stage<.7||stage>=5.65)return null;
  const t=(stage-.7)/4.95;
  const opacity=smooth(0,.08,t)*(1-smooth(.91,1,t));
  return {x:mix(-1.91,1.91,t),y:1.22,z:1.27,pace:12,opacity};
 }};
}
