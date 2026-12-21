import {T,Y,rng,mesh,standard} from './world.js';

// Continuous curved views across east, south-east and south; no corner join.
export const forestArcs=Object.freeze([{radius:54,start:-.34,end:2.13,height:11},{radius:68,start:-.42,end:2.22,height:17}]);
const R=(c,y)=>{c.fillStyle=y;c.fillRect(0,0,c.canvas.width,c.canvas.height);};
function panoramaAtlas(layers,index){
 const cv=document.createElement('canvas');cv.width=1536;cv.height=272;
 const ctx=cv.getContext('2d'),r=rng(94771+index*925),w=cv.width,h=cv.height;
 const skyline=x=>.39+.08*Math.sin(x*9+index*.8)+.063*Math.sin(x*20+index*2)+.029*Math.cos(x*39);
 // Low rolling, softly hazed hills behind the texture foliage.
 const land=ctx.createLinearGradient(0,h*.24,0,h);
 if(index){land.addColorStop(0,'#788e78');land.addColorStop(.57,'#6e8164');land.addColorStop(1,'#687852');}
 else {land.addColorStop(0,'#5f754f');land.addColorStop(.62,'#586b44');land.addColorStop(1,'#66754d');}
 ctx.fillStyle=land;ctx.beginPath();ctx.moveTo(0,h);
 for(let i=0;i<=256;i++){const x=i/256;ctx.lineTo(x*w,skyline(x)*h);}
 ctx.lineTo(w,h);ctx.closePath();ctx.fill();
 for(let i=0;i<(index?200:160);i++){
  const x=i/(index?200:160)*w+(r()-.5)*20,n=skyline(x/w),size=(index?24:34)+r()*(index?39:60),base=n*h+size*(.49+r()*.59);
  ctx.globalAlpha=index?.68:.94;ctx.drawImage(layers[i%3].image,x-size*.52,base-size*.83,size,size*.87);
  if(i%3===0){ctx.fillStyle=index?'#74806a99':'#5f5f43c0';ctx.fillRect(x,base-size*.39,1.3+r()*1.4,size*.56);}
 }
 for(let i=0;i<148;i++){
  const x=r()*w,base=skyline(x/w)*h+45+r()*91,width=30+r()*(index?55:100);
  ctx.globalAlpha=index?.50:.85;ctx.drawImage(layers[3+i%2].image,x-width*.5,base-width*.41,width,width*.75);
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-atop';
 R(ctx,index?'rgba(131,155,143,.35)':'rgba(109,131,88,.21)');
 ctx.globalCompositeOperation='destination-in';
 let fade=ctx.createLinearGradient(0,0,w,0);fade.addColorStop(0,'#ffffff00');fade.addColorStop(.19,'#fff');fade.addColorStop(.81,'#fff');fade.addColorStop(1,'#ffffff00');
 ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
 fade=ctx.createLinearGradient(0,0,0,h);fade.addColorStop(0,'#fff');fade.addColorStop(.68,'#fff');fade.addColorStop(.88,'#ffffff76');fade.addColorStop(1,'#ffffff00');ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
 return cv;
}
export function makeForestBand(arc){
 const pos=[],uv=[],idx=[],n=38,rows=3;
 for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
  const t=i/n,a=arc.start+(arc.end-arc.start)*t,r=arc.radius+1.4*Math.cos(a*7)+1.1*Math.sin(a*12);
  pos.push(r*Math.cos(a),-1.1+j/rows*arc.height,r*Math.sin(a));
  uv.push(t,j/rows);
  if(i&&j){const k=j*(n+1)+i,p=k-n-1;idx.push(p-1,k-1,p,p,k-1,k);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 return geo;
}
export function forestHorizon(root,lite,atlases){
 const bands=forestArcs.map((arc,i)=>{
  const image=panoramaAtlas(atlases,i),color=document.createElement('canvas');color.width=image.width;color.height=image.height;const c=color.getContext('2d');
  const tex=new T.CanvasTexture(color);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.018,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false});
  const o=mesh(root,makeForestBand(arc),mat);o.userData.cpuPrint=true;o.userData.distancePhoto=true;
  // Back forest always draws before the nearer layer and is still behind real geometry.
  o.renderOrder=i?-5:-4;
  return {image,c,tex};
 });
 // A few real islands of vegetation between the playable wood and the panorama.
 // Sprite foliage shares the exact same leaf art as the game world.
 const r=rng(48118),mats=atlases.map(map=>new T.SpriteMaterial({map,alphaTest:.16,fog:true})),stemMat=standard('#645d46');
 const stems=[],extent=35;
 for(let i=0;i<(lite?62:116);i++){
  const a=-.21+r()*2.19,angular=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
  const range=(extent+1.6+r()*11.0)/angular,x=Math.cos(a)*range,z=Math.sin(a)*range,f=Y(x,z);
  if(Math.hypot(x,z)>55||f<.16)continue;
  const h=2.85+r()*3.1,spread=h*(.58+r()*.30);
  const add=(type,b,c,d,w,h)=>{
   const p=new T.Sprite(mats[type]);p.position.set(b,c,d);p.scale.set(w,h,1);p.userData.groveCard=true;root.add(p);
  };
  add(i%3,x,f+h*.87,z,spread,spread*.72);
  if(i%2===0)add((i+1)%3,x+spread*.25,f+h*.78,z-.22,spread*.85,spread*.63);
  if(i%3===0){const w=1.8+r()*.9;add(3+i%2,x+.55,f+.54,z+.65,w,w*.69);}
  stems.push({x,z,f,h});
 }
 if(stems.length){
  const g=new T.CylinderGeometry(.07,.155,1,lite?4:7),batch=new T.InstancedMesh(g,stemMat,stems.length),pose=new T.Object3D();
  stems.forEach(({x,z,f,h},i)=>{pose.position.set(x,f+h*.41,z);pose.scale.set(1,h*.91,1);pose.rotation.set(0,i*.6,Math.sin(i*2.1)*.08);pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);});
  batch.computeBoundingSphere();root.add(batch);
 }
 let last='';
 function update(d,n){
  d=Math.round(d*12)/12;n=Math.round(n*12)/12;
  const key=d+':'+n;if(key===last)return;last=key;
  for(let i=0;i<bands.length;i++){
   const {image,c,tex}=bands[i];c.clearRect(0,0,image.width,image.height);c.globalCompositeOperation='source-over';c.drawImage(image,0,0);
   c.globalCompositeOperation='source-atop';
   if(d>0)R(c,'rgba(163,102,63,'+(.36*d)+')');
   if(n>0)R(c,'rgba(22,35,52,'+(.77*n)+')');
   tex.needsUpdate=true;
  }
 }
 update(0,0);return {update,stems:stems.length};
}
