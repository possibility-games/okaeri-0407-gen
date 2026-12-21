import * as T from './vendor/three.module.min.js';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
// Author transparent foliage cards with individual tapered leaves, gaps, branch veins, and different depths.
export function leafAtlas(seed,brush=false,underside=false){
 const rand=rng(seed),size=256,cv=document.createElement('canvas');cv.width=cv.height=size;const c=cv.getContext('2d');
 const field=(x,y,rx,ry,count,t,angle)=>{
  for(let i=0;i<count;i++){
   const q=rand()*6.283,r=Math.sqrt(rand()),xx=x+Math.cos(q)*r*rx,yy=y+Math.sin(q)*r*ry,turn=angle+Math.cos(q)*1.5+(rand()-.5)*1.65;
   const len=(brush?4.1:4.4)+rand()*(brush?6.1:8),w=len*(brush?.39:.24)*(1+rand()*.59);
   const tx=Math.cos(turn),ty=Math.sin(turn),px=-ty,py=tx,shade=.71+.59*rand(),light=Math.round(((underside?38:32)+t*(underside?47:39))*shade);
   c.fillStyle='rgba('+Math.round(light*(underside?.92:.80)+7)+','+Math.round(light*(underside?1.40:1.25)+5)+','+Math.round(light*.53+9)+','+(.76+rand()*.24)+')';
   c.beginPath();c.moveTo(xx-tx*len*.65,yy-ty*len*.65);
   c.quadraticCurveTo(xx+px*w,yy+py*w,xx+tx*len,yy+ty*len);
   c.quadraticCurveTo(xx-px*w*.88,yy-py*w*.88,xx-tx*len*.65,yy-ty*len*.65);c.fill();
   if(i%(underside?3:5)===0){c.strokeStyle=underside?'rgba(229,213,145,.32)':'rgba(179,174,117,.19)';c.lineWidth=.44;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+tx*len*.83,yy+ty*len*.83);c.stroke();}
  }
 };
 const clumps=[];
 for(let j=0;j<24;j++){
  const a=j*2.399963,b=Math.sqrt(rand()),x=128+Math.cos(a)*b*(brush?91:102),y=128+Math.sin(a)*b*(brush?78:70);
  clumps.push([x,y,11+rand()*23,8+rand()*16,j/24,a]);
 }
 // A hint of woody structure peeks through the foreground leaves.
 for(let j=0;j<clumps.length;j++){
  const [x,y]=clumps[j];c.strokeStyle=j%3?'#494836d4':'#635b3a9b';c.lineWidth=1.2+rand()*1.1;c.beginPath();c.moveTo(128+(rand()-.5)*20,brush?210:179);
  c.quadraticCurveTo((x+128)*.5+(rand()-.5)*18,(y+162)*.5,x,y);c.stroke();
 }
 for(const [x,y,a,b,t,q] of clumps)field(x,y,a,b,brush?42:49,.12+t*.78,q+1.2);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
