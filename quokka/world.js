import {lightMap,woodlandFloor} from './canopy24.js';
import {batchWood,sceneryIndex} from "./field24.js";
import {buildDenseWoodland} from './dense-woodland.js';
import * as T from './vendor/three.module.min.js';
import {inletSample,inletTrailLength,inletDistance,trailWear,canopyLight} from './inlet-trail.mjs';
import {edgeTerrainTint} from './edge-vegetation.js';
import {coastShader} from './coast-blend.mjs';
import {leafAtlas,branchAtlas,deckle} from './grove.js';
export {T};
export const S=.055, X=x=>(x-358)*S, Z=y=>(y-300)*S;
export const Y=(x,z)=>globalThis.QuokkaStealth.ground(x,z);
export function rng(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;}
const random=rng(55);
export const standard=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.94,...options});
const geos={orb:new T.SphereGeometry(1,18,12),rock:new T.IcosahedronGeometry(1,1),box:new T.BoxGeometry(1,1,1),roll:new T.CylinderGeometry(.74,1,1,9)};
export function mesh(parent,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
const orb=(p,m,x,y,z,a,b,c)=>mesh(p,geos.orb,m,x,y,z,a,b,c);
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
const leafgeo=new T.SphereGeometry(1,10,7);
const uniformSand=new T.Color('#cfb27b'), lawn=new T.Color('#677645'), olive=new T.Color('#a19a5c'), pale=new T.Color('#d7c9a3');
function landscape(scene,lite,trail,light){
 const n=lite?30:86,ex=46, v=[],colors=[],idx=[],uv=[];
 const speck=texture(trail?384:256,trail?384:256,(c,w,h)=>{
  const rnd=rng(551);c.fillStyle='#ded7be';c.fillRect(0,0,w,h);
  for(let i=0;i<12600;i++){
   const x=rnd()*w,y=rnd()*h,q=127+Math.floor(rnd()*119);c.fillStyle='rgba('+q+','+q+','+(q-12)+',.48)';
   c.fillRect(x,y,1+rnd()*3,1+rnd()*3);
  }
  for(let i=0;i<790;i++){
   const x=rnd()*w,y=rnd()*h,long=2+rnd()*9;c.save();c.translate(x,y);c.rotate(rnd()*6.28);
   c.fillStyle=i%3===0?'#b7b59d':i%2?'#978054':'#8c7148';c.beginPath();c.ellipse(0,0,long,1+rnd()*2,0,0,6.29);c.fill();
   c.strokeStyle='#e3d8af';c.lineWidth=.6;c.beginPath();c.moveTo(-long*.85,0);c.lineTo(long*.85,0);c.stroke();c.restore();
  }
  if(trail){
   // Irregular dark soil aggregates and real leaf silhouettes with a fine midrib.
   for(let i=0;i<110;i++){
    const x=rnd()*w,y=rnd()*h,r=7+rnd()*22,g=c.createRadialGradient(x,y,1,x,y,r);
    g.addColorStop(0,i%3?'#513f2d46':'#e7cf9e60');g.addColorStop(1,'#503c2600');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
   }
   for(let i=0;i<330;i++){
    const x=rnd()*w,y=rnd()*h,a=rnd()*6.29,sz=2+rnd()*8;
    for(const u of [-w,0,w])for(const v of [-h,0,h]){
     if(x+u<-16||x+u>w+16||y+v<-16||y+v>h+16)continue;
     c.save();c.translate(x+u,y+v);c.rotate(a);c.scale(sz,sz);
     c.beginPath();c.moveTo(-1,0);c.bezierCurveTo(-.60,-.37,.25,-.40,1.05,-.06);
     c.bezierCurveTo(.52,.23,-.20,.48,-1,0);c.fillStyle=['#90683e','#ae8953','#9d7952','#c5a87b'][i%4];c.fill();
     c.beginPath();c.moveTo(-1.12,.02);c.quadraticCurveTo(.03,.09,.89,-.053);
     c.lineWidth=.054;c.strokeStyle='#e8c798ad';c.stroke();c.restore();
    }
   }
  }
 });speck.wrapS=speck.wrapT=T.RepeatWrapping;speck.anisotropy=4;
 const groundRand=rng(55);
 const rules=globalThis.QuokkaStealth,ext=globalThis.QuokkaOutskirts;
 const pathSun=new T.Color('#d2b682'),leafBed=new T.Color('#4b5031'), moss=new T.Color('#6e8650'), ochre=new T.Color('#ab875e'), wetSand=new T.Color('#bea587'),meadowTone=new T.Color('#6b7849'),vergeTone=new T.Color('#827c57'),forestFloor=new T.Color('#5c6e4b');
 const color=(x,z,r)=>{const hue=.35+.29*Math.cos(x*.61+z*.69)+Math.sin(z*1.63)*.18 + .08*Math.cos(x*2.3-z*1.3);
 const c=leafBed.clone().lerp(moss,hue);if(rules.footpath(x,z))c.lerp(ochre,.48+Math.sin(x*3.1+z*2.3)*.13);
 if(rules.isBay(x,z))c.lerp(wetSand,.69*T.MathUtils.smoothstep(r,.82,1.06));
 if(ext){
  const route=ext.path(x,z),zone=Math.max(Math.abs(x),Math.abs(z));
  const edge=edgeTerrainTint(x,z);c.lerp(meadowTone,edge.meadow*.64).lerp(vergeTone,edge.verge*.38);
  const fringe=Math.max(x,z)+2.8*Math.sin(x*.26+z*.18);
  if(x>-42&&z>-29)c.lerp(forestFloor,.77*T.MathUtils.smoothstep(fringe,28,64)*T.MathUtils.smoothstep(z,-27,-14));
  if(route<1.9&&zone>17)c.lerp(ochre,(1-T.MathUtils.smoothstep(route,.44,1.72))*.83);
  const strand=x-ext.shore(z)+.55*Math.sin(z*.88);
  if(x<-27)c.lerp(wetSand,.91*(1-T.MathUtils.smoothstep(strand,.75,5.9))*T.MathUtils.smoothstep(-x,27,30));
  if(x<-26&&z>4&&z<12&&route<2.3)c.lerp(wetSand,.29);
 }
 // Sun patches and warm leaf litter under the canopy, baked for the lightweight renderer too.
 if(trail){
  const edge=inletDistance(x/S+358,z/S+300),wear=trailWear(edge);
  const branch=Math.sin(x*1.81+z*2.34)*Math.cos(z*1.06-x*1.63);
  if(edge<43){
   c.lerp(ochre,wear*.50).multiplyScalar(1-(1-wear)*.13);
   c.lerp(pathSun,canopyLight(x,z)*(.13+wear*.14));
   c.multiplyScalar(1+branch*.12);
  }
 }
 const shade=.5+.5*Math.sin(x*.74+z*.37+1.2*Math.sin(z*1.13))*Math.cos(z*.68-x*.4);
 const patch=T.MathUtils.smoothstep(shade,.53,.91);
 c.lerp(new T.Color('#b5ad73'),patch*(rules.footpath(x,z)?.28:.24));
 if(!lite&&r<1.45){
  let shade=1;
  for(const o of rules.obstacles){
   const dx=x-X(o.x),dz=z-Z(o.y);if(Math.abs(dx)>1.7||Math.abs(dz)>1.7)continue;
   shade=Math.min(shade,.46+.54*T.MathUtils.smoothstep(dx*dx+dz*dz,.01,(o.r*S+.47)**2));
  }
  c.multiplyScalar(shade);
 }
 c.multiplyScalar(.77+patch*.26+groundRand()*.12);colors.push(c.r,c.g,c.b);};
 const steps=[-76,-66,-58,-52,-ex,-41,-37.5,-35.9,-34.4,-32.8,-30.8,-29.2,-27.7,-26.5,-25.7,-23.8,-22.1,-20.4,-18.55];
 for(let i=0;i<=n;i++)steps.push(-17.20+34.4*i/n);
 steps.push(18.55,20.4,22.1,23.8,25.7,27.4,29.2,31.5,34,37,41,ex,53,63,72);
 for(let i=0;i<steps.length**2;i++)random();
 // Tighter spacing keeps the visible coast and the analytic ground together.
 if(!lite)for(let k=steps.length-1;k>0;k--){
  const a=steps[k-1],b=steps[k];
  if(a>=-38&&b<=37&&b-a>1.45)steps.splice(k,0,(a+b)*.5);
 }
 const size=steps.length;
 for(let i=0;i<size;i++)for(let j=0;j<size;j++){
  const X0=steps[j],Z0=steps[i],x=X0+(j>2&&j<size-3?.12*Math.sin(i*2.61+j*.73):0),z=Z0+(i>2&&i<size-3?.11*Math.cos(j*2.2-i*1.14):0);
  v.push(x,Y(x,z),z);uv.push(x*.65,z*.65);color(x,z,Math.max(Math.abs(x),Math.abs(z))/25.3);
  if(i&&j){const a=i*size+j,b=a-size;idx.push(b-1,a-1,b,b,a-1,a);}
 }
 const wl=rules.WATER,waterPositions=[],waterColors=[],rimValues=[],depth25=[],shoreValues=[],waterFaces=[],dryFaces=[];
 const waterNear=new T.Color('#74a99c'),waterFar=new T.Color('#396e72');
 const get=i=>[v[i*3],v[i*3+1],v[i*3+2],colors[i*3],colors[i*3+1],colors[i*3+2],uv[i*2],uv[i*2+1],i];
 function sliceFace(face,wet){
  const poly=[];
  for(let j=0;j<3;j++){
   const a=face[j],b=face[(j+1)%3],inside=wet?a[1]<=wl:a[1]>=wl,next=wet?b[1]<=wl:b[1]>=wl;
   if(inside)poly.push(a);
   if(inside!==next){const t=(wl-a[1])/(b[1]-a[1]),p=a.slice(0,8).map((e,i)=>e+(b[i]-e)*t);p[1]=wl;poly.push(p);}
  }
  return poly;
 }
 for(let i=0;i<idx.length;i+=3){
  const indices=idx.slice(i,i+3),ys=indices.map(n=>v[n*3+1]);
  if(Math.min(...ys)>=wl){dryFaces.push(...indices);continue;}
  const face=indices.map(get);
  const wet=(face.every(p=>p[0]<=-45.98)?[]:sliceFace(face,true)).map(p=>{
   const i=waterPositions.length/3,r=Math.hypot(p[0]/16.3,p[2]/10.65),depth=Math.max(0,wl-Y(p[0],p[2]));
   const western=T.MathUtils.smoothstep(-p[0],25,31),base=1-Math.max(T.MathUtils.smoothstep(r,1,1.9),.72*T.MathUtils.smoothstep(depth,.09,.205));
   const shallow=T.MathUtils.lerp(base,1-T.MathUtils.smoothstep(depth,.02,.44),western),c=waterFar.clone().lerp(waterNear,shallow);
   depth25.push(Math.max(0,wl-p[1]));shoreValues.push(shallow);rimValues.push(1-T.MathUtils.smoothstep(depth,.008,.143));
   waterPositions.push(p[0],wl,p[2]);waterColors.push(c.r,c.g,c.b);return i;
  });
  for(let j=1;j<wet.length-1;j++)waterFaces.push(wet[0],wet[j],wet[j+1]);
  if(!lite){dryFaces.push(...indices);continue;}
  const dry=sliceFace(face,false).map(p=>{
   if(p.length===9)return p[8];
   const i=v.length/3;v.push(...p.slice(0,3));colors.push(...p.slice(3,6));uv.push(...p.slice(6,8));return i;
  });
  for(let j=1;j<dry.length-1;j++)dryFaces.push(dry[0],dry[j],dry[j+1]);
 }
 const g=new T.BufferGeometry();g.setIndex(dryFaces);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();const floor=mesh(scene,g,standard('#ffffff',{vertexColors:true,map:speck,bumpMap:speck,bumpScale:trail?.064:.095}));floor.receiveShadow=true;floor.userData.cpuSurface='ground';
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{dusk:{value:0},night:{value:0},cloud25:{value:0},wet25:{value:0},tracks25:{value:Array.from({length:8},()=>new T.Vector3())}},vertexShader:'varying vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float cloud25;uniform float dusk;uniform float night;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=max(0.,d.y);vec3 c=mix(vec3(.91,.76,.53),vec3(.25,.57,.68),pow(h,.46));float s=max(0.,dot(d,normalize(mix(vec3(-.322,.257,-.91),vec3(-.994,.048,-.101),dusk))));c+=vec3(1.,.64,.28)*(.18*pow(s,24.));c=mix(c,mix(vec3(1.,.34,.075),vec3(.28,.19,.42),pow(h,.56))+.65*pow(s,48.)*vec3(1.,.43,.12),dusk);c=mix(c,mix(vec3(.072,.105,.188),vec3(.019,.036,.092),pow(h,.47)),night);c=mix(c,mix(vec3(.52,.61,.66),vec3(.17,.22,.27),sqrt(h))*(1.-.84*night),cloud25*.92);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});mesh(scene,new T.SphereGeometry(125,26,16),sky);
 const waterMat=new T.ShaderMaterial({toneMapped:false,uniforms:{cloud25:sky.uniforms.cloud25,light24:light,time:{value:0},dusk:sky.uniforms.dusk,night:sky.uniforms.night},
 vertexShader:`attribute float floor25,shallow,rim24;varying float bottom25; varying float vRim24; varying vec3 vW; varying float vShallow; void main(){bottom25=floor25;vShallow=shallow;vRim24=rim24;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
 fragmentShader:`${coastShader}
 void main(){
    float transparent25=(1.-smoothstep(.01,.31,bottom25))*(1.-smoothstep(37.,44.,-vW.x));
    gl_FragColor=vec4(coastWater(),1.-.47*transparent25);
   }
 `});
 const lagoon=new T.BufferGeometry();lagoon.setIndex(waterFaces);lagoon.setAttribute('position',new T.Float32BufferAttribute(waterPositions,3));
 lagoon.setAttribute('floor25',new T.Float32BufferAttribute(depth25,1));lagoon.setAttribute('rim24',new T.Float32BufferAttribute(rimValues,1));lagoon.setAttribute('color',new T.Float32BufferAttribute(waterColors,3));lagoon.setAttribute('shallow',new T.Float32BufferAttribute(shoreValues,1));lagoon.computeVertexNormals();
 waterMat.side=T.DoubleSide;waterMat.transparent=true;waterMat.forceSinglePass=true;
 mesh(scene,lagoon,lite?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):waterMat).userData.oceanHorizon=true;
 scene.userData.coastWaterMaterial=waterMat;
 return {water:waterMat.uniforms.time,sky:sky.uniforms};
}
function inst(scene,g,m,forms){const o=new T.InstancedMesh(g,m,forms.length),tmp=new T.Object3D();forms.forEach((f,i)=>{tmp.position.set(...f[0]);tmp.scale.set(...f[1]);tmp.rotation.set(...f[2]);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);if(f[3])o.setColorAt(i,f[3]);});o.instanceMatrix.needsUpdate=true;scene.add(o);return o;}
const sx=q=>X(q.x),sz=q=>Z(q.y);
export function setup(scene,rules,lite=false,trail=true,quietStroll=true){
 if(lite)geos.orb=new T.SphereGeometry(1,11,7);
 scene.fog=new T.FogExp2('#8f9b83',.041);
 const hemi=new T.HemisphereLight('#c4dac1','#73644b',1.41);scene.add(hemi);
 const sun=new T.DirectionalLight('#ffdfaa',2.46);sun.position.set(-9,14,3);scene.add(sun);
 if(!lite){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:13,bottom:-13,near:1,far:40});sun.shadow.normalBias=.042;sun.shadow.bias=-.00019;}

 const light=lite?null:lightMap();
 const {water,sky}=landscape(scene,lite,trail,light);const wind={value:0};
 const floor=scene.children.find(o=>o.userData.cpuSurface==='ground');
 if(!lite&&floor)woodlandFloor(floor.material,wind,sky,light);
 const rocks=[],plants=[],blades=[],flowers=[],shadowForms=[],leafCards=[];
 const atlases=[branchAtlas(377),branchAtlas(590),branchAtlas(926),leafAtlas(351,true),leafAtlas(620,true)];
 buildDenseWoodland(scene,rules,lite,atlases);
 const upperAtlases=[branchAtlas(288,true),branchAtlas(907,true),branchAtlas(842,true)];
 const horizontal=new T.PlaneGeometry(1,1);
 const upperMats=upperAtlases.map(map=>standard('#d5d5b8',{map,alphaTest:.27,side:T.DoubleSide,roughness:1}));
 function crownSprig(x,y,z,w,h,a){
  const o=mesh(scene,horizontal,upperMats[Math.floor(Math.abs(a)*.91)%3],x,y,z,w,h,1);
  o.rotation.set(-Math.PI/2+.21*Math.sin(a),.15*Math.cos(a*2),a);
  o.userData.sprig=true;leafCards.push({o,x,y,z,phase:a});return o;
 }
 const spriteMaterials=atlases.map(map=>new T.SpriteMaterial({map,alphaTest:.13,transparent:false,fog:true}));
 function canopyPatch(x,y,z,w,h,i){
  const o=new T.Sprite(spriteMaterials[(i%atlases.length+atlases.length)%atlases.length]);o.position.set(x,y,z);o.scale.set(w,h,1);o.userData.groveCard=true;scene.add(o);leafCards.push({o,x,y,z,phase:i*.67});return o;
 }
 const grassG=new T.BufferGeometry();
 grassG.setAttribute('position',new T.Float32BufferAttribute([-.23,0,0,.22,0,0,-.18,.54,.09,.12,.52,.07,-.06,1,.20, -.17,0,-.16,.14,0,-.14,-.2,.67,.06,.07,.65,.14,.18,1.12,.27],3));
 grassG.setIndex([0,1,2,2,1,3,2,3,4,5,6,7,7,6,8,7,8,9]);grassG.computeVertexNormals();
 const windy=standard('#ffffff',{side:T.DoubleSide});
 windy.onBeforeCompile=sh=>{sh.uniforms.coastWind=wind;sh.vertexShader=`uniform float coastWind;
`+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 tr=instanceMatrix[3].xyz; float gust=.72+.28*sin(coastWind*.47+tr.x*.12-tr.z*.09); float breeze=gust*(sin(coastWind*1.55+tr.x*.44+tr.z*.63)+.26*sin(coastWind*3.4+tr.z)); transformed.x+=breeze*position.y*position.y*.19; transformed.z+=breeze*position.y*.09;
 #endif`);};
 const barkMap=texture(128,256,(c,w,h)=>{
  const rand=rng(62);c.fillStyle='#cdbea5';c.fillRect(0,0,w,h);
  for(let i=0;i<635;i++){const x=rand()*w,y=rand()*h,run=12+rand()*53,shift=(rand()-.5)*4;
   c.strokeStyle=i%4?'#332c2076':'#f0d9b277';c.lineWidth=.35+rand()*2.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+shift,y+run*.28,x+shift*.65,y+run*.68,x+shift*1.6,y+run);c.stroke();
  }
 });const bark=standard('#ffffff',{map:barkMap,bumpMap:barkMap,bumpScale:.061,vertexColors:true,side:T.DoubleSide});
 const strata=new T.IcosahedronGeometry(1,lite?2:3);const pa=strata.getAttribute('position');
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),q=1+.16*Math.sin(4.3*x+3.9*z)+.08*Math.cos(8.3*y+5.2*z);
  const cleft=.13*Math.exp(-((x+z*.38+.34)**2)/.011)*Math.max(0,y+.06);
  pa.setXYZ(i,x*q*(.95+.15*Math.abs(z))+cleft*.27,y*q+.085*Math.cos(x*6+z*3)-cleft,z*q*(1+.10*x));
 }strata.computeVertexNormals();
 // Embedded veins and strata follow the rough stone instead of overlaying a flat decal.
 if(trail){
  // Round off the lighting breaks without replacing the rock silhouettes.
  const normals=strata.attributes.normal,index=new Map(),key=i=>[pa.getX(i),pa.getY(i),pa.getZ(i)].map(v=>Math.round(v*1e5)).join(',');
  for(let i=0;i<pa.count;i++){
   const k=key(i),q=index.get(k)??new T.Vector3();
   q.x+=normals.getX(i);q.y+=normals.getY(i);q.z+=normals.getZ(i);index.set(k,q);
  }
  for(const v of index.values())v.normalize();
  for(let i=0;i<pa.count;i++){
   const q=index.get(key(i)),n=new T.Vector3(normals.getX(i),normals.getY(i),normals.getZ(i)).lerp(q,.81).normalize();
   normals.setXYZ(i,n.x,n.y,n.z);
  }
 }
 const strataColors=[], stoneC=new T.Color('#786f64'),mossC=new T.Color('#455b36');
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),q=.5+.5*Math.sin(x*13+z*9+y*11)*Math.cos(z*8-y*16);
  const speck=.5+.5*Math.sin(x*19.7+z*14.3)*Math.sin(y*13.9-z*21.2);
  const moss=trail?T.MathUtils.smoothstep(-y+.52*q+.22*speck,.36,1.05):T.MathUtils.smoothstep(y+.41*q+.18*z,.13,.88);
  const stratum=.5+.5*Math.sin(y*24+x*6+z*2.7+Math.sin(x*9-z*5)*.7);
  const c=stoneC.clone().lerp(mossC,moss*.87).multiplyScalar(.70+.32*q+.19*stratum);
  strataColors.push(c.r,c.g,c.b);
 }
 strata.setAttribute('color',new T.Float32BufferAttribute(strataColors,3));
 const rockMicro=texture(128,128,(ctx,w,h)=>{
  const r=rng(651);ctx.fillStyle='#d5cbb4';ctx.fillRect(0,0,w,h);
  for(let i=0;i<8300;i++){
   const x=r()*w,y=r()*h,l=121+Math.floor(r()*105);
   ctx.fillStyle='rgba('+l+','+l+','+(l-8)+',.49)';ctx.fillRect(x,y,1+r()*2.8,1+r()*2);
  }
  for(let i=0;i<75;i++){const x=r()*w,y=r()*h,j=r()*.8+.4;ctx.strokeStyle=i%3?'#5d533c94':'#8b8a6368';ctx.lineWidth=.47+r()*.92;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8*j,y+2*j);ctx.lineTo(x+11*j,y+6*j);ctx.lineTo(x+27*j,y+7*j);ctx.stroke();}
  for(let i=0;i<1100;i++){const x=r()*w,y=r()*h;
   if(Math.sin(x*.18+y*.06)+.72*Math.sin(y*.19-x*.09)>.62){ctx.fillStyle=i%4?'#616a3675':'#b8aa5690';ctx.fillRect(x,y,1+r()*2.1,1+r()*2.4);}}

 });
 const mossStone=standard('#ffffff',{map:rockMicro,bumpMap:rockMicro,bumpScale:.05,roughness:.98,vertexColors:true});
 const roots=[];
 for(const o of rules.obstacles.filter(o=>o.kind==='tree')){
  const x=sx(o),z=sz(o),y=Y(x,z),r=o.r*S;
  for(let k=0;k<(lite?2:4);k++){
   const a=(o.x+o.y)*.089+k*2.399,dx=Math.cos(a),dz=Math.sin(a),len=r*(1.7+.94*Math.abs(Math.sin(a)));
   const xx=x+dx*len*.94,zz=z+dz*len*.94,yy=Y(xx,zz);
   const rootPos=[[x+dx*r*.08,y+.17,z+dz*r*.08],[x+dx*len*.44,Y(x+dx*len*.44,z+dz*len*.44)+.07,z+dz*len*.44],[xx,yy+.014,zz]];
   roots.push([[x+dx*len*.43,(y+yy)*.5+.073,z+dz*len*.43],[r*.30,.062,len*.66],[Math.atan2(y-yy-.10,len),Math.PI/2-a,0],new T.Color(k?'#615139':'#735f45')]);
   if(!lite){const branch=new T.CatmullRomCurve3(rootPos.map(p=>new T.Vector3(...p)));const m=mesh(scene,new T.TubeGeometry(branch,5,r*.13,6,false),bark);m.receiveShadow=true;}
  }
 }
 inst(scene,new T.IcosahedronGeometry(1,0),standard('#ffffff'),roots);

 for(const o of rules.obstacles){
  const x=sx(o),z=sz(o),r=o.r*S,yy=Y(x,z);
  if(o.kind==='rock'){const m=mesh(scene,strata,mossStone,x,yy+o.h*.39,z,r*1.12,o.h*.62,r*.93);m.rotation.y=(o.x+o.y)*.019;m.castShadow=true;m.receiveShadow=true;m.userData.cpuSurface='rock';if(trail)m.userData.trailStone=true;}
  else{
   const k=o.h,bend=(o.x%11-5)*.115,lean=(o.y%13-6)*.092,type=(o.x+o.y)%3,base=r*(o.grove?.41:.31),sect=(o.x*.033+o.y*.017);
   const P=(x,y,z)=>new T.Vector3(x,y,z);
   const path=new T.CatmullRomCurve3([P(x,yy-.061,z),P(x+bend*.35,yy+k*.31,z+lean*.34),P(x-bend*.17,yy+k*.59,z+lean*.70),P(x+bend,yy+k,z+lean)]);
   const trunk=mesh(scene,deckle(path,lite,base,o.x+o.y,type),bark);trunk.castShadow=true;trunk.userData.cpuSurface='bark';trunk.userData.groveWood=true;trunk.geometry.computeBoundingSphere();
   for(let i=0;i<(lite?4:7);i++){
     const a=i*2.399+sect,r0=.47+random()*.94,t=.63+(i%5)*.077,p=path.getPoint(t),dx=Math.cos(a),dz=Math.sin(a),up=.42+random()*.52,cx=p.x+dx*r0,cz=p.z+dz*r0;
     const branch=new T.CatmullRomCurve3([p,P(p.x+dx*r0*.47,p.y+up*.33,p.z+dz*r0*.49),P(cx,p.y+up,cz)]);
     const arm=mesh(scene,deckle(branch,true,base*(.30-i*.016),o.y+i*(o.x+1),type),bark);arm.castShadow=!lite;arm.userData.groveWood=true;arm.geometry.computeBoundingSphere();

     const size=1.45+random()*.83, cy=p.y+up+.24;
     canopyPatch(cx,cy,cz,size*1.17,size*(.87+random()*.20),(3+(o.y+i)%3)%3);
     if(i%2===0||!lite)crownSprig(cx+dx*.37,cy-.14,cz+dz*.37,size*1.43,size*1.18,a);
     if(i%2===0&&!lite)canopyPatch(cx+dx*.39,cy+.37,cz+dz*.29,size*.78,size*.51,(3+(o.x+i)%3)%3);
   }

  }
 }
 // Batched forest silhouettes around, not across, playable trails.
 const stems=[],crowns=[];
 const bankRand=rng(7904);
 function grove(x,z,h,w,seed){
  const y=Y(x,z),a=bankRand()*6.28,c=new T.Color().setHSL(.225+bankRand()*.075,.30+bankRand()*.19,.21+bankRand()*.12);
  stems.push([[x,y+h*.43,z],[w*.26,h*.91,w*.26],[.025,a,.06*Math.sin(seed)],new T.Color(seed%3?'#746245':'#514b3a')]);
  for(let i=0;i<(lite?2:4);i++){
   const r=.23+i*.22,q=a+i*2.4;
   crowns.push([[x+Math.cos(q)*r,y+h*(.74+i*.057),z+Math.sin(q)*r],[w*(1.29-i*.12),w*(.68+i*.16),w*(1.08-i*.08)],[.20,q,.20],c.clone().multiplyScalar(.90+i*.095)]);
  }
 }
 for(let i=0;i<(lite?24:76);i++){const a=i*2.39996,r=.87+bankRand()*.52,x=Math.cos(a)*14.9*r,z=Math.sin(a)*14.7*r;
  if(!rules.isBay(x,z))grove(x,z,3.5+bankRand()*4.7,.71+bankRand()*1.09,i);}
 // The playable forest has actual square edges; outer trees continue past low split rails.
 const rimRand=rng(419),rail=[],posts=[],railColor=new T.Color('#6f7154');
 for(let side=0;side<4;side++){
  const alongX=side%2===0,sign=side<2?-1:1;
  for(let i=0;i<31;i++){
   const t=-25.10+i*1.67, edge=sign*25.5;
   const x=alongX?t:edge,z=alongX?edge:t;
   if(rules.isBay(x,z))continue;
   const y=Y(x,z);
   posts.push([[x,y+.29,z],[.100,.64,.10],[.035*Math.sin(i),.13*i,-.02],railColor]);
   if(i<30&&!rules.isBay(alongX?t+.79:edge,alongX?edge:t+.79)){
    const xx=alongX?t+.79:edge, zz=alongX?edge:t+.79, yy=Y(xx,zz);
    rail.push([[xx,yy+.32,zz],[alongX?1.52:.11,.12,alongX?.11:1.52],[0,0,.023*Math.cos(i)],railColor]);
   }
  }
  for(let i=0;i<(lite?15:27);i++){
   const t=-27+i*(lite?3.8:2.05),wall=sign*(26.1+rimRand()*5.4),x=alongX?t:wall,z=alongX?wall:t;
   if(!rules.isBay(x,z))grove(x,z,3.85+rimRand()*4,.74+rimRand()*.9,(i+side*37)*7);
  }
 }
 inst(scene,geos.box,standard('#ffffff'),rail);
 inst(scene,new T.CylinderGeometry(.69,1,1,5),standard('#ffffff'),posts);
 const dense=inst(scene,new T.CylinderGeometry(.42,1,1,lite?6:8),standard('#ffffff'),stems);dense.castShadow=!lite;
 for(let i=0;i<crowns.length;i++){
  if(i%2!==0||lite&&i%6===4)continue;
  const [p,q]=crowns[i];canopyPatch(p[0],p[1]+.02,p[2],q[0]*2.58,q[1]*2.13,i%3);
 }
 const stoneTint=['#a29a83','#90897b','#b19f86','#818780','#aaa28d'];
 for(let i=0;i<(lite?41:170);i++){
   const a=random()*6.284,r=.68+random()*.26,x=Math.cos(a)*15.8*r,z=Math.sin(a)*10.35*r,size=.13+random()**3*.65;
   const s=rules.footpath(x,z)?Math.min(size,.43):size,shape=1+(i%5)*.075;
   rocks.push([[x,Y(x,z)+s*.09,z],[s*shape,s*(.52+(i%4)*.085),s*(1.15-shape*.11)],[random()*.35,random()*6.28,.24],new T.Color(stoneTint[i%5])]);
 }
 for(let i=0;i<(lite?165:1200);i++){const x=(random()-.5)*30,z=(random()-.5)*20,r=Math.hypot(x/15.8,z/10);if(r>.85||Math.abs(z-.23*x-1.1)<.58&&random()>.15)continue;
 let h=.12+random()*.27;blades.push([[x,Y(x,z)-.01,z],[.23,h,.16],[.15+random()*.42,random()*6.28,random()*.34],new T.Color().setHSL(.18+random()*.1,.21+random()*.21,.24+random()*.28)]);}
 for(const b of rules.bushes){const x=sx(b),z=sz(b),r=b.r*S;for(let i=0;i<(lite?5:13);i++){let a=random()*6.28,k=r*.85*Math.sqrt(random()), xx=x+Math.cos(a)*k,zz=z+Math.sin(a)*k, t=.15+random()*.25, h=.3+Math.max(0,r-k)*.7;plants.push([[xx,Y(xx,zz)+h*.61,zz],[t*1.65,h,t*1.4],[random()*.35,random()*6.28,.3],new T.Color().setHSL(.235+random()*.11,.3+random()*.17,.22+random()*.25)]);}
 for(let j=0;j<(lite?8:12);j++){
  const a=j*2.4,b=r*(.11+.11*j),cx=x+Math.cos(a)*b,cz=z+Math.sin(a)*b,h=.55+(b/r-.25)*.42;
  canopyPatch(cx,Y(cx,cz)+h*.61,cz,h*2.15,h*1.56,3+(j%2));
 }
 ring(scene,x,z,r,0xbee9a7,.17);}
 for(let i=0;i<(lite?24:86);i++){const x=7+(random()-.5)*4.5,z=-4+(random()-.5)*3;if(Math.hypot(x/16,z/10)>.87)continue;flowers.push([[x,Y(x,z)+.17,z],[.045,.055,.04],[0,0,0],new T.Color(i%4===0?'#e2bd82':i%2?'#c3a3bb':'#e9ded1')]);}
 const natural=inst(scene,strata,mossStone,rocks);natural.userData.cpuSurface='rock';natural.receiveShadow=true;
 if(!lite)inst(scene,new T.IcosahedronGeometry(1,1),standard('#69704d'),plants.map(([p,q,r,c])=>[[p[0],p[1]-.09,p[2]],q.map(v=>v*.69),r,c])).userData.shrubs=true;
 inst(scene,grassG,windy,blades);
 inst(scene,geos.rock,standard('#ffffff'),flowers);
 const wood=standard('#736347'),fern=standard('#75894f',{side:T.DoubleSide});
 const deadwood=[],understory=[];
 for(let i=0;i<(lite?41:160);i++){
  const x=(bankRand()-.5)*30,z=(bankRand()-.5)*19;
  if(rules.isBay(x,z)||rules.footpath(x,z))continue;
  const h=.15+bankRand()*.31,q=bankRand()*6.28;
  for(let j=0;j<(lite?2:4);j++)understory.push([[x+Math.cos(q+j)*.15,Y(x,z),z+Math.sin(q+j)*.15],[.43,h,.35],[.15,q+j*1.55,0],new T.Color().setHSL(.205+bankRand()*.13,.35,.22+bankRand()*.24)]);
  if(i%7===0)deadwood.push([[x,Y(x,z)+.11,z],[.12,.61+bankRand()*.38,.12],[Math.PI*.5,q,.30],new T.Color('#a39472')]);
 }
 const fernG=new T.BufferGeometry(), fernVerts=[],fernInts=[];
 for(let j=0;j<5;j++){const a=j*2.39996,length=.59+j*.081,dx=Math.cos(a),dz=Math.sin(a);
  for(let k=1;k<=5;k++){const t=k/6,w=.19*(1-t)**.79,x=dx*t*length,z=dz*t*length,y=Math.sin(t*2.0)*.60;
   for(const dir of [-1,1]){const i=fernVerts.length/3;fernVerts.push(x,y,z,x+dx*.12+dz*w*dir,y+.018,z+dz*.12-dx*w*dir,x+dx*.13,y+.13,z+dz*.13);fernInts.push(i,i+1,i+2);}
  }
 }
 fernG.setIndex(fernInts);fernG.setAttribute('position',new T.Float32BufferAttribute(fernVerts,3));fernG.computeVertexNormals();
 inst(scene,fernG,fern,understory.filter((_,i)=>i%(lite?4:2)===0));
 inst(scene,grassG,fern,understory.filter((_,i)=>i%(lite?4:2)!==0));
 inst(scene,new T.CylinderGeometry(.90,1,1,7),wood,deadwood);
 const pebbles=[],mix=rng(1204);
 const pebCol=['#837e70','#655f4f','#b5ab86','#837452','#797e56'];
 for(let i=0;i<(lite?84:325);i++){
  const x=(mix()-.5)*28,z=(mix()-.5)*18;if(rules.isBay(x,z))continue;
  const r=.027+mix()*mix()*.104;
  pebbles.push([[x,Y(x,z)+r*.29,z],[r*1.17,r*.49,r],[mix()*.32,mix()*6.28,0],new T.Color(pebCol[i%5])]);
 }
 inst(scene,geos.rock,standard('#ffffff'),pebbles);
 const litter=[],tags=['#c29b63','#996c46','#bfab67','#a38b53'];
 const litterG=new T.BufferGeometry();
 litterG.setAttribute('position',new T.Float32BufferAttribute([0,.01,-.14,-.052,.011,0,0,.050,0,.052,.011,0,0,.012,.13],3));litterG.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);litterG.computeVertexNormals();
 for(let i=0;i<(lite?88:250);i++){const x=(bankRand()-.5)*29,z=(bankRand()-.5)*18;if(rules.isBay(x,z))continue;
  const n=1+bankRand()*1.65,t=bankRand()*6.28;
  litter.push([[x,Y(x,z)+.012,z],[n,1,n],[.21,t,.08],new T.Color(tags[i%4])]);
 }
 inst(scene,litterG,standard('#ffffff',{side:T.DoubleSide}),litter);
 let trailLayers=0;const trailFoliage=[];
 if(trail){
  const r=rng(125331),edgeLeaves=[],edgeStones=[],edgeFerns=[];
  const earth=['#9d7048','#bb8a50','#efd099','#887141','#6c5438'];
  const stone=['#8b8b69','#67694a','#788955','#918475'];
  for(let i=0;i<(lite?78:235);i++){
   const t=24+r()*(inletTrailLength-35),side=(r()<.5?-1:1)*(9+r()*28),[a,b]=inletSample(t,side),x=X(a),z=Z(b);
   if(rules.collision(a,b,4,true)||rules.depth(a,b)>.005)continue;
   const y=Y(x,z),rot=r()*6.29,sz=.43+r()*.68;
   edgeLeaves.push([[x,y+.029,z],[sz,.62,sz],[.06,rot,.10],new T.Color(earth[i%earth.length])]);
   if(!lite&&i%4===0&&Math.abs(side)>16){
    const v=.045+r()*.080;edgeStones.push([[x,y+v*.29,z],[v*1.40,v*.57,v],[.14,rot,.22],new T.Color(stone[i%4])]);
   }
   if(i%(lite?7:6)===0&&Math.abs(side)>19){
    edgeFerns.push([[x,y-.045,z],[.27+r()*.35,.30+r()*.44,.33+r()*.30],[.12,rot,-.12],new T.Color(i%3?'#758d4f':'#9c9e6a')]);
   }
  }
  inst(scene,litterG,standard('#fff',{side:T.DoubleSide}),edgeLeaves).receiveShadow=true;
  if(quietStroll){
   const groups=edgeFerns.slice(lite?14:27);
   if(groups.length)inst(scene,fernG,fern,groups).receiveShadow=true;
   for(const [position,scale,rotation,color] of edgeFerns.slice(0,lite?14:27)){
    const m=fern.clone();m.color.multiply(color);
    const o=new T.Mesh(fernG,m);o.position.set(...position);o.scale.set(...scale);o.rotation.set(...rotation);o.receiveShadow=true;scene.add(o);
    trailFoliage.push({o,x:position[0],y:position[1]+scale[1]*.35,z:position[2],r:scale[0]*.62,opacity:1});
   }
  }else inst(scene,fernG,fern,edgeFerns).receiveShadow=true;
  if(edgeStones.length)inst(scene,geos.rock,standard('#fff'),edgeStones).receiveShadow=true;
  const carpet=texture(256,256,(c,w,h)=>{
   const roll=rng(19751),palette=['#987446','#b28c53','#d1a36a','#604b32','#a56539','#775931'];
   const haze=c.createRadialGradient(127,128,14,127,128,121);
   haze.addColorStop(0,'#49372576');haze.addColorStop(.72,'#4c392952');haze.addColorStop(1,'#322a1600');
   c.fillStyle=haze;c.fillRect(0,0,w,h);
   for(let i=0;i<215;i++){
    const a=roll()*6.28,r=Math.sqrt(roll())*110,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,sz=1.4+roll()*5.8;
    c.save();c.translate(x,y);c.rotate(roll()*6.28);c.scale(sz,sz);
    c.globalAlpha=.94-(r/123)**2*.65;
    c.beginPath();c.moveTo(-1.16,.02);c.quadraticCurveTo(-.12,-.55,1.2,-.09);c.quadraticCurveTo(.20,.54,-1.16,.02);
    c.fillStyle=palette[i%palette.length];c.fill();
    c.strokeStyle='#f3c98e';c.lineWidth=.075;c.beginPath();c.moveTo(-1,.02);c.lineTo(.83,-.065);c.stroke();c.restore();
   }
  });carpet.anisotropy=2;
  const carpetMat=standard('#ffffff',{map:carpet,transparent:true,alphaTest:.035,depthWrite:false,side:T.DoubleSide,roughness:1,polygonOffset:true,polygonOffsetFactor:-2});
  let carpets=0;
  for(let i=0;i<(lite?13:22);i++){
   const [a,b]=inletSample(25+i*(inletTrailLength-41)/(lite?13:22),(i%2?-1:1)*(8+r()*14));
   if(rules.collision(a,b,7,true)||rules.depth(a,b)>.004)continue;
   const x=X(a),z=Z(b),radius=.62+r()*.48,center=Y(x,z),g=new T.PlaneGeometry(radius*2,radius*2,2,2);
   g.rotateX(-Math.PI/2);const pa=g.getAttribute('position');
   for(let j=0;j<pa.count;j++)pa.setY(j,Y(x+pa.getX(j),z+pa.getZ(j))-center+.069);
   g.computeVertexNormals();
   const mat=mesh(scene,g,carpetMat,x,center,z);mat.receiveShadow=true;mat.userData.cpuPrint=true;mat.userData.trailDecal=true;carpets++;
  }
  trailLayers=edgeLeaves.length+edgeStones.length+edgeFerns.length+carpets;

 }

 for(const [label,x,z] of [['北西の木立',-15.2,-15.2],['北東の木立',15.1,-15.1],['南西の小道',-15.2,15.25]]){
  const y=Y(x,z);badge(scene,label,x,y+.80,z,1.05);
  for(let i=0;i<6;i++){
   const a=i*2.399,r=.58+i*.045;const xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;
   canopyPatch(xx,Y(xx,zz)+.34,zz,1.11,.82,3+i%2);
  }
 }
 // Distinct outer areas use the same leaf atlas, collision, and ground as the old core.
 const newPathRand=rng(896);const top=rules.places[0],west=rules.places[1];
 const tx=sx(top),tz=sz(top),wx=sx(west),wz=sz(west);
 badge(scene,top.name,tx+.42,Y(tx,tz)+.94,tz+.32,1.28);
 badge(scene,west.name,wx,Y(wx,wz)+.84,wz+.62,1.28);
 const fernTrail=[],ridgeStone=[],ridgeGrass=[];
 for(let i=0;i<(lite?36:78);i++){
  const x=wx+(newPathRand()-.5)*8,z=wz+(newPathRand()-.5)*9;
  if(rules.footpath(x,z))continue;
  const y=Y(x,z),h=.35+newPathRand()*.62,a=newPathRand()*6.28;
  fernTrail.push([[x,y,z],[h*.86,h*.76,h*.75],[.12,a,.13],new T.Color(i%3===0?'#729446':'#4e7344')]);
  if(i%4===0)canopyPatch(x,y+h*.37,z,h*1.64,h*.85,3+i%2);
 }
 for(let i=0;i<(lite?25:59);i++){
  const x=tx+(newPathRand()-.5)*9,z=tz+(newPathRand()-.5)*7,y=Y(x,z),r=.09+newPathRand()*.75,a=newPathRand()*6.28;
  if(rules.footpath(x,z))continue;
  if(i%3===0)ridgeStone.push([[x,y+r*.18,z],[r*.95,r*.44,r*.69],[.12,a,.14],new T.Color('#a8a18e')]);
  else ridgeGrass.push([[x,y,z],[.40,r*.57,.27],[.12,a,.26],new T.Color('#ada16d')]);
 }
 inst(scene,fernG,fern,fernTrail);inst(scene,strata,mossStone,ridgeStone).userData.cpuSurface='rock';inst(scene,grassG,windy,ridgeGrass);
 // A low rail marks the overlook without sealing off the trail.
 for(let i=0;i<5;i++){const x=tx-1.62+i*.67,z=tz-.85;mesh(scene,geos.box,wood,x,Y(x,z)+.32,z,.58,.12,.13);mesh(scene,geos.roll,wood,x-.22,Y(x-.22,z)+.31,z,.105,.65,.106);}
 const east=rules.places[2],ex=sx(east),ez=sz(east),ER=rng(663);
 badge(scene,east.name,ex-.27,Y(ex,ez)+.99,ez+.29,1.26);
 const shelfRocks=[],shrubRim=[];
 for(let i=0;i<(lite?18:38);i++){
  const x=ex+(ER()-.5)*5.2,z=ez+(ER()-.5)*7.1;
  if(rules.footpath(x,z))continue;
  const y=Y(x,z),r=.12+ER()*.62;
  shelfRocks.push([[x,y+r*.12,z],[r*1.33,r*(.38+ER()*.25),r*.79],[.13,ER()*6.28,.23],new T.Color(i%3?'#a99780':'#7d8981')]);
  if(i%2===0)shrubRim.push([[x,y,z],[.52,.43,.39],[.13,ER()*6.28,.07],new T.Color(i%3?'#778757':'#967c50')]);
  if(i%4===0)canopyPatch(x,y+.33,z,1,.78,3+i%2);
 }
 inst(scene,strata,mossStone,shelfRocks).userData.cpuSurface='rock';inst(scene,fernG,fern,shrubRim);
 for(let i=0;i<5;i++){const x=ex+.61,z=ez-1.37+i*.62;mesh(scene,geos.box,wood,x,Y(x,z)+.24,z,.11,.13,.56);mesh(scene,geos.roll,wood,x,Y(x,z-.22)+.24,z-.22,.087,.50,.093);}
 const h=rules.home, x=sx(h),z=sz(h),y=Y(x,z);ring(scene,x,z,h.r*S,0xdac878,.65);
 const soil=standard('#464132'), dark=standard('#211e17');
 orb(scene,soil,x,y-.033,z+.14,1.0,.074,.77);orb(scene,dark,x,y+.005,z+.18,.59,.053,.59);
 for(let i=0;i<9;i++){
  const a=i*.384+.1,xx=x+Math.cos(a)*1.04,zz=z+Math.sin(a)*.82-.04,r=.19+(i%4)*.04;
  const o=mesh(scene,strata,mossStone,xx,Y(xx,zz)+r*.12,zz,r*1.13,r*.80,r*(1.12-(i%3)*.10));
  o.rotation.set(.19*Math.sin(i*2),i*1.82,.17*Math.cos(i*.71));o.castShadow=true;o.receiveShadow=true;o.userData.cpuSurface='rock';
 }
 badge(scene,'巣  /  HOME',x+1.0,y+.78,z-.23,1.12);
 const shelter=new T.Group();scene.add(shelter);
 const hole=rules.burrow;
 if(hole){
  const x=rules.X(hole.x),z=rules.Z(hole.y),y=Y(x,z),dark=standard('#66655a'),warm=standard('#ae9877');
  const arch=mesh(shelter,strata,warm,x,y+1.22,z,1.52,.30,1.34);arch.castShadow=true;arch.receiveShadow=true;
  for(const side of [-1,1]){const pillar=mesh(shelter,strata,dark,x+side*1.17,y+.53,z,.53,.85,1.05);pillar.castShadow=true;}
  badge(shelter,'低い岩のすきま',x,y+1.98,z+.85,1.38);
 }
 const lookout=standard('#a28868'),endX=9.22,endZ=7.00,bY=Y(endX,endZ);
 badge(scene,'小さな入江',endX+.54,bY+1.10,endZ+.29,1.22);
 for(let i=0;i<7;i++){const x=endX+i*.18;mesh(scene,geos.box,lookout,x,Y(x,endZ)+.055,endZ,.17,.11,.86).rotation.y=.08;}
 for(const k of [0,1.06]){const y=Y(endX+k,endZ);mesh(scene,geos.roll,wood,endX+k,y+.39,endZ+.45,.09,.78,.09);mesh(scene,geos.roll,wood,endX+k,y+.39,endZ-.45,.09,.78,.09);}
 const birds=new T.Group();scene.add(birds);
 let birdG=new T.BufferGeometry();birdG.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.61,.08,.16,-.18,.04,.29,0,0,0,.60,.10,.16,.15,.05,.30],3));birdG.computeVertexNormals();
 for(let i=0;i<(lite?3:6);i++)mesh(birds,birdG,new T.MeshBasicMaterial({color:'#323334',side:T.DoubleSide}),i*1.04,Math.sin(i)*.21,i*.42).scale.setScalar(.59+i*.065);
 if(quietStroll&&trail){
  for(const card of leafCards.filter(c=>c.o.isSprite&&c.y-Y(c.x,c.z)<.95&&inletDistance(c.x/S+358,c.z/S+300)<43).slice(0,lite?24:52)){
   card.o.material=card.o.material.clone();trailFoliage.push({o:card.o,x:card.x,y:card.y,z:card.z,r:Math.min(.69,card.o.scale.x*.34),opacity:1});
  }
 }
 if(!lite){
  // Bark fissures, lichen and damp moss at the base share the canopy noise map.
  scene.userData.follow25={value:new T.Vector2()};
  function microBark(material){
   material.customProgramCacheKey=()=> 'bark25';
   material.onBeforeCompile=sh=>{
    sh.uniforms.barks=light;sh.uniforms.follow25=scene.userData.follow25;
    sh.vertexShader='uniform vec2 follow25;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    #ifdef USE_INSTANCING
     vec2 sight=follow25-cameraPosition.xz;
     vec2 delta=(modelMatrix*instanceMatrix[3]).xz-cameraPosition.xz;
     float k25=dot(delta,sight)/max(.01,dot(sight,sight));
     float trunk25=length(instanceMatrix[0].xyz);
     if(k25>-.12 && k25<1.02 && length(delta-sight*k25)<.21+min(.52,trunk25) && length(instanceMatrix[1].xyz)>1.80)
      gl_Position=vec4(2.,2.,2.,1.);
    #endif
    `);
    sh.fragmentShader='uniform sampler2D barks;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 p25=vMapUv;
     vec4 fib=texture2D(barks,p25*vec2(2.6,.47));
     vec4 spots=texture2D(barks,p25*vec2(.72,1.74)+fib.rb*.08);
     float groove=smoothstep(.47,.88,fib.b*.62+fib.g*.38);
     float moss=(1.-smoothstep(.04,.35,p25.y))*.66+.32*smoothstep(.63,.82,spots.g);
     diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.18,1.14,1.10)*(.86+fib.a*.53-.57*groove),vec3(.094,.117,.034)*(.59+spots.a*.76),moss);`);
   };
  }
  microBark(bark);
  batchWood(scene,bark,leafCards,wind);
  barkMap.wrapT=T.RepeatWrapping;rockMicro.wrapS=rockMicro.wrapT=T.RepeatWrapping;
  scene.userData.barkMap=barkMap;scene.userData.rockMap=rockMicro;
  scene.traverse(o=>{
   if(o.isInstancedMesh&&o.geometry.type==='CylinderGeometry'&&o.material.isMeshStandardMaterial&&!o.material.map){
    o.material.map=barkMap;o.material.bumpMap=barkMap;o.material.bumpScale=.083;
    o.material.color.multiplyScalar(1.41);microBark(o.material);
   }
  });
 }
 return {cull:lite?null:sceneryIndex(scene),light,water,sky,hemi,wind,sun,shelter,birds,leafCards,trailLayers,trailFoliage};
}
function ring(scene,x,z,r,color,opacity){const vertices=[],idx=[];for(let j=0;j<=42;j++){let a=2*Math.PI*j/42;for(const rad of [r-.042,r+.042]){const xx=x+Math.cos(a)*rad,zz=z+Math.sin(a)*rad;vertices.push(xx,Y(xx,zz)+.028,zz);}if(j){let i=j*2;idx.push(i-2,i,i-1,i,i+1,i-1);}}const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));return mesh(scene,g,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity,depthWrite:false}));}
export function badge(scene,title,x,y,z,w){const map=texture(256,64,(c,w,h)=>{c.fillStyle='#122921e8';c.beginPath();c.roundRect(2,2,w-4,h-4,21);c.fill();c.strokeStyle='#e8d5a1';c.lineWidth=3;c.stroke();c.fillStyle='#fff2d0';c.font='bold 28px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(title,128,33);});const o=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}));o.position.set(x,y,z);o.scale.set(w,w*.25,1);scene.add(o);return o;}
let shadeTex;
export function shade(scene,size){if(!shadeTex)shadeTex=texture(64,64,(c,w)=>{const g=c.createRadialGradient(32,32,0,32,32,30);g.addColorStop(0,'#222719bc');g.addColorStop(.55,'#20291b6c');g.addColorStop(1,'#192b1200');c.fillStyle=g;c.fillRect(0,0,w,w);});const o=mesh(scene,new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,opacity:.78}),0,0,0);o.rotation.x=-Math.PI/2;o.userData.cpuShadow=true;return o;}
export function furMap(){const f=texture(128,128,(c,w,h)=>{const rnd=rng(23);c.fillStyle='#c0a582';c.fillRect(0,0,w,h);for(let i=0;i<3400;i++){const x=rnd()*w,y=rnd()*h;c.strokeStyle=i%4?'#47321c28':'#fff0bc46';c.beginPath();c.moveTo(x,y);c.lineTo(x+1+rnd()*3,y-2+rnd()*1.6);c.stroke();}});f.wrapS=f.wrapT=T.RepeatWrapping;f.repeat.set(1.35,1.25);return f;}
function shirtBadge(invert){return texture(256,192,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();if(invert){c.translate(w,0);c.scale(-1,1);}
 c.fillStyle='#f6eee0';c.strokeStyle='#e2dccc';c.lineWidth=2.2;c.beginPath();c.moveTo(58,110);c.quadraticCurveTo(89,105,104,91);c.quadraticCurveTo(115,55,147,56);c.quadraticCurveTo(159,35,176,49);c.lineTo(192,51);c.lineTo(176,59);c.quadraticCurveTo(185,93,149,102);c.quadraticCurveTo(124,122,58,110);c.fill();
 c.fillStyle='#252b29';c.beginPath();c.moveTo(104,91);c.quadraticCurveTo(132,66,157,79);c.lineTo(126,98);c.fill();c.fillStyle='#f6eee0';c.font='bold 21px Georgia';c.textAlign='center';c.fillText('KASASAGI',128,147);c.restore();});}
