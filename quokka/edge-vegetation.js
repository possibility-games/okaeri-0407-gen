import {T,Y,rng,standard} from './world.js';

import {leafAtlas} from './grove.js';

const smooth=(a,b,n)=>{const t=Math.max(0,Math.min(1,(n-a)/(b-a)));return t*t*(3-2*t);};

// The same palette transition drives both the ground and the planted layers.
export function edgeTerrainTint(x,z){
 const irregular=Math.sin(x*.83+z*.19)*1.18+Math.cos(x*.34-z*.53)*.67;
 const north=-z;
 const field=smooth(26,38,north+irregular)*(1-smooth(22,37,Math.abs(x-3)));
 const town=smooth(43,63,north+irregular)*(1-smooth(15,30,Math.abs(x-4)));
 const rim=smooth(25.5,34,Math.max(x,z,-x*.85)+irregular);
 return {meadow:Math.max(rim*.68,field*(1-town*.76)),verge:town*.72};
}

function tuftGeometry(lite){
 const positions=[],colors=[],indices=[];
 const random=rng(1623),green=new T.Color('#809363'),stem=new T.Color('#3c4e34'),tip=new T.Color('#bac28a');
 for(let i=0;i<(lite?3:5);i++){
  const a=i*2.399+random()*.25,dx=Math.cos(a),dz=Math.sin(a),r=.055+.15*random(),w=.038+.051*random(),h=.27+.30*random(),bend=.11+.31*random();
  const b=positions.length/3;
  const add=(d,y,x,c)=>{positions.push(dx*d-dz*x,y,dz*d+dx*x);colors.push(c.r,c.g,c.b);};
  add(r,0,-w,stem);add(r,0,w,stem);add(r+bend*.35,h*.57,-w*.60,green);add(r+bend*.35,h*.57,w*.60,green);add(r+bend,h,0,tip);
  indices.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();return g;
}

export function edgeVegetation(root,lite,data,roadPath){
 const random=rng(87421),obstacles=globalThis.QuokkaStealth?.obstacles??[],grass=[],limbs=[],crowns=[];
 const tint=(hex)=>new T.Color(hex).multiplyScalar(.81+random()*.43);
 const add=(list,x,y,z,sx,sy,sz,a,c)=>list.push({x,y,z,sx,sy,sz,a,c});
 const dry=(x,z,h)=>h>.12&&!data.inCoast(x,z)&&!globalThis.QuokkaStealth?.isBay(x,z);
 const clear=(x,z)=>!obstacles.some(o=>Math.hypot(o.x-data.u(x),o.y-data.v(z))<o.r+10);
 const shade=['#a8b288','#b9af78','#8eac83','#aeb495'];
 const scrub=['#586f49','#758652','#6f8349','#617951'];
 const plant=(x,z,scale,index)=>add(grass,x,Y(x,z)-.028,z,scale*(.90+random()*.35),scale,scale,.25+random()*6.03,tint(shade[index%shade.length]));
 const bush=(x,z,height,index)=>{
  const y=Y(x,z),a=random()*6.28,b=.65+random()*.29;
  add(limbs,x,y+height*.32,z,height*.12,height*.67,height*.12,a,tint('#655842'));
  add(crowns,x,y+height*.66,z,height*.42,height*.51,height*.44,a,tint(scrub[index%4]));
  if(!lite||index%2===0)for(let j=0;j<2;j++){
   const dir=a+j*2.38,r=height*.24;
   const px=x+Math.cos(dir)*r,pz=z+Math.sin(dir)*r;
   if(dry(px,pz,Y(px,pz)))add(crowns,px,y+height*.62*b,pz,height*.33,height*(.27+random()*.10),height*.34,dir,tint(scrub[(index+j+1)%4]));
  }
 };
 // Keep the established forest paths open; cluster the margin growth along the natural contours.
 for(let i=0;i<(lite?222:470);i++){
  const side=i%4,p=29+random()*7,q=-31+random()*63;
  const x=side===0?p:side===1?q:side===2?-p:q,z=side===0?q:side===1?p:side===2?q:-p;
  if(!dry(x,z,Y(x,z))||data.path(x,z)<1.4||!clear(x,z))continue;
  const patch=.5+.5*Math.sin(x*.76+z*.24)*Math.cos(x*.31-z*.81);
  if(patch<.21&&random()<.78)continue;
  plant(x,z,.66+random()*.87+patch*.19,i);
  if(i%(lite?15:19)===0&&!data.inCity(x,z))bush(x,z,.48+random()*.92,i);
 }
 // Road shoulders stay clear in front, then gradually pick up taller hedgerows toward town.
 if(roadPath)for(let i=0;i<(lite?88:164);i++){
  const t=.08+random()*.88,p=roadPath.getPoint(t),tangent=roadPath.getTangent(t);
  const side=i%2===0?1:-1,gap=1.38+t*.54+random()*(4.1+t*7.7),along=(random()-.5)*.68;
  const x=p.x+tangent.z*gap*side+tangent.x*along,z=p.z-tangent.x*gap*side+tangent.z*along;
  if(!dry(x,z,Y(x,z))||(z>-34.7&&x>-.6&&x<9.8))continue;
  plant(x,z,(.74+random()*.88)*(1-t*.27),i);
  if(i%(lite?6:7)===0&&gap>2.1){
   const meadow=1-smooth(.32,.88,t);
   bush(x,z,.47+meadow*.84+random()*.62,i);
  }
 }
 function make(geometry,material,entries){
  if(!entries.length)return;
  const batch=new T.InstancedMesh(geometry,material,entries.length),pose=new T.Object3D();
  entries.forEach((v,i)=>{
   pose.position.set(v.x,v.y,v.z);pose.rotation.set(0,v.a,0);pose.scale.set(v.sx,v.sy,v.sz);
   pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);batch.setColorAt(i,v.c);
  });
  batch.computeBoundingSphere();root.add(batch);
 }
 make(tuftGeometry(lite),standard('#ffffff',{vertexColors:true,side:T.DoubleSide}),grass);
 make(new T.CylinderGeometry(.54,1,1,lite?4:6),standard('#ffffff'),limbs);
 const leafMats=typeof document==='undefined'?null:[1419,2123,3601,4101].map(seed=>new T.SpriteMaterial({map:leafAtlas(seed,true),alphaTest:.09}));
 if(leafMats)crowns.forEach((v,i)=>{
  const card=new T.Sprite(leafMats[i%leafMats.length]);card.position.set(v.x,v.y-.10*v.sy,v.z);
  card.scale.set(v.sx*3.7,v.sy*2.65,1);card.userData.groveCard=true;root.add(card);
 });
 else make(new T.IcosahedronGeometry(1,lite?0:1),standard('#ffffff'),crowns);
 return {tufts:grass.length,shrubs:limbs.length};
}
