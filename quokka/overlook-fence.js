import {T,Y,standard} from './world.js';
export const overlookFencePath=outer=>[[outer.left,outer.top],[-.8,outer.top],[-.8,-33.9],[9.8,-33.9],[9.8,outer.top],[outer.right,outer.top]];
export function fencePosts(outer){
 const points=overlookFencePath(outer),nodes=[];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[a,b]=points[i],n=Math.ceil(Math.hypot(a-x,b-z)/1.35);
  for(let j=0;j<n;j++)nodes.push([x+(a-x)*j/n,z+(b-z)*j/n]);
 }
 nodes.push(points.at(-1));return nodes;
}
export function overlookFence(root,outer){
 const group=new T.Group();group.name='Continuous overlook fence';root.add(group);
 const nodes=fencePosts(outer),pieces=[];
 for(let i=0;i<nodes.length;i++){
  const [x,z]=nodes[i],y=Y(x,z),dim=.16+(i%3)*.014;
  pieces.push({x,z,y:y+.50,sx:dim,sy:1.22,sz:dim,roll:0,yaw:0,shade:.76+(i%4)*.079});
  if(!i)continue;
  const [a,b]=nodes[i-1],dx=x-a,dz=z-b,pos=Y(a,b),alt=y-pos,hyp=Math.hypot(dx,dz);
  for(const [rise,height,width] of [[.77,.125,.129],[.44,.088,.11]]){
   pieces.push({x:(x+a)*.5,z:(z+b)*.5,y:(y+pos)*.5+rise,sx:Math.hypot(hyp,alt)+.12,sy:height,sz:width,roll:Math.atan2(alt,hyp),yaw:Math.atan2(-dz,dx),shade:.87+(i%5)*.025});
  }
 }
 const box=new T.BoxGeometry(),m=standard('#71604a'),batch=new T.InstancedMesh(box,m,pieces.length),o=new T.Object3D();
 pieces.forEach((p,i)=>{
  o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.yaw,p.roll,'YXZ');o.scale.set(p.sx,p.sy,p.sz);o.updateMatrix();batch.setMatrixAt(i,o.matrix);batch.setColorAt(i,new T.Color().setScalar(p.shade));
 });
 batch.computeBoundingSphere();batch.userData.fenceStatic=true;group.add(batch);
 return group;
}
