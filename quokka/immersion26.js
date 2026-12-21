import {T,Y,rng} from './world.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
const file='art/Relief26.png';
const clamp=T.MathUtils.clamp;
export function immersion(scene,world,outskirts,renderer,camera,edge,Q,lite){
 const rand=rng(2642),places=[],stone=new T.IcosahedronGeometry(1,1),block=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,10);
 const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide});
 if(!lite){
  const tex=new T.TextureLoader().load(new URL(file,import.meta.url).href);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  surface.bumpMap=tex;surface.bumpScale=.034;surface.roughnessMap=tex;
  const known=new Set();
  scene.traverse(o=>{
   if(!o.material?.isMeshStandardMaterial||known.has(o.material)||!o.geometry.attributes.uv)return;
   const m=o.material;
   if(o.userData.cpuSurface==='ground'||o.userData.cpuSurface==='rock'||m.map===scene.userData.barkMap||m.map===scene.userData.rockMap){
    known.add(m);m.bumpMap=tex;m.bumpScale=o.userData.cpuSurface==='ground'?.043:.067;
    m.roughnessMap=tex;m.aoMap=tex;m.aoMapIntensity=.62;
   }
  });
 }
 function patch(x,z,reach,name,build){
  const group=new T.Group(),parts=[];outskirts.root.add(group);
  const add=(geo,c,u,h,v,w,y,d,a=0,b=0,k=0)=>{
   const g=geo.index?geo.toNonIndexed():geo.clone(),C=new T.Color(c),arr=[];
   for(let i=0;i<g.attributes.position.count;i++)arr.push(C.r,C.g,C.b);
   g.setAttribute('color',new T.Float32BufferAttribute(arr,3));
   g.scale(w,y,d);g.rotateX(a);g.rotateY(b);g.rotateZ(k);g.translate(x+u,h,z+v);parts.push(g);
  };
  const y=Y(x,z);
  build(add,y,group);
  const o=new T.Mesh(mergeGeometries(parts),surface);o.receiveShadow=true;o.castShadow=!lite;group.add(o);
  places.push({x,z,reach,group,name});
 }
 const wood='#845638',cream='#fff1ce',slate='#3d5856';
 patch(-27,1,15,'潮音の洞窟',(add,y)=>{
  for(let j=-3;j<=3;j++){
   const v=j*.83,h=Y(-27,1+v);
   for(let i=0;i<=8;i++){
    const a=i*Math.PI/8,u=Math.cos(a)*2.33;
    const high=.49+Math.sin(a)*2.51;
    add(stone,['#928675','#706e5d','#b4a690','#6b7060'][(i+j+4)%4],u,h+high,v,.87+rand()*.28,.83+rand()*.45,.89,.19*rand(),.3*rand(),a-.3);
   }
   for(let i=0;i<6;i++){
    const u=(i%2?1:-1)*(1.24+rand()*.34);
    add(stone,'#84cfc1',u,Y(-27+u,1+v)+.08,v+rand()*.28,.041,.15+rand()*.22,.058,0,0,u*.22);
   }
  }
 });
 patch(-11,14,15,'木漏れ日の回廊',(add,y)=>{
  for(let j=-3;j<=3;j++){
   const v=j*1.38,h=Y(-11,14+v);
   for(const s of [-1,1]){
    add(round,wood,s*1.84,h+1.55,v,.138,4.62,.146,0,0,s*.13);
    add(round,wood,s*1.02,h+3.12,v,.09,2.03,.094,0,0,s*1.09);
    for(let n=0;n<4;n++)add(stone,['#376347','#5a8640','#889d52'][(j+n+3)%3],s*(.38+rand()*1.52),h+3.56+rand()*.6,v+rand()*.6,1.04,.58,.79,rand(),rand());
   }
  }
 });
 patch(15,18.9,14,'風の花畑',(add,y,group)=>{
  const n=lite?42:410,flowers=new T.InstancedMesh(new T.SphereGeometry(1,5,3),surface.clone(),n),stems=new T.InstancedMesh(round,surface.clone(),n);
  for(const m of [flowers,stems]){m.material.vertexColors=false;m.material.bumpMap=null;m.material.roughnessMap=null;group.add(m);}
  const pose=new T.Object3D();
  for(let j=0;j<n;j++){
   const u=rand()*8-4,v=rand()*4.1-2,xx=15+u,zz=18.9+v,b=Y(xx,zz);
   const h=b<.07||Q.footpath(xx,zz)?0:.18+rand()*.28;
   pose.position.set(xx,b+h/2,zz);pose.scale.set(.006,h,.006);pose.updateMatrix();stems.setMatrixAt(j,pose.matrix);stems.setColorAt(j,new T.Color('#728a32'));
   pose.position.y=b+h;pose.scale.set(h*.16,h*.066,h*.16);pose.updateMatrix();flowers.setMatrixAt(j,pose.matrix);
   flowers.setColorAt(j,new T.Color(['#fff4bb','#ffac29','#d29cea','#ff815e'][Math.floor(2+1.86*Math.sin(u+v*.8+rand()*.94))]));
  }
  add(block,wood,3.48,y+.35,1.4,.07,.88,.07);add(block,cream,3.48,y+.71,1.4,.79,.22,.07);
 });
 patch(5.9,-32,14,'岬の展望台',(add,y)=>{
  add(round,slate,0,y+.43,0,.061,1.28,.061);
  add(round,'#b2874e',0,y+1.12,0,.121,.65,.121,1.26);
  add(round,slate,0,y+1.03,-.31,.145,.11,.145,1.26);
  for(const i of [-1,1])add(block,wood,1.9+i*.67,y+.17,0,.092,.58,.31);
  add(block,'#c18d58',1.9,y+.48,0,1.82,.102,.42);
 });
 patch(-32,15,18,'貝殻の入江',(add,y)=>{
  for(let j=0;j<42;j++){
   const u=rand()*3-1,v=rand()*4-2,h=Y(-32+u,15+v);
   if(h>-.16)add(stone,j%2?'#fff1ca':'#df9762',u,h+.025,v,.1,.035,.066,0,rand()*5);
  }
 });
 patch(-37.3,8.15,22,'西の船着場',(add,y)=>{
  const h=.18;
  for(let i=0;i<24;i++){
   add(block,i%2?'#aa855b':'#b3936e',1.8-i*.32,h,0,.308,.115,1.6);
   if(i%5===0)for(const s of [-1,1])add(round,wood,1.8-i*.32,-.49,s*.76,.078,2.16,.078);
  }
  for(const s of [-1,1])add(block,wood,-1.63,h+.32,s*.76,6.58,.07,.067);
 });
 patch(9.5,-39.6,29,'灯台前のカフェ',(add,y,group)=>{
  add(block,'#d2a377',0,y+1,0,4.5,2.46,2.51);
  add(block,slate,0,y+2.32,0,4.93,.26,2.95);
  add(block,'#354d44',0,y+1.31,1.29,3.91,1.16,.1);
  for(let i=0;i<13;i++)add(block,i%2?'#ae4f36':cream,(i-6)*.35,y+1.96,1.73,.35,.08,1.14,.24);
  add(block,wood,0,y+.79,1.51,4.5,.15,.58);
  for(let j=-1;j<=1;j++){
   const x=j*1.62;
   add(round,cream,x,y+.56,2.87,.43,.07,.43);add(round,wood,x,y+.23,2.87,.051,.64,.051);
   for(const s of [-1,1])add(block,wood,x+s*.55,y+.17,2.87,.32,.44,.33);
  }
  add(block,'#a59b87',-2.89,y-.1,1.22,1.08,.14,6.9);
  const cv=document.createElement('canvas');cv.width=512;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#183f38';c.fillRect(0,0,512,96);c.fillStyle='#ffebbc';c.font='bold 50px serif';c.textAlign='center';c.fillText('ISLAND  CAFÉ',256,65);
  const logo=new T.Mesh(new T.PlaneGeometry(3.12,.59),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)}));logo.position.set(9.5,y+2.63,-38.06);group.add(logo);
 });
 let boost=0,lastPlace='',age=0;
 const rim=new T.DirectionalLight(0xffd199,.55);rim.target=world.sun.target;scene.add(rim);
 const hint=document.getElementById('place26');
 return {update(dt,p,move,run,local,studio,hour,dusk,night,sky,walk,time,economy){
  const approach=1-Math.exp(-dt*4.7);
  boost+=((local||studio?0:run?1:Math.min(1,move)*.38)-boost)*approach;
  const fov=(camera.aspect<.86?57:49)+boost*5.6;
  if(Math.abs(camera.fov-fov)>.02){camera.fov=fov;camera.updateProjectionMatrix();}
  const sun=hour===0?.87:1;
  world.sun.intensity*=sun;world.sun.color.g*=1-.084*sun;world.sun.color.b*=hour===0?.77:.92;
  rim.position.set(p.x+5,9,p.y-8);rim.intensity=(.49+.34*dusk)*(1-.75*sky.cloud)*(1-.76*night);
  const exposure=1.055+.072*Math.sin(time*.23)*.17+.065*dusk+.115*night;
  renderer.toneMappingExposure+=(exposure-renderer.toneMappingExposure)*(studio?1:approach);
  let active='';
  for(const o of places){
   const d=Math.hypot(o.x-p.x,o.z-p.y);
   o.group.visible=walk&&d<o.reach;
   if(d<(o.x<-36?4.8:3.6)&&walk)active=o.name;
  }
  if(active!==lastPlace){lastPlace=active;age=2.6;hint.textContent=active;}
  age-=dt;hint.hidden=!active||age<=0||studio;
 }};
}
