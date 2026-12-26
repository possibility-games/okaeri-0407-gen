// Room-only surfaces. All textures are generated once on first use, never in the frame loop.
import * as T from './vendor/three.module.min.js';
const tau=Math.PI*2;
function makeMap(width,height,draw){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 let seed=239;
 draw(c.getContext('2d'),()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t
}
function grain(fabric){
 return makeMap(512,256,(p,rand)=>{
  p.fillStyle='#f7f6f3';p.fillRect(0,0,512,256);
  if(fabric){
   for(let i=0;i<512;i+=4){
    p.fillStyle='rgba(51,30,17,'+(.035+rand()*.1)+')';p.fillRect(i,0,2,256);p.fillRect(0,i,512,2)
   }
   p.strokeStyle='#64442d4d';p.lineWidth=1.4;p.setLineDash([6,4]);
   p.strokeRect(12,10,488,236);p.strokeRect(17,14,478,228)
  }else{
   for(let j=0;j<158;j++){
    const y=rand()*256,start=rand()*700-320;
    p.strokeStyle='rgba(92,45,13,'+(.026+rand()*.116)+')';p.lineWidth=.65+rand()*2.3;p.beginPath();
    for(let x=start;x<Math.min(520,start+390);x+=5){
     const ripple=3.6*Math.sin(x*.022+y*.03)+1.3*Math.sin(x*.041+y*.015);
     p.lineTo(x,y+ripple+Math.exp(-(((x-318)/64)**2))*13*Math.tanh((y-105)/5)*Math.exp(-Math.abs(y-105)/41))
    }
    p.stroke()
   }
   for(let j=0;j<4;j++){p.beginPath();p.ellipse(318,105,9+j*9,2+j*2,.04,0,tau);p.strokeStyle='#8b542824';p.stroke()}
   const edge=p.createLinearGradient(0,0,0,256);
   for(const [t,c] of [[0,'#61270057'],[.027,'#fff7d400'],[.963,'#fff7d400'],[1,'#61270063']])edge.addColorStop(t,c);
   p.fillStyle=edge;p.fillRect(0,0,512,256)
  }
 })
}
function landscape(i){
 return makeMap(640,400,(p,rand)=>{
  const sky=p.createLinearGradient(0,0,0,315);
  const [top,mid,low,back,front]=[
   ['#9a84b4','#ffa06d','#ffe8a6','#b87568','#755569'],
   ['#58b8e6','#abeaff','#fff8cd','#6abeb1','#468580'],
   ['#142155','#364884','#9ebbd8','#374672','#202e57']][i];
  sky.addColorStop(0,top);sky.addColorStop(.67,mid);sky.addColorStop(1,low);p.fillStyle=sky;p.fillRect(0,0,640,400);
  function disc(x,y,r,c,h=r){p.fillStyle=c;p.beginPath();p.ellipse(x,y,r,h,0,0,tau);p.fill()}
  if(i===2)for(let n=0;n<97;n++)disc(rand()*640,rand()*230,.6+rand()*1.7,'#ffffd4');
  else for(const x of [37,247,615]){
   const y=60+rand()*85;
   for(let j=0;j<6;j++)disc(x+j*21-44,y-rand()*12,41,'#fffce637',8+rand()*12)
  }
  const sunY=i===0?191:104;
  const glow=p.createRadialGradient(489,sunY,30,489,sunY,139);
  glow.addColorStop(0,i===2?'#b4caff90':'#fff2acab');glow.addColorStop(1,'#fff4cc00');
  disc(489,sunY,139,glow);disc(489,sunY,39,i===2?'#e2f5ff':'#fffbd1');
  for(const [j,c] of [back,front].entries()){
   p.fillStyle=c;p.beginPath();p.moveTo(0,400);
   for(let x=0;x<=640;x+=4)p.lineTo(x,240+j*54-27*Math.cos(x*.018+j*3)-22*Math.cos(x*.032+j*1.3)-rand()*5);
   p.lineTo(640,400);p.fill()
  }
  p.fillStyle=i===2?'#395880':i===1?'#7ee0d2':'#f7b16b';p.fillRect(0,286,640,114);
  for(let j=0;j<88;j++)p.fillStyle='#fffee482',p.fillRect(485+(rand()-.5)*140,287+rand()*110,rand()*45,1+rand()*2);
  for(let n=0;n<140;n++){
   const x=rand()*640;
   disc(x,393-110*Math.pow(Math.abs(x-308)/345,2)-rand()*40,14+rand()*23,[['#494c41','#60573a'],['#366949','#79a542'],['#102443','#1e3961']][i][n%2])
  }
 })
}
function panes(){
 return makeMap(384,512,p=>{
  p.filter='blur(5px)';
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
   p.fillStyle='#fff3cb';p.fillRect(21+116*i,20+240*j,106,223)
  }
  p.globalCompositeOperation='destination-in';const g=p.createLinearGradient(0,0,0,512);
  g.addColorStop(0,'#fff1');g.addColorStop(.46,'#ffff');g.addColorStop(1,'#fff4');p.fillStyle=g;p.fillRect(0,0,384,512)
 })
}
function rounded(){
 const g=new T.BoxGeometry(1,1,1,6,6,6),pos=g.attributes.position,n=g.attributes.normal;
 for(let j=0;j<pos.count;j++){
  const a=new T.Vector3().fromBufferAttribute(pos,j),b=a.clone().clampScalar(-.31,.31),v=a.sub(b).normalize();
  n.setXYZ(j,v.x,v.y,v.z);b.addScaledVector(v,.19);pos.setXYZ(j,b.x,b.y,b.z)
 }
 return g
}
export function sunroom(cpu){
 const cache=new Map();
 function get(k,fn){if(!cache.has(k))cache.set(k,fn());return cache.get(k)}
 const plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(),soft=cpu?null:rounded();
 const bulb=new T.SphereGeometry(.5,8,6);
 const lit=(c)=>get('lit'+c,()=>new T.MeshBasicMaterial({color:c,toneMapped:false}));
 function surface(o,k,color,id,isFloor=false){
  if(cpu){if(isFloor)o.geometry=cube;return}
  const cloth=[1,4,13,23,28].includes(id)||id===0&&!['985332','edb955'].includes(color);
  const timber=isFloor||['985332','633d2b','d99f58','e5ac68','915535','bc7e4c'].includes(color);
  if(!cloth&&!timber)return;
  if(k==='box')o.geometry=cloth?soft:cube;
  else if(!o.geometry.attributes.uv){
   const old=o.geometry;
   o.geometry=get(old,()=>{
    const g=old.clone(),a=g.attributes.position,uv=[];
    for(let i=0;i<a.count;i++)uv.push(a.getX(i)+.5,.5-a.getZ(i));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
   })
  }
  const name=cloth?'linen':'oak';
  o.material=get(name+color,()=>new T.MeshStandardMaterial({color:'#'+color,map:get(name,()=>grain(cloth)),roughness:cloth?.98:.67}));
  o.receiveShadow=true
 }
 function mesh(parent,g,m,x,y,z,w,h,d=1){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function decorate(stage,part,R,i){
  const windowMat=get('view'+i,()=>new T.MeshBasicMaterial({map:landscape(i),toneMapped:false}));
  const view=mesh(stage,plane,windowMat,0,2.07,-R+.237,2.58,1.62);
  view.userData.cpuPrint=true;view.userData.roomLayer=18;view.userData.distancePhoto=true;
  const box=(...a)=>part(stage,'box',...a);
  box('784327',0,3.07,-R+.4,3.38,.065,.075);
  for(const side of [-1,1]){
   const x=side*1.34;
   for(let j=0;j<3;j++){
    const fabric=part(stage,'box',j===1?'f3d5a1':'fff0cf',x+j*.093*side-.065*side,2.16,-R+.414+j*.028,.135,1.77-j*.04,.108,.052*side);
    if(!cpu)fabric.geometry=soft;
   }
   box('bb7531',x+.054*side,1.9,-R+.5,.39,.108,.105);
   part(stage,'ball','e0a248',1.7*side,3.07,-R+.4,.15,.15,.15)
  }
  if(cpu){
   // One textured plane instead of a second triangle pass over every plank.
   const glow=get('floorGlow'+i,()=>new T.MeshBasicMaterial({map:get('panes',panes),transparent:true,opacity:[.24,.18,.08][i]}));
   const pool=mesh(stage,plane,glow,-.5,.005,-R+3.7,2.95,4.4);
   pool.rotation.order='YXZ';pool.rotation.set(-Math.PI/2,-.29,0);
   pool.userData.cpuPrint=true;pool.userData.roomLayer=34;
   return
  }
  const shine=get('shine'+i,()=>new T.MeshBasicMaterial({map:get('panes',panes),transparent:true,color:[0xffb352,0xfff8d1,0x819bff][i],depthWrite:false,blending:T.AdditiveBlending,opacity:[.28,.19,.11][i]}));
  const patch=mesh(stage,plane,shine,-.5,.005,-R+3.7,2.95,4.4);
  patch.rotation.order='YXZ';patch.rotation.set(-Math.PI/2,-.29,0);
  const wire=get('wire'+R,()=>{
   const pts=Array.from({length:35},(_,j)=>new T.Vector3((j/17-1)*R,3.19-.29*Math.sin(Math.PI*j/17)**2,-R+.52));
   return new T.BufferGeometry().setFromPoints(pts)
  });
  stage.add(new T.Line(wire,get('cord',()=>new T.LineBasicMaterial({color:0x62402a}))));
  const aura=get('halo',()=>new T.SpriteMaterial({map:makeMap(64,64,p=>{
   const g=p.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#fff6aab0');g.addColorStop(.35,'#ffae4930');g.addColorStop(1,'#ffaf4100');p.fillStyle=g;p.fillRect(0,0,64,64)
  }),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  for(let j=1;j<16;j++){
   const x=(j/8-1)*R,y=3.16-.29*Math.sin(j*Math.PI/8)**2;
   mesh(stage,bulb,lit(j%2?0xffecac:0xfffcdf),x,y,-R+.53,.093,.12,.093);
   const bloom=new T.Sprite(aura);bloom.scale.setScalar(i===2?.64:.43);bloom.position.set(x,y,-R+.6);stage.add(bloom)
  }
 }
 function fire(group,o,n){
  const flame=get('tongue',()=>{
   const g=new T.SphereGeometry(.5,10,9),v=g.attributes.position,colors=[];
   for(let j=0;j<v.count;j++){
    const y=v.getY(j),r=.97-y*1.32;
    v.setXYZ(j,v.getX(j)*r+.29*y*y,y,v.getZ(j)*r);
    colors.push(1,Math.max(.075,.46-y*1.16),Math.max(0,.015-y*.35))
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();return g
  });
  o.geometry=flame;o.scale.x*=1.12;
  o.material=get('fire',()=>new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}));
  if(cpu)o.userData.roomLayer=-.6;
  group.userData.flames??=[];
  group.userData.flames.push({o,h:o.scale.y,n});
 }
 function animate(group,t){
  if(!group)return;
  const q=Math.sin(t*5.7)*.09+Math.sin(t*11)*.044;
  for(const {o,h,n} of group.userData.flames){
   const phase=t*(6+n*.55)+n*2;
   o.scale.y=h*(.96+q+.115*Math.sin(phase));o.position.y=.18+o.scale.y*.44;
   o.rotation.z=.19*Math.sin(phase*.71)
  }
  group.userData.firelight.intensity=5+q*8;
  for(let i=0;i<(group.userData.embers?.length||0);i++){
   const dot=group.userData.embers[i],u=(i*.213+t*(.51+i*.047))%1;
   dot.scale.setScalar(.045*(1-u));dot.position.set(.24*Math.sin(i*4+u*3),.52+u*.65,.38)
  }
 }
 function embers(g){
  const log=get('log',()=>new T.MeshStandardMaterial({color:0x622e1e,roughness:1}));
  for(const sign of [-1,1]){
   const stick=mesh(g,cube,log,.11*sign,.157,.37,.61,.102,.095);stick.rotation.z=sign*.20;
   if(cpu)stick.userData.roomLayer=-.9
  }
  if(!cpu)g.userData.embers=Array.from({length:5},()=>mesh(g,bulb,lit(0xffc453),0,.42,.36,.025,.025,.025))
 }
 return {surface,decorate,fire,animate,embers,lit}
}
