import {shoreShade,seaCss} from './coast-blend.mjs';
import * as T from './vendor/three.module.min.js';
// Canvas fallback projects the same Three.js geometry & transforms; gameplay and camera are shared.
export class LiteRenderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas unavailable');this.ratio=1;this.obj=new T.Matrix4();this.aux=new T.Matrix4();this.view=new T.Matrix4();this.clip=new T.Matrix4();this.tint=new T.Color();this.instTint=new T.Color();this.tmp=[];this.patterns=new WeakMap();this.aff=new DOMMatrix();this.lastCam=new T.Vector3(999,999,999);this.lastDir=new T.Quaternion();}
 setPixelRatio(r){this.ratio=Math.min(1,r);}
 setSize(w,h){const cap=Math.min(1,560/w,405/h);this.canvas.width=Math.round(w*cap*this.ratio);this.canvas.height=Math.round(h*cap*this.ratio);}
 render(scene,cam){
  const c=this.ctx,W=this.canvas.width,H=this.canvas.height;
  if(!W||!H)return;cam.updateMatrixWorld();scene.updateMatrixWorld();
  this.view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const V=this.view.elements,ww=W*.5,hh=H*.5;
  const project=(x,y,z,out,i)=>{const d=x*V[3]+y*V[7]+z*V[11]+V[15];out[i]=ww*(1+(x*V[0]+y*V[4]+z*V[8]+V[12])/Math.max(.09,d));out[i+1]=hh*(1-(x*V[1]+y*V[5]+z*V[9]+V[13])/Math.max(.09,d));out[i+2]=d;};
  const horizon=Math.max(0,Math.min(H*.88,(1-V[9]/Math.max(.05,V[11]))*hh));
  const sky=c.createLinearGradient(0,0,0,H),lift=-cam.matrixWorld.elements[9];
  const dusk=scene.userData.dusk||0,night=scene.userData.night||0;
  const rgb=(a,b,n)=>a.map((v,i)=>Math.round(v+(b[i]-v)*n));
  const tone=(day,amber,navy)=>'rgb('+rgb(rgb(day,amber,dusk),navy,night).join(',')+')';
  if(lift>.16){
   sky.addColorStop(0,tone([142,179,177],[170,103,115],[22,37,69]));sky.addColorStop(.62,tone([187,207,182],[240,143,79],[44,59,91]));sky.addColorStop(1,tone([222,217,170],[254,173,89],[53,68,100]));
  }else{
   sky.addColorStop(0,tone([151,179,160],[161,104,103],[18,36,64]));sky.addColorStop(Math.max(.05,horizon/H),tone([212,212,171],[252,158,73],[47,62,88]));sky.addColorStop(Math.min(.95,horizon/H+.05),tone([131,145,119],[154,101,64],[38,50,74]));sky.addColorStop(1,tone([85,105,78],[97,61,39],[22,34,53]));
  }
  c.fillStyle=scene.userData.den27||sky;c.fillRect(0,0,W,H);
  if(!scene.userData.skyWeatherSprites&&lift>.20&&night<.35){
    const sun=[];project(-24,38,-38,sun,0);
    if(sun[2]>5&&sun[0]>-W*.3&&sun[0]<W*1.3&&sun[1]>-H*.3&&sun[1]<H*.92){
     const haze=c.createRadialGradient(sun[0],sun[1],1,sun[0],sun[1],W*.23);
     haze.addColorStop(0,'#fff0b18b');haze.addColorStop(.23,'#ffe7a646');haze.addColorStop(1,'#ffe7a600');
     c.fillStyle=haze;c.fillRect(0,0,W,H);
    }
  }
  for(const o of scene.userData.skyWeatherSprites??[]){
   if(!o.visible)continue;const m=o.matrixWorld.elements,a=[];project(m[12],m[13],m[14],a,0);
   if(a[2]<5)continue;
   const scale=cam.projectionMatrix.elements[5]*hh/a[2],w=o.scale.x*scale,h=o.scale.y*scale;
   if(a[0]+w*.5<0||a[0]-w*.5>W||a[1]+h*.5<0||a[1]-h*.5>H)continue;
   c.globalAlpha=o.material.opacity;c.drawImage(o.material.map.image,a[0]-w*.5,a[1]-h*.5,w,h);
  }
  c.globalAlpha=1;
  const jobs=[],tint=this.tint,instTint=this.instTint, textured=[],crowns=[],sprigs=[],thickets=[],groves=[];
  const moving=this.lastCam.distanceToSquared(cam.position)>.004||Math.abs(cam.quaternion.dot(this.lastDir))<.99985;
  this.lastCam.copy(cam.position);this.lastDir.copy(cam.quaternion);
  const tile=(img,r,g,b)=>{
   let table=this.patterns.get(img);if(!table){table=new Map();this.patterns.set(img,table);}
   const step=11, R=Math.round(r/step)*step,G=Math.round(g/step)*step,B=Math.round(b/step)*step,k=(R<<16)|(G<<8)|B;
   if(table.has(k))return table.get(k);
   const t=document.createElement('canvas');t.width=img.width;t.height=img.height;
   const kx=t.getContext('2d');kx.fillStyle='rgb('+R+','+G+','+B+')';kx.fillRect(0,0,t.width,t.height);kx.globalCompositeOperation='multiply';kx.globalAlpha=.65;kx.drawImage(img,0,0);
   const p=c.createPattern(t,'repeat');if(table.size>=95)table.delete(table.keys().next().value);table.set(k,p);return p;
  };
  const walk=(o)=>{
    if(!o.visible||o.userData.skyWeather)return;
    if(o.isSprite&&o.material.map?.image){const m=o.matrixWorld.elements,a=[];project(m[12],m[13],m[14],a,0);if(a[2]>.22){
     const scale=cam.projectionMatrix.elements[5]*hh/a[2],w=o.scale.x*scale,h=o.scale.y*scale;
     if(a[0]+w*.5>0&&a[0]-w*.5<W&&a[1]+h*.5>0&&a[1]-h*.5<H){
      const alpha=((o.userData.groveCard||o.userData.thicketCard)?Math.max(.46,1-Math.max(0,a[2]-13)*.019):1)*o.material.opacity;
      const job={depth:a[2],sprite:o.material.map.image,x:a[0],y:a[1],w,h,alpha};
      if(o.userData.deepGrove){if(a[2]>6.7&&w*h>60){job.alpha=Math.min(.80,(a[2]-6.7)*.19)*Math.max(.46,1-(a[2]-11)*.012);groves.push(job);}}else if(o.userData.thicketCard){if(w*h>24&&a[2]>.87)thickets.push(job);}else if(o.userData.groveCard){if(w*h>58)crowns.push(job);}else jobs.push(job);
     }
    }}
    if(o.userData.groveWood&&o.geometry.boundingSphere){
      const {center:p,radius:r}=o.geometry.boundingSphere,a=[];project(p.x,p.y,p.z,a,0);
      if(a[2]<-r)return;
      if(a[2]>r+.1){const d=r*cam.projectionMatrix.elements[5]*hh/(a[2]-r);
       if(a[0]+d<0||a[0]-d>W||a[1]+d<0||a[1]-d>H)return;}
    }
    if(o.userData.sprig&&o.material.map?.image){
     const M=o.matrixWorld.elements,g=[],v0=M[12]-M[0]*.5+M[4]*.5,v1=M[13]-M[1]*.5+M[5]*.5,v2=M[14]-M[2]*.5+M[6]*.5;
     project(v0,v1,v2,g,0);project(v0+M[0],v1+M[1],v2+M[2],g,3);project(v0-M[4],v1-M[5],v2-M[6],g,6);
     const [x,y,d,a,b,e,j,k,f]=g;
     if(Math.min(d,e,f)>.88){
      const x3=a+j-x,y3=b+k-y,m=Math.abs((a-x)*(k-y)-(b-y)*(j-x));
      if(m>105&&Math.min(x,a,j,x3)<W&&Math.max(x,a,j,x3)>0&&Math.max(y,b,k,y3)>0&&Math.min(y,b,k,y3)<H)
       sprigs.push({depth:(d+e+f)/3,sprig:o.material.map.image,corners:[x,y,a,b,j,k],score:m/(1+d*.3),alpha:Math.max(.49,.91-Math.max(0,d-5)*.03)});
     }
     return;
    }
    if(o.userData.trailDecal){
     const m=o.matrixWorld.elements,a=[];project(m[12],m[13],m[14],a,0);
     if(a[2]<.45||a[2]>8.7||a[0]<-W*.25||a[0]>W*1.25||a[1]<-H*.25||a[1]>H*1.30)return;
    }
    if(o.userData.villageStatic&&o.geometry.boundingSphere){
     const {center:p,radius:r}=o.geometry.boundingSphere,v=[];project(p.x,p.y,p.z,v,0);
     if(v[2]<-r)return;
     if(v[2]>r+.1){const d=r*cam.projectionMatrix.elements[5]*hh/(v[2]-r);
      if(d<1||v[0]+d<0||v[0]-d>W||v[1]+d<0||v[1]-d>H)return;}
    }
    if(o.isMesh&&!o.material.isShaderMaterial&&(!o.material.map?.name?.startsWith('ignore-cpu')||o.userData.cpuPrint)&&o.material.opacity>.01){
     if(o.userData.cpuShadow){const m=o.matrixWorld.elements, a=[];project(m[12],m[13]+.015,m[14],a,0);if(a[2]>.2){const scale=cam.projectionMatrix.elements[5]*hh/a[2];jobs.push({depth:a[2]+.02,x:a[0],y:a[1],w:o.geometry.parameters.width*scale*.44,h:o.geometry.parameters.width*scale*.17,shadow:true});}}
     else{
     const g=o.geometry,img=o.userData.cpuPrint&&o.material.map?.image,surface=o.userData.cpuSurface,surfaceImg=surface&&o.material.map?.image,uvw=g.attributes.uv?.array, attr=g.attributes.position, arr=attr.array,nor=g.attributes.normal?.array,col=g.attributes.color?.array, ids=g.index?.array, count=o.isInstancedMesh?o.count:1,isBasic=o.material.isMeshBasicMaterial,alpha=o.material.opacity;
     for(let ii=0;ii<count;ii++){
      if(o.isInstancedMesh){o.getMatrixAt(ii,this.aux);this.obj.multiplyMatrices(o.matrixWorld,this.aux);if(o.instanceColor)o.getColorAt(ii,instTint);else instTint.setRGB(1,1,1);}
      else {this.obj.copy(o.matrixWorld);instTint.setRGB(1,1,1);}
      tint.copy(o.material.color).multiply(instTint);
      if(scene.userData.den27&&!isBasic){
       if(scene.userData.homeLight===2){tint.r*=.47;tint.g*=.53;tint.b*=.92}
       if(scene.userData.homeLight===0){tint.g*=.88;tint.b*=.76}
      }
      const M=this.obj.elements;
      const xs=M[12]-cam.position.x,ys=M[13]-cam.position.y,zs=M[14]-cam.position.z,range=xs*xs+ys*ys+zs*zs;
      if(o.isInstancedMesh){
       if(range>235&&ii%3&&!o.userData.fenceStatic)continue;
       const sz=[];project(M[12],M[13],M[14],sz,0);const rad=cam.projectionMatrix.elements[5]*hh*(1+Math.hypot(M[0],M[5],M[10]))/Math.max(.1,sz[2]);
       if(sz[2]<-2||sz[2]>2&&(sz[0]+rad<0||sz[0]-rad>W||sz[1]+rad<0||sz[1]-rad>H))continue;
      }
      this.clip.multiplyMatrices(this.view,this.obj);
      const K=this.clip.elements,out=this.tmp;
      let inSight=false;
      for(let j=0;j<arr.length;j+=3){const x=arr[j],y=arr[j+1],z=arr[j+2],d=x*K[3]+y*K[7]+z*K[11]+K[15], div=Math.max(d,.065);out[j]=ww*(1+(x*K[0]+y*K[4]+z*K[8]+K[12])/div);out[j+1]=hh*(1-(x*K[1]+y*K[5]+z*K[9]+K[13])/div);out[j+2]=d;if(d>.08&&out[j]>-20&&out[j]<W+20&&out[j+1]>-20&&out[j+1]<H+20)inSight=true;}
      if(!inSight)continue;
      const max=ids?ids.length:arr.length/3;
      for(let j=0;j<max;j+=3){
       const a=3*(ids?ids[j]:j),b=3*(ids?ids[j+1]:j+1),d=3*(ids?ids[j+2]:j+2);
       if(Math.min(out[a+2],out[b+2],out[d+2])<.06)continue;
       const x=out[a],y=out[a+1],x2=out[b],y2=out[b+1],x3=out[d],y3=out[d+1];
       if(Math.min(x,x2,x3)>W||Math.max(x,x2,x3)<0||Math.min(y,y2,y3)>H||Math.max(y,y2,y3)<0)continue;
       const cross=(x2-x)*(y3-y)-(x3-x)*(y2-y);if(Math.abs(cross)<.32||cross>=0&&o.material.side===T.FrontSide)continue;
       const dep=(out[a+2]+out[b+2]+out[d+2])/3;
       if(o.userData.cpuPrint){
        if(img?.width&&img?.height&&uvw){const ij=[a,b,d].map(k=>k/3*2);jobs.push({depth:dep-.025+(o.userData.roomLayer||0),pts:[x,y,x2,y2,x3,y3],alpha:o.userData.roomLayer?alpha:1,print:img,softEdge:o.userData.distancePhoto,tex:ij.flatMap(k=>[uvw[k]*img.width,(1-uvw[k+1])*img.height])});}
        continue;
       }
       let light=1;
       if(!isBasic&&nor){const nx=(nor[a]+nor[b]+nor[d])/3,ny=(nor[a+1]+nor[b+1]+nor[d+1])/3,nz=(nor[a+2]+nor[b+2]+nor[d+2])/3;
        const ox=M[0]*nx+M[4]*ny+M[8]*nz,oy=M[1]*nx+M[5]*ny+M[9]*nz,oz=M[2]*nx+M[6]*ny+M[10]*nz;light=.66+.56*Math.max(-.48,(-.40*ox+.83*oy-.42*oz)/(Math.hypot(ox,oy,oz)||1));}
       const cr=col?(col[a]+col[b]+col[d])/3:1,cg=col?(col[a+1]+col[b+1]+col[d+1])/3:1,cb=col?(col[a+2]+col[b+2]+col[d+2])/3:1;
       const offshore=o.userData.oceanHorizon;
       if(offshore){
        const v=g.attributes.shallow?.array;
        const tones=[a,b,d].map(k=>shoreShade(M[12]+M[0]*arr[k]+M[4]*arr[k+1]+M[8]*arr[k+2],v?.[k/3]||0,dusk,night));
        const [h0,h1,h2]=tones.map(c=>c[0]*.21+c[1]*.72+c[2]*.07);
        const low=Math.min(h0,h1,h2),high=Math.max(h0,h1,h2);
        let paint=seaCss(tones[0]);
        // Interpolate the water tint across each triangle, not a flat fill.
        // Use the gradient of luminance on screen, so shared vertices use the same tint.
        if(high-low>1.1&&Math.abs(cross)>3){
         const gx=((h1-h0)*(y3-y)-(h2-h0)*(y2-y))/cross;
         const gy=((x2-x)*(h2-h0)-(x3-x)*(h1-h0))/cross;
         const len=gx*gx+gy*gy;
         if(len>1e-8){
          const lo=(low-h0)/len,hi=(high-h0)/len;
          const grad=c.createLinearGradient(x+gx*lo,y+gy*lo,x+gx*hi,y+gy*hi);
          [h0,h1,h2].forEach((t,i)=>grad.addColorStop((t-low)/(high-low),seaCss(tones[i])));
          paint=grad;
         }
        }
        jobs.push({depth:dep,pts:[x,y,x2,y2,x3,y3],style:paint,alpha});
        continue;
       }
       const fog=Math.min(.75,Math.max(0,(dep-12)*.015)+(scene.userData.mist25||0)*Math.max(0,dep-4)*.035);
       const rr=Math.min(255,Math.sqrt(Math.max(0,tint.r*cr*light))*255*(1-fog)+fog*181)|0,gg=Math.min(255,Math.sqrt(Math.max(0,tint.g*cg*light))*255*(1-fog)+fog*185)|0,bb=Math.min(255,Math.sqrt(Math.max(0,tint.b*cb*light))*255*(1-fog)+fog*152)|0;
       const tone=(o.userData.faceTone||o.userData.trailStone)&&range<(o.userData.trailStone?30:7)&&Math.abs(cross)>15&&nor?(()=>{
        const L=i=>{const X=nor[i],Y=nor[i+1],Z=nor[i+2],k=M[0]*X+M[4]*Y+M[8]*Z,l=M[1]*X+M[5]*Y+M[9]*Z,m=M[2]*X+M[6]*Y+M[10]*Z;
         return .66+.56*Math.max(-.48,(-.40*k+.83*l-.42*m)/(Math.hypot(k,l,m)||1));};
        const arr=[[L(a),x,y],[L(b),x2,y2],[L(d),x3,y3]].sort((a,b)=>a[0]-b[0]);
        return arr[2][0]-arr[0][0]>.018?[arr[0],arr[2],light,rr,gg,bb]:null;})():null;
       const surf=surfaceImg?.width&&uvw&&dep<8.7&&Math.abs(cross)>(surface==='ground'?(scene.userData.trail?215:340):o.userData.trailStone?83:150)?(()=>{
        const scale=surface==='ground'?surfaceImg.width:surfaceImg.height;
        const ij=[a,b,d].map(k=>k/3*2);
        return {img:surfaceImg,r:rr,g:gg,b:bb,uv:ij.flatMap(k=>[uvw[k]*surfaceImg.width,uvw[k+1]*scale])};
       })():null;
       const job={depth:dep+(o.userData.roomLayer||0),pts:[x,y,x2,y2,x3,y3],style:'rgb('+rr+','+gg+','+bb+')',alpha,tone,surf};
       jobs.push(job);if(surf)textured.push([job,Math.abs(cross)/(1+dep*.25)*(surface==='bark'?1.34:1)]);
      }
     }
    }}
    if(o.isLineSegments&&o.userData.hair){
      const ar=o.geometry.attributes.position.array,m=o.matrixWorld.elements,fur=o.userData.groomed,color=o.userData.furColor??('#'+o.material.color.getHexString());
      const dx=m[12]-cam.position.x,dy=m[13]-cam.position.y,dz=m[14]-cam.position.z;
      if(dx*dx+dy*dy+dz*dz<42){
       this.clip.multiplyMatrices(this.view,o.matrixWorld);const K=this.clip.elements;
       for(let i=0;i<ar.length;i+=6){
        const a=ar[i],b=ar[i+1],d=ar[i+2],e=ar[i+3],f=ar[i+4],g=ar[i+5],d0=a*K[3]+b*K[7]+d*K[11]+K[15],d1=e*K[3]+f*K[7]+g*K[11]+K[15];
        if(d0<.15||d1<.15)continue;
        const x=ww*(1+(a*K[0]+b*K[4]+d*K[8]+K[12])/d0),y=hh*(1-(a*K[1]+b*K[5]+d*K[9]+K[13])/d0);
        const x1=ww*(1+(e*K[0]+f*K[4]+g*K[8]+K[12])/d1),y1=hh*(1-(e*K[1]+f*K[5]+g*K[9]+K[13])/d1);
        if(x<-4||x>W+4||y<-4||y>H+4)continue;
        if(fur&&Math.abs(x1-x)+Math.abs(y1-y)<.30)continue;
        jobs.push({depth:(d0+d1)*.5+(fur?-.006:.012),hair:[x,y,x1,y1],width:o.userData.pawFur?.63:o.userData.faceFur?.49:o.userData.possumFur?.55:fur?.38:.49,alpha:o.material.opacity,style:color});
       }
      }
    }
    if(o.isLineLoop){const arr=o.geometry.attributes.position.array,f=[];for(let n=0;n<arr.length;n+=3)project(arr[n],arr[n+1],arr[n+2],f,n);let depth=f[2];if(depth>.3)jobs.push({depth,outline:f,alpha:o.material.opacity});}
    o.children.forEach(walk);
  };
  walk(scene);
  crowns.sort((a,b)=>(b.w*b.h)/(1+b.depth*.08)-(a.w*a.h)/(1+a.depth*.08));
  jobs.push(...crowns.slice(0,moving?32:40));
  groves.sort((a,b)=>b.w*b.h/(1+b.depth*.02)-a.w*a.h/(1+a.depth*.02));jobs.push(...groves.slice(0,moving?9:13));
  thickets.sort((a,b)=>(b.w*b.h)/(1+b.depth*.1)-(a.w*a.h)/(1+a.depth*.1));jobs.push(...thickets.slice(0,moving?23:34));sprigs.sort((a,b)=>b.score-a.score);jobs.push(...sprigs.slice(0,moving?10:15));
  jobs.sort((a,b)=>b.depth-a.depth);
  textured.sort((a,b)=>b[1]-a[1]);
  const quota=scene.userData.trail?(moving?8:20):(moving?8:18);for(let i=quota;i<textured.length;i++)textured[i][0].surf=null;
  let lastAlpha=1;
  for(const j of jobs){
   const alpha=j.alpha??1;if(alpha!==lastAlpha){c.globalAlpha=alpha;lastAlpha=alpha;}
   if(j.sprig){const [x,y,a,b,h,k]=j.corners,i=j.sprig; c.save();c.transform((a-x)/i.width,(b-y)/i.width,(h-x)/i.height,(k-y)/i.height,x,y);c.drawImage(i,0,0);c.restore();continue;}
   if(j.sprite){c.drawImage(j.sprite,j.x-j.w*.5,j.y-j.h*.5,j.w,j.h);continue;}
   if(j.shadow){c.fillStyle='#2b3a294d';c.beginPath();c.ellipse(j.x,j.y,j.w,j.h,0,0,6.29);c.fill();continue;}
   if(j.hair){c.strokeStyle=j.style;c.lineWidth=j.width;c.beginPath();c.moveTo(j.hair[0],j.hair[1]);c.lineTo(j.hair[2],j.hair[3]);c.stroke();continue;}
   if(j.outline){const f=j.outline;c.beginPath();c.moveTo(f[0],f[1]);for(let i=3;i<f.length;i+=3)if(f[i+2]>.1)c.lineTo(f[i],f[i+1]);c.closePath();c.strokeStyle='#f08057';c.stroke();continue;}
   const [x,y,x2,y2,x3,y3]=j.pts;
   if(j.print){
    const [u,v,u2,v2,u3,v3]=j.tex,du=u2-u,dv=v2-v,eu=u3-u,ev=v3-v,det=du*ev-eu*dv;
    if(Math.abs(det)>.001){const A=((x2-x)*ev-(x3-x)*dv)/det,B=((y2-y)*ev-(y3-y)*dv)/det,C=((x3-x)*du-(x2-x)*eu)/det,D=((y3-y)*du-(y2-y)*eu)/det;
      c.save();c.beginPath();if(j.softEdge){const mx=(x+x2+x3)/3,my=(y+y2+y3)/3;
       for(const [i,[px,py]] of [[x,y],[x2,y2],[x3,y3]].entries()){const r=Math.hypot(px-mx,py-my)||1;c[i?'lineTo':'moveTo'](px+(px-mx)*.29/r,py+(py-my)*.29/r);}
      }else{c.moveTo(x,y);c.lineTo(x2,y2);c.lineTo(x3,y3);}
      c.closePath();c.clip();c.transform(A,B,C,D,x-A*u-C*v,y-B*u-D*v);c.drawImage(j.print,0,0);c.restore();}
    continue;
   }
   let paint=j.style;
   if(j.tone){const [a,b,l,r,g,s]=j.tone;
    if(Math.hypot(a[1]-b[1],a[2]-b[2])>1){const h=c.createLinearGradient(a[1],a[2],b[1],b[2]),col=v=>{const k=Math.sqrt(v/l);return 'rgb('+Math.min(255,(r*k)|0)+','+Math.min(255,(g*k)|0)+','+Math.min(255,(s*k)|0)+')';};h.addColorStop(0,col(a[0]));h.addColorStop(1,col(b[0]));paint=h;}
   }
   if(j.surf){
    const {img,uv,r,g,b}=j.surf,[u,v,u2,v2,u3,v3]=uv,du=u2-u,dv=v2-v,eu=u3-u,ev=v3-v,det=du*ev-eu*dv;
    if(Math.abs(det)>.001){
     const A=((x2-x)*ev-(x3-x)*dv)/det,B=((y2-y)*ev-(y3-y)*dv)/det,C=((x3-x)*du-(x2-x)*eu)/det,D=((y3-y)*du-(y2-y)*eu)/det;
     if([A,B,C,D].every(Number.isFinite)){
      const pattern=tile(img,r,g,b);if(pattern){const m=this.aff;m.a=A;m.b=B;m.c=C;m.d=D;m.e=x-A*u-C*v;m.f=y-B*u-D*v;pattern.setTransform(m);paint=pattern;}
     }
    }
   }
   c.fillStyle=paint;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineTo(x3,y3);c.closePath();if(j.alpha>=.99){c.strokeStyle=paint;c.lineWidth=.54;c.stroke();}c.fill();
  }c.globalAlpha=1;
  const {rain25:rain=0,mist25:mist=0,cover25:overcast=0,windTime25:t=0}=scene.userData;
  if(overcast+mist>.02){
   c.save();c.globalAlpha=overcast*.18;c.fillStyle='#243952';c.fillRect(0,0,W,H);
   c.globalAlpha=mist*.18;c.fillStyle=night>.5?'#577394':'#c0d4d6';c.fillRect(0,0,W,H);
   if(rain>.02){
    c.globalAlpha=rain*.42;c.strokeStyle='#d3e8f3';c.lineWidth=.96;c.beginPath();
    for(let i=1;i<=94;i++){
     const y=(i*.7583+t*(.48+i%6*.1))%1*H,x=(i*.6338+y*.15/W)%1*W;
     c.moveTo(x,y);c.lineTo(x+1.5,y+5+i%8);
    }
    c.stroke();
   }
   c.restore();
  }
 }
}