export function quokka(scene){
 const root=new T.Group();scene.add(root);const hip=new T.Group();root.add(hip);
 const fm=furMap(),brown=standard('#a2876d',{map:fm}),lighter=standard('#c5ad8c',{map:fm}),top=standard('#7a6551',{map:fm}),cream=standard('#eacbab',{map:fm}),black=standard('#1c1918',{roughness:.37}),ear=standard('#9b7770'),shirt=standard('#262925'),nose=standard('#342a27',{roughness:.65}),spec=standard('#fff4d8');
 orb(hip,top,0,.48,-.25,.38,.41,.55);
 const shoulders=new T.Group();shoulders.position.set(0,.52,.11);hip.add(shoulders);
 orb(shoulders,shirt,0,.085,0,.374,.355,.445);orb(shoulders,lighter,0,.14,.29,.257,.298,.295);
 const map=shirtBadge(true);map.name='ignore-cpu-shirt';const mark=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide});mesh(shoulders,new T.PlaneGeometry(.33,.255),mark,0,.23,-.411).rotation.x=.50;
 const head=new T.Group();head.position.set(0,.44,.32);shoulders.add(head);
 orb(head,brown,0,0,0,.288,.268,.295);orb(head,lighter,0,-.083,.183,.242,.169,.208);
 orb(head,cream,-.085,-.065,.303,.094,.071,.086);orb(head,cream,.085,-.065,.303,.094,.071,.086);
 orb(head,nose,0,-.039,.373,.067,.038,.033);
 const smile=new T.QuadraticBezierCurve3(new T.Vector3(-.128,-.134,.32),new T.Vector3(0,-.175,.373),new T.Vector3(.128,-.134,.32));
 mesh(head,new T.TubeGeometry(smile,10,.009,5,false),nose);
 const ears=[];
 for(const side of [-1,1]){
  const e=new T.Group();e.position.set(.188*side,.173,-.09);e.rotation.z=-.23*side;head.add(e);ears.push(e);
  orb(e,top,0,.089,0,.093,.144,.075);orb(e,brown,0,.099,.022,.085,.131,.061);orb(e,ear,0,.093,.068,.052,.087,.022);
  orb(head,black,.222*side,.052,.168,.049,.055,.043);
  orb(head,spec,.226*side+.011,.069,.201,.010,.012,.008);
 }
 const legs=[];for(const side of [-1,1]){
  const hind=new T.Group(), fore=new T.Group();hip.add(hind);shoulders.add(fore);
  hind.position.set(side*.275,.37,-.24);fore.position.set(side*.259,-.015,.18);legs.push({hind,fore,side});
  orb(hind,brown,0,-.011,-.007,.155,.214,.19);orb(hind,top,side*.022,-.286,.155,.104,.073,.236);
  orb(fore,shirt,0,.016,.01,.102,.132,.109);orb(fore,brown,0,-.132,.052,.062,.16,.062);orb(fore,top,0,-.247,.102,.066,.043,.101);
 }
 const tail=new T.Group();tail.position.set(0,.34,-.59);hip.add(tail);
 for(let i=0;i<15;i++){const t=i/14;orb(tail,i<5?brown:top,-.18*t*t,-.18*Math.sin(t*2.35),-t*.86,.087*(1-.73*t),.08*(1-.73*t),.118*(1-t*.43));}
 return {root,hip,head,legs,ears,tail};
}
export function tourist(scene,color){
 const o=new T.Group();scene.add(o);const clothing=standard(color),khaki=standard('#494b4a'),skin=standard('#d6ad81'),hat=standard('#ddd0a3'),boots=standard('#272e2b'),cam=standard('#272f2f',{roughness:.6}),lens=standard('#354f51',{roughness:.27});
 const feet=[],hands=new T.Group();o.add(hands);
 for(const sign of [-1,1]){
  const l=new T.Group();l.position.set(sign*.117,1,0);o.add(l);feet.push(l);
  orb(l,khaki,0,-.42,0,.113,.48,.118);orb(l,boots,0,-.91,.067,.111,.092,.165);
  orb(hands,skin,sign*.206,1.47,.19,.09,.105,.30).rotation.x=-.16;
 }
 orb(o,clothing,0,1.29,0,.277,.385,.166);orb(o,skin,0,1.82,0,.147,.169,.139);
 orb(o,hat,0,1.955,0,.218,.037,.204);orb(o,hat,0,2.006,-.014,.142,.084,.128);
 mesh(hands,geos.box,cam,0,1.54,.42,.30,.165,.10);
 mesh(hands,geos.roll,lens,0,1.54,.503,.083,.126,.083).rotation.x=Math.PI/2;
 o.traverse(q=>{if(q.isMesh)q.castShadow=true;});return {root:o,feet,hands};
}
export function food(scene,kind='leaf'){const o=new T.Group();scene.add(o);
 const color={leaf:'#d9ae49',sprout:'#bed969',red:'#bd604c',dew:'#aa9be5',tide:'#f2a336',moon:'#a7edd8'}[kind]??'#d9ae49';
 const m=standard(color,{emissive:color,emissiveIntensity:kind==='moon'?.92:.15});
 for(let i=0;i<3;i++){const l=mesh(o,leafgeo,m,(i-1)*.16,.10+i*.027,(i%2)*.09,.105,['red','dew','tide','moon'].includes(kind)?.087:.036,['red','dew','tide','moon'].includes(kind)?.105:.20);l.rotation.set(-.45,1.3*i,.18*i);}
 const g=new T.RingGeometry(.25,.30,18);const ring=mesh(o,g,new T.MeshBasicMaterial({color:kind==='leaf'?'#ffe3a0':color,transparent:true,opacity:.66,depthWrite:false,side:T.DoubleSide}),0,-.16,0);ring.rotation.x=-Math.PI/2;return {o,ring};}
