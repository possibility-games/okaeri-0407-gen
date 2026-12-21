import {T,mesh} from './world.js';
import {seaHorizon,seaCss,smooth} from './coast-blend.mjs';
function distant(root,file,view){
 const matte=document.createElement('canvas');matte.width=1024;matte.height=512;
 const ctx=matte.getContext('2d'),tex=new T.CanvasTexture(matte);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const material=new T.MeshBasicMaterial({map:tex,alphaTest:.012,transparent:true,side:T.DoubleSide,fog:false,depthWrite:false,toneMapped:false});
 const object=mesh(root,new T.PlaneGeometry(1,1,16,8),material,view.x,view.y,view.z,view.w,view.h,1);
 object.rotation.y=view.yaw;object.userData.cpuPrint=true;object.userData.distancePhoto=true;object.visible=false;
 let picture=null,last='';
 const photo=new Image();
 photo.onload=()=>{picture=photo;object.visible=true;update(0,0);};
 photo.src=new URL(file,import.meta.url).href;
 function update(dusk,night){
  if(!picture)return false;
  const d=Math.round(dusk*9)/9,n=Math.round(night*9)/9,key=d+';'+n;
  if(key!==last){
   last=key;
   const w=matte.width,h=matte.height;
   ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
   ctx.drawImage(picture,0,0,w,h);
   if(d>.01||n>.01){
    ctx.globalCompositeOperation='source-atop';
    if(d>.01){ctx.fillStyle='rgba(190,111,77,'+(.21*d)+')';ctx.fillRect(0,0,w,h);}
    if(n>.01){ctx.fillStyle='rgba(16,30,59,'+(.71*n)+')';ctx.fillRect(0,0,w,h);}
   }
   // Tone-match the lower photograph before fading it into geometry behind it.
   ctx.globalCompositeOperation='source-atop';
   let g=ctx.createLinearGradient(0,h*.45,0,h);
   const [r,gc,b]=seaHorizon(d,n).map(Math.round);
   const rgb=view.sea?`${r},${gc},${b}`:`${Math.round(93-48*n)},${Math.round(96-48*n)},${Math.round(60-26*n)}`;
   g.addColorStop(0,`rgba(${rgb},0)`);
   g.addColorStop(.54,`rgba(${rgb},${view.sea?.48:.27})`);
   g.addColorStop(1,view.sea?seaCss(seaHorizon(d,n)):`rgba(${rgb},.85)`);
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.globalCompositeOperation='destination-in';
   g=ctx.createLinearGradient(0,0,0,h);
   for(let i=0;i<=12;i++){const y=i/12,a=1-smooth(view.sea?.49:.55,1,y);g.addColorStop(y,'rgba(255,255,255,'+a+')');}
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   g=ctx.createLinearGradient(0,0,w,0);
   for(let i=0;i<=16;i++){const x=i/16,a=smooth(0,view.sea?.24:.27,Math.min(x,1-x));g.addColorStop(x,'rgba(255,255,255,'+a+')');}
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.globalCompositeOperation='source-over';tex.needsUpdate=true;
  }
  return true;
 }
 return {object,update,get ready(){return !!picture;}};
}
export function distantViews(root){
 const city=distant(root,'./art/city-distance.webp',{x:4,y:6.6,z:-74,yaw:0,w:96,h:26});
 const ocean=distant(root,'./art/coast-distance.webp',{x:-108,y:4.2,z:-7,yaw:Math.PI/2,w:148,h:26,sea:true});
 return {city,ocean,update(d,n){city.update(d,n);ocean.update(d,n);}};
}
