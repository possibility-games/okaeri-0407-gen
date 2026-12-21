import * as T from './vendor/three.module.min.js';
import {outfitBody,outfitHair} from './visitor-outfit.js';
import {shirtProfiles,pantSkin} from './visitor-body.js';
import {cameraGripPose} from './visitor-camera.js';
import {profile,grain} from './character-surface.js';
const mat=(color,more={})=>new T.MeshStandardMaterial({color,roughness:.87,...more});
export function visitor(scene,color,index,small,enhanced=true,grip=enhanced,natural=enhanced,tailored=natural){
 const add=(p,g,m,x,y,z)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q;};
 const group=(p,x,y,z)=>{const q=new T.Group();q.position.set(x,y,z);p.add(q);return q;};
 function cloth(base){
  const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');
  x.fillStyle='#dddcd0';x.fillRect(0,0,96,96);
  for(let j=0;j<96;j+=3)for(let i=0;i<96;i+=3){
   x.fillStyle=(i+j)%9?'#a5a29744':'#ffffff9b';x.fillRect(i,j,1.5,2.8);
  }
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;
  return mat(base,{map:t,bumpMap:t,bumpScale:.010});
 }
 const root=group(scene,0,0,0),sph=new T.SphereGeometry(1,small?9:17,small?6:11),box=new T.BoxGeometry(1,1,1);
 const oval=(p,m,x,y,z,a,b,c)=>{const q=add(p,sph,m,x,y,z);q.scale.set(a,b,c);return q;};
 const block=(p,m,x,y,z,a,b,c)=>{const q=add(p,box,m,x,y,z);q.scale.set(a,b,c);return q;};
 const line=(p,m,a,b,r,faces=6)=>{const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=v.length();
  const q=add(p,new T.CylinderGeometry(r*.82,r,len,faces),m,a[0]+v.x*.5,a[1]+v.y*.5,a[2]+v.z*.5);
  q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return q;};
 const fabric=cloth(color),denim=cloth(['#63665c','#393f48','#736957'][index]),belt=mat('#3b3430');
 const skin=mat(['#bd8a64','#dfb18a','#936545'][index]),shadow=mat(['#955e47','#ae7655','#754534'][index]);
 const hair=mat(['#302720','#402e27','#252420'][index]),lip=mat(['#75412f','#9a6250','#623a31'][index]),eye=mat('#282321'),cream=mat('#d9cbb0'),metal=mat('#282b2b',{roughness:.49}),glass=mat('#365965',{roughness:.22}),laces=mat('#ae9f83');
 const packs=[mat('#637159'),mat('#4a4c54'),mat('#806a49')];
 const feet=[],knees=[],fine=[],pants=[];
 const clothShade=(x,y,z,a)=>{const q=.96+.037*Math.sin(a*5+y*37)+.025*grain(x,y,z);return [q,q*.995,q*.98];};
 if(natural){
  const yoke=profile([[.867,.136,.087,-.006],[.915,.174,.105,-.012],[.976,.190,.120,-.012],[1.035,.180,.113,-.008],[1.069,.151,.098]],small?12:20,clothShade);
  denim.vertexColors=true;add(root,yoke,denim,0,0,0);
 }else oval(root,denim,0,1.004,-.004,.204,.18,.129);
 const body=group(root,0,1.03,0);
 // Contoured torso profile instead of an ellipsoid.
 const rings=natural?(tailored?shirtProfiles[index].map(([y,w,d],j)=>j===0?[y,.224,d+.019]:j===1?[y,.205,d+.012]:[y,w,d]):shirtProfiles[index]):[[0,.183,.105],[.14,.168,.113],[.31,.219,.137],[.465,.236,.108],[.49,.135,.089],[.52,.094,.063]];
 const n=natural?(small?15:26):enhanced?(small?12:22):(small?9:16),verts=[],faces=[],uv=[],colors=[];
 for(let j=0;j<rings.length;j++)for(let i=0;i<=n;i++){
  const [y,w,d]=rings[j],a=i/n*Math.PI*2;
  const folds=Math.sin(a*7+j*1.61)*Math.sin(j*.94+a*2);
  const c=natural?.96+.041*folds+.025*grain(a,y,j):enhanced?.92+.085*folds+.028*grain(a,y,j):.92+.07*Math.sin(a*3+j*1.9);
  const bell=natural?1+.033*folds:enhanced?1+.045*folds:1;
  verts.push(bell*w*Math.sin(a),y,d*Math.cos(a)*bell);uv.push(i/n,j/(rings.length-1));colors.push(c,c*(enhanced?.99:1),c*(enhanced?.975:1));
  if(j&&i){const k=j*(n+1)+i;faces.push(k-n-2,k-n-1,k-1,k-n-1,k,k-1);}
 }
 const torso=new T.BufferGeometry();torso.setAttribute('position',new T.Float32BufferAttribute(verts,3));torso.setAttribute('uv',new T.Float32BufferAttribute(uv,2));torso.setAttribute('color',new T.Float32BufferAttribute(colors,3));torso.setIndex(faces);torso.computeVertexNormals();
 fabric.vertexColors=true;add(body,torso,fabric,0,0,0);
 if(tailored)outfitBody(body,index,small,{group,mat,add,block,oval,line,fine});
 else{
 const x=.01*(index-1);line(body,belt,[x,.09,.115],[x,.44,.125],.013);
 for(const s of [-1,1]){
  line(body,packs[index],[s*.161,.45,.095],[s*.141,.21,.157],.022);
  block(body,packs[index],s*.103,.234,.134,.119,.089,.020).rotation.z=s*.06;
 }
 if(!enhanced){oval(body,packs[index],0,.32,-.154,.156,.207,.098);block(body,belt,0,.35,-.242,.152,.046,.014);}
 if(enhanced){
  const seam=mat(new T.Color(color).multiplyScalar(.65)), zip=mat('#82776a'), buckle=mat('#b5a18a');
  const bag=add(body,profile([[.09,.033,.024,-.164],[.13,.128,.079,-.177],[.23,.153,.094,-.188],[.41,.145,.094,-.178],[.50,.117,.064,-.172],[.53,.016,.025,-.16]],small?10:16,
    (x,y,z,a)=>{let q=.89+.13*Math.cos(a*2)+.03*grain(x,y,z);return [q*.98,q,q*.95];}),packs[index].clone(),0,0,0);
  bag.material.vertexColors=true;
  // Keep the existing pack silhouette behind the seams and canvas pocket.
  for(const sign of [-1,1]){
   fine.push(line(body,buckle,[sign*.141,.233,.157],[sign*.143,.270,.150],.021));
   fine.push(line(body,seam,[sign*.16,.44,.108],[sign*.131,.22,.169],.005));
  }
  fine.push(line(body,zip,[-.102,.252,-.276],[.102,.252,-.276],.005));
  fine.push(line(body,zip,[.080,.253,-.278],[.083,.216,-.284],.007));
  fine.push(line(body,seam,[-.17,.105,.085],[.17,.105,.087],.005));
 }
 }
 const head=group(root,0,grip?1.591:1.685,.018);
 if(grip){
  line(root,skin,[0,1.49,.009],[0,1.595,.038],.075);
  const collar=add(body,new T.TorusGeometry(.081,.010,6,16),belt,0,.504,.010);
  collar.rotation.x=Math.PI/2;collar.scale.y=.82;
 }else line(root,skin,[0,1.46,.009],[0,1.70,.027],.070);
 if(!enhanced){
  oval(head,skin,0,.106,0,.118,.157,.111);oval(head,skin,0,.042,.017,.099,.090,.099);
 }else{
  const shape=[[-.032,.006,.011,.019],[-.017,.056,.067,.013],[.016,.078,.080,.014],[.043,.098,.096,.012],[.073,.112,.108,.004],[.107,.114,.108,-.003],[.136,.115,.105,-.008],[.179,.114,.109,-.013],[.214,.095,.092,-.011],[.247,.054,.060,-.008],[.263,.001,.001,-.008]];
  const g=profile(shape,small?20:30,(x,y,z,a)=>{
   const blush=Math.max(0,Math.cos(a))*(Math.exp(-((Math.abs(x)-.073)**2/.00075+(y-.068)**2/.00053)))*.26;
   const shade=.91+.075*Math.sin(y*13)+.024*grain(x,y,z);
   return [shade+.13*blush,shade-.18*blush,shade-.24*blush];
  },(x,y,z,a)=>{
   const front=Math.max(0,Math.cos(a))**4;
   const sockets=Math.exp(-((Math.abs(x)-.045)**2/.00022+(y-.107)**2/.00018));
   const nose=Math.exp(-(x*x/.00023+(y-.082)**2/.00053));
   return [x*(index===1?.96:index===2?1.044:1),y,z+front*(.023*nose-.013*sockets)];
  });
  add(head,g,skin.clone(),0,0,0).material.vertexColors=true;
 }
 for(const s of [-1,1]){
  oval(head,skin,s*.114,.073,-.012,.023,.045,.023);
  oval(head,shadow,s*.126,.072,.002,.009,.022,.012);
  fine.push(oval(head,cream,s*.044,.107,.105,enhanced?.020:.027,enhanced?.0065:.010,.008));
  fine.push(oval(head,eye,s*.043,.107,.112,.009,enhanced?.008:.010,.006));
  if(enhanced){fine.push(oval(head,shadow,s*.047,.098,.105,.021,.003,.005));fine.push(oval(head,cream,s*.043-.002,.110,.118,.0022,.002,.001));}
  fine.push(line(head,hair,[s*.022,.128,.105],[s*.068,.132,.090],.006));
 }
 if(enhanced){
  oval(head,skin,0,.075,.122,.020,.023,.024);
  for(const s of [-1,1])fine.push(oval(head,shadow,s*.013,.061,.132,.008,.0045,.008));
  const a=[-.031,.033,.101],b=[0,.031,.115],c=[.028,.033,.104];
  fine.push(line(head,lip,a,b,.003),line(head,lip,b,c,.003));
  fine.push(oval(head,mat(['#ad7658','#cc9278','#895a44'][index]),0,.027,.110,.025,.005,.006));
 }else{
  oval(head,skin,0,.080,.110,.019,.030,.034);oval(head,shadow,0,.065,.126,.021,.008,.012);
  line(head,lip,[-.027,.029,.099],[.028,.031,.102],.006);
 }
 if(tailored)outfitHair(head,index,small,{mat,add,oval,fine});
 else{
 if(enhanced){
  const g=profile([[.092,.109,.068,-.056],[.132,.118,.094,-.037],[.171,.121,.107,-.02],[.210,.113,.106,-.017],[.239,.092,.092,-.013],[.265,.055,.054,-.007],[.271,.001,.001,-.002]],small?14:26,(x,y,z,a,j)=>{
   const q=.79+.19*Math.sin(a*18+j*.73)**2+.028*grain(x,y,z);return [q*1.04,q,q*.96];
  },(x,y,z,a,j)=>[x,y+Math.max(0,Math.cos(a))*.083*Math.max(0,1-j/4)+Math.sin(a*5)*.006*Math.max(0,1-j/5),z]);
  add(head,g,hair.clone(),0,0,0).material.vertexColors=true;
 }else{oval(head,hair,0,.184,-.027,.121,.081,.106);oval(head,hair,0,.120,-.063,.118,.129,.073);}
 if(index===0){oval(head,mat('#9e9273'),0,.192,.039,.144,.025,.139);oval(head,mat('#8f8468'),0,.221,-.012,.117,.052,.104);}
 }
 if(index===1){for(const s of [-1,1]){
  if(enhanced){
   const pts=[[-.029,-.012],[.025,-.012],[.031,.013],[-.031,.013],[-.029,-.012]];
   for(let j=1;j<pts.length;j++)fine.push(line(head,metal,[s*.046+pts[j-1][0],.107+pts[j-1][1],.124],[s*.046+pts[j][0],.107+pts[j][1],.124],.0026));
  }else{block(head,metal,s*.048,.107,.124,.062,.036,.006);block(head,glass,s*.048,.108,.128,.051,.027,.006);}
 }if(enhanced)fine.push(line(head,metal,[-.018,.110,.126],[.018,.110,.126],.0024));}
 if(index===2&&!tailored)oval(head,mat('#584b3c'),0,.213,-.024,.125,.052,.110);
 const arms=[],forearms=[];
 for(const s of [-1,1]){
  const thigh=group(root,s*.109,.994,0),knee=group(thigh,0,-.427,0);feet.push(thigh);knees.push(knee);
  if(natural)pants.push(pantSkin(root,thigh,knee,denim,index,small));
  else{oval(thigh,denim,0,-.190,0,.103,.268,.105);oval(knee,denim,0,-.174,0,.085,.241,.085);}
  if(enhanced){
   oval(knee,belt,0,-.425,.056,.080,.070,.143);
   oval(knee,mat('#756754'),0,-.467,.064,.086,.019,.152);
   oval(knee,mat('#5a5448'),0,-.435,.109,.079,.047,.103);
   if(!natural)fine.push(line(thigh,belt,[s*.071,-.035,.067],[s*.085,-.122,.077],.004));
   fine.push(line(knee,laces,[s*.073,-.403,.039],[s*.069,-.426,.151],.004));
  }else{oval(knee,belt,0,-.431,.054,.091,.076,.156);block(knee,mat('#5e5141'),0,-.470,.057,.155,.030,.248);}
  for(let j=0;j<3;j++)fine.push(line(knee,laces,[-.036,-.38-j*.015,.068+j*.020],[.036,-.38-j*.015,.068+j*.020],.004));
  const arm=group(root,s*.216,1.437,.01),elbow=group(arm,s*.019,-.228,.029);
  arms.push(arm);forearms.push(elbow);
  if(natural){
   const width=[1,.95,1.06][index],cuff=index===1?-.133:-.174;
   const cut=profile([[cuff,.063*width,.065,.009],[cuff+.024,.065*width,.070,.007],[-.058,.073*width,.077],[-.004,.083*width,.084],[.033,.068*width,.069],[.046,.035*width,.050]],small?12:17,clothShade);
   add(arm,cut,fabric,0,0,0);
  }else{
   oval(arm,fabric,0,-.061,0,.076,.134,.080);
   oval(arm,index===1?skin:fabric,s*.010,-.157,.020,.051,.093,.058);
  }
  if(grip){
   oval(arm,skin,s*.006,-.193,.005,.055,.085,.052);
   if(natural){
    add(elbow,profile([[-.258,.029,.027],[-.228,.029,.028],[-.176,.034,.031],[-.115,.041,.038,.002],[-.052,.044,.043,.004],[.006,.039,.037],[.024,.024,.023]],small?11:17,clothShade),skin.clone(),0,0,0).material.vertexColors=true;
   }else{oval(elbow,skin,0,-.118,.004,.045,.142,.046);oval(elbow,skin,0,-.224,0,.032,.041,.030);}
  }else{
   oval(elbow,skin,0,-.102,.013,.047,.143,.050);
   oval(elbow,skin,0,-.216,.026,.047,.059,.049);
  }
 }
 const hands=group(root,0,0,0),camera=grip?hands:group(hands,0,1.59,.404);
 if(index===1){
  block(camera,metal,0,.022,0,.204,.115,.027);
  block(camera,glass,0,.022,grip?-.015:.015,.185,.102,.006);
  oval(camera,metal,.069,.056,.021,grip?.024:.025,grip?.018:.025,.010);
  if(grip){oval(camera,glass,.068,.057,.030,.008,.008,.004);oval(camera,glass,.078,.048,.030,.006,.006,.003);}
 }else{
  block(camera,metal,0,0,0,.241,.145,.092);
  block(camera,metal,-.043,.080,-.014,.102,.038,.067);
  line(camera,metal,[0,0,.024],[0,0,.124],.062,9);
  line(camera,glass,[0,0,.120],[0,0,.131],.052,9);
  oval(camera,cream,.080,.050,.052,.023,.015,.006);
 }
 let poseGrip=null,gripAnchors=[];
 if(grip){
  const phone=index===1,anchors=gripAnchors;
  for(const side of [-1,1]){
   const right=side===1,x=side*(phone?.116:right?.132:.091),y=phone?-.009:right?-.021:-.077,z=phone?-.037:right?-.048:.010;
   const wrist=group(camera,x+side*.016,y-.018,z-.034);
   anchors.push(wrist);
   oval(camera,skin,x,y,z,.036,.054,.030).rotation.z=-side*.23;
   // Four curled fingers around the outside of the case. The opposite palm supports the base.
   for(let j=0;j<4;j++){
    const gy=y+.027-j*.014;
    line(camera,skin,[x+side*.015,gy,z+.002],[x+side*.007,gy+.001,z+.037],.010,5);
    const px=phone?side*.090:right?.102:-.060;
    oval(camera,skin,px,gy,z+.033,.024,.010,.013).rotation.y=side*.27;
   }
   line(camera,skin,[x-side*.012,y+.026,z-.014],[x-side*.039,y+.044,z-.024],.012,6);
  }
  poseGrip=cameraGripPose(camera,arms,forearms,anchors);poseGrip(0);
 }
 root.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});
 return {root,feet,knees,hands,arms,forearms,head,body,fine,poseGrip,gripAnchors,pants,shapeClothes:()=>pants.forEach(p=>p.sync())};
}
