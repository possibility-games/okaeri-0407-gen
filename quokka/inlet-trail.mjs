// Scenery only: map-space route anchors are separate from movement and collision.
const anchors=[[269,433],[361,450],[459,424],[535,432],[553,443]];
const along=anchors.slice(1).map(([x,y],i)=>{const [a,b]=anchors[i];return {a,b,dx:x-a,dy:y-b,m:Math.hypot(x-a,y-b)};});
const length=along.reduce((n,e)=>n+e.m,0);
const blend=(a,b,t)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
export function inletSample(distance,side=0){
 let d=Math.max(0,Math.min(length,distance)),i=0;
 while(i<along.length-1&&d>along[i].m){d-=along[i].m;i++;}
 const {a,b,dx,dy,m}=along[i];
 return [a+(dx*d-dy*side)/m,b+(dy*d+dx*side)/m];
}
export const inletTrailLength=length;
export function inletDistance(x,y){
 let best=Infinity;
 for(const {a,b,dx,dy,m} of along){
  const t=blend(0,m*m,(x-a)*dx+(y-b)*dy);
  best=Math.min(best,Math.hypot(x-a-dx*t,y-b-dy*t));
 }
 return best;
}
export function trailWear(dist){
 const k=1-blend(6,24,dist);return k*k*(3-2*k);
}
export function canopyLight(x,z){
 const leaf=.5+.5*Math.sin(x*1.19+z*.68+Math.sin(z*1.5))*(.72+.28*Math.cos(z*1.75-x));
 const k=blend(.59,.98,leaf);return k*k*(3-2*k);
}
