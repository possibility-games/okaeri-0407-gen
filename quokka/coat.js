import {faceFur} from './face-fur.mjs';
import * as T from './vendor/three.module.min.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const smooth=T.MathUtils.smoothstep;
// Area-weighted surface sampling with interpolated normals. Strands are anchored to the actual mesh.
export function groom(holder,surface,kind,count,seed,lite,plush=false){
 const P=surface.attributes.position,N=surface.attributes.normal, I=surface.index.array;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const paw=kind.startsWith('paw-'),face=kind.startsWith('face-'),extra=kind.endsWith('@'),style=kind.replace('@','');
 if(paw&&!surface.index)return;
 const groups=Array.from({length:6},()=>[]), flexes=Array.from({length:6},()=>[]),area=[],sum=[],A=V(),B=V(),C=V(),E=V(),D=V();
 let total=0;
 for(let i=0;i<I.length;i+=3){
  A.fromBufferAttribute(P,I[i]);B.fromBufferAttribute(P,I[i+1]);C.fromBufferAttribute(P,I[i+2]);
  const a=E.subVectors(B,A).cross(D.subVectors(C,A)).length()*.5;
  if(a<(paw?.00000022:.000006))continue;
  area.push(i);sum.push(total+=a);
 }
 const root=V(),normal=V(),curve=V(),dir=V(),p0=V(),p1=V(),p2=V(),p3=V();
 for(let k=0;k<count;k++){
  const pick=rand()*total;let low=0,high=sum.length-1;while(low<high){const m=(low+high)>>>1;if(sum[m]<pick)low=m+1;else high=m;}
  const ii=area[low],a=I[ii],b=I[ii+1],c=I[ii+2];
  const U=Math.sqrt(rand()),w1=1-U,w2=U*rand(),w3=1-w1-w2;
  root.copy(A.fromBufferAttribute(P,a)).multiplyScalar(w1).addScaledVector(B.fromBufferAttribute(P,b),w2).addScaledVector(C.fromBufferAttribute(P,c),w3);
  normal.copy(A.fromBufferAttribute(N,a)).multiplyScalar(w1).addScaledVector(B.fromBufferAttribute(N,b),w2).addScaledVector(C.fromBufferAttribute(N,c),w3).normalize();
  const {x,y,z}=root,side=Math.sign(x)||1,q=Math.abs(x);
  let gold=0, length=.028, raise=.011;
  if(paw){
   // Brush with the growth direction, avoiding the contact pads.
   const pad=style==='paw-pad'||style==='paw-tip'||style==='paw-back';
   if(pad&&normal.y<-.42&&rand()<.96)continue;
   const back=style==='paw-back'||style==='paw-hock',toe=style==='paw-tip';
   gold=back?.2:.62;
   length=(toe?.012:style==='paw-pad'?.023:back?.032:.036)*(.52+rand()*.83);
   raise=length*(.33+rand()*.25);
   if(style==='paw-fore')dir.set(side*.13,-.16,.98);
   else if(style==='paw-upper'||style==='paw-hock')dir.set(side*.19,-.95,.33);
   else dir.set(side*.25,-.10,.95);
  }else if(face){
   const muzzle=style==='face-muzzle',shape=faceFur(x,y,z,muzzle,plush);
   if(!shape)continue;
   gold=shape.gold;
   if(extra&&gold<.43&&rand()<.36)continue;
   dir.set(side*(.30+gold*.44),-.30-gold*.39,-.60+.27*shape.chin);
   length=shape.baseLength*(.57+rand()*.75);raise=shape.raise*(.83+rand()*.27);
  }else if(kind==='head'){
   const shape=faceFur(x,y,z);
   if(!shape)continue;
   gold=shape.gold;dir.set(side*.33,-.66,-.58);
   length=shape.baseLength;raise=shape.raise;
  }else if(kind==='ear'){
   if(z>.034&&Math.abs(x)<.054&&y>.030&&y<.154&&rand()<.86)continue;
   gold=.51;length=.017+rand()*.019;raise=.008+rand()*.007;
   dir.set(x*.9,.58,-.38);
  }else{
   if(y<-.159&&rand()<.45)continue;
   if(z>.364&&q<.040)continue;
   gold=.60;length=.014+rand()*.020;raise=.004+rand()*.006;
   dir.set(side*.77,-.30,-.81);
  }
  dir.addScaledVector(normal,-dir.dot(normal)).normalize();
  if(dir.lengthSq()<.1)continue;
  curve.crossVectors(normal,dir).normalize();
  const wav=(rand()-.5)*.012;
  const shade=rand(), code=gold>.36?(shade<.24?1:shade<.71?2:3):(shade<.25?0:shade<.75?4:5);
  p0.copy(root).addScaledVector(normal,.0016);
  p1.copy(root).addScaledVector(dir,length*.42).addScaledVector(normal,raise*.63).addScaledVector(curve,wav*.33);
  p2.copy(root).addScaledVector(dir,length*.77).addScaledVector(normal,raise*.88).addScaledVector(curve,wav);
  p3.copy(root).addScaledVector(dir,length).addScaledVector(normal,raise*.95).addScaledVector(curve,wav*.71);
  const row=groups[code];
  if(lite)row.push(...p0,...p1,...p1,...p3);
  else row.push(...p0,...p1,...p1,...p2,...p2,...p3);
  if(plush&&style==='face-head'){
   const f=Math.max(0,Math.min(1,(gold-.37)*2.3))*length*.72;
   flexes[code].push(...(lite?[0,.25,.25,1]:[0,.25,.25,.63,.63,1]).map(v=>f*v));
  }
 }
 const palette=plush?['#504439','#916139','#d0a66f','#f0d3a1','#a7947c','#d3c2a6']:paw?['#4a392d','#775737','#af8a59','#d0b07a','#886b4d','#b79a73']:['#514435','#755132','#c89e65','#ecd1a4','#aa9478','#d1c1a1'],alpha=paw?[.66,.77,.70,.66,.66,.64]:[.55,.57,.60,.57,.63,.54];
 for(let j=0;j<groups.length;j++){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(groups[j],3));
  const m=new T.LineBasicMaterial({color:palette[j],opacity:alpha[j],transparent:true,depthWrite:false});
  const bits=new T.LineSegments(g,m);bits.userData.hair=true;bits.userData.groomed=true;bits.userData.furDetail=true;bits.userData.furColor=palette[j];if(face){bits.userData.faceFur=true;bits.userData.faceCloseOnly=extra;}if(paw){bits.userData.pawFur=true;bits.userData.pawCloseOnly=extra;}if(flexes[j].length){
   bits.userData.cheekFlex=Float32Array.from(flexes[j]);
   bits.userData.cheekRest=Float32Array.from({length:flexes[j].length},(_,i)=>groups[j][i*3+1]);
  }
  holder.add(bits);
 }
}
