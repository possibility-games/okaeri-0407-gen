import {leafAtlas} from './grove.js';
import {T,Y,X,Z,rng} from './world.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {build} from './woodland23.js';
import {villageLots,villageHouseScale} from './village-art.js';
import {soft} from './island-rules.mjs';

const file='art/Island25.glb',tau=Math.PI*2,clamp=T.MathUtils.clamp;
export function livingIsland(scene,world,outskirts,edge,Q,lite,debug){
 const group=new T.Group(),village=new T.Group(),distant=new T.Group(),critters=new T.Group(),flora=new T.Group();
 group.add(critters,flora);outskirts.root.add(village,distant);
 const seed=rng(1525),models={},staged=[],placed=[],flies=[],small=[],birds=[],lamps=[],stands=[];
 const geom=n=>models[n],matrix=new T.Object3D();
 let lights=null;
 const warm=new T.MeshBasicMaterial({color:0xffc965,fog:false});
 const tint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const wall=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const trees=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function obj(name,parent,mat=tint){
  const o=new T.Mesh(geom(name),mat);o.name=name;parent.add(o);return o;
 }
 function batch(name,parent,items,mat=solid){
  const o=new T.InstancedMesh(geom(name),mat,items.length);o.name=name;
  items.forEach(([x,y,z,a,s,v=s,w=s],i)=>{
   matrix.position.set(x,y,z);matrix.rotation.set(0,a,0);matrix.scale.set(s,v,w);
   matrix.updateMatrix();o.setMatrixAt(i,matrix.matrix);
  });
  parent.add(o);return o;
 }
 function cottages(){
  const road=outskirts.roadPath,lots=villageLots(edge,road);
  const roadPts=road.getPoints(96);
  const pane=new T.BoxGeometry(1,1,1);
  for(const {x,z,w,d,h,yaw,i} of lots){
   const house=obj('Cottage'+i%3,village,wall);
   const sign=i%2?-1:1,sx=w*villageHouseScale.x*sign,sy=h*villageHouseScale.y,sz=d*villageHouseScale.z;
   house.position.set(x,Y(x,z),z);house.rotation.y=yaw;house.scale.set(sx,sy,sz);
   house.receiveShadow=true;
   for(const a of [-1,1])for(const b of [-1,1]){
    const paneLight=new T.Mesh(pane,warm);paneLight.position.set(.235+a*.064,.62+b*.081,.555);
    paneLight.scale.set(.107,.137,.008);house.add(paneLight);lamps.push(paneLight);
   }
   const local=(n,u,v,angle=0)=>{
    const px=x+u*Math.cos(yaw)+v*Math.sin(yaw),pz=z-u*Math.sin(yaw)+v*Math.cos(yaw);
    if(roadPts.some(p=>(p.x-px)**2+(p.z-pz)**2<3.2))return;
    const p=obj(n,village);p.position.set(px,Y(px,pz),pz);p.rotation.y=angle+yaw;return p;
   };
   local(i%2?'Bench':'Bike',sign*1.22,sz*.5+1.37,.14*sign);
   if(i%2)local('Wash',-sign*2.92,-.2,1.51);
   const lamp=local('Lamp',-sign*1.87,sz*.5+1.52);
   if(lamp){const l=new T.Mesh(pane,warm);l.position.y=2.51;l.scale.set(.227,.304,.227);lamp.add(l);lamps.push(l);}
  }
  const existing=outskirts.root.getObjectByName('valley-village');
  if(existing)existing.children.filter(o=>o.name==='village-house'||o.name==='cottage-windows').forEach(o=>staged.push(o));
  for(const [t,side] of [[.09,1],[.20,-1],[.33,1],[.48,-1],[.72,1]]){
   const p=road.getPoint(t),v=road.getTangent(t),x=p.x+v.z*1.74*side,z=p.z-v.x*1.74*side;
   const lamp=obj('Lamp',village);lamp.position.set(x,Y(x,z),z);lamp.scale.setScalar(.89);
   const l=new T.Mesh(pane,warm);l.position.y=2.51;l.scale.set(.228,.304,.228);lamp.add(l);lamps.push(l);
  }
 }
 function batchLights(){
  const pane=lamps[0].geometry;
  lights=new T.InstancedMesh(pane,warm,lamps.length);
  village.updateMatrixWorld(true);
  lamps.forEach((o,i)=>{lights.setMatrixAt(i,o.matrixWorld);o.removeFromParent();});
  village.add(lights);lamps.length=0;
 }
 function ridges(){
  const positions=[],col=[],ix=[],tmp=new T.Color(),pines=[];
  const crownMat=new T.MeshBasicMaterial({map:leafAtlas(25102,true),side:T.DoubleSide,alphaTest:.21,color:0xcad6b5});
  models.RidgeLeaves=new T.PlaneGeometry(1,1);
  for(let j=0;j<=7;j++)for(let i=0;i<=94;i++){
   const a=-.34+i/94*2.48,rad=(36+j*3.7)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
   const x=Math.cos(a)*rad,z=Math.sin(a)*rad;
   const ab=soft(i/10)*soft((94-i)/10);
   const y=Y(x,z)-.5+ab*soft(j/3.7)*(2.3+1.6*Math.sin(a*7.1+j*.37)+.85*Math.cos(a*18.3)+.46*Math.sin(a*39));
   const k=positions.length/3;positions.push(x,y,z);
   tmp.set('#5c804d').multiplyScalar(.66+seed()*.38);col.push(tmp.r,tmp.g,tmp.b);
   if(j&&i)ix.push(k-96,k-95,k-1,k-95,k,k-1);
   if(i>4&&i<91&&j>0&&j<6&&seed()>.49)pines.push([x,y-.21,z,seed()*tau,2.5+seed()*3.9]);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);
  distant.add(new T.Mesh(g,trees));
  for(let q=0;q<6;q++){
   const list=pines.filter(p=>Math.floor((Math.atan2(p[2],p[0])+.34)*6/2.48)===q);
   if(!list.length)continue;
   batch('RidgeTree',distant,list,trees);
   const layers=[];
   for(const [x,y,z,a,h] of list)for(let j=0;j<4;j++){
    const t=j*2.399+a,w=(.87+.28*Math.cos(t))*h;
    layers.push([x+.15*h*Math.cos(t),y+(.65+j*.081)*h,z+.15*h*Math.sin(t),t,w,.77*h,1]);
   }
   stands.push(batch('RidgeLeaves',distant,layers,crownMat));
  }
 }
 function meadow(){
  for(const [x,z] of [[-6.8,5.8],[-2.9,5.15],[-7.8,-2],[20.6,4.7],[23.5,3],[17.56,17],[15.4,18.7],[-9,7.5],[-13.4,15.5],[-31.3,6.9],[4.85,-30.1],[8.5,-5.2]]){
   for(let i=0;i<6;i++){
    const u=x+seed()*2-1,v=z+seed()*1.75-.83;
    if(Q.footpath(u,v)||Q.isBay(u,v)||edge.path(u,v)<.93||Y(u,v)<.03)continue;
    placed.push([u,Y(u,v),v,seed()*tau,.64+seed()*.48]);
   }
  }
  for(let i=0;i<placed.length;i+=6)batch('WattleGold',flora,placed.slice(i,i+6),tint);
 }
 function wildlife(){
  for(let i=0;i<12;i++){
   const g=new T.Group();critters.add(g);
   const wings=[-1,1].map(s=>{const o=obj('Wing'+(i%2),g);o.scale.x=s;return o;});
   flies.push({g,wings});
  }
  for(const [x,z,kind] of [[-6.67,5.1,'Skink'],[21.54,3.5,'Skink'],[-12,13,'Skink'],[15.7,17.5,'Skink'],[-33.15,7.31,'Crab'],[-32.6,9.27,'Crab'],[-33.32,10.7,'Crab'],[11.36,8.62,'Crab']]){
   const g=obj(kind,critters),limbs=[-1,1].map(s=>{const l=obj(kind==='Crab'?'Claws':'Toes',g);l.scale.x=s;return l;});
   small.push({x,z,kind,g,limbs,panic:0,u:x,v:z});
  }
  for(const [x,z] of [[-5.91,4.10],[21.38,1.94],[1.33,-7.31],[-31.97,7.49],[16.96,18.33],[-13,15.9],[5.5,-31.95]]){
   const g=obj('Wren',critters),wings=[-1,1].map(s=>{const l=obj('Feather',g);l.position.set(.075*s,.177,0);l.scale.x=s;return l;});
   birds.push({x,z,g,wings,phase:0});
  }
 }
 function updateFauna(dt,t,x,z,night,wet,economy){
  let seen=0;
  for(const [i,{g,wings}] of flies.entries()){
   g.visible=night<.52&&wet<.56&&i<(economy?4:8);
   if(!g.visible)continue;
   const a=i*2.4+Math.sin(t*.31+i)*.39,h=2.18+(i%4)*1.26+Math.sin(t*.91+i*.81)*.72;
   const u=x+Math.sin(a)*h,v=z+Math.cos(a)*h;
   // A soft moving centre prevents new insects appearing with every step.
   const prev=g.userData,rate=1-Math.exp(-dt*.75);
   if(prev.u===undefined||Math.hypot(u-prev.u,v-prev.v)>9){prev.u=u;prev.v=v;}
   prev.u+=(u-prev.u)*rate;prev.v+=(v-prev.v)*rate;
   const xx=prev.u+.46*Math.cos(1.73*t+i),zz=prev.v+.44*Math.sin(1.13*t+i);
   if(Y(xx,zz)<Q.WATER+.1){g.visible=false;continue;}
   g.scale.setScalar(.76);g.position.set(xx,Y(xx,zz)+.72+.24*Math.cos(t*2.6+i)+.34*Math.sin(i*9+t*.52),zz);
   g.rotation.set(.27*Math.sin(2*t+i),Math.atan2(-Math.sin(t*1.73+i),Math.cos(t*1.13+i)),.16*Math.sin(i+t));
   wings.forEach((o,j)=>o.rotation.z=(j?1:-1)*(.42+.79*Math.sin(24*t+i)));seen++;
  }
  for(const o of small){
   const d=Math.hypot(x-o.x,z-o.z);o.g.visible=d<(economy?5.7:9);
   if(!o.g.visible)continue;
   const crab=o.kind==='Crab';o.panic=clamp(o.panic+(d<1.47?dt*3:-dt*.78),0,1);
   const a=.68*Math.sin(t*.78+o.z);
   const u=o.x+(crab?.21:.3)*a+(crab?0:o.panic*.71),v=o.z+(crab?o.panic*.93:.134*a);
   if(Y(u,v)>Q.WATER+.022){o.u=u;o.v=v;}
   o.g.position.set(o.u,Y(o.u,o.v)+.012,o.v);
   o.g.rotation.y=crab?1.54+.14*a:1.38+.19*Math.sin(t*(3+15*o.panic));
   o.limbs.forEach((l,k)=>l.rotation.y=(k?1:-1)*.28*Math.sin(t*(4+18*o.panic)));
   seen++;
  }
  for(const o of birds){
   const d=Math.hypot(x-o.x,z-o.z);o.g.visible=d<(economy?8:14)&&night<.62;
   if(!o.g.visible){o.phase=0;continue;}
   if(d<2.03&&!o.phase)o.phase=.01;
   if(o.phase)o.phase=Math.min(1,o.phase+dt*.22);
   if(o.phase===1&&d>3.1)o.phase=0;
   const ht=Math.sin(o.phase*Math.PI);
   const u=o.x+ht*1.51,v=o.z-ht*2.34;
   o.g.position.set(u,Y(u,v)+.01+ht*2.57+Math.max(0,Math.sin(t*3.14+o.z))**9*.12,v);
   o.g.rotation.y=ht>.05?(o.phase<.5?2.56:-.58):Math.atan2(x-u,z-v)+.28*Math.sin(t*2.5);
   o.wings.forEach((l,k)=>l.rotation.z=(k?1:-1)*(ht>.05?Math.sin(t*24)*.82:-1.39));seen++;
  }
  debug.wildlife25=String(seen);
 }
 let pal=null,asked=false,lastSpot=-1;
 const spots=[[-3.74,4.62],[20.44,3.6],[17.65,18.12],[-12.9,14.6],[2.65,-29.6],[-30.8,7.2]];
 function friend(dt,t,x,z,night,active){
  const i=active?spots.findIndex(([a,b])=>Math.hypot(x-a,z-b)<8):-1;
  if(i>=0&&!asked){
   asked=true;
   build('mobile',false).then(p=>{
    p.root.traverse(o=>{if(o.isMesh){
     if(o.material.map)o.visible=false;
     if(o.material.name==='Cotton'){o.material.vertexColors=false;o.material.color.set('#488c84');}
     o.castShadow=false;
    }});
    const shadow=new T.Mesh(new T.CircleGeometry(.294,16),new T.MeshBasicMaterial({color:0x222314,transparent:true,opacity:.37,depthWrite:false,side:T.DoubleSide}));
    shadow.rotation.x=-Math.PI/2;p.shadow=shadow;critters.add(shadow);
    p.anchor.scale.setScalar(.74);critters.add(p.anchor);pal=p;debug.companion='ready';
   }).catch(()=>{debug.companion='off';});
  }
  if(!pal)return;
  const {anchor,actions,mixer,bones}=pal;
  pal.shadow.visible=false;
  anchor.visible=i!==-1&&night<.84;if(!anchor.visible)return;
  const [u,v]=spots[i],d=Math.hypot(x-u,z-v);
  const watch=1-soft((d-1.6)/2.7);
  const a=t*.63+i*.8,rx=Math.sin(a),rz=.48*Math.cos(a);
  if(lastSpot!==i){anchor.position.set(u,Y(u,v),v);lastSpot=i;}
  const b=anchor.position;
  const dx=b.x-x,dz=b.z-z,len=Math.max(.03,Math.hypot(dx,dz)),retreat=soft((1.25-len)/.69);
  const mx=(u+.84*rx*(1-watch)-b.x)*.9+dx/len*retreat*1.47,mz=(v+.71*rz*(1-watch)-b.z)*.9+dz/len*retreat*1.47;
  const tx=b.x+mx*dt,tz=b.z+mz*dt;
  const ok=Y(tx,tz)>.01&&!Q.strollCollision(tx/.055+358,tz/.055+300,4,false);
  if(ok)b.set(tx,Y(tx,tz),tz);
  pal.shadow.visible=true;pal.shadow.position.set(b.x,b.y+.025,b.z);pal.shadow.rotation.set(-Math.PI/2+Math.atan((Y(b.x,b.z-.15)-Y(b.x,b.z+.15))/.30),Math.atan((Y(b.x-.15,b.z)-Y(b.x+.15,b.z))/.30),0);
  const moving=ok?soft(Math.hypot(mx,mz)*2.4):0,rot=watch>.42?Math.atan2(-dx,-dz):Math.atan2(mx,mz);
  const angle=rot-anchor.rotation.y;anchor.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*6));
  for(const [name,action] of Object.entries(actions)){
   action.time=(t*(name==='Walk'?1.46:.36)%1)*action.getClip().duration;
   action.setEffectiveWeight(name==='Walk'?moving:name==='Idle'?1-moving:0);
  }
  pal.sample();bones.Head.rotateZ(Math.sin(t*1.9)*.17*watch);bones.Head.rotateX(-.15*watch);
  bones.EarL?.rotateZ(.16*Math.sin(t*5));
 }
 let ready=false;
 function install(data){
  data.scene.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,c=g.attributes.color;
   if(lite){const arr=new Float32Array(3*c.count);for(let k=0;k<c.count;k++)arr.set([c.getX(k),c.getY(k),c.getZ(k)],k*3);g.setAttribute('color',new T.BufferAttribute(arr,3));}
   models[o.name]=g;
  });
  if(!lite){cottages();batchLights();ridges();meadow();}
  wildlife();scene.add(group);ready=true;debug.island='ready';
 }
 new GLTFLoader().loadAsync(new URL(file,import.meta.url).href).then(install).catch(err=>{debug.island='fallback';console.warn('Island25',err);});
 return {update(dt,t,p,night,dusk,sky,walk,economy){
  if(!ready)return;
  const x=p.x,z=p.y;
  village.visible=walk&&z< -15;distant.visible=walk;
  for(const o of staged)o.visible=!village.visible&&o.name==='village-house';
  if(lights)lights.visible=night>.15||dusk>.36;
  warm.color.setRGB(1.37,.83-.14*night,.24);
  for(const o of flora.children){
   if(o.boundingSphere===null)o.computeBoundingSphere();
   const c=o.boundingSphere.center;
   o.visible=(c.x-x)**2+(c.z-z)**2<(economy?8:13)**2;
   o.count=economy?Math.ceil(o.instanceMatrix.count*.6):o.instanceMatrix.count;
  }
  for(const s of stands)s.count=economy?Math.ceil(s.instanceMatrix.count*.75):s.instanceMatrix.count;
  trees.color.setRGB(1-.71*night,1-.64*night-.27*dusk,1-.42*night-.54*dusk);
  tint.color.setRGB(1-.73*night,1-.69*night-.22*dusk,1-.47*night-.42*dusk).multiplyScalar(1-.33*sky.cloud);
  critters.visible=walk;
  if(walk)updateFauna(dt,t,x,z,night,sky.rain,economy||lite);
  if(!lite)friend(dt,t,x,z,night,walk);
 }};
}
