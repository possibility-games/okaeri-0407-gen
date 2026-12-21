import {buildVillageVerges} from './village-verges.js';
import {forestHorizon} from './forest-horizon.js';
import {overlookFence} from './overlook-fence.js';
import {addVillageArt} from './village-art.js';
import {villagePeople} from './village-people.js';
import {T,Y,rng,mesh,standard} from './world.js';
import {branchAtlas,leafAtlas,deckle} from './grove.js';
import {edgeVegetation} from './edge-vegetation.js';
import {distantViews} from './distant-views.js';
const mat=(c,opt)=>standard(c,opt);
function label(text,color){
 const c=document.createElement('canvas');c.width=420;c.height=99;const s=c.getContext('2d');
 s.fillStyle='#28362c';s.fillRect(0,0,420,99);s.strokeStyle=color;s.lineWidth=3;s.strokeRect(7,7,406,85);
 s.font='bold 42px system-ui';s.fillStyle='#fff0cf';s.textAlign='center';s.textBaseline='middle';s.fillText(text,210,50);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,side:T.DoubleSide});
}
export function outskirtsArt(scene,lite,data){
 const root=new T.Group();scene.add(root);const views=distantViews(root);
 const rnd=rng(23471), box=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,lite?0:1),pine=new T.ConeGeometry(1,1,lite?6:9);
 const rocks=['#798176','#8b8578','#807568','#aaa89a'].map(c=>mat(c));
 const woods=['#69513d','#705a42'].map(c=>mat(c));
 const leaves=['#516846','#445c43','#436044','#627957'].map(c=>mat(c));
 if(!lite){
  for(const m of rocks){
   m.map=m.bumpMap=scene.userData.rockMap;m.bumpScale=.076;
  }
  const v=stone.attributes.position;
  for(let j=0;j<v.count;j++){
   const x=v.getX(j),y=v.getY(j),z=v.getZ(j),r=.97+.15*Math.sin(7*x+3*y+z)*Math.cos(6*z-x);
   v.setXYZ(j,(x+.15*y)*r,y*r,z*r);
  }
  stone.computeVertexNormals();
  for(const m of woods){m.map=scene.userData.barkMap;m.color.multiplyScalar(1.25);}
 }
 const plank=(x,y,z,a,b,c,m=woods[0])=>mesh(root,box,m,x,y,z,a,b,c);
 const sign=(x,z,name,yaw,color)=>{
  const y=Y(x,z);for(const s of [-1,1])plank(x+s*.38*Math.cos(yaw),y+.63,z-s*.38*Math.sin(yaw),.09,1.23,.10);
  const o=mesh(root,new T.PlaneGeometry(1.42,.35),label(name,color),x+Math.sin(yaw)*.085,y+.98,z+Math.cos(yaw)*.085);
  o.rotation.y=yaw;o.userData.cpuPrint=true;
 };
 sign(-19.2,4.15,'← 潮風の浜',0,'#90b9aa');
 sign(.8,-21.4,'↑ 街を望む高台',0,'#d0c1a4');
 sign(-33.3,9.85,'潮風の浜',Math.PI/2,'#90b9aa');
 sign(6.2,-33.0,'街を望む高台',0,'#d0c1a4');
 overlookFence(root,data.outer);
 for(let i=0;i<(lite?52:88);i++){
  const x=-35.4+rnd()*10.8,z=-5+rnd()*31;
  if(data.path(x,z)<1.22||Y(x,z)<-.29)continue;
  const r=.13+rnd()*.83,o=mesh(root,stone,rocks[i%4],x,Y(x,z)+r*.20,z,r*(1.1+rnd()*.5),r*.56,r*.94);o.rotation.set(rnd()*.39,rnd()*6,rnd()*.34);
 }
 const coastMats=[branchAtlas(2311),branchAtlas(4104),leafAtlas(776,true),leafAtlas(1907,true)].map(map=>new T.SpriteMaterial({map,alphaTest:.11,fog:true}));
 const forest=forestHorizon(root,lite,[branchAtlas(2311),branchAtlas(4104),branchAtlas(93),leafAtlas(776,true),leafAtlas(1907,true)]);
 const coastalLeaves=[],newTrees=[];
 const billboard=(map,x,y,z,w,h)=>{
  const o=new T.Sprite(coastMats[map]);o.userData.groveCard=true;o.position.set(x,y,z);o.scale.set(w,h,1);root.add(o);return o;
 };
 const barkMat=mat('#ffffff',{vertexColors:true,map:scene.userData.barkMap||null});
 for(let i=0;i<(lite?29:48);i++){
  const west=i%2===0,x=west?-31.8+rnd()*10.1:-12+rnd()*27,z=west?-8+rnd()*31:-33+rnd()*11;
  if(west&&((Math.abs(x+27)<2&&Math.abs(z-1)<4)||(x<-28.4&&Math.abs(z-15)<2.5)))continue;
  if(data.path(x,z)<(west?2.65:1.9)||data.inCoast(x,z)||(west&&z>3.7&&z<12.1&&x<-27)||(z<-30&&x>-2&&x<10))continue;
  const y=Y(x,z),h=2.7+rnd()*3.70,a=rnd()*Math.PI*2,dx=Math.cos(a)*.47,dz=Math.sin(a)*.47;
  const bend=new T.CatmullRomCurve3([new T.Vector3(x,y-.06,z),new T.Vector3(x+dx*.36,y+h*.46,z+dz*.09),new T.Vector3(x+dx,y+h*.86,z+dz)]);
  const trunk=mesh(root,deckle(bend,lite,.132+rnd()*.105,85+i,i%3),barkMat);trunk.geometry.computeBoundingSphere();trunk.userData.groveWood=true;
  newTrees.push({trunk,x,y,z,r:.22});
  for(const side of [-1,1]){
   const w=h*(.57+rnd()*.22),sx=x+dx+side*(.47+rnd()*.30),sz=z+dz+(rnd()-.5)*.80;
   billboard(i%2,sx,y+h*(.79+rnd()*.13),sz,w,w*.68);
  }
 }
 const blades=new T.BufferGeometry(),grassP=[],grassI=[];
 for(let i=0;i<9;i++){
  const ax=(i/9)*Math.PI*2,r=.075+rnd()*.18,h=.21+rnd()*.32,wx=Math.cos(ax),wz=Math.sin(ax),b=grassP.length/3;
  grassP.push(wx*r,0,wz*r, wx*r-wz*.058,0,wz*r+wx*.058, wx*(r+.22),h,wz*(r+.22));
  grassI.push(b,b+1,b+2);
 }
 blades.setAttribute('position',new T.Float32BufferAttribute(grassP,3));blades.setIndex(grassI);blades.computeVertexNormals();
 const grasses=['#576543','#78845a','#8d9060'].map(c=>mat(c,{side:T.DoubleSide}));
 for(let i=0;i<(lite?65:116);i++){
  const x=-33.9+rnd()*13.3,z=-2.7+rnd()*24.2;
  if(data.path(x,z)<.73||Y(x,z)<.08)continue;
  const s=.46+rnd()*.96,y=Y(x,z);
  const p=mesh(root,blades,grasses[i%3],x,y-.012,z,s,s,s);p.rotation.y=rnd()*6.28;
  coastalLeaves.push({p,p0:p.rotation.y,s,phase:rnd()*6.28});
  if(i%7===0&&data.path(x,z)>1.45){
   billboard(2+i%2,x,y+.32,z,1.39+1.5*rnd(),.93+rnd()*.52);
  }
 }
 // Unwalkable middle distance: the path continues down into a valley, then winds between low houses.
 const roadPath=new T.CatmullRomCurve3([[4.25,-33.8],[4.3,-36.9],[3.95,-39.1],[.6,-43],[-4.2,-47.2],[-1.5,-52.8],[6.8,-57.4],[10.8,-62]].map(([x,z])=>new T.Vector3(x,Y(x,z)+.07,z)));
 edgeVegetation(root,lite,data,roadPath);
 // Stagger textured trees just inside and beyond the walking boundary.
 // Border foliage is visual only and leaves both actual paths open.
 const borderRandom=rng(61927),borderForms=[],footprints=[];
 const borderTree=new T.CylinderGeometry(.049,.145,1,lite?4:7);
 for(let i=0;i<(lite?175:345);i++){
  const e=i%5,k=26+borderRandom()*15,q=-38+borderRandom()*78;
  let x=e===0?-k:e===1?k:q,z=e<2?q:e===2?k:-k;
  if(e===4){x=-29+borderRandom()*66;z=-40-borderRandom()*16;}
  const y=Y(x,z)-.08;
  if(y<.19||data.inCoast(x,z)||data.path(x,z)<2.75||data.inCity(x,z))continue;
  if(z<-32&&(Math.abs(x-4.2)<(z<-40?13:10.2)||Math.abs(x+1)<14&&z<-44))continue;
  if(footprints.some(([a,b])=>Math.hypot(a-x,b-z)<(lite?2.8:2.06)))continue;
  footprints.push([x,z]);
  const h=2.95+borderRandom()*3.28,lean=(borderRandom()-.5)*.42;
  if((x<-26&&Math.abs(z-15)<2.8)||(Math.abs(x+27)<2.3&&Math.abs(z-1)<4.25)){if(i%3===0){borderRandom();borderRandom()}continue;}
  borderForms.push([x,y,z,h,lean,i]);
  billboard(i%2,x+lean*.6,y+h*.80,z,h*.68,h*.53);
  if(!lite||i%2===0)billboard((i+1)%2,x-lean*.65-.3,y+h*.69,z+.19,h*.58,h*.45);
  if(i%3!==0){const under=billboard(2+i%2,x+.66,y+.50,z-.48,2.16+borderRandom()*.85,1.30+borderRandom()*.54);under.userData.thicketCard=true;}
 }
 if(borderForms.length){
  const batch=new T.InstancedMesh(borderTree,woods[0],borderForms.length),pose=new T.Object3D();
  borderForms.forEach(([x,y,z,h,lean,i],j)=>{
   pose.position.set(x,y+h*.42,z);pose.scale.set(1,h*.90,1);pose.rotation.set(0,i*2.399,lean*.45);
   pose.updateMatrix();batch.setMatrixAt(j,pose.matrix);
   batch.setColorAt(j,new T.Color().setScalar(.69+(i%5)*.095));
  });
  batch.computeBoundingSphere();root.add(batch);
 }
 const roadV=[],roadI=[],roadSteps=42;
 for(let i=0;i<=roadSteps;i++){
  const t=i/roadSteps,p=roadPath.getPoint(t),a=roadPath.getTangent(t),w=.46+.71*t;
  for(const sign of [-1,1]){const x=p.x+a.z*w*sign,z=p.z-a.x*w*sign;roadV.push(x,Y(x,z)+.052,z);}
  const k=i*2;if(i)roadI.push(k-2,k-1,k,k,k-1,k+1);
 }
 const roadGeo=new T.BufferGeometry();roadGeo.setAttribute('position',new T.Float32BufferAttribute(roadV,3));roadGeo.setIndex(roadI);roadGeo.computeVertexNormals();
 mesh(root,roadGeo,mat('#9b8c71',{side:T.DoubleSide}));
 const village=addVillageArt(root,lite,data,roadPath);
 buildVillageVerges(root,lite,data,roadPath,coastMats.slice(2));
 const villagers=villagePeople(root,lite,roadPath);
 // Same world-space shader as the wading area: no material jump at the offshore join.
 const oceanStart=-45.75,oceanStep=14;
 const seaMaterial=lite?new T.MeshBasicMaterial({side:T.DoubleSide,fog:false}):scene.userData.coastWaterMaterial;
 const tile=new T.PlaneGeometry(oceanStep+.015,14.015,lite?3:1,lite?2:1);
 tile.setAttribute('floor25',new T.Float32BufferAttribute(new Float32Array(tile.attributes.position.count).fill(.8),1));tile.setAttribute('rim24',new T.Float32BufferAttribute(new Float32Array(tile.attributes.position.count),1));
 tile.setAttribute('shallow',new T.Float32BufferAttribute(new Float32Array(tile.attributes.position.count),1));
 for(let i=0;i<8;i++)for(let j=-5;j<=5;j++){
  const o=mesh(root,tile,seaMaterial,oceanStart-(i+.5)*oceanStep,-.188,j*14);
  o.rotation.x=-Math.PI/2;o.userData.oceanHorizon=true;
 }
 const waveMat=new T.MeshBasicMaterial({color:'#b7d5c5',transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}),waves=[];
 for(let j=0;j<(lite?24:42);j++){
  const z=-18+rnd()*49,x=data.shore(z)-.68-rnd()*5.8;
  if(Y(x,z)>-.195)continue;
  const o=mesh(root,new T.PlaneGeometry(.095+rnd()*.24,1+rnd()*2.4),waveMat,x,-.176,z);o.rotation.x=-Math.PI/2;waves.push({o,x,z,phase:rnd()*6});
 }
 // Stepped roof lines, recessed dark bands, copper crowns and a few roof services make a distant city silhouette.
 const buildings=new T.Group();buildings.position.z=-16.0;buildings.scale.y=.93;root.add(buildings);
 const colors=[0x6f7f87,0x587281,0x879697,0x7b858b,0x586371,0x8d9189],towerData=[
  [-20,-53,4.1,7.7,3.8],[-14,-56,4.4,11,3.4],[-7.8,-51,4.1,8.4,3.1],[-3.1,-58,4.7,13.1,4.3],[2.9,-54,3.75,14.15,3.7],[8.4,-60,4.5,11.3,4.7],[12.9,-52,4.4,9.0,3.7],[17,-57,3.2,13.25,3.4],[22.1,-51,4.8,6.6,4.4],[28,-57,5.6,10.4,4.8],[33,-56,4.1,8.2,4.0]];
 const cityMaterials=[],windows=[];
 const cityBase=mat('#545f63',{fog:false});
 mesh(buildings,box,cityBase,6,-.02,-56,64,1.17,20);
 const road=mat('#676d70',{fog:false});
 for(let j=0;j<3;j++)mesh(buildings,box,road,8+j*.3,.61+j*.19,-48.4-j*.87,52, .15,1.05);
 const glass=mat('#294553',{fog:false,roughness:.42}),lit=mat('#ccaa74',{fog:false,emissive:'#ad7343',emissiveIntensity:.11});
 for(let i=0;i<towerData.length;i++){
  const [x,z,w,h,d]=towerData[i],c=new T.Color(colors[i%colors.length]),m=mat(c,{fog:false});
  cityMaterials.push([m,c]);const foot=.52+i%3*.12;
  mesh(buildings,box,m,x,foot+h*.5,z,w,h,d);
  const topH=.34+i%3*.47;
  mesh(buildings,box,m,x-w*.05,foot+h+topH*.5,z,w*(i%2?.72:.91),topH,d*.72);
  for(const sign of [-1,1]){
   const batten=mesh(buildings,box,mat(c.clone().multiplyScalar(i%2?.66:1.23),{fog:false}),x+sign*w*.375,foot+h*.49,z+d*.5+.045,.085,h*.966,.082);
   if(i%3===0)batten.position.x=x+sign*w*.22;
  }
  if(i%3===1)mesh(buildings,box,glass,x-w*.16,foot+h+topH+.60,z,.12,1.32,.11);
  const rows=lite?Math.ceil(h/.94):Math.ceil(h/.68);
  for(let j=0;j<rows;j++){
   const y=foot+(j+.47)*h/rows,solid=i%4===2;
   mesh(buildings,box,glass,x,y,z+d*.5+.018,w*(solid?.81:.90),h/rows*.25,.026);
   if(!lite||j%2===0)for(let k=0;k<4;k++)if((i*41+j*19+k*13)%11<4){
    const win=mesh(buildings,box,lit,x+(k-1.5)*w*.206,y,z+d*.5+.039,w*.135,h/rows*.24,.012);windows.push(win);
   }
   if(!lite)mesh(buildings,box,glass,x+w*.5+.018,y,z,.025,h/rows*.26,d*.86);
  }
 }
 const dusk=new T.Color('#ad785f'),navy=new T.Color('#23344a');
 return {root,roadPath,update(show,t,sunset,night,camera,player){

  root.visible=show;if(!show)return;
  village.userData.lamps(sunset,night);
  views.update(sunset,night);forest.update(sunset,night);buildings.visible=!views.city.ready;
  villagers.update(t,night,!!player&&player.y<-21);
  if(camera&&player){
   const dx=player.x-camera.x,dz=player.y-camera.z,len=dx*dx+dz*dz;
   for(const tree of newTrees){
    const k=len>.1?((tree.x-camera.x)*dx+(tree.z-camera.z)*dz)/len:-1;
    const distance=Math.hypot(tree.x-camera.x-k*dx,tree.z-camera.z-k*dz);
    tree.trunk.visible=!(k>-.12&&k<.88&&distance<tree.r+.21);
   }
  }
  for(const grass of coastalLeaves)grass.p.rotation.z=Math.sin(t*1.8+grass.phase)*.12;

  for(const [m,c] of cityMaterials)m.color.copy(c).lerp(dusk,sunset*.29).lerp(navy,night*.69);
  for(const w of windows)w.visible=night>.36;
  lit.emissiveIntensity=.12+.46*night;
  waveMat.opacity=.22-.105*night;
  for(const w of waves){w.o.position.x=w.x+Math.sin(t*1.15+w.phase)*.14;w.o.position.z=w.z+Math.sin(t*.48+w.phase)*.06;}
 }};
}
