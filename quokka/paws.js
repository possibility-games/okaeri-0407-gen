import {T,Y} from './world.js';
import {toePose} from './forepaw-shape.mjs';
import {clamp,step,knee} from './paw-path.mjs';
import {hopWeight,landingWeight} from './hop-weight.mjs';
import {stride} from './quokka-stride.mjs';
import {boundPose} from './bound-gait.mjs';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function pawRig(player, weighted=false, spring=false){
 const inv=new T.Matrix4(),a=V(),b=V(),k=V(),e=V(),p=V(),dir=V(),down=V(0,-1,0),q=new T.Quaternion(),parentQ=new T.Quaternion(),up=V(0,1,0),normal=V();
 const contacts=player.legs.flatMap((l,i)=>[
  {upper:l.fore,lower:l.wrist,paw:l.front,fingers:l.fingers,shank:l.shank,side:l.side,hind:false,slot:i},
  {upper:l.hind,lower:l.hock,paw:l.back,side:l.side,hind:true,slot:i},
 ]);
 let quiet=0,phase=.29,bound=0,initialized=false,sinceSound=0,rearLand=false,wasAir=false,fall=0,impactAge=99,power=0;
 function reset(){quiet=bound=sinceSound=0;phase=.29;rearLand=wasAir=false;fall=power=0;impactAge=99;initialized=false;for(const l of contacts){l.plant=l.from=null;l.air=false;}}
 function animate({x,z,face,dx,dz,dt,speed,sitting,air,hopY,hopV,distance,floor=null},foot){
  const Yground=floor==null?Y:()=>floor;
  const fX=Math.sin(face),fZ=Math.cos(face),rx=fZ,rz=-fX,crawl=quiet+=((sitting?1:0)-quiet)*(1-Math.exp(-dt*15));
  const moving=speed>.11||distance>.025;
  const kspeed=clamp(speed,0,1);
  const settle=(moving&&!air?1:0)*(1-crawl);
  bound+=(settle-bound)*(1-Math.exp(-dt*(settle>bound?12:19)));
  const beat=(1.26+1.09*kspeed)*(1-.47*crawl);
  if(moving&&!air)phase=(phase+distance/beat+1)%1;
  else if(!air&&bound<.065)phase=.29;
  const g=spring?stride(phase,kspeed,bound):boundPose(phase,kspeed,bound);
  if(air) fall=Math.max(fall,-hopV);
  else if(wasAir){impactAge=0;power=clamp(fall/3.2,0,1);fall=0;}
  else impactAge+=dt;
  wasAir=air;
  const w=weighted?hopWeight(phase,kspeed,bound):null;
  const hit=weighted?landingWeight(impactAge,power)*(1-crawl):0;
  player.hip.position.y+=(w?.body??0)-.108*hit;
  player.hip.position.y-=.023+crawl*.285;
  player.hip.position.y+=g.body+.027*(1-crawl)*(1-bound);
  player.hip.position.z=(w?.shift??0)+g.hips-.12*(1-crawl)*(1-bound);
  player.hip.rotation.x+=(w?.pitch??0)+.15*hit+crawl*.16+g.pitch-.42*(1-crawl)*(1-bound)+(air?-.14*clamp(hopV+.5,-1,1):0);
  player.root.updateMatrixWorld(true);inv.copy(player.root.matrixWorld).invert();
  sinceSound+=dt;
  let landed=false,planted=0,frontPlanted=0,candidateRear=false;
  for(const l of contacts){
   const lateral=(l.hind?.249:.217)*l.side;
   const fore=l.hind?-.231+.07*bound:.30+.055*g.fore+.066*crawl;
   const shift=l.slot*.034;
   let f=moving?(phase+shift+1)%1:0;
   if(crawl>.55)f=moving?(phase+(l.hind?(l.slot===0?.28:.81):(l.slot===0?0:.52))+1)%1:0;
   const hx=x+rx*lateral+fX*fore,hz=z+rz*lateral+fZ*fore,lead=(.10+.11*bound)*(1-.50*crawl)*kspeed;
   const tucked=!l.hind&&(air||g.fore<.54)&&crawl<.58;
   const tuckBlend=spring?clamp((.54-g.fore)/.54):1-clamp(g.fore/.54);
   let work;
   if(tucked){
    l.plant=l.from=null;l.contact=false;l.air=air;
    const tuck=tuckBlend*tuckBlend*(3-2*tuckBlend);
    const zlocal=spring?.30+.055*g.fore+.066*crawl-.107*tuck:.34+.015*g.fore-.074*tuckBlend;
    const gx=x+rx*lateral+fX*zlocal,gz=z+rz*lateral+fZ*zlocal;
    work={x:gx,z:gz,y:Yground(gx,gz)+hopY+(spring?.31*tuck+.09*g.flight*tuck+(air?.14:0):.023+.38*tuckBlend+.09*g.flight+(air?.15:0)),planted:false,touch:false};
   }else{
    const stance=crawl>.55?.69:l.hind?.43:.22;
    if(!l.hind&&crawl<.58)f=Math.min(f,.10);
    work=step(l,{x:hx,z:hz,y:Yground(x,z)+hopY+(l.hind?.13:.24)},f,stance,
      {x:dx*lead,z:dz*lead,max:l.hind?.24+.14*bound:.16},
      l.hind?.13+.095*bound:.079,Yground,air);
   }
   p.set(work.x,work.y+(l.hind?.056:.054),work.z);
   a.setFromMatrixPosition(l.upper.matrixWorld);b.copy(p);
   if(l.hind)b.y+=.012;
   const bend=l.hind?-1:1, k0=knee(a,b,l.hind?.232:spring?.168:.175,l.hind?.219:spring?.168:.178,{x:fX*bend,y:-.05,z:fZ*bend});
   if(!l.hind)p.set(k0.ex,k0.ey,k0.ez);
   const grounded=work.planted&&(l.hind||p.y-work.y<.095);
   if(grounded){planted++;if(l.hind)candidateRear=true;else frontPlanted++;}
   landed ||= work.touch&&grounded;
   if((tucked&&!spring)||(spring&&air)||floor!=null){normal.set(0,1,0);}else normal.set((Y(work.x-.075,work.z)-Y(work.x+.075,work.z))/.15,1,(Y(work.x,work.z-.075)-Y(work.x,work.z+.075))/.15).normalize();
   l.paw.position.copy(p).applyMatrix4(inv);
   l.paw.quaternion.setFromAxisAngle(up,face).premultiply(q.setFromUnitVectors(up,normal));
   if(tucked)l.paw.quaternion.multiply(q.setFromAxisAngle(dir.set(1,0,0),spring?1.03*tuckBlend+(air?.24:0):.75+.38*(1-g.fore)));
   player.root.getWorldQuaternion(parentQ);l.paw.quaternion.premultiply(parentQ.invert());
   if(l.fingers)for(const [i,d] of l.fingers.entries()){const pp=toePose(i,grounded,air||tucked,speed,dt,d.pivot.rotation.x);d.pivot.rotation.y=d.fan*pp.spread*.72;d.pivot.rotation.x=pp.curl;}
   k.set(k0.x,k0.y,k0.z);e.set(k0.ex,k0.ey,k0.ez);
   l.upper.parent.getWorldQuaternion(parentQ);
   l.upper.quaternion.setFromUnitVectors(down,dir.copy(k).sub(a).normalize().applyQuaternion(parentQ.invert()));
   l.upper.updateMatrixWorld(true);
   l.lower.position.copy(l.upper.worldToLocal(k));
   l.upper.getWorldQuaternion(parentQ);
   l.lower.quaternion.setFromUnitVectors(down,dir.copy(e).sub(k.copy(l.lower.position).applyMatrix4(l.upper.matrixWorld)).normalize().applyQuaternion(parentQ.invert()));
  }
  if((landed||(candidateRear&&!rearLand))&&initialized&&moving&&sinceSound>(crawl>.4?.13:.105)){sinceSound=0;foot();}
  rearLand=candidateRear;initialized=true;
  return {planted,crawl,frontPlanted,bounce:g.flight,foreReach:g.fore,landingAge:impactAge,landingPower:power,bound,phase,pitch:g.pitch+(w?.pitch??0)+.15*hit-.42*(1-bound),coil:w?.coil??0,impact:Math.max(hit,w?.impact??0)};
 }
 return {reset,animate};
}