export function cone(scene){
 const n=18,r=6, g=new T.BufferGeometry(),p=new Float32Array(r*(n+1)*3),ids=[], border=new Float32Array((n+2*r-2)*3);
 for(let j=0;j<r-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ids.push(a,b,a+1,a+1,b,b+1);}
 g.setIndex(ids);g.setAttribute('position',new T.BufferAttribute(p,3));const o=mesh(scene,g,new T.MeshBasicMaterial({color:'#f76f48',transparent:true,opacity:.33,side:T.DoubleSide,depthWrite:false}));o.frustumCulled=false;o.renderOrder=3;
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(border,3));const outline=new T.LineLoop(bg,new T.LineBasicMaterial({color:'#f68e64',transparent:true,opacity:.62,depthWrite:false}));scene.add(outline);outline.frustumCulled=false;outline.renderOrder=4;
 return (w,on)=>{const xx=sx(w),zz=sz(w);let b=0;
 for(let j=0;j<r;j++)for(let i=0;i<=n;i++){const a=w.angle-w.half+i*2*w.half/n, radius=(j/(r-1))*w.range*S,x=xx+Math.cos(a)*radius,z=zz+Math.sin(a)*radius, at=(j*(n+1)+i)*3;p[at]=x;p[at+1]=Y(x,z)+.055;p[at+2]=z;}
 const cp=(j,i)=>{const a=(j*(n+1)+i)*3;border[b++]=p[a];border[b++]=p[a+1];border[b++]=p[a+2];};
 for(let j=0;j<r-1;j++)cp(j,0);for(let i=0;i<=n;i++)cp(r-1,i);for(let j=r-2;j>0;j--)cp(j,n);
 g.attributes.position.needsUpdate=bg.attributes.position.needsUpdate=true;
 o.material.opacity=w.cool>0?.105:on?.27:.145;outline.material.opacity=w.cool>0?.24:.68;};
}
