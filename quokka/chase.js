(function(root){
'use strict';
function blocked(Q,x,y,z,roof){
 if(y<Q.ground(x,z)+.26)return true;
 if(roof&&Q.under(x/Q.S+358,z/Q.S+300)&&y>Q.ground(x,z)+.72&&y<Q.ground(x,z)+1.57)return true;
 return Q.obstacles.some(o=>Math.hypot(Q.X(o.x)-x,Q.Z(o.y)-z)<o.r*Q.S+.19&&y<Q.height(o.x,o.y)+o.h+.17);
}
// Project the camera into the unobstructed segment from the shoulder.
// Filter the resolved camera again after easing so that turning cannot
// interpolate through the side of a boulder.
function resolve(Q,a,b,roof){
 const count=17,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 let t=0;
 for(let k=1;k<=count;k++){
  const q=k/count;
  if(blocked(Q,a.x+dx*q,a.y+dy*q,a.z+dz*q,roof))break;
  t=q;
 }
 if(t===0){const y=Math.max(a.y+.38,Q.ground(a.x,a.z)+.87);return {x:a.x,y,z:a.z,t:0};}
 return {x:a.x+dx*t,y:a.y+dy*t,z:a.z+dz*t,t};
}
const api={blocked,resolve};if(typeof module!=='undefined')module.exports=api;else root.CoastCamera=api;
})(globalThis);
