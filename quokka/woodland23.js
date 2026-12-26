import {manners,footLift} from './island-rules.mjs';
import * as T from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {mealTime} from './meal-motion.mjs';

// Each triangle of the exported Quokka23 meshes belongs to one bone.
// Canvas has no skinning shader. Bind its geometry in bone-local coordinates once.
function rigidParts(mesh){
 const {geometry:g,skeleton,material}=mesh, a=g.attributes, buckets=new Map();
 const index=g.index.array;
 for(let i=0;i<index.length;i+=3){
  const id=a.skinIndex.getX(index[i]);
  if(!buckets.has(id))buckets.set(id,{p:[],n:[],c:[],uv:[],idx:[],table:new Map()});
  const b=buckets.get(id);
  for(let k=i;k<i+3;k++){
   const j=index[k];
   if(a.skinIndex.getX(j)!==id||a.skinWeight.getX(j)<.999)throw Error('Blended weights on Canvas');
   if(!b.table.has(j)){
    b.table.set(j,b.p.length/3);
    for(const [attr,dst] of [[a.position,b.p],[a.normal,b.n],[a.color,b.c]])
     if(attr)dst.push(attr.getX(j),attr.getY(j),attr.getZ(j));
    if(a.uv)b.uv.push(a.uv.getX(j),1-a.uv.getY(j));
   }
   b.idx.push(b.table.get(j));
  }
 }
 for(const [id,b] of buckets){
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',b.p],['normal',b.n],['color',b.c],['uv',b.uv]])
   if(data.length)geo.setAttribute(key,new T.Float32BufferAttribute(data,key==='uv'?2:3));
  geo.setIndex(b.idx); geo.applyMatrix4(skeleton.boneInverses[id].clone().multiply(mesh.bindMatrix));
  const part=new T.Mesh(geo,material);
  part.userData.cpuPrint=!!material.map;
  part.userData.faceTone=skeleton.bones[id].name==='Head';
  skeleton.bones[id].add(part);
 }
 mesh.removeFromParent();g.dispose();
}
const clamp=T.MathUtils.clamp;
export async function build(key,cpu){
 const file=key==='full'?'art/Quokka23.glb':'art/Quokka23-Mobile.glb';
 const data=await new GLTFLoader().loadAsync(new URL(file,import.meta.url).href);
 const root=data.scene, meshes=[],bones={};root.updateMatrixWorld(true);
 root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)meshes.push(o)});
 if(!bones.Head||!bones.Root||!meshes.length)throw Error('Quokka rig missing');
 for(const o of meshes){
  o.frustumCulled=false;
  if(o.material.map){o.material.transparent=false;o.material.alphaTest=.14;o.material.emissiveMap=o.material.map;o.material.emissive.setRGB(.24,.23,.21);o.material.polygonOffset=true;o.material.polygonOffsetFactor=-1;}
  else{o.castShadow=true;o.receiveShadow=true}
  if(!cpu&&o.material.name==='Onyx')o.material.roughness=.19;
  if(!cpu&&o.material.name==='Suede')o.material.roughness=.42;
  if(cpu)rigidParts(o);
 }
 const lids=[];
 root.traverse(o=>{
  if(!o.isMesh||o.material.name!=='Onyx')return;
  const pos=o.geometry.attributes.position;
  const p=new T.Vector3(), toModel=cpu?bones.Head.matrixWorld:new T.Matrix4();
  const fromModel=toModel.clone().invert(),changes=[];
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(toModel);
   const start=p.clone().applyMatrix4(fromModel);
   p.y=1.618+.06*(p.y-1.618);p.z-=.032;
   changes.push([start,p.clone().applyMatrix4(fromModel)]);
  }
  lids.push({pos,changes,previous:0});
 });
 const mixer=new T.AnimationMixer(root),actions={};
 for(const clip of data.animations){
  // Horizontal travel and jump height are controlled by the game physics.
  if(clip.name==='Jump')clip.tracks=clip.tracks.filter(t=>t.name!=='Root.position');
  const a=mixer.clipAction(clip);a.play();a.paused=true;actions[clip.name]=a;
 }
 for(const name of ['Idle','Walk','Eat','Jump'])if(!actions[name])throw Error('Missing '+name);
 const anchor=new T.Group();anchor.add(root);root.scale.setScalar(.608);
 root.updateMatrixWorld(true);
 const rest=bones.Head.matrixWorld.clone().invert();
 if(!cpu){
  const hairs=[];
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const tip=(x,y,z)=>new T.Vector3(x*side,y,z).multiplyScalar(.608).applyMatrix4(rest);
   const mid=tip(.273,1.36+i*.036,.78);
   hairs.push(tip(.114,1.378+i*.018,.725),mid,mid,tip(.418-i*.024,1.30+i*.075,.76));
  }
  bones.Head.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(hairs),new T.LineBasicMaterial({color:0xebd5b9,transparent:true,opacity:.42,depthWrite:false})));
 }
 const focus=new T.Vector3(0,1.59,.32).multiplyScalar(.608).applyMatrix4(rest);
 const mouth=new T.Vector3(0,1.303,.80).multiplyScalar(.608).applyMatrix4(rest);
 const gape=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0x351917}));
 gape.position.copy(new T.Vector3(0,1.337,.745).multiplyScalar(.608).applyMatrix4(rest));gape.visible=false;
 const tongue=new T.Mesh(new T.SphereGeometry(1,9,5),new T.MeshBasicMaterial({color:0xbb6960}));
 tongue.position.set(0,-.44,.63);tongue.scale.set(.72,.32,.42);gape.add(tongue);bones.Head.add(gape);
 // Three caches unchanged tracks. Restore the last clean sampled pose before
 // every sample so additive gestures can never accumulate on a static track.
 const pose=Object.values(bones).map(b=>({b,p:b.position.clone(),q:b.quaternion.clone()}));
 function sample(){
  for(const {b,p,q} of pose){b.position.copy(p);b.quaternion.copy(q);}
  mixer.update(0);
  for(const {b,p,q} of pose){p.copy(b.position);q.copy(b.quaternion);}
 }
 const sleeping=new T.Group();bones.Head.add(sleeping);sleeping.visible=false;
 for(const side of [-1,1]){
  const basis=new T.Group();sleeping.add(basis);
  basis.position.copy(new T.Vector3(.202*side,1.619,.553).multiplyScalar(.608).applyMatrix4(rest));
  basis.rotateY(side*.39);
  const cover=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x856044,roughness:1}));
  cover.scale.set(.073,.070,.052);basis.add(cover);
  const curve=new T.CatmullRomCurve3([new T.Vector3(-.055,.001,.036),new T.Vector3(0,-.015,.053),new T.Vector3(.055,.001,.036)]);
  basis.add(new T.Mesh(new T.TubeGeometry(curve,10,.006,4,false),new T.MeshBasicMaterial({color:0x261612})));
 }
 return {lids,key,anchor,root,mixer,actions,bones,focus,mouth,gape,sample,sleeping};
}
export function woodland23(scene,player,cpu,enabled,debug,label){
 const models=new Map(),failed=new Set();
 let age=0,weights25={sniff:0,nap:0,yawn:0,groom:0,ear:0},current=null,requested='',stride=0,walk=0,air=0,crouch=0;
 function select(small){
  if(!enabled)return;
  const key=cpu||small||failed.has('full')?'mobile':'full';
  if(requested===key||failed.has(key))return;
  requested=key;
  if(!models.has(key))models.set(key,build(key,cpu));
  models.get(key).then(model=>{
   if(requested!==key)return;
   if(current)scene.remove(current.anchor);
   current=model;current.anchor.visible=false;scene.add(current.anchor);
  }).catch(err=>{
   console.warn('Quokka23',err);failed.add(key);
   if(requested!==key)return;
   if(key==='full')select(true);
   else if(!current){debug.model='legacy';label.textContent='モデル読込失敗 · 22版で起動';}
  });
 }
 const point=(kind,original)=>current?current.bones.Head.localToWorld(current[kind].clone()):original;
 function update({dt,time,move,gait,hopY,hopV,meal,kind,mealAge,leanX,leanZ,crawl,local,freeIdle,terrain}){
  if(!current)return;
  const {anchor,root,actions,mixer,bones,key}=current;
  if(debug.model!==key){
   debug.model=key;label.textContent='WOODLAND 29 · '+(key==='mobile'?'軽量モデル':'通常モデル');
  }
  player.root.visible=false;anchor.visible=true;
  anchor.position.copy(player.root.position);anchor.quaternion.copy(player.root.quaternion);
  anchor.rotateX(local?0:leanX);anchor.rotateZ(local?0:leanZ);
  crouch+=(crawl-crouch)*(1-Math.exp(-18*dt));
  root.scale.y=.608*(1-.51*crouch);root.scale.z=.608*(1+.18*crouch);
  root.position.y=-.01+.12*meal.roll;
  walk+=(clamp(move*3.8,0,1)-walk)*(1-Math.exp(-18*dt));
  stride=(stride+dt*Math.min(3.35,move*5.4,1.1+move*1.95))%1;
  const airborne=hopY>.001;
  air=airborne?Math.min(1,air+dt*20):Math.max(0,air-dt*12);
  const bite=meal.frame==='chew'?1-air:0;
  const free=1-air-bite;
  const weights={Idle:free*(1-walk),Walk:free*walk,Jump:air,Eat:bite};
  const phase={Idle:time/3%1,Walk:stride,Jump:airborne?clamp(.50-hopV*.065,.19,.81):.84+.159*(1-air),Eat:clamp(mealAge/(mealTime[kind]||.77),0,.999)};
  for(const [name,a] of Object.entries(actions)){
   a.time=phase[name]*a.getClip().duration;a.setEffectiveWeight(weights[name]);
  }
  current.sample();
  bones.Head.rotateY(player.head.rotation.y*.8);bones.Head.rotateZ(player.head.rotation.z*.7);
  bones.Head.rotateX(meal.chew*.46-.1*crouch);
  for(const [i,n] of ['EarR','EarL'].entries())bones[n]?.rotateX(player.ears[i].rotation.x*.7);
  const calm=freeIdle&&move<.024&&!airborne&&!local&&!bite&&mealAge>1.4;
  age=calm?age+dt:0;
  const mood=manners(age);
  for(const key in mood)weights25[key]+=(mood[key]-weights25[key])*(1-Math.exp(-dt*(calm?13:24)));
  const {sniff,yawn,nap,ear,groom}=weights25,swipe=groom*(.5+.5*Math.sin(time*6.7));
  debug.manner=nap>.3?'nap':yawn>.3?'yawn':groom>.3?'groom':sniff>.3?'sniff':'idle';
  bones.Head.rotateX(.28*sniff+.082*sniff*Math.sin(time*13)+.37*nap+.18*groom-.32*yawn);
  bones.Head.rotateZ(.14*nap+.13*groom-.18*swipe);
  bones.Head.rotateY(.23*sniff*Math.sin(time*3.2));
  bones.EarL?.rotateZ(.48*ear-.26*nap);
  bones.EarR?.rotateZ(-.26*ear+.26*nap);
  bones.ArmL?.rotateX(-.94*groom-.48*swipe);
  bones.ArmL?.rotateZ(.10*groom);bones.PawL?.rotateX(-.54*groom);
  bones.ArmR?.rotateX(-.61*yawn-.32*groom);bones.ArmL?.rotateX(-.61*yawn);
  current.gape.visible=yawn>.08;current.gape.scale.set(.078,.072*yawn+.004,.025);
  root.position.y-=nap*(.079+.008*Math.cos(time*2));
  if(terrain&&!local&&!airborne&&meal.roll<.03){
   const {x,z}=player.root.position;
   for(const side of [-1,1]){
    const b=bones[side>0?'LegL':'LegR'],foot=bones[side>0?'FootL':'FootR'];
    const lift=footLift(terrain,x,z,player.root.rotation.y,side,leanZ);
    if(b)b.position.y+=lift/.608;
    if(foot)foot.rotateX(-leanX*.36);
   }
  }
  current.sleeping.visible=nap>.68||yawn>.73;
  const blink=Math.max(1-player.eyes[0].scale.y,nap,.95*yawn,.72*swipe);
  for(const l of current.lids){
   if(Math.abs(l.previous-blink)<.005)continue;
   l.previous=blink;
   const v=new T.Vector3();
   l.changes.forEach(([a,b],i)=>{v.lerpVectors(a,b,blink);l.pos.setXYZ(i,v.x,v.y,v.z)});
   l.pos.needsUpdate=true;
  }
  debug.action=airborne?'Jump':bite?'Eat':walk>.35?'Walk':'Idle';
 }
 return {select,update,point};
}
