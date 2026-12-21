import * as T from './vendor/three.module.min.js';

const rnd=(seed)=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;

// These trees supplement the existing collidable trees without moving any game geometry.
export function planDenseWoodland(rules,lite=false){
 const r=rnd(17501), trees=[], understory=[];
 const extent=24.1, ext=globalThis.QuokkaOutskirts;
 const landmarks=[rules.home,...rules.places,...rules.make('walk').foods];
 const clear=(x,z,space,trail)=>{
  if(rules.ground(x,z)<.11||rules.isBay(x,z)||ext?.inCoast(x,z)||ext?.path(x,z)<trail)return false;
  for(const [a,b] of [[0,0],[-trail,0],[trail,0],[0,-trail],[0,trail]])
   if(rules.footpath(x+a,z+b))return false;
  if(rules.obstacles.some(o=>Math.hypot(rules.X(o.x)-x,rules.Z(o.y)-z)<o.r*rules.S+space))return false;
  return landmarks.every(o=>Math.hypot(rules.X(o.x)-x,rules.Z(o.y)-z)>(o.r??15)*rules.S+space);
 };
 const pockets=[[-15,-3],[-12,12],[-4,-9],[8,-14],[14,-5],[18,5],[4,13],[-16,-16],[21,-14],[-9,20]];
 for(let i=0;i<260&&trees.length<(lite?45:102);i++){
  const [cx,cz]=pockets[i%pockets.length],a=r()*6.283,d=Math.sqrt(r())*(i%4===0?10:6.7);
  const x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
  if(Math.abs(x)>extent||Math.abs(z)>extent||!clear(x,z,1.27,1.13))continue;
  if(trees.some(o=>Math.hypot(o.x-x,o.z-z)<(lite?2.18:1.79)))continue;
  const sun=.5+.5*Math.sin(x*.36+z*.28),y=rules.ground(x,z);
  const old=i%7===0,h=3.27+r()*2.40+(old?1.25:0),w=1.65+r()*1.23+(old?.52:0);
  trees.push({x,y,z,h,w,yaw:r()*6.28,shade:sun,tex:i%3,type:old?1:0});
 }
 const count=lite?145:340;
 for(let i=0;i<count*3&&understory.length<count;i++){
  const p=trees[i%trees.length];if(!p)break;
  const a=r()*6.28,l=.56+r()*3.10,x=p.x+Math.cos(a)*l,z=p.z+Math.sin(a)*l;
  if(!clear(x,z,.37,.34))continue;
  if(understory.some(q=>Math.hypot(q.x-x,q.z-z)<.42))continue;
  understory.push({x,y:rules.ground(x,z),z,yaw:r()*6.28,h:.33+r()*.66,w:.43+r()*.68,tex:3+i%2});
 }
 return {trees,understory};
}

