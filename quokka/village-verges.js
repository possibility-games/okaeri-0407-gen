import {T,Y,rng,standard} from './world.js';
import {villageLots,villageHouseScale as SCALE} from './village-art.js';

export function planVillageVerges(lite,data,roadPath,ground=Y){
 const r=rng(20811),lots=villageLots(data,roadPath,ground),grass=[],bushes=[];
 const road=Array.from({length:100},(_,i)=>roadPath.getPoint(i/99));
 const roadDistance=(x,z)=>Math.min(...road.map(p=>Math.hypot(p.x-x,p.z-z)));
 function clear(x,z,padding){
  if(z>data.outer.top-.85||ground(x,z)<.025||data.inCoast(x,z)||roadDistance(x,z)<1.52+padding)return false;
  return lots.every(o=>{
   const dx=x-o.x,dz=z-o.z,c=Math.cos(o.yaw),s=Math.sin(o.yaw),u=dx*c-dz*s,v=dx*s+dz*c;
   const w=(o.w*.5+.13)*SCALE.x,d=(o.d*.5+.14)*SCALE.z;
   const door=(o.i%2===0?-1:1)*o.w*.235*SCALE.x;
   return (Math.abs(u)>w+padding||Math.abs(v)>d+padding)&&!(v>d-.25&&v<d+1.8&&Math.abs(u-door)<.52+padding);
  });
 }
 const plant=(x,z,scale,p)=>{
  if(!clear(x,z,p)||grass.some(q=>Math.hypot(q.x-x,q.z-z)<.24))return;
  grass.push({x,z,y:ground(x,z),scale,angle:r()*6.28,palette:Math.floor(r()*4)});
 };
 for(const [i,o] of lots.entries()){
  const c=Math.cos(o.yaw),s=Math.sin(o.yaw),w=(o.w*.5+.15)*SCALE.x,d=(o.d*.5+.17)*SCALE.z;
  const at=(u,v)=>[o.x+u*c+v*s,o.z-u*s+v*c];
  for(let k=0;k<(lite?15:26);k++){
   const side=(k+i)%2===0?1:-1,u=k%5===0?(r()-.5)*w*2.15:side*(w+.44+r()*1.45),v=k%5===0?-d-.53-r()*1.66:(r()-.54)*d*2.39;
   plant(...at(u,v),.60+r()*1.12,.22);
  }
  for(let k=0;k<(lite?4:7);k++){
   const side=(k+i)%2===0?1:-1,u=side*(w+.86+r()*.91),v=(r()-.75)*d*2.03;
   const [x,z]=at(u,v),size=.72+r()*.84;
   if(!clear(x,z,size*.52)||bushes.some(q=>Math.hypot(q.x-x,q.z-z)<.84))continue;
   bushes.push({x,z,y:ground(x,z),size,seed:(i+k)%2});
  }
 }
 for(let i=0;i<(lite?48:88);i++){
  const t=.26+r()*.64,p=roadPath.getPoint(t),v=roadPath.getTangent(t),side=i%2===0?-1:1,d=1.90+r()*1.16;
  const x=p.x+v.z*d*side,z=p.z-v.x*d*side;
  if(Math.sin(z*.84)*Math.cos(x*.53)>-.48)plant(x,z,.64+r()*.78,.16);
 }
 return {grass,bushes,clear};
}
export function buildVillageVerges(root,lite,data,roadPath,sprites=[]){
 const plan=planVillageVerges(lite,data,roadPath),group=new T.Group();group.name='village-verges';root.add(group);
 const g=new T.BufferGeometry(),p=[],index=[];
 for(let j=0;j<(lite?3:7);j++){
  const a=j*2.399,ux=Math.cos(a),uz=Math.sin(a),b=p.length/3,d=.03+.018*j,w=.029+(j%3)*.015,h=.32+(j%4)*.091;
  const v=(r,y,s)=>p.push(ux*r-uz*s,y,uz*r+ux*s);
  v(d,0,-w);v(d,0,w);v(d+.087,h*.64,w*.52);v(d+.087,h*.64,-w*.55);v(d+.20+h*.3,h,0);
  index.push(b,b+1,b+2,b,b+2,b+3,b+3,b+2,b+4);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals();
 const m=standard('#ffffff',{side:T.DoubleSide}),batch=new T.InstancedMesh(g,m,plan.grass.length),pose=new T.Object3D();
 const shades=['#6d864b','#8d9960','#a4a370','#4f6f47'].map(x=>new T.Color(x));
 for(const [i,q] of plan.grass.entries()){
  pose.position.set(q.x,q.y-.015,q.z);pose.rotation.set(0,q.angle,.063*Math.sin(q.angle));pose.scale.set(q.scale,q.scale,q.scale);
  pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);batch.setColorAt(i,shades[q.palette]);
 }
 batch.computeBoundingSphere();group.add(batch);
 for(const q of plan.bushes){
  if(!sprites.length)break;
  const b=new T.Sprite(sprites[q.seed%sprites.length]);b.userData.thicketCard=true;b.position.set(q.x,q.y+q.size*.34,q.z);b.scale.set(q.size*1.42,q.size*.94,1);group.add(b);
 }
 return {group,grass:plan.grass.length,bushes:plan.bushes.length};
}
