import {T,Y,mesh,standard} from './world.js';

// Villagers are visual scenery with their own routes. They are not tourist AI.
export const residents=[
 {from:.35,to:.53,pace:.077,phase:.12,side:-.49,shirt:'#af7456',legs:'#3f4650',skin:'#b98b69',hair:'#352c27',size:1.01},
 {from:.39,to:.61,pace:.066,phase:.62,side:.53,shirt:'#7c9a92',legs:'#685746',skin:'#cc9c76',hair:'#664839',size:.97},
 {from:.48,to:.70,pace:.052,phase:1.28,side:-.58,shirt:'#c4af83',legs:'#484c4c',skin:'#986849',hair:'#2d2724',size:1.04}
];
export function villageWalker(i,time,night){
 const q=residents[i],cy=((time*q.pace+q.phase)%2+2)%2,delta=cy<1?cy:2-cy,dir=cy<1?1:-1;
 const soft=(x)=>{const u=Math.min(1,x/.10);return u*u*(3-2*u);};
 return {u:q.from+(q.to-q.from)*delta,side:q.side,dir,move:soft(delta)*soft(1-delta),visible:night<.82||i===1};
}
export function villagePeople(root,lite,roadPath){
 const crew=new T.Group();crew.visible=false;root.add(crew);
 const body=new T.CylinderGeometry(.78,1,1,lite?5:7);
 const limb=new T.CylinderGeometry(.83,1,1,lite?4:6);
 const head=new T.SphereGeometry(1,lite?6:9,lite?4:6);
 const shoe=new T.BoxGeometry();
 const soles=standard('#363630'),rim=standard('#d3bb91');
 const folk=residents.map((q,i)=>{
  const person=new T.Group(),rig=new T.Group();crew.add(person);person.add(rig);person.scale.setScalar(q.size);
  person.name='town-local-'+i;
  const shirt=standard(q.shirt),jeans=standard(q.legs),skin=standard(q.skin),hair=standard(q.hair);
  mesh(rig,body,shirt,0,.888,0,.205,.47,.140);
  mesh(rig,body,jeans,0,.652,.013,.174,.166,.139);
  mesh(rig,limb,skin,0,1.133,.011,.060,.10,.065);
  mesh(rig,head,skin,0,1.283,.027,.111,.143,.119);
  mesh(rig,head,hair,0,1.335,-.002,.115,.109,.118);
  if(i===2)mesh(rig,head,rim,0,1.375,.025,.158,.033,.155);
  const hips=[],knees=[],shoulders=[];
  for(const s of [-1,1]){
   const hip=new T.Group(),knee=new T.Group(),arm=new T.Group(),elbow=new T.Group();rig.add(hip,arm);hip.add(knee);arm.add(elbow);
   hip.position.set(s*.086,.695,0);knee.position.y=-.294;
   mesh(hip,limb,jeans,0,-.145,0,.082,.31,.090);
   mesh(knee,limb,jeans,0,-.142,.01,.069,.302,.071);
   mesh(knee,shoe,soles,0,-.34,.044,.132,.074,.216);
   arm.position.set(s*.173,1.015,0);arm.rotation.z=s*.183;elbow.position.y=-.182;elbow.rotation.x=-.20;
   mesh(arm,limb,shirt,0,-.083,0,.050,.202,.051);
   mesh(elbow,limb,skin,0,-.082,0,.038,.170,.042);
   mesh(elbow,head,skin,0,-.17,.009,.042,.064,.045);
   hips.push(hip);knees.push(knee);shoulders.push(arm);
  }
  return {person,rig,hips,knees,shoulders};
 });
 const point=new T.Vector3(),tangent=new T.Vector3();
 return {root:crew,update(time,night,active=true){
  crew.visible=active;if(!active)return;
  for(let i=0;i<folk.length;i++){
   const {person,rig,hips,knees,shoulders}=folk[i],a=villageWalker(i,time,night);
   person.visible=a.visible;if(!a.visible)continue;
   roadPath.getPoint(a.u,point);roadPath.getTangent(a.u,tangent);
   const x=point.x+tangent.z*a.side,z=point.z-tangent.x*a.side;
   person.position.set(x,Y(x,z)+.018,z);
   const desired=Math.atan2(tangent.x*a.dir,tangent.z*a.dir);
   if(!person.userData.faced){person.rotation.y=desired;person.userData.faced=true;}
   else {const diff=desired-person.rotation.y;person.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*.20;}
   const w=time*(5.5+i*.27)+i*1.3;
   rig.position.y=Math.abs(Math.cos(w))*.021*a.move;
   for(let j=0;j<2;j++){
    const step=Math.sin(w+j*Math.PI)*a.move;
    hips[j].rotation.x=step*.48;knees[j].rotation.x=Math.max(0,-step)*.49;shoulders[j].rotation.x=-step*.35;
   }
  }
 }};
}
