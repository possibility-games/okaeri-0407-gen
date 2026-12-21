// World-space contacts: stance anchors stay put while the torso moves.
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
export const ease=t=>t*t*(3-2*t);
export function step(leg,n,phase,stance,advance,lift,height,air=false){
 const contact=phase<stance, prev=leg.plant, lag=prev?Math.hypot(n.x-prev.x,n.z-prev.z):0;
 if(!prev||lag>1.25||air||leg.air){leg.plant={x:n.x,z:n.z};leg.from=null;leg.contact=true;leg.air=air;}
 if(air)return {x:n.x,y:n.y,z:n.z,planted:false,touch:false};
 let touch=false;
 if(contact&&(!leg.contact||lag>advance.max)){leg.plant={x:n.x+advance.x,z:n.z+advance.z};leg.from=null;touch=true;}
 if(!contact&&leg.contact)leg.from=leg.plant;
 leg.contact=contact;
 if(contact){const {x,z}=leg.plant;return {x,y:height(x,z),z,planted:true,touch};}
 const u=clamp((phase-stance)/(1-stance)),t=ease(u),from=leg.from??leg.plant;
 const x=from.x+(n.x+advance.x-from.x)*t,z=from.z+(n.z+advance.z-from.z)*t;
 return {x,y:height(x,z)+lift*Math.sin(Math.PI*u)**1.35,z,planted:false,touch:false};
}
// Two-bone knee projection with a fixed preferred bend, keeping leg lengths constant.
export function knee(a,b,l1,l2,pole){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,r=Math.max(.0001,Math.hypot(x,y,z)),ux=x/r,uy=y/r,uz=z/r;
 const d=clamp(r,Math.abs(l1-l2)+.001,l1+l2-.001),along=(l1*l1-l2*l2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,l1*l1-along*along));
 const dot=pole.x*ux+pole.y*uy+pole.z*uz,px=pole.x-dot*ux,py=pole.y-dot*uy,pz=pole.z-dot*uz,m=Math.hypot(px,py,pz);
 const vx=m<.0001?0:px/m,vy=m<.0001?0:py/m,vz=m<.0001?0:pz/m;
 return {x:a.x+ux*along+vx*bend,y:a.y+uy*along+vy*bend,z:a.z+uz*along+vz*bend,ex:a.x+ux*d,ey:a.y+uy*d,ez:a.z+uz*d};
}