export function deckle(path,low,wide,seed,kind=0){
 const twig=wide<.046,rings=low?(twig?3:7):15,n=low?(twig?5:7):12,p=[],uv=[],co=[],idx=[];
 const bark=new T.Color(kind===1?'#887660':kind===2?'#887b6c':'#716451'),lichen=new T.Color(kind===2?'#c0b3a0':'#8f9572');
 const up=new T.Vector3(0,1,0),fallback=new T.Vector3(0,0,1),u=new T.Vector3(),v=new T.Vector3(),r=new T.Vector3();
 for(let j=0;j<=rings;j++){
  const t=j/rings,base=path.getPoint(t),dir=path.getTangent(t);
  u.crossVectors(Math.abs(dir.y)>.92?fallback:up,dir).normalize();v.crossVectors(u,dir).normalize();
  const trunk=wide*(.18+.82*(1-t)**.60)* (1+.40*Math.exp(-t*15));
  for(let i=0;i<=n;i++){
   const a=(i/n)*6.283,rad=trunk*(1+.125*Math.sin(a*5+seed)+.071*Math.cos(a*3-t*3.1+seed*.01)+.041*Math.sin(a*7+t*14));
   r.copy(base).addScaledVector(u,Math.cos(a)*rad).addScaledVector(v,Math.sin(a)*rad);
   p.push(...r);uv.push(i/n*(kind===2?1.3:1),t*(kind===2?1.1:1));
   const k=.50+.50*Math.sin(a*8+seed*.66+t*4.4)*Math.sin(a*5-t*16);
   const c=bark.clone().lerp(lichen,k*(kind===2?.56:.39)).multiplyScalar(.72+.35*k+.11*t);
   co.push(c.r,c.g,c.b);
   if(j&&i){const k=j*(n+1)+i;idx.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k);}
  }
 }
 const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();return g;
}
// Each atlas is a group of real-looking branches and separately shaped leaves, not a round cloud.
export function branchAtlas(seed,under=false){
 const rand=rng(seed),cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');
 function twig(pts,w,faint=false){
  c.strokeStyle=faint?'#6f664da8':'#695d43db';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...pts[0]);
  if(pts.length===3)c.quadraticCurveTo(...pts[1],...pts[2]);else c.lineTo(...pts[1]);c.stroke();
 }
 function leaf(x,y,a,len,width,t){
  const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
  const l=27+Math.round(t*42),r=Math.round(l*(under?1.04:.89)+10),g=Math.round(l*(under?1.42:1.39)+16),b=Math.round(l*(under?1.00:.82)+9);
  c.fillStyle='rgb('+r+','+g+','+b+')';c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+dx*len*.35+nx*width,y+dy*len*.35+ny*width,x+dx*len,y+dy*len);
  c.quadraticCurveTo(x+dx*len*.52-nx*width*.78,y+dy*len*.52-ny*width*.78,x,y);c.fill();
  if(t>.51){c.strokeStyle=under?'#c7cc8b7b':'#c3c18562';c.lineWidth=.45;c.beginPath();c.moveTo(x+dx*1.5,y+dy*1.5);c.quadraticCurveTo(x+dx*len*.44+nx*.8,y+dy*len*.44+ny*.8,x+dx*len*.88,y+dy*len*.88);c.stroke();}
 }
 for(let pass=0;pass<4;pass++){
  const sx=120+rand()*20,sy=230-rand()*28,span=pass%2===0?-1:1;
  const lean=span*(33+rand()*70),ex=sx+lean,ey=24+rand()*39+(pass===0?14:0);
  const cx=sx+lean*.57,cy=sy*.52+ey*.48+(rand()-.5)*18;
  const pos=t=>[(1-t)**2*sx+2*t*(1-t)*cx+t*t*ex,(1-t)**2*sy+2*t*(1-t)*cy+t*t*ey];
  twig([[sx,sy],[cx,cy],[ex,ey]],1.4+rand()*.85);
  for(let j=0;j<10;j++){
   const t=.21+j*.077, [x,y]=pos(t),[X,Y]=pos(t+.03),a=Math.atan2(Y-y,X-x),s=j%2===0?-1:1;
   const a0=a+s*(.69+rand()*.49),len=(15+rand()*35)*(1.16-t*.53),sway=(rand()-.38)*.54;
   const tip=[x+Math.cos(a0+sway)*len,y+Math.sin(a0+sway)*len],mid=[x+Math.cos(a0)*len*.54,y+Math.sin(a0)*len*.54];
   twig([[x,y],mid,tip],.58+rand()*.28,true);
   for(let jj=0;jj<8;jj++){
    const u=.17+jj*.101,mx=(1-u)**2*x+2*u*(1-u)*mid[0]+u*u*tip[0],my=(1-u)**2*y+2*u*(1-u)*mid[1]+u*u*tip[1];
    const a1=a0+sway*u+(jj%2===0?-1:1)*(.48+rand()*.87);
    const l=(8+rand()*16)*(1-.35*u),w=l*(.14+rand()*.079);
    leaf(mx,my,a1,l,w,rand()*.87+t*.13);
   }
   leaf(...tip,a0+sway,10+rand()*10,2.15,.44+rand()*.38);
  }
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
