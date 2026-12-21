import {T,Y,rng,mesh,standard} from './world.js';
import {lodge,ledges,spawn} from './lookout-path.mjs';
export function lookoutArt(scene,lite,quietStroll=false){
 const root=new T.Group();root.position.set(lodge.x,0,lodge.z);scene.add(root);root.visible=false;
 const box=new T.BoxGeometry(), stoneGeo=new T.IcosahedronGeometry(1,1), random=rng(808);
 const tex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=384;const g=c.getContext('2d');g.fillStyle='#c9b393';g.fillRect(0,0,128,384);
 for(let i=0;i<870;i++){const x=random()*128,y=random()*384,m=random();g.strokeStyle=m>.55?'#51453434':'#ffdb9f43';g.lineWidth=.35+random()*1.3;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+random()*6-3,y+46,x+random()*9-4,y+110,x+4,y+150);g.stroke();}
 for(let i=0;i<22;i++){const x=random()*128,y=random()*384;g.strokeStyle='#4e39274f';for(let j=1;j<5;j++){g.beginPath();g.ellipse(x,y,1+j*.9,4+j*4,.045,0,6.284);g.stroke();}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;})();
 const timber=['#8b6246','#a67b50','#805841','#ad8962','#634834','#9b7856'].map(c=>standard(c,{map:tex,bumpMap:tex,bumpScale:.022}));
 const trim=standard('#543e2d',{map:tex}),iron=standard('#332e26',{roughness:.68,metalness:.24}),roof=['#526057','#3d524c','#626b57','#485956'].map(c=>standard(c,{map:tex,bumpMap:tex,bumpScale:.015}));
 const glass=new T.MeshBasicMaterial({color:'#ffbc5a'}),glassDim=new T.MeshBasicMaterial({color:'#d28b43'});
 const stone=['#625a4c','#817963','#777963'].map(c=>standard(c));
 const shadow=new T.MeshBasicMaterial({color:'#302a1f',opacity:.30,transparent:true,depthWrite:false});
 const bit=(x,y,z,w,h,d,m)=>{const o=mesh(root,box,m,x,y,z,w,h,d);if(!lite){o.castShadow=true;o.receiveShadow=true;}else if(m.map===tex){o.userData.cpuSurface='wood';}return o;};
 const plank=(x,y,z,w,h,d,i)=>bit(x,y,z,w,h,d,timber[i%timber.length]);
 for(const x of [-1.86,1.86])for(const z of [-1.02,.94]){
  const ground=Y(x+lodge.x,z+lodge.z);
  mesh(root,stoneGeo,stone[Math.floor(random()*3)],x,ground+.05,z,.30,.17,.27).rotation.y=random()*6;
  plank(x,(ground+1.27)/2,z,.29,1.27-ground,.29,4);
 }
 for(let i=0;i<16;i++)plank(-2.00+i*.266,lodge.deck+.057,0,.25,.114,2.42,i);
 for(const x of [-1.48,1.48]){bit(x,1.11,-.02,.23,.19,2.36,trim);for(let i=0;i<6;i++)plank(x,.72,.99-i*.37,.09,.68,.34,i);}
 const nightBeam=quietStroll?bit(0,1.156,1.27,4.15,.128,.25,trim):null;
 if(nightBeam)nightBeam.visible=false;
 const roofBase=3.30;
 for(let i=0;i<19;i++){
  const x=-2.15+i*.245;
  for(const sign of [-1,1]){
   for(let j=0;j<4;j++){
    const z=sign*(.20+j*.38),h=roofBase+(1.58-Math.abs(z))*.56;
    const p=bit(x,h,z,.23,.078,.53,roof[(i+3*j)%4]);p.rotation.x=sign*.51;
   }
  }
 }
 bit(0,4.23,0,4.63,.105,.21,trim);
 for(const x of [-1.86,1.86])for(const z of [1.01,-.99])bit(x,2.24,z,.18,2.06,.19,trim);
 for(let i=0;i<13;i++){
  const y=1.35+i*.139;
  for(const x of [-1.89,1.89])plank(x,y,-.055,.13,.132,2.00,i);
  plank(0,y,1.02,3.68,.129,.10,i);
  if(y<1.94||y>2.75)plank(0,y,-1.02,3.70,.13,.10,i);
  else{plank(-.84,y,-1.02,2.10,.13,.10,i);plank(1.67,y,-1.02,.47,.13,.10,i);}
 }
 for(const x of [-1.89,1.89])for(let i=0;i<8;i++){
  const z=-.93+i*.26;
  plank(x,3.30+(1.0-Math.abs(z))*.33,z,.12,.17+(1-Math.abs(z))*.68,.24,i);
 }
 for(const x of [-.83,1.12]){
  bit(x,2.35,-1.080,1.02,.80,.026,x>0?glass:glassDim);
  for(const z of [x-.51,x,x+.51])bit(z,2.35,-1.11,.056,.86,.092,trim);
  for(const y of [1.95,2.36,2.77])bit(x,y,-1.11,1.07,.065,.10,trim);
 }
 for(const [i,p] of ledges.entries()){
  const x=p.x-lodge.x,z=p.z-lodge.z,g=Y(p.x,p.z);
  if(i===0){for(let n=0;n<4;n++)plank(x,g+(p.y-g)*(n+.5)/4,z,p.w,(p.y-g)/4-.012,p.d,n);
   for(const ox of [-.39,.39])bit(x+ox,(g+p.y)/2,z-.385,.091,p.y-g,.068,trim);
  }else{
   for(let j=0;j<3;j++)plank(x,p.y-.053,z+(j-1)*p.d/3,p.w,.106,p.d/3-.02,i+j+1);
   for(const s of [-1,1]){
    const top=i===2?1.59:g;
    bit(x+s*.37,(p.y+top)/2,z+.08,.107,p.y-top,.125,trim);
    bit(x+s*.37,p.y-.115,z-.20,.104,.017,.051,iron);
   }
  }
 }
 const sign=document.createElement('canvas');sign.width=384;sign.height=112;const c=sign.getContext('2d');
 c.fillStyle='#243d30';c.fillRect(0,0,384,112);c.strokeStyle='#ceaf71';c.lineWidth=2;c.strokeRect(7,7,370,98);c.fillStyle='#f5deb2';c.textAlign='center';c.font='bold 44px sans-serif';c.fillText('入江の休憩所',192,71);
 const signTex=new T.CanvasTexture(sign);signTex.colorSpace=T.SRGBColorSpace;
 const badge=mesh(root,new T.PlaneGeometry(1.29,.38),new T.MeshBasicMaterial({map:signTex,side:T.DoubleSide}),0,2.65,1.087);badge.rotation.y=0;badge.userData.cpuPrint=true;
 for(let i=0;i<22;i++){const x=(random()-.5)*7.3,z=(random()-.4)*8;if(Math.abs(x)<1.22&&Math.abs(z)<3.3)continue;const g=Y(x+lodge.x,z+lodge.z),r=.07+random()*.2;mesh(root,stoneGeo,stone[i%3],x,g+.025,z,r,r*.56,r*.83).rotation.y=random()*6;}
 const pools=[];
 for(let i=0;i<8;i++){const x=-1.52+(i%4)*.94,z=-1.27-Math.floor(i/4)*.42;const g=Y(lodge.x+x,lodge.z+z);
  const pool=mesh(root,new T.PlaneGeometry(.94,.46),new T.MeshBasicMaterial({color:i%2?'#f3aa4f':'#ffd48a',opacity:.17-i*.009,transparent:true,depthWrite:false,side:T.DoubleSide}),x,g+.032,z);pool.rotation.x=-Math.PI/2;pools.push(pool);}
 const hide=mesh(root,new T.PlaneGeometry(3.70,2.20),shadow,0,Y(lodge.x,lodge.z)+.08,0);hide.rotation.x=-Math.PI/2;
 const ground=Y(spawn.x,spawn.z);
 for(let n=0;n<10;n++){const a=n*Math.PI*.2;const e=mesh(root,stoneGeo,stone[n%3],Math.cos(a)*.20,ground+.025,spawn.z-lodge.z+(n-4.5)*.18,.26,.052,.093);e.rotation.y=a;}

 const lantern=bit(-1.24,2.40,1.07,.14,.27,.13,glass);bit(-1.24,2.553,1.07,.21,.064,.20,trim);
 let lamp;if(!lite){lamp=new T.PointLight('#ffc46f',5,4,2);lamp.position.set(-1.24,2.39,1.25);root.add(lamp);}
 return {root,lantern,lamp,nightBeam,light(strength){
 glass.color.setRGB(.36+.64*strength,.24+.32*strength,.11+.13*strength);
 glassDim.color.setRGB(.31+.51*strength,.22+.18*strength,.10+.04*strength);
 pools.forEach((p,i)=>{p.visible=strength>.05;p.material.opacity=(.22-i*.013)*strength;});
 if(lamp)lamp.intensity=6.8*strength;
 }};
}
