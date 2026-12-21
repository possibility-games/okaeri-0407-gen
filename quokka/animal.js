import * as T from './vendor/three.module.min.js';
import {cheekShape} from './cheek-shape.mjs';
import {digits} from './forepaw-shape.mjs';
import {groom} from './coat.js';
const v=(x,y,z)=>new T.Vector3(x,y,z);
const std=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.91,...opt});
function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
function joint(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;}
function seed(i){return()=>((i=Math.imul(i,1664525)+1013904223|0)>>>0)/4294967296;}
function loft(rings,n=24,fur=false,mask=null){
 const p=[],j=[],colors=[],uv=[],shade=new T.Color();
 for(let k=0;k<rings.length;k++){const [z,y,a,b,x=0]=rings[k];
  for(let i=0;i<=n;i++){const q=2*Math.PI*i/n,C=Math.cos(q),S=Math.sin(q),noise=fur?1+.015*Math.cos(q*6+k*.49)+.012*Math.sin(q*11-k*.8):1+.023*Math.sin(4*q+k*.7);
   p.push(x+a*S*noise,y+b*C*noise,z);uv.push(i/n,k/(rings.length-1));
   const light=fur?.76+.24*(1-C)*.5+.062*Math.sin(q*6+k*.7)+.031*Math.sin(q*14-k*1.9):.82+.15*(1+C)*.5+.04*Math.sin(q*5+k*.91);
   shade.setRGB(light*(fur?1.04:1),light*.973,light*(fur?.895:.94));
   if(mask)mask(shade,x+a*S,y+b*C,z,q);
   colors.push(shade.r,shade.g,shade.b);
   if(k&&i){const a=k*(n+1)+i;j.push(a-n-2,a-1,a-n-1,a-n-1,a-1,a);}
  }
 }
 for(let end=0;end<2;end++){
  const k=end?rings.length-1:0,[z,y,,,x=0]=rings[k],center=p.length/3;
  p.push(x,y,z);uv.push(.5,end);colors.push(.9,.87,.83);
  for(let u=0;u<n;u++){const a=k*(n+1)+u;if(end)j.push(center,a+1,a);else j.push(center,a,a+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(j);g.computeVertexNormals();return g;
}
export function animal(scene,lite,plush=false){
 const root=joint(scene,0,0,0),hip=joint(root,0,0,0),n=lite?17:30;
 const fur=texture(lite?256:512,lite?256:512,(c,w,h)=>{const rand=seed(88);c.fillStyle='#b7aa91';c.fillRect(0,0,w,h);for(let k=0;k<(lite?8700:24000);k++){let x=rand()*w,y=rand()*h;c.lineWidth=(lite?1:1.25)*(.35+rand()*.6);c.strokeStyle=k%3?'#584a3b29':'#fff1c849';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+1+rand()*3,y+2,x+rand()*2,y+3+rand()*4);c.stroke();}});
 const knit=texture(96,96,(c,w,h)=>{const rand=seed(51);c.fillStyle='#c2beb3';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=2){c.fillStyle=rand()<.52?'#e0d8c323':'#25252d2b';c.fillRect(x,y,1,2)}});
 const back=std('#8e765d',{map:fur,bumpMap:fur,bumpScale:.033,vertexColors:true}),warm=std('#b89c7c',{map:fur,bumpMap:fur,bumpScale:.024,vertexColors:true}),
 muzzle=std('#d0b69a',{map:fur,bumpMap:fur,bumpScale:.016,vertexColors:true}),toes=std('#4d3b32',{map:fur}),shirt=std('#171919',{map:knit,bumpMap:knit,bumpScale:.016,vertexColors:true}),seam=std('#323535'),nose=std('#241f1b',{roughness:.57}),
 eye=std('#15120f',{roughness:.19}),sclera=std('#675044',{roughness:.51}),earMat=std('#9b7a70',{map:fur,roughness:1});
 const mark=(url)=>{const m=new T.TextureLoader().load(url);m.colorSpace=T.SRGBColorSpace;m.name='ignore-cpu-logo';const a=new T.MeshStandardMaterial({map:m,roughness:.94,transparent:true,depthWrite:false,alphaTest:.08,side:T.DoubleSide});return a;};
 const G=new T.SphereGeometry(1,lite?11:26,lite?8:18);
 const oval=(p,m,x,y,z,a,b,d)=>{const o=mesh(p,G,m,x,y,z);o.scale.set(a,b,d);return o;};
 const tube=(parent,pts,r,m)=>mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>v(...p))),lite?6:13,r,5,false),m);
 const shell=(p,r,m)=>mesh(p,loft(r,n,true),m);
 const rump=[[-.81,.48,.025,.04],[-.73,.49,.245,.275],[-.55,.50,.357,.361],[-.48,.524,.353,.347],[-.36,.546,.330,.328],[-.16,.55,.285,.275],[.09,.577,.24,.221],[.30,.65,.145,.158],[.41,.66,.03,.07]];
 shell(hip,rump,back);
 // Short hair highlights follow the head and haunches, even in the lightweight renderer.
 function hairs(parent,rings,maxZ,amount,code,startZ=null){
  const rand=seed(code),layers=[[],[]];
  const point=(z,q,bias)=>{let i=1;while(i<rings.length-1&&z>rings[i][0])i++;const a=rings[i-1],b=rings[i],t=(z-a[0])/(b[0]-a[0]);
   const w=a[2]+(b[2]-a[2])*t,h=a[3]+(b[3]-a[3])*t,cy=a[1]+(b[1]-a[1])*t;
   const ridge=1+.015*Math.cos(q*6+(i-1+t)*.49)+.012*Math.sin(q*11-(i-1+t)*.8);
   return [(w*ridge+bias)*Math.sin(q),cy+(h*ridge+bias)*Math.cos(q),z];};
  const start=startZ??rings[0][0]+.058;
  for(let i=0;i<amount;i++){const z=start+rand()*(maxZ-start),q=rand()*Math.PI*2, len=.012+rand()*.025;
   if(Math.cos(q)<-.51&&rand()<.60)continue;
   const end=Math.max(rings[0][0]+.015,z-len),a=point(z,q,.007),b=point(end,q+(Math.sin(q)*.053+.012),code>900?.015:.012);
   layers[i%3===0?0:1].push(...a,...b);
  }
  for(let i=0;i<2;i++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(layers[i],3));
   const m=new T.LineBasicMaterial({color:i?'#685447':'#e2c59c',opacity:i?.42:.63,transparent:true,depthWrite:false});
   const line=new T.LineSegments(g,m);line.userData.hair=true;line.userData.furDetail=code>900;parent.add(line);}
 }
 hairs(hip,rump,-.49,lite?70:360,667);
 const shoulders=joint(hip,0,.52,.09);
 const shirtRings=[[-.55,.006,.393,.400],[-.46,.018,.405,.414],[-.25,.04,.402,.401],[-.06,.06,.382,.361],[.12,.092,.331,.306],[.27,.139,.266,.242],[.36,.19,.196,.173],[.39,.21,.12,.113]];
 mesh(shoulders,loft(shirtRings,n,false),shirt);
 // Hem and collar are raised seams with quieter woven highlights.
 for(const [z,y,r,h] of [[-.55,.006,.393,.400],[.355,.19,.196,.17]]){
  const pts=[];for(let i=0;i<=24;i++){const a=i/24*6.28318;pts.push([Math.sin(a)*r,y+Math.cos(a)*h,z]);}tube(shoulders,pts,.010,seam);
 }
 const frontStamp=mesh(shoulders,new T.PlaneGeometry(.27,.147),mark('art/shirt-front.webp'),0,.133,.395);frontStamp.rotation.x=-.30;frontStamp.renderOrder=2;frontStamp.userData.cpuPrint=true;
 // Lay the reference back print onto the curved back, rather than a floating billboard.
 const shirtPrint=new T.PlaneGeometry(1,1,lite?4:13,lite?6:15),pts=shirtPrint.attributes.position, co=shirtPrint.attributes.uv;
 for(let i=0;i<pts.count;i++){
  const u=co.getX(i),w=co.getY(i),z=-.515+w*.451,x=(.5-u)*.33;
  const k=shirtRings.findIndex(p=>p[0]>=z),a=shirtRings[k-1],b=shirtRings[k],t=(z-a[0])/(b[0]-a[0]);
  const [cy,width,radius]=[1,2,3].map(j=>a[j]+(b[j]-a[j])*t);
  const y=cy+radius*Math.sqrt(1-(x/width)**2)+.036;
  pts.setXYZ(i,x,y,z);
 }
 shirtPrint.computeVertexNormals();const print=mesh(shoulders,shirtPrint,mark('art/shirt-back.webp'));print.renderOrder=2;print.userData.cpuPrint=true;
 const head=joint(shoulders,0,.405,.31);head.scale.set(plush?1.047:1.022,1.040,1.014);
 // The supplied reference has a grey bridge, fluffy gold cheeks and a compact muzzle.
 const headRings=[[-.269,.052,.025,.040],[-.241,.055,.127,.124],[-.202,.056,.198,.179],[-.156,.058,.250,.215],[-.106,.056,.283,.233],[-.051,.053,.296,.236],[.009,.046,.302,.230],[.063,.035,.294,.219],[.112,.020,.279,.204],[.155,.005,.263,.188],[.195,-.018,.236,.165],[.228,-.035,.208,.144],[.256,-.047,.177,.121],[.283,-.055,.144,.102],[.307,-.061,.111,.076],[.331,-.063,.075,.055],[.349,-.065,.037,.033],[.370,-.067,.010,.014]];
 const gold=new T.Color(plush?'#efd1a0':'#e7c08b'),grain=new T.Color('#7b6c58'),bridge=new T.Color('#8a8070'),crown=new T.Color('#b5a38a'),chalk=new T.Color('#ecd3aa');
 const mask=(c,x,y,z)=>{
  const a=Math.abs(x),sm=T.MathUtils.smoothstep;
  const cheek=sm(a,.038,.189)*sm(z,-.123,.161)*(1-sm(y,-.017,.107));
  const saddle=(1-sm(a,.056,.182))*sm(z,.059,.261)*sm(y,-.095,.007);
  const brow=1-sm(Math.hypot((a-.181),(y-.097)*2.4,(z-.22)*1.14),.017,.093);
  const fleck=.5+.5*Math.sin(x*99+y*60+z*65)*Math.cos(y*57-z*94);
  c.lerp(crown,sm(y,.019,.21)*.48).lerp(gold,cheek*(plush?.94:.83)).lerp(bridge,saddle*.81).lerp(grain,brow*.52);
  c.multiplyScalar(.88+.24*fleck);
 };
 const headGeo=loft(headRings,lite?33:51,true,mask),hp=headGeo.attributes.position;
 for(let i=0;i<hp.count;i++){
  const [x,y,z]=cheekShape(hp.getX(i),hp.getY(i),hp.getZ(i));
  const soft=plush?T.MathUtils.smoothstep(z,-.12,.11)*(1-T.MathUtils.smoothstep(z,.17,.29))*Math.exp(-(((y+.063)/.066)**2)):0;
  hp.setXYZ(i,x*(1+.064*soft),y-.008*soft,z);
 }
 headGeo.computeVertexNormals();
 const faceShell=mesh(head,headGeo,warm);faceShell.userData.faceTone=true;
 groom(head,faceShell.geometry,'face-head',lite?(plush?670:510):(plush?1880:1500),947,lite,plush);
 groom(head,faceShell.geometry,'face-head@',lite?1550:3200,11261,lite,plush);
 const pad=[[.138,-.068,.110,.076],[.178,-.083,.175,.108],[.208,-.090,.195,.117],[.233,-.091,.186,.112],[.255,-.091,.170,.102],[.281,-.087,.147,.089],[.306,-.081,.122,.073],[.331,-.072,.100,.063],[.352,-.065,.077,.053],[.377,-.060,.051,.038],[.395,-.059,.021,.022]];
 const mouthShell=mesh(head,loft(pad,lite?25:37,true,(c,x,y,z)=>{
  const q=Math.abs(x),a=T.MathUtils.smoothstep(q,.040,.154),u=T.MathUtils.smoothstep(y,-.153,-.061);
  c.lerp(gold,.31+a*.35).lerp(chalk,(1-u)*.38).lerp(grain,u*(1-a)*.37);c.multiplyScalar(.88+.17*Math.cos(x*51+z*75)**2);
 }),muzzle);mouthShell.userData.faceTone=true;
 groom(head,mouthShell.geometry,'face-muzzle',lite?125:390,991,lite,plush);
 groom(head,mouthShell.geometry,'face-muzzle@',lite?390:910,3071,lite);
 // Sculpt a dark, tapered nose; highlights stay small, as in the reference.
 const noseGeo=new T.SphereGeometry(1,lite?15:23,lite?10:16), np=noseGeo.attributes.position,nc=[];
 const ns=new T.Color('#221e1b'),gloss=new T.Color('#756d61');
 for(let i=0;i<np.count;i++){const x=np.getX(i),y=np.getY(i),z=np.getZ(i),top=(y+1)*.5;
  const highlight=Math.exp(-(((x+.24)/.52)**2+((y-.52)/.36)**2+((z-.90)/.64)**2));
  const c=ns.clone().lerp(gloss,highlight*.72).multiplyScalar(.96+.10*Math.sin(x*18+y*21)*Math.sin(z*27+x*5));
  nc.push(c.r,c.g,c.b);np.setXYZ(i,x*(.042+.012*top),y*.034,z*.028+.010*top);
 }
 noseGeo.setAttribute('color',new T.Float32BufferAttribute(nc,3));noseGeo.computeVertexNormals();
 const noseFront=mesh(head,noseGeo,std('#ffffff',{roughness:.27,vertexColors:true}),0,-.043,.383);noseFront.userData.faceTone=true;
 for(const a of [-1,1]){
  const nz=oval(head,std('#120e0c',{roughness:.65}),a*.024,-.052,.409,.010,.006,.004);
  nz.rotation.z=-a*.42;
 }
 const shine=std('#706354',{roughness:.23});oval(head,shine,-.011,-.024,.410,.016,.0045,.003);
 const jaw=joint(head,0,-.132,.229);
 shell(jaw,[[0,-.004,.127,.032],[.042,-.009,.122,.032],[.076,-.007,.085,.028],[.11,.001,.039,.014]],muzzle);
 const relaxed=joint(head,0,0,0),smilePts=[];
 for(let i=-8;i<=8;i++){
  const t=i/8,b=Math.abs(t),x=.108*t,z=.330-.021*b*b;
  let k=1;while(k<pad.length-1&&z>pad[k][0])k++;
  const A=pad[k-1],B=pad[k],f=(z-A[0])/(B[0]-A[0]),w=A[2]+(B[2]-A[2])*f,d=A[3]+(B[3]-A[3])*f,cy=A[1]+(B[1]-A[1])*f;
  const y=cy-d*Math.sqrt(Math.max(.035,1-(x/w)**2))-.003+b**4*.013;
  smilePts.push([x,y,z+.007]);
 }
 tube(relaxed,smilePts,.0024,std('#533d31'));
 tube(relaxed,[[0,-.076,.400],[0,-.096,.388],[0,-.123,.370],[0,-.135,.343],[0,-.135,.331]],.00135,std('#78604d'));

 const ears=[],eyes=[];
 const earShell=new T.SphereGeometry(1,lite?15:25,lite?11:19),ea=earShell.attributes.position,earColors=[];
 const earOutside=new T.Color('#b1987b'),earShade=new T.Color('#765d50'),earEdge=new T.Color('#ccb08a');
 for(let i=0;i<ea.count;i++){
  const x=ea.getX(i),y=ea.getY(i),z=ea.getZ(i),d=Math.hypot(x*1.32,(y+.09)*1.11);
  const bowl=T.MathUtils.smoothstep(z,.22,.86)*(1-T.MathUtils.smoothstep(d,.48,.91));
  const c=earOutside.clone().lerp(earShade,bowl*.92).lerp(earEdge,Math.sin(d*3.3)**6*z*z*.35);
  earColors.push(c.r,c.g,c.b);
  ea.setXYZ(i,x*.089,.080+y*.118,z*.067-bowl*.028+.012*y);
 }
 earShell.setAttribute('color',new T.Float32BufferAttribute(earColors,3));earShell.computeVertexNormals();
 const earSkin=std('#ffffff',{map:fur,bumpMap:fur,bumpScale:.015,vertexColors:true});
 const lids=std('#795d42',{map:fur,roughness:.9});const iris=std('#805b36',{roughness:.43});const pupil=std('#201913',{roughness:.20});const tiny=new T.MeshBasicMaterial({color:'#e0c9a5'}),spark=new T.MeshBasicMaterial({color:'#fff3dc'});
 for(const a of [-1,1]){
  const e=joint(head,a*.174,.207,-.064);e.rotation.z=-.33*a;e.rotation.y=a*.10;ears.push(e);
  mesh(e,earShell,earSkin,0,0,0);groom(e,earShell,'ear',lite?163:480,a===1?964:949,lite);
  // A low rim, iris and corneal layers keep the eyes from looking like black beads.
  const socket=joint(head,a*.137,.089,.203);socket.rotation.y=a*.30;socket.rotation.z=-a*.045;
  oval(socket,lids,0,0,.002,.048,.044,.022);
  const eg=joint(socket,0,0,.008);eyes.push(eg);
  oval(eg,iris,0,0,.010,.042,.037,.018);oval(eg,pupil,a*-.003,.001,.020,.034,.031,.010);
  oval(eg,spark,-.010,.015,.030,.008,.006,.003);oval(eg,tiny,.012,-.012,.029,.0034,.0027,.002);
  oval(eg,std('#9c9e83',{roughness:.28}),.011,-.012,.029,.004,.002,.003);
  const rootDots=std('#644531',{roughness:.97}),whisker=std('#8c745e',{roughness:1});
  for(let i=0;i<3;i++){
   const x=.100+i*.013,y=-.087-i*.011,z=.337-i*.013;
   oval(head,rootDots,a*x,y,z,.0024,.0024,.0018);
   tube(head,[[a*x,y,z],[a*(x+.040),y+.002,z-.008],[a*(x+.061),y-.007,z-.027]],.0008,whisker);
  }
 }
 const handTop=std('#927c65',{map:fur,bumpMap:fur,bumpScale:.013,vertexColors:true});
 const fingerMat=std('#82674f',{map:fur,bumpMap:fur,bumpScale:.011,vertexColors:true});
 const mutedClaw=std('#65554a',{roughness:.68,vertexColors:true});
 const palmGeo=loft([[-.071,.009,.017,.018],[-.043,.004,.029,.025],[-.012,-.003,.041,.025],[.017,-.004,.050,.023],[.042,-.007,.045,.020],[.058,-.006,.021,.015]],lite?10:20,true);
 const shankGeo=loft([[-.019,.007,.034,.035],[.017,.005,.048,.046],[.058,.003,.050,.048],[.108,0,.043,.040],[.163,-.003,.035,.031],[.210,-.006,.028,.026],[.250,-.008,.023,.020]],lite?10:18,true);
 const digitGeo=loft([[-.012,.000,.82,.77],[.05,.09,1,.83],[.41,.13,.90,.77],[.73,.02,.80,.66],[.94,-.16,.59,.55],[1,-.28,.33,.38]],lite?8:13,true);
 const clawGeo=loft([[0,0,.0045,.0029],[.006,-.001,.0041,.003],[.012,-.004,.0025,.002],[.017,-.007,.00065,.0005]],lite?7:11,false);
 const fluff=(m,type,base,fine,key)=>{
  const surface=m.geometry.clone().scale(m.scale.x,m.scale.y,m.scale.z);
  const holder=joint(m.parent,m.position.x,m.position.y,m.position.z);holder.rotation.copy(m.rotation);
  groom(holder,surface,'paw-'+type,base,key,lite);
  if(fine)groom(holder,surface,'paw-'+type+'@',fine,key+437,lite);
  surface.dispose();
 };
 const legs=[];
 for(const a of [-1,1]){
  const hind=joint(hip,a*.262,.38,-.28),fore=joint(shoulders,a*.226,.023,.135),hock=joint(hind,0,-.222,-.022),wrist=joint(fore,0,-.196,.062);
  oval(hind,back,0,-.023,0,.14,.205,.174);const hockFur=oval(hock,warm,.008*a,-.075,.018,.074,.145,.079);
  oval(fore,shirt,0,-.023,.014,.113,.115,.119);const armFur=oval(fore,handTop,0,-.091,.018,.055,.081,.053);
  const front=joint(root,0,0,0),backPaw=joint(root,0,0,0);
  const lower=mesh(wrist,shankGeo,handTop);lower.rotation.x=Math.PI/2;lower.scale.set(.89,.89,.72);
  const palm=mesh(front,palmGeo,fingerMat);palm.scale.set(.91,1.04,.84);
  const key=a>0?758:1140;
  fluff(armFur,'upper',lite?40:155,lite?70:240,key+12);
  fluff(lower,'fore',lite?64:230,lite?100:400,key+13);
  fluff(palm,'pad',lite?44:146,lite?85:210,key+17);
  fluff(hockFur,'hock',lite?38:130,lite?75:280,key+41);
  const fingers=digits(a).map((d,i)=>{
   const pivot=joint(front,d.x*.88,-.010,d.z*.83);pivot.rotation.y=d.fan;
   const digit=mesh(pivot,digitGeo,fingerMat);digit.scale.set(d.width*1.12,d.width*.98,d.length*.66);
   const claw=mesh(pivot,clawGeo,mutedClaw,0,-.004,d.length*.59);
   claw.scale.setScalar(i===0?.29:.37);
   fluff(digit,'tip',lite?8:25,lite?17:43,key+63+i*31);
   return {pivot,fan:d.fan};
  });
  fluff(oval(backPaw,fingerMat,0,0,.061,.104,.055,.171),'back',lite?77:225,lite?155:530,key+415);
  for(let j=-1;j<=1;j++)tube(backPaw,[[j*.037,.024,.152],[j*.041,.016,.200],[j*.045,-.002,.223]],.0032,seam);
  legs.push({hind,fore,hock,wrist,front,back:backPaw,side:a,fingers,shank:lower});
 }
 const tail=joint(hip,0,.31,-.65);
 const tailrings=[];for(let i=0;i<=12;i++){let t=i/12;tailrings.push([-1.00*t,.008-.128*Math.sin(t*2.47),.085*(1-t)**1.16+.006,.071*(1-t)**1.2+.004,-.20*t*t]);}
 shell(tail,tailrings.reverse(),back);
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});
 return {root,hip,head,legs,ears,tail,jaw,eyes,relaxed};
}
