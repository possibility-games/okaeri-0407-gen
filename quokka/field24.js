import {mottling} from './canopy24.js';
import {T,X,Y,Z,rng} from './world.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {villageLots,villageHouseScale} from './village-art.js';

// Keep the individual collision primitives. Only the WebGL drawables are batched.
export function batchWood(scene,bark,leaves,wind){
 scene.userData.target24={value:new T.Vector3()};
 const groups=new Map();
 function collect(o,key,center){
  const id=key+':'+Math.floor(center.x/10)+':'+Math.floor(center.z/10);
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(o);
 }
 for(const o of scene.children)if(o.material===bark){
  o.geometry.computeBoundingSphere();
  collect(o,o.castShadow?'trunk':'root',o.geometry.boundingSphere.center);
 }
 for(const {o} of leaves)collect(o,o.material.uuid,o.position);
 const mats=new Map();
 for(const list of groups.values()){
  const first=list[0];let batch;
  if(first.material===bark){
   const g=mergeGeometries(list.map(o=>o.geometry));
   if(!g)continue;
   batch=new T.Mesh(g,bark);
   batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;
   for(const o of list)o.geometry.dispose();
  }else{
   const sprite=first.isSprite;
   if(!mats.has(first.material)){
    const m=sprite?new T.MeshBasicMaterial({map:first.material.map,alphaTest:.13}):first.material.clone();
    m.onBeforeCompile=shader=>{
     shader.uniforms.clock24=wind;
     shader.vertexShader='uniform float clock24;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec3 pivot=instanceMatrix[3].xyz;
      float phase=pivot.x*.93+pivot.z*.67;
      vec3 sway=vec3(sin(clock24*1.7+phase)*.063,cos(clock24*.94+phase)*.026,sin(clock24*1.45+phase)*.045);
      ${sprite?`vec4 mvPosition=modelViewMatrix*vec4(pivot+sway,1.);
      mvPosition.xy+=transformed.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);`:`vec4 mvPosition=modelViewMatrix*(instanceMatrix*vec4(transformed,1.)+vec4(sway,0.));`}
      gl_Position=projectionMatrix*mvPosition;`);
    };
    softenLeaves(m,scene.userData.target24);
    m.customProgramCacheKey=()=>sprite?'24-crown':'24-sprig';
    mats.set(first.material,m);
   }
   batch=new T.InstancedMesh(sprite?new T.PlaneGeometry(1,1):first.geometry,mats.get(first.material),list.length);
   list.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);});
  }
  scene.add(batch);for(const o of list)scene.remove(o);
 }
 leaves.length=0;
}

// Fade cut-out leaves when the chase camera passes through a low branch.
function softenLeaves(mat,focus){
 const before=mat.onBeforeCompile;
 mat.onBeforeCompile=function(sh,renderer){
  before.call(this,sh,renderer);
  sh.uniforms.focus24=focus;
  sh.vertexShader='varying vec3 leafView24;\n'+sh.vertexShader.replace('#include <clipping_planes_vertex>', '#include <clipping_planes_vertex>\nleafView24=mvPosition.xyz;');
  sh.fragmentShader='uniform vec3 focus24; varying vec3 leafView24;\n'+sh.fragmentShader.replace('#include <alphatest_fragment>',`
   float z24=-leafView24.z;
   vec2 line24=leafView24.xy-focus24.xy*(z24/max(.1,-focus24.z));
   float r24=length(line24*vec2(1.,.73));
   float occlusion24=smoothstep(.12,.41,leafView24.z-focus24.z)*(1.-smoothstep(.35,.79,r24));
   diffuseColor.a*=smoothstep(.84,2.17,z24)*(1.-occlusion24);
   #include <alphatest_fragment>`);
 };
}
// Retain all source transforms. Compact the draw buffers on a camera change,
// including a margin for movement between updates. Nothing here changes collisions.
export function sceneryIndex(scene){
 scene.updateMatrixWorld();
 const buckets=[],dense=scene.getObjectByName('Dense woodland layers');
 const tmp=new T.Matrix4(),tested=new T.Sphere();
 for(const o of [...scene.children,...(dense?.children||[])]){
  if(!o.isInstancedMesh||o.count<12||o.castShadow)continue;
  if(o.userData.shrubs)o.material.alphaTest=.39;
  if(o.userData.shrubs||o.parent===dense&&o.material.alphaTest>0){
   const key=o.material.customProgramCacheKey();
   softenLeaves(o.material,scene.userData.target24);o.material.customProgramCacheKey=()=>key+'-24fade';
  }
  if(o.geometry.type==='PlaneGeometry')continue;
  o.geometry.computeBoundingSphere();o.computeBoundingSphere();
  const list=[];
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,tmp);
   const bb=o.geometry.boundingSphere.clone().applyMatrix4(tmp).applyMatrix4(o.matrixWorld);
   const tint=o.instanceColor?new T.Color():null;
   if(tint)o.getColorAt(i,tint);
   list.push({m:tmp.clone(),tint,bb});
  }
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if(o.instanceColor)o.instanceColor.setUsage(T.DynamicDrawUsage);
  buckets.push({o,list});
 }
 return (view,eye)=>{
  for(const {o,list} of buckets){
   let n=0;
   for(const {m,tint,bb} of list){
    tested.copy(bb);tested.radius+=1.42+eye.distanceTo(bb.center)*.185;
    if(!view.intersectsSphere(tested))continue;
    o.setMatrixAt(n,m);if(tint)o.setColorAt(n,tint);n++;
   }
   o.count=n;o.visible=n>0;
   if(n){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
  }
 };
}
const flowers=['Daisy','Pea','Honey'];
const TAU=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const treeNames=['Gum','Wattle'];
// Field24.glb has a single geometry per species, all authored at the origin.
export function field24(scene,world,Q,edge,outskirts,lite,debug,player){
 const file='art/Field24.glb', pools=new Map(),grid=new Map(),chunk=4;
 const safe=[Q.home,...Q.make('walk').foods].map(o=>[X(o.x),Z(o.y)]);
 const clear=(x,z)=>Math.abs(x-8)<2.18&&Math.abs(z-8.45)<2.36||safe.some(([a,b],i)=>(a-x)**2+(b-z)**2<(i?.39:1.53));
 const trail=(x,z)=>Q.footpath(x,z)||edge.path(x,z)<.88;
 const dry=(x,z)=>Y(x,z)>Q.WATER+.045&&!Q.isBay(x,z);
 const key=(i,j)=>i*1024+j;
 const r=rng(24681),tmp=new T.Object3D();
 const hero=new T.Vector2(),mats=new Map();
 function pigment(kind){
  if(mats.has(kind))return mats.get(kind);
  const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  if(!lite)m.onBeforeCompile=sh=>{
   sh.uniforms.tracks25=world.sky.tracks25;sh.uniforms.cloud25=world.sky.cloud25;sh.uniforms.light24=world.light;sh.uniforms.secs=world.wind;sh.uniforms.hero= {value:hero};
   sh.vertexShader=mottling+'\nuniform vec3 tracks25[8];uniform float cloud25;uniform float secs;uniform vec2 hero;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec2 base=instanceMatrix[3].xz;
    float wave=sin(dot(base,vec2(.78,.43))-secs*1.73+.75*sin(base.y*.79+secs*.65));
    float ripple=sin(dot(base,vec2(2.6,-.72))-secs*3.11+position.z*4.);
    ${kind==='soft'?`
     float front=sin(dot(base,vec2(.58,.27))-secs*1.94+.77*sin(base.y*.68-secs*.53));
     float sway=pow(max(position.y,0.),1.32);
     float gust=smoothstep(-.16,.92,front);
     vec2 surge=vec2(.33,.14)*(gust+.5*cloud25)*sway;
     transformed.xz+=vec2(dot(normalize(instanceMatrix[0].xz),surge),dot(normalize(instanceMatrix[2].xz),surge));
     transformed.y*=1.-.095*gust;
     float press=0.;vec2 away=vec2(0.);
     for(int i=0;i<8;i++){
      vec2 q=base-tracks25[i].xy;
      float d2=dot(q,q),w=tracks25[i].z*(1.-smoothstep(.012,.226,d2));
      if(w>press){press=w;away=q*inversesqrt(.006+d2);}
     }
     transformed.y*=1.-.66*press;
     vec2 lean=away*press*sway*.85;
     transformed.xz+=vec2(dot(normalize(instanceMatrix[0].xz),lean),dot(normalize(instanceMatrix[2].xz),lean));
     transformed.xz+=vec2(.22*wave+.077*ripple,.07*ripple)*sway;
     vec2 offset=base-hero;float d=length(offset);
     transformed.xz+=offset/max(.1,d)*(.28*sway*(1.-smoothstep(.17,.67,d)));
     transformed.y*=.79+.21*smoothstep(.1,.48,d);
    `:kind==='tree'?`
     transformed.xz+=vec2(wave*.033,ripple*.016)*max(position.x-.36,0.);
    `:''}`);
   sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
    vec2 worldXZ=(instanceMatrix*vec4(position,1.)).xz;
    float pool=mix(sunfleck(worldXZ,secs),.18,cloud25);
    float leafness=smoothstep(-.02,.055,color.g-color.r);
    vColor.rgb*=mix(vec3(.52,.68,.65),vec3(1.24,1.12,.78),pool);
    ${kind==='tree'?'vColor.rgb*=mix(.52,1.02,leafness);vColor.rgb+=vec3(.105,.092,.012)*leafness*pool*(1.-cloud25)*smoothstep(.15,1.48,position.x);':''}
   `);
  };
  if(kind==='tree'&&!lite){
   const before=m.onBeforeCompile;
   m.onBeforeCompile=sh=>{
    before(sh);
    sh.vertexShader='varying float boughZ;\n'+sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nboughZ=-mvPosition.z;');
    sh.fragmentShader='varying float boughZ;\n'+sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(boughZ<.94)discard;');
   };
  }
  m.customProgramCacheKey=()=>kind+'-field24';
  mats.set(kind,m);return m;
 }
 // A compact spatial index. New points are materialised only for nearby cells.
 function put(bag,n,x,z,s,a,c=1,y=Y(x,z),tilt=true){
  const o={n,x,y,z,s,a,c,tilt};
  bag.push(o);
 }
 const anchors=new Map();
 function anchor(n,x,z,s,a,c,y,tilt){
  const id=key(Math.floor(x/chunk),Math.floor(z/chunk));
  if(!anchors.has(id))anchors.set(id,[]);
  put(anchors.get(id),n,x,z,s,a,c,y,tilt);
 }
 function trees(){
  for(const o of Q.obstacles){
   if(o.kind!=='tree')continue;
   const x=X(o.x),z=Z(o.y),y=Y(x,z),k=o.h,a=r()*TAU;
   const bend=(o.x%11-5)*.115,lean=(o.y%13-6)*.092;
   const path=new T.CatmullRomCurve3([[0,-.061,0],[bend*.35,k*.31,lean*.34],[-bend*.17,k*.59,lean*.70],[bend,k,lean]].map(p=>new T.Vector3(...p)));
   for(let j=0;j<2;j++){
    const v=path.getPoint(Math.min(.92,Math.max(2.4/k,.53+j*.16+r()*.08)));
    anchor(treeNames[j],x+v.x,z+v.z,.81+r()*.38,a+j*2.57,.83+r()*.24,y+v.y,false);
   }
   anchor('Flare',x,z,.67+r()*.40,a,.42,y-.019);
   for(let j=0;j<6;j++){
    const t=a+2.4*j,d=.37+r()*.59,u=x+Math.sin(t)*d,v=z+Math.cos(t)*d;
    if(trail(u,v)||clear(u,v)||!dry(u,v))continue;
    anchor(j===0?'Bracken':j===1?'Fern':'Litter',u,v,.62+r()*.42,t,.61+r()*.36);
    if(j===4&&r()<.4&&[1,-1].every(b=>!trail(u+.72*b*Math.cos(t),v-.72*b*Math.sin(t))))
     anchor('Fallen',u,v,.89,t,.83);
   }
  }
  for(const side of [-1,1])for(let j=0;j<8;j++){
   const x=X(Q.home.x)+side*(1.34+.48*r()),z=Z(Q.home.y)+.75-j*.57;
   if(!trail(x,z)&&!clear(x,z))anchor(j%3===0?'Bracken':flowers[j%2],x,z,.83+r()*.37,r()*TAU,1.04);
  }
 }
 function gardens(){
  const path=outskirts.roadPath,road=path.getPoints(90);
  for(const l of villageLots(edge,path)){
   const {x,z,yaw,i}=l,cs=Math.cos(yaw),sn=Math.sin(yaw),L=l.w*villageHouseScale.x*.5,F=l.d*villageHouseScale.z*.5;
   const add=(n,u,v,s,a,t)=>{
    const px=x+u*cs+v*sn,pz=z-u*sn+v*cs;
    if(road.every(o=>(o.x-px)**2+(o.z-pz)**2>3.1))anchor(n,px,pz,s,yaw+a,t);
   };
   for(const side of [-1,1]){
    for(let j=0;j<3;j++)add('Rail',side*(L+.51),F+.23-1.18*j,1,Math.PI/2,.96);
    for(let j=0;j<7;j++)add('Hedge',side*(L+.26),F+.52-j*.55,1.25+r()*.5,r()*TAU,.77+r()*.36);
   }
   const sign=i%2===0?1:-1;
   for(let j=0;j<6;j++){
    add('Hedge',sign*(.23+.34*j),F+.37,1+r()*.34,r()*TAU,.88);
    add(flowers[(j+i)%3],sign*(.26+.33*j),F+.73,1.27,r()*TAU,1.16);
   }
  }
 }
 function cell(i,j){
  const id=key(i,j);
  if(grid.has(id))return grid.get(id);
  const bag=[...(anchors.get(id)||[])],rnd=rng(Math.imul(id,7919)+241);
  grid.set(id,bag);
  if(i< -10||i>9||j< -10||j>9)return bag;
  const n=lite?4:13;
  for(let h=0;h<n*n;h++){
   const x=(i+(h%n+rnd())/n)*chunk,z=(j+(Math.floor(h/n)+rnd())/n)*chunk;
   if(!dry(x,z)||clear(x,z))continue;
   const k=x-edge.shore(z),beach=k<6.9,track=trail(x,z);
   const a=rnd()*TAU,s=.57+rnd()*.64;
   if(track||k<1.38){
    if(rnd()<.038)put(bag,beach?'Shingle':'Litter',x,z,s*.73,a,.83);
    continue;
   }
   const patch=.52+.27*Math.sin(x*1.58+Math.sin(z*2.3))+.20*Math.cos(z*1.17-x*.61)+.105*Math.cos(x*4.2+z*3.6);
   const open=clamp(.58+.43*Math.sin(x*.223-z*.18)+.25*Math.cos(z*.517+x*.16));
   const clearing=clamp(1-((x-19)**2+(z-15)**2)/52);
   const c=(.58+.46*open+.22*patch+.16*clearing)*(.75+rnd()*.4);
   if(beach){
    if(rnd()<.17*patch)put(bag,'Dune',x,z,s*1.08,a,c*1.15);
    else if(rnd()<.085)put(bag,'Shingle',x,z,s,a,.96);
    else if(k>3.1&&rnd()<.49)put(bag,'Sward',x,z,s*.76,a,c);
    continue;
   }
   if(rnd()<.30+.80*patch)put(bag,'Sward',x,z,s*(.57+.50*patch+.22*open+.31*clearing),a,c);
   if(patch>.61-.14*clearing&&rnd()<.064+.092*clearing){
    const tone=Math.sin(x*.92-z*.83)+Math.sin(z*1.7);
    put(bag,flowers[tone<-.68?1:tone>.55?2:0],x,z,.71+.48*rnd(),a,.96+rnd()*.29);
   }else if(rnd()<.031*(1-open)&&patch>.4)put(bag,'Fern',x,z,s*.86,a,c);
   else if(rnd()<.021)put(bag,'Litter',x,z,s,a,.81);
  }
  return bag;
 }
 const budget={Sward:[5.9,780,270,0],Tuft:[12,2270,820,100],Dune:[12,105,45,6],Bracken:[9,16,8,1],Fern:[9,28,11,3],
  Daisy:[10,40,20,3],Pea:[10,32,16,2],Honey:[10,32,16,2],Gum:[12,22,8,0],Wattle:[12,22,8,0],
  Flare:[10,24,12,3],Fallen:[10,9,6,1],Litter:[8,76,36,4],Shingle:[9,38,24,3],Hedge:[28,90,37,5],Rail:[28,45,28,4]};
 function setup(gltf){
  const all=[];
  for(const [n,[dist,limit]] of Object.entries(budget)){
   const g=gltf.scene.getObjectByName(n).geometry;
   if(!g.attributes.color)throw Error('No pigment '+n);
   if(lite){
    const c=g.attributes.color,arr=new Float32Array(c.count*3);
    for(let i=0;i<c.count;i++)arr.set([c.getX(i),c.getY(i),c.getZ(i)],3*i);
    g.setAttribute('color',new T.BufferAttribute(arr,3));
   }
   const kind=treeNames.includes(n)?'tree':['Sward','Tuft','Dune','Bracken','Fern',...flowers].includes(n)?'soft':'solid';
   const count=lite?budget[n][3]:limit;if(!count)continue;
   const mesh=new T.InstancedMesh(g,pigment(kind),count);
   mesh.name='Field24-'+n;mesh.count=0;mesh.frustumCulled=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   all.push(mesh);pools.set(n,{mesh,dist,list:[]});
  }
  trees();gardens();
  for(const m of all)(/-(Rail|Hedge)$/.test(m.name)?outskirts.root:scene).add(m);
  ready=true;debug.field='ready';
 }
 let ready=false,px=Infinity,pz=Infinity,prev,projection;
 const view=new T.Frustum(),clip=new T.Matrix4(),probe=new T.Sphere(),cameraQ=new T.Quaternion(),eye=new T.Vector3();
 const up=new T.Vector3(0,1,0),normal=new T.Vector3(),tint=new T.Color();
 function refresh(x,z,economy,camera){
  projection=camera.projectionMatrix.elements[0];eye.copy(camera.position);cameraQ.copy(camera.quaternion);
  camera.updateMatrixWorld();view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  world.cull?.(view,eye);
  if(grid.size>130)for(const id of grid.keys()){
   const i=Math.round(id/1024),j=id-i*1024;
   if(Math.abs(i-x/chunk)>6||Math.abs(j-z/chunk)>6)grid.delete(id);
  }
  const low=economy||lite,rad=lite?7:low?10:13;
  px=x;pz=z;prev=economy;
  for(const p of pools.values())p.list.length=0;
  function accept(o){
   const d2=(o.x-x)**2+(o.z-z)**2;
   const n=o.n==='Sward'&&(lite||d2>(low?3.95:5.9)**2)?'Tuft':o.n;
   const p=pools.get(n);
   if(!p||d2>p.dist**2||(n==='Tuft'&&d2>rad*rad))return;
   probe.center.set(o.x,o.y,o.z);
   probe.radius=(treeNames.includes(n)?3.5:1.82)+.16*Math.sqrt(d2);
   if(!view.intersectsSphere(probe))return;
   o.d2=d2;p.list.push(o);
  }
  for(let i=Math.floor((x-rad)/chunk);i<=Math.floor((x+rad)/chunk);i++)
   for(let j=Math.floor((z-rad)/chunk);j<=Math.floor((z+rad)/chunk);j++)
    for(const o of cell(i,j))accept(o);
  if(z< -13)for(const bag of anchors.values())for(const o of bag)
   if(o.z< -38&&(Math.floor(o.x/chunk)<Math.floor((x-rad)/chunk)||Math.floor(o.x/chunk)>Math.floor((x+rad)/chunk)||Math.floor(o.z/chunk)<Math.floor((z-rad)/chunk)))accept(o);
  for(const [n,{mesh,list}] of pools){
   const cap=budget[n][lite?3:low?2:1];
   if(list.length>cap)list.sort((a,b)=>a.d2-b.d2);
   mesh.count=Math.min(list.length,cap);mesh.visible=mesh.count>0;
   for(let j=0;j<mesh.count;j++){
    const o=list[j],{x,y,z,s,a,c}=o;
    if(!o.m){
     tmp.position.set(x,y,z);tmp.scale.setScalar(s);
     if(o.tilt){
      const d=(n==='Fallen'||n==='Flare') ? .42 : .14;
      normal.set(Y(x-d,z)-Y(x+d,z),2*d,Y(x,z-d)-Y(x,z+d)).normalize();
      tmp.quaternion.setFromUnitVectors(up,normal);
     }else tmp.quaternion.identity();
     tmp.rotateY(a);tmp.updateMatrix();o.m=tmp.matrix.clone();
    }
    mesh.setMatrixAt(j,o.m);mesh.setColorAt(j,tint.setRGB(c,c,c));
   }
   if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
  }
 }
 new GLTFLoader().loadAsync(new URL(file,import.meta.url).href).then(setup).catch(err=>{debug.field='fallback';console.warn('Field24',err);});
 return {update(x,z,dusk,night,economy,camera){
  if(!lite){
   camera.updateMatrixWorld();
   scene.userData.follow25.value.set(x,z);
   const target=scene.userData.target24.value;
   target.copy(player.root.position);target.y+=.67;target.applyMatrix4(camera.matrixWorldInverse);
  }
  if(!ready)return;
  hero.set(x,z);
  for(const [name,m] of mats)m.color.setRGB(1-.83*night,1-.22*dusk-.79*night,1-.41*dusk-.48*night).multiplyScalar(name==='soft'?.94:.78);
  if((x-px)**2+(z-pz)**2>.95||prev!==economy||projection!==camera.projectionMatrix.elements[0]||eye.distanceToSquared(camera.position)>1.8||
   Math.abs(cameraQ.dot(camera.quaternion))<.996)refresh(x,z,economy,camera);
 }};
}