const mat=(c,p={})=>new T.MeshStandardMaterial({color:c,roughness:.96,...p});
function inst(scene,g,m,entries){
 if(!entries.length)return null;
 const batch=new T.InstancedMesh(g,m,entries.length),pose=new T.Object3D();
 entries.forEach(([x,y,z,sx,sy,sz,yaw,lean,tint],i)=>{
  pose.position.set(x,y,z);pose.rotation.set(0,yaw,lean);pose.scale.set(sx,sy,sz);pose.updateMatrix();
  batch.setMatrixAt(i,pose.matrix);if(tint)batch.setColorAt(i,tint);
 });
 batch.computeBoundingSphere();scene.add(batch);return batch;
}
function fernGeometry(lite){
 const p=[],colors=[],ix=[],newColor=s=>new T.Color(s),dark=newColor('#365139'),light=newColor('#73915a');
 for(let i=0;i<(lite?3:5);i++){
  const a=i*2.39996,ux=Math.cos(a),uz=Math.sin(a),d=.54+(i%3)*.14;
  const n=lite?3:4;
  for(let j=0;j<n;j++){
   const t=(j+1)/n,x=t*d,y=Math.sin(t*2.02)*(.49+(i%2)*.07),w=.15*Math.sin((t+.16)*2.65),b=p.length/3;
   const add=(x,w,y,tint)=>{p.push(x*ux-w*uz,y,x*uz+w*ux);colors.push(tint.r,tint.g,tint.b);};
   add(x-.20,0,y*.65,dark);add(x+.074,-w,y-.048,light);add(x+.22,0,y+.052,light);add(x+.074,w,y-.048,light);ix.push(b,b+1,b+2,b,b+2,b+3);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();return g;
}

export function buildDenseWoodland(scene,rules,lite=false,atlases=[]){
 const {trees,understory}=planDenseWoodland(rules,lite);
 const group=new T.Group();group.name='Dense woodland layers';scene.add(group);
 const trunk=new T.CylinderGeometry(.37,1,1,lite?5:7,lite?1:4);
 const pos=trunk.attributes.position;
 for(let j=0;j<pos.count;j++){
  const y=pos.getY(j),x=pos.getX(j),z=pos.getZ(j),bend=(y+.5)**2*.35;
  pos.setXYZ(j,x*(1+.08*Math.cos(z*12))+bend,y,z*(1+.11*Math.sin(x*12)));
 }
 trunk.computeVertexNormals();
 const stems=[],leafForms=[[],[],[]],ferns=[];
 for(const [i,p] of trees.entries()){
   const tone=new T.Color(p.type?'#5d5949':'#78684d').multiplyScalar(.77+p.shade*.24);
   const width=.125+p.h*.023+p.type*.066;
   stems.push([p.x,p.y+p.h*.48,p.z,width,p.h*.99,width,p.yaw,.054*Math.sin(p.yaw),tone]);
   if(!lite||i%3===0)for(let k=0;k<(lite?1:2);k++){
    const a=p.yaw+2.41*k,dx=Math.cos(a),dz=Math.sin(a);
    stems.push([p.x+dx*.23,p.y+p.h*(.70+k*.044),p.z+dz*.23,width*.46,p.h*.29,width*.43,a,.49+Math.sin(a)*.29,tone]);
   }
   for(let k=0;k<(lite?2:4);k++){
    const a=p.yaw+k*2.399,spread=k===0?.16:.43+k*.13,width=p.w*(1.22-k*.113);
    leafForms[p.tex].push([p.x+Math.cos(a)*spread,p.y+p.h*(.78+k*.081),p.z+Math.sin(a)*spread,width,width*(.80+k*.023),1,a,.06*Math.sin(a),new T.Color('#ffffff').multiplyScalar(.83+.22*p.shade)]);
   }
 }
 inst(group,trunk,mat('#ffffff'),stems);
 const canopyGeo=new T.PlaneGeometry(1,1);
 for(let j=0;j<leafForms.length;j++){
  const map=atlases[j];if(!map)continue;
  if(lite){
   const m=new T.SpriteMaterial({map,alphaTest:.14,transparent:false,fog:true});
   for(const [x,y,z,w,h] of leafForms[j]){
    const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(w,h,1);o.userData.groveCard=true;group.add(o);
   }
  }else{
   // Each group is one reused alpha-cut branch texture, drawn in crossed outward planes.
   const m=mat('#c6ccb0',{map,alphaTest:.28,side:T.DoubleSide});
   inst(group,canopyGeo,m,leafForms[j].flatMap(p=>[p,[...p.slice(0,6),p[6]+Math.PI/2,...p.slice(7)]]));
  }
 }
 const palette=['#a5aa72','#8aa17e','#b4b281','#aabe95'],brushForms=[[],[]];
 understory.forEach((p,i)=>{
  if(!lite)ferns.push([p.x,p.y-.017,p.z,p.w,p.h,p.w,p.yaw,.032*Math.sin(p.yaw),new T.Color(palette[i%4])]);
  if(i%(lite?1:2)===0&&atlases[p.tex]){
   const w=(lite?2.75:2.35)*p.w,h=(lite?2.05:1.65)*p.h;
   brushForms[p.tex-3].push([p.x,p.y+h*.38,p.z,w,h,1,p.yaw,.08*Math.sin(p.yaw)]);
  }
 });
 for(let j=0;j<brushForms.length;j++){
  const map=atlases[j+3];if(!map)continue;
  if(lite){
   const m=new T.SpriteMaterial({map,alphaTest:.23,transparent:false,fog:true});
   for(const [x,y,z,w,h] of brushForms[j]){
    const card=new T.Sprite(m);card.position.set(x,y,z);card.scale.set(w,h,1);card.userData.thicketCard=true;group.add(card);
   }
  }else{
   const m=mat('#b3c19f',{map,alphaTest:.23,side:T.DoubleSide});
   inst(group,canopyGeo,m,brushForms[j]);
  }
 }
 if(!lite)inst(group,fernGeometry(false),mat('#ffffff',{side:T.DoubleSide,vertexColors:true}),ferns);
 const groveCount=deepGroves(group,rules,lite,atlases,canopyGeo);
 return {group,treeCount:trees.length,plantCount:understory.length,groveCount};
}

// Baked groups of crowns and mid-story growth fill the big gaps at a cost of
// one sprite per grove in Canvas, with the same three tiles reused on the GPU.
export function planDeepGroves(rules,lite){
 const rand=rnd(239216),ext=globalThis.QuokkaOutskirts,count=lite?44:64,result=[];
 for(let i=0;i<count;i++){
  const a=(i+.33)*6.283/count,r=19+rand()*12,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const h=4.55+rand()*2.6,w=h*(1.19+rand()*.19);
  if(rules.isBay(x,z)||rules.ground(x,z)<.20||ext?.inCoast(x,z)||ext?.path(x,z)<4.8||(z<-21&&Math.abs(x-4)<10.1))continue;
  if([[0,0],[-2.0,0],[2.0,0],[0,-2.0],[0,2.0]].some(([u,v])=>rules.footpath(x+u,z+v)))continue;
  result.push({x,z,h,w,a,style:i%3});
 }
 return result;
}
function deepGroves(group,rules,lite,atlases,plane){
 if(!atlases[0]?.image||typeof document==='undefined')return 0;
 const sheets=Array.from({length:3},(_,seed)=>{
  const c=document.createElement('canvas');c.width=384;c.height=256;
  const ctx=c.getContext('2d'),r=rnd(8912+seed*139);
  for(let i=0;i<5;i++){
   const x=40+i*75+(r()-.5)*39,y=20+r()*61,w=114+r()*48,h=113+r()*53;
   ctx.fillStyle=i%2?'#4e543e':'#424a38';ctx.beginPath();ctx.moveTo(x-3,249);ctx.lineTo(x+4,249);ctx.lineTo(x+8,y+h*.46);ctx.lineTo(x+4,y+h*.46);ctx.closePath();ctx.fill();
   ctx.drawImage(atlases[(seed+i)%3].image,x-w*.5,y,w,h);
   ctx.drawImage(atlases[(seed+i+1)%3].image,x-w*.57,y+.46*h,w*.93,h*.76);
  }
  for(let i=0;i<5;i++){
   const x=12+i*78+(r()-.5)*32,y=142+r()*38,w=104+r()*52,h=78+r()*31;
   const map=atlases[3+i%2]??atlases[seed];ctx.drawImage(map.image,x-w*.18,y,w,h);
  }
  // Let the footprint blend through bushes instead of a straight bottom edge.
  ctx.globalCompositeOperation='destination-in';const fade=ctx.createLinearGradient(0,218,0,256);
  fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00');ctx.fillStyle=fade;ctx.fillRect(0,0,384,256);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 });
 const batches=[[],[],[]],groves=planDeepGroves(rules,lite);
 for(const {x,z,h,w,a,style} of groves)batches[style].push([x,rules.ground(x,z)+h*.50-.23,z,w,h,1,a+Math.PI/2,0]);
 for(let i=0;i<3;i++){
  const map=sheets[i];
  if(lite){
   const m=new T.SpriteMaterial({map,alphaTest:.22,transparent:false,fog:true});
   for(const [x,y,z,w,h] of batches[i]){const o=new T.Sprite(m);o.position.set(x,y,z);o.scale.set(w,h,1);o.userData.deepGrove=true;group.add(o);}
  }else{
   const m=mat('#b1c3a1',{map,side:T.DoubleSide,alphaTest:.28});
   m.onBeforeCompile=(shader)=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a *= smoothstep(5.5,10.5,length(vViewPosition));\n#include <alphatest_fragment>');
   };
   inst(group,plane,m,batches[i].flatMap(p=>[p,[...p.slice(0,6),p[6]+Math.PI/2,0]]));
  }
 }
 return groves.length;
}
