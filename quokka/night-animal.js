import {fluff} from './possum-fur.js';
import {profile,grain} from './character-surface.js';
import {T,X,Z,Y,mesh,standard} from './world.js';
export function possum(scene,index=0,small=false,enhanced=true,plush=enhanced){
 const root=new T.Group();scene.add(root);root.visible=false;
 const g=new T.SphereGeometry(1,enhanced&&!small?20:12,enhanced&&!small?12:8), fur=standard(['#85746e','#aa8d76','#706478'][index]), cream=standard('#c8abb0'), dark=standard('#483b43'),black=new T.MeshBasicMaterial({color:'#292332'}),glint=new T.MeshBasicMaterial({color:'#ffc68e'});
 const piece=(p,m,x,y,z,sx,sy,sz)=>mesh(p,g,m,x,y,z,sx,sy,sz);
 const body=new T.Group();root.add(body);
 const leaves=new T.Group();scene.add(leaves);leaves.visible=false;
 const leaflet=new T.SphereGeometry(1,6,4),lm=[new T.MeshBasicMaterial({color:'#bdc28a'}),new T.MeshBasicMaterial({color:'#dfc28a'})];
 for(let i=0;i<7;i++)mesh(leaves,leaflet,lm[i%2],0,0,0,.055,.014,.028);
 
 const brushed=standard('#ffffff',{vertexColors:true,roughness:.96}), fine=[];
 if(enhanced&&!small){
  const tex=document.createElement('canvas');tex.width=128;tex.height=96;const ctx=tex.getContext('2d');
  ctx.fillStyle='#d3c6b6';ctx.fillRect(0,0,128,96);
  for(let i=0;i<1700;i++){
   const y=(i*37.127)%96,x=(i*i*11.053+i*1.23)%128;
   ctx.fillStyle=i%3===0?'#493d313e':'#fff8e94e';ctx.fillRect(x,y,.64,2.1+i%5);
  }
  brushed.map=new T.CanvasTexture(tex);brushed.map.colorSpace=T.SRGBColorSpace;
  brushed.bumpMap=brushed.map;brushed.bumpScale=.009;
 }
 const palette=['#807a71','#9e8570','#6e6972'], coat=new T.Color(palette[index]), tummy=new T.Color('#c2b5a0'), muzzle=new T.Color('#c1a791');
 const furTones=[['#bfa78b','#776859'],['#cdb093','#90715e'],['#b8a9ac','#766e7a']][index];
 const groom=(model,parent,count,k,kind)=>{if(plush)fine.push(...fluff(model,parent,count,index*113+k,kind,furTones));};
 const ring=(parent,rings,base,baseY,paint,bend)=>{
  const geo=profile(rings,small?14:24,paint,bend);
  const o=mesh(parent,geo,brushed,0,baseY,base);o.rotation.x=Math.PI/2;return o;
 };
 const colorAt=(base,tint,mix,x,y,z)=>{const c=base.clone().lerp(tint,Math.max(0,Math.min(1,mix)));c.multiplyScalar(.91+.14*grain(x,y,z)+.04*Math.sin(x*129+y*227));return [c.r,c.g,c.b];};
 if(!enhanced){piece(body,fur,0,.24,-.04,.183,.178,.303);piece(body,cream,0,.178,.096,.12,.099,.14);}
 else{
  const coatShape=ring(body,[[-.343,.002,.002],[-.318,.079,.081],[-.268,.150,.141],[-.17,.181,.173],[-.07,.182,.175],[.035,.154,.151],[.135,.120,.116],[.223,.094,.088],[.245,.003,.003]],0,.245,
   (x,y,z)=>colorAt(coat,tummy,.82*Math.max(0,z/.18)**1.2,x,y,z));
  groom(coatShape,body,small?260:860,891,'coat');
  const points=[];
  for(let i=0;i<(plush?0:small?72:206);i++){
   const theta=i*2.39996,y=-.292+((i*43.53)%100)*.0041;
   const r=.166*Math.sqrt(Math.max(.03,1-((y+.072)/.277)**2)), x=Math.sin(theta)*r,z=Math.cos(theta)*(r+.011);
   if(z>.09)continue;
   const d=.014+((i*9.31)%10)*.001;
   points.push(x,.247-z,y,x+Math.sin(theta)*.008,.243-z-Math.cos(theta)*.008,y-d);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const strokes=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#b8aa98',opacity:.38,transparent:true,depthWrite:false}));
  strokes.userData.hair=true;strokes.userData.groomed=true;fine.push(strokes);body.add(strokes);
 }

 const face=new T.Group();face.position.set(0,.32,.18);body.add(face);
 if(!enhanced){piece(face,fur,0,0,.055,.141,.126,.144);piece(face,cream,0,-.04,.147,.075,.057,.093);piece(face,black,0,-.027,.218,.038,.025,.021);}
 else{
  const cheeks=ring(face,[[-.065,.002,.002],[-.038,.074,.068],[-.005,.119,.106],[.038,.134,.121],[.081,.126,.105],[.122,.101,.081],[.167,.066,.052,.027],[.209,.039,.032,.037],[.227,.014,.012,.034]],0,.009,
   (x,y,z)=>colorAt(coat,muzzle,Math.max(0,y/.24)*.84+Math.max(0,z/.16)*.49,x,y,z),
   plush?(x,y,z)=>[x*(1+.106*Math.exp(-((y-.048)**2/.006+(z-.059)**2/.007))),y,z]:null);
  groom(cheeks,face,small?255:690,559,'face');
  piece(face,standard('#282425',{roughness:.40}),0,-.019,.229,plush?.026:.030,plush?.016:.018,.016);
  if(plush){
   const mouth=new T.BufferGeometry(), points=[];
   for(const side of [-1,1])points.push(0,-.039,.231,side*.014,-.048,.224,side*.014,-.048,.224,side*.027,-.046,.219);
   mouth.setAttribute('position',new T.Float32BufferAttribute(points,3));
   const lips=new T.LineSegments(mouth,new T.LineBasicMaterial({color:'#593f37',opacity:.78,transparent:true}));lips.userData.hair=true;face.add(lips);
  }
  for(const side of [-1,1])piece(face,black,side*.011,-.021,.242,.005,.003,.003);
 }

 const legs=[];
 for(const i of [-1,1]){
  const ear=piece(face,enhanced?fur:dark,i*.107,enhanced?.105:.096,enhanced?.01:.032,enhanced?.048:.057,enhanced?.092:.09,enhanced?.028:.04);ear.rotation.z=-i*(enhanced?.36:.28);
  piece(face,enhanced?standard('#8b6669'):cream,i*.112,.113,enhanced?.031:.052,enhanced?.028:.035,.058,enhanced?.009:.018).rotation.z=-i*.36;
  if(enhanced){
   groom(ear,face,small?64:195,i===1?439:308,'ear');
   const e=piece(face,dark,i*.098,.021,.120,plush?.034:.032,plush?.033:.031,.021);e.rotation.y=i*.40;
   piece(face,standard('#2e2021',{roughness:.21}),i*.104,.022,.130,plush?.027:.023,plush?.026:.023,.016).rotation.y=i*.51;
   fine.push(piece(face,glint,i*.105-.004,.031,.145,plush?.006:.0046,plush?.0063:.0051,.0035));
   const points=[];
   for(let j=0;j<4;j++){const f=j/3,a=[i*.046,-.026-f*.029,.182], b=[i*(.092+f*.025),-.020-f*.05,.204-f*.03], c=[i*(.126+f*.028),-.011-f*.075,.188-f*.037];points.push(...a,...b,...b,...c);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
   const hairs=new T.LineSegments(geo,new T.LineBasicMaterial({color:'#c4b8a6',opacity:.53,transparent:true,depthWrite:false}));hairs.userData.hair=true;face.add(hairs);fine.push(hairs);
  }else{piece(face,black,i*.091,.022,.137,.035,.039,.023);piece(face,glint,i*.092,.030,.155,.014,.018,.011);}
  for(const z of [-.185,.103]){
   const leg=new T.Group();leg.position.set(i*.108,.16,z);body.add(leg);legs.push(leg);
   piece(leg,enhanced?fur:dark,0,-.070,.016,enhanced?(z<0?.061:.037):.044,.086,.051);
   piece(leg,enhanced?dark:cream,0,-.133,.049,enhanced?.031:.037,.023,.058);
   if(enhanced)for(let j=-1;j<=1;j++)fine.push(piece(leg,cream,j*.014,-.140,.097,.007,.008,.020));
  }
 }
 const tail=new T.Group();tail.position.set(0,.185,-.27);body.add(tail);
 let r=.061;
 if(!enhanced)for(let i=0;i<9;i++){const p=piece(tail,i<4?fur:dark,Math.sin(i*.26)*.093,.055*Math.sin(i*.44),-i*.064,r,r*.83,.071);p.rotation.x=.17*Math.cos(i*.4);r*=.89;}
 else{
  const rings=Array.from({length:13},(_,i)=>{const t=i/12,r=i===12?.001:.071*(1-t)**.75+.009;return [-.73*t,r,r*.84,-.072*Math.sin(t*Math.PI)];}).reverse();
  const soot=new T.Color('#332d34');
  const tailShape=ring(tail,rings,0,0,(x,y,z)=>colorAt(coat,soot,Math.min(.96,.18-y*1.84),x,y,z),(x,y,z)=>[x+.103*Math.sin(-y*4.5),y,z]);
  groom(tailShape,tail,small?98:300,311,'tail');
 }
 return {root,animate(o,t,cue,near=true){
  root.visible=!!o&&o.state!=='sleep';leaves.visible=root.visible&&cue>0;if(!root.visible)return;for(const o of fine)o.visible=near;
  const x=X(o.x),z=Z(o.y),moving=Math.min(1,o.speed/24),pas=t*(o.speed>28?22:13);
  root.position.set(x,Y(x,z)+.013,z);root.rotation.y=Math.PI/2-o.angle;
  if(leaves.visible){leaves.position.copy(root.position);leaves.children.forEach((p,i)=>{
   const a=i*.898+t*1.8,r=.23+(1-cue)*.53;p.position.set(Math.cos(a)*r,.09+Math.sin((1-cue)*Math.PI)*(.31+i*.025),Math.sin(a)*r);
   p.rotation.set(t*11+i,a,t*6);p.scale.set(.05*cue,.012,.028*cue);
  });}
  body.position.y=Math.abs(Math.sin(pas))*.037*moving;
  face.rotation.x=o.state==='eat'?.42+.09*Math.sin(t*16):.07*Math.sin(t*3);
  tail.rotation.y=Math.sin(t*3.7)*(.19+.18*moving);
  legs.forEach((l,i)=>l.rotation.x=Math.sin(pas+(i===1||i===2?Math.PI:0))*.46*moving);
 }};
}
