import {T,Y,rng,standard} from './world.js';

// Measurements close to a one-storey cottage: around 4.4 m wide,
// 2.4 m to the eaves and 1.65–1.8 m at the doorway.
export const villageHouseScale=Object.freeze({x:3.0,y:3.48,z:2.88});
export function villageLots(data,roadPath,ground=Y){
 const random=rng(9814),lots=[],{x:sx,y:sy,z:sz}=villageHouseScale;
 const road=Array.from({length:81},(_,i)=>roadPath.getPoint(i/80));
 const clearance=(x,z)=>Math.min(...road.map(o=>Math.hypot(o.x-x,o.z-z)));
 for(let i=0;i<24&&lots.length<10;i++){
  const t=.30+i*.0284,p=roadPath.getPoint(t),dir=roadPath.getTangent(t),side=i%2===0?1:-1;
  const w=1.36+random()*.21,h=.69+random()*.055,d=.99+random()*.23,yaw=(random()-.5)*.29-side*.14;
  for(const gap of [4.55,5.45,6.35,7.4,8.35,9.8,11.4]){
   const x=p.x+dir.z*gap*side,z=p.z-dir.x*gap*side;
   const rad=Math.hypot((w*.5+.13)*sx,(d*.5+.14)*sz),groundY=ground(x,z);
   if(z+rad>data.outer.top-1||groundY<-.12||lots.some(q=>Math.hypot(x-q.x,z-q.z)<rad+q.rad+.28))continue;
   let clear=true;
   for(const a of [-1,0,1])for(const b of [-1,0,1]){
    const u=a*(w*.5+.1)*sx,v=b*(d*.5+.12)*sz,px=x+u*Math.cos(yaw)+v*Math.sin(yaw),pz=z-u*Math.sin(yaw)+v*Math.cos(yaw);
    if(clearance(px,pz)<1.65||Math.abs(ground(px,pz)-groundY)>.79)clear=false;
   }
   if(clear){lots.push({x,z,w,h,d,yaw,i,side,rad,eave:h*sy,door:h*.68*sy,ridge:(h+.19+w*.17)*sy});break;}
  }
 }
 return lots;
}

// Local-space facade dressing, baked into small colored geometry batches for Canvas and WebGL.
export function addVillageArt(parent,lite,data,roadPath){
 const root=new T.Group();root.name='valley-village';parent.add(root);
 const random=rng(9828), source=new T.BoxGeometry().toNonIndexed();
 const mat=standard('#ffffff',{vertexColors:true,side:T.DoubleSide,roughness:.91});
 const palette=['#c7bda7','#a89482','#adad94','#b5a398','#a0a6a0'], roofs=['#775243','#624d42','#615e52','#806052'], greens=['#45563c','#536745','#64734b','#688055','#7b8558'];
 const tint=(c,k)=>new T.Color(c).multiplyScalar(k);
 function batch(x,z,yaw,scale={x:1,y:1,z:1}){
  const vs=[],cs=[],cy=Math.cos(yaw),sy=Math.sin(yaw),y=Y(x,z);
  function tri(a,b,c,col){
   const C=new T.Color(col);
   for(const [i,j,k] of [a,b,c]){vs.push(x+i*scale.x*cy+k*scale.z*sy,y+j*scale.y,z-i*scale.x*sy+k*scale.z*cy);cs.push(C.r,C.g,C.b);}
  }
  function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t);}
  function block(x,y,z,w,h,d,col,angle=0){
   const a=source.attributes.position,c=Math.cos(angle),s=Math.sin(angle);
   const p=i=>{let u=a.getX(i)*w,v=a.getY(i)*h;return [x+u*c-v*s,y+u*s+v*c,z+a.getZ(i)*d];};
   for(let i=0;i<a.count;i+=3)tri(p(i),p(i+1),p(i+2),col);
  }
  function add(name){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mat);mesh.name=name;mesh.userData.villageStatic=true;mesh.receiveShadow=true;root.add(mesh);
  }
  return {tri,quad,block,add};
 }
 const cream='#e1d3b5',stone='#827e70',wood='#685646',metal='#75695a';
 function home(x,z,w,h,d,yaw,i){
  const {tri,quad,block,add}=batch(x,z,yaw,villageHouseScale), F=d*.5,L=w*.5,A=L+.09,Z=F+.11,R=h+.19+w*.17,E=h-.035,wall=palette[i%5],roof=roofs[i%4];
  const dx=(i%2===0?-1:1)*w*.235,dy=h*.417,dw=w*.197,dh=h*.68;
  block(0,-.104,0,w*1.04,.32,d*1.03,stone);
  // Carve the front opening in the wall so Canvas depth sorting cannot
  // paint a solid facade triangle across the door.
  quad([-L,0,-F],[L,0,-F],[L,h,-F],[-L,h,-F],tint(wall,.94));
  quad([-L,0,-F],[-L,0,F],[-L,h,F],[-L,h,-F],wall);
  quad([L,0,F],[L,0,-F],[L,h,-F],[L,h,F],wall);
  const portalL=dx-(dw+.045)*.5,portalR=dx+(dw+.045)*.5,portalB=dy-(dh+.035)*.5,portalT=dy+(dh+.035)*.5;
  function front(a,b,c,d){quad([a,c,F],[b,c,F],[b,d,F],[a,d,F],wall);}
  front(-L,portalL,0,h);front(portalR,L,0,h);front(portalL,portalR,0,portalB);front(portalL,portalR,portalT,h);
  tri([-L,h,F],[L,h,F],[0,R,F],wall);tri([L,h,-F],[-L,h,-F],[0,R,-F],tint(wall,.93));
  for(const s of [-1,1]){
   const p=(v,u,up=0)=>[s*A*v,R+(E-R)*v+up,u];
   quad(p(0,-Z),p(1,-Z),p(1,Z),p(0,Z),roof);
   const rows=lite?4:8,cols=lite?3:7;
   for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const a=j/rows,b=(j+.89)/rows,u=-Z+2*Z*(k+.05+(j%2?.22:0))/cols,v=Math.min(Z,-Z+2*Z*(k+.95+(j%2?.22:0))/cols);
    quad(p(a,u,.014),p(b,u,.023),p(b,v,.023),p(a,v,.014),tint(roof,.81+random()*.37));
   }
   block(s*A*.5,(R+E)*.5,Z+.007,Math.hypot(A,R-E),.047,.041,tint(roof,.71),Math.atan((E-R)/(s*A)));
   block(s*A,E,0,.044,.055,Z*2,metal);
   block(s*L*.91,h*.49,F+.022,.038,h*.89,.037,tint(wall,.81));
  }
  block(0,R+.032,0,.088,.056,Z*2.02,tint(roof,1.16));
  block(0,.104,F+.025,w*.98,.065,.047,tint(stone,1.14));
  if(i%3===0){block(-L*.50,R-.084,-F*.36,.15,.53,.16,'#907865');block(-L*.5,R+.18,-F*.36,.20,.06,.20,'#6d5d50');}
  const panel=(x,y,w,h,c,n=.013)=>quad([x-w/2,y-h/2,F+n],[x+w/2,y-h/2,F+n],[x+w/2,y+h/2,F+n],[x-w/2,y+h/2,F+n],c);
  if(!lite){
   for(let j=1;j<11;j++){
    const v=h*j/11,shade=tint(wall,(j%3===1?.74:.81));
    panel((portalL-L)*.5,v,portalL+L,.008,shade,.006);
    panel((portalR+L)*.5,v,L-portalR,.008,shade,.006);
    if(v>portalT)panel(dx,v,portalR-portalL,.008,shade,.006);
   }
   for(const s of [-1,1]){
    block(-dx+s*(w*.119+.061),h*.62,F+.026,.062,h*.365,.027,'#5f725f');
    block(s*(L-.028),h*.48,F+.041,.042,h*.95,.038,tint(cream,.91));
   }
   block(dx,portalT+.023,F+.086,dw*1.35,.054,.21,tint(roof,.84));
   block(0,h*1.065,F+.024,.148,.055,.03,'#655141');
  }
  panel(dx,dy,dw+.053,dh+.041,cream);
  panel(dx,dy,dw,dh,wood,.022);
  panel(dx,dy-.088,dw*.75,dh*.24,'#594a40',.033);
  panel(dx+dw*.25,dy,.022,.027,'#bda06a',.041);
  block(dx,.047,F+.087,dw*1.32,.069,.20,stone);
  block(dx,.014,F+.173,dw*1.39,.050,.10,stone);
  const wx=-dx,wy=h*.62,ww=w*.238,wh=h*.30;
  panel(wx,wy,ww+.065,wh+.065,cream);
  panel(wx,wy,ww,wh,'#43565a',.021);
  panel(wx,wy+wh*.31,ww*.90,wh*.29,'#94a69f',.026);
  panel(wx,wy,.022,wh,cream,.034);panel(wx,wy,ww,.022,cream,.034);
  block(wx,wy-wh*.55,F+.052,ww*1.25,.035,.105,tint(cream,.9));
  add('village-house');
 }
 function hedge(x,z,yaw,len,seed){
  const rnd=rng(seed),{tri,quad,block,add}=batch(x,z,yaw),ground=Y(x,z);
  function rib(px,t){
   const y=Y(x+px*Math.cos(yaw),z-px*Math.sin(yaw))-ground,h=.39+Math.sin(t*7+seed)*.06+rnd()*.06;
   const w=(.22+Math.sin(t*11)*.018)*(t<.01||t>.99?.66:1);
   return [[px,y+.010,-w*.71],[px,y+h*.66,-w],[px,y+h*.92,-w*.64],[px,y+h,-.021],[px,y+h*.91,w*.67],[px,y+h*.57,w],[px,y+.017,w*.73]];
  }
  block(0,.032,0,len*.97,.092,.348,'#897d69');
  const steps=Math.ceil(len/.21);
  let prev=rib(-len*.5,0);
  for(let j=1;j<=steps;j++){
   const t=j/steps,next=rib(len*(t-.5),t);
   for(let k=0;k<6;k++)quad(prev[k],next[k],next[k+1],prev[k+1],tint(greens[Math.floor(rnd()*5)],k<3?.91:1.10));
   for(let n=0;n<(lite?3:8);n++){
    const k=1+Math.floor(rnd()*5),s=k>=3?1:-1,u=rnd(),[x,y,z]=prev[k].map((v,c)=>v+(next[k][c]-v)*u);
    const w=.04+rnd()*.035,h=.04+rnd()*.04,p=z+s*(.024+rnd()*.025),color=tint(greens[Math.floor(rnd()*5)],1.15+rnd()*.18);
    const A=[x-w,y-.015,p],B=[x,y+h,p+s*.025],C=[x+w,y+h*.17,p],D=[x,y-h*.44,p];
    tri(A,B,C,color);tri(A,C,D,tint(color,.79));
   }
   prev=next;
  }
  add('village-hedge');
 }
 const lots=villageLots(data,roadPath);
 // Four recessed panes per cottage. One shared draw call, no point lights.
 const panes=[],colors=[];
 for(const {x,z,w,h,d,yaw,i} of lots){
  const {x:sx,y:sy,z:sz}=villageHouseScale;
  const wx=(i%2?1:-1)*w*.235,wy=h*.62,ww=w*.238,wh=h*.30;
  const cs=Math.cos(yaw),sn=Math.sin(yaw),cz=(d*.5+.030)*sz,y=Y(x,z);
  for(const side of [-1,1])for(const top of [-1,1]){
   const tone=new T.Color(top===1?'#ffe3a8':'#ffb66e').multiplyScalar(.86+.16*(i%4));
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
    const u=(wx+side*(ww*.25+.004)+a*(ww*.25-.008))*sx;
    const v=(wy+top*(wh*.25+.004)+b*(wh*.25-.008))*sy;
    panes.push(x+u*cs+cz*sn,y+v,z-u*sn+cz*cs);colors.push(tone.r,tone.g,tone.b);
   }
  }
 }
 const glass=new T.BufferGeometry();
 glass.setAttribute('position',new T.Float32BufferAttribute(panes,3));
 glass.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 glass.computeVertexNormals();
 const glow=new T.Mesh(glass,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,transparent:true,depthWrite:false}));
 glow.name='cottage-windows';glow.visible=false;root.add(glow);
 root.userData.lamps=(d,n)=>{glow.material.opacity=Math.min(1,.67*d+.96*n);glow.visible=glow.material.opacity>.03;};
 for(const {x,z,w,h,d,yaw:a,i,side:s} of lots){
  home(x,z,w,h,d,a,i);
  for(const k of (i%3===0?[-1,1]:[s])){
   const u=k*w*.99,v=d*1.44+.75,xx=x+u*Math.cos(a)+v*Math.sin(a),zz=z-u*Math.sin(a)+v*Math.cos(a);
   if(data.path(xx,zz)>2.15&&zz<data.outer.top-2)hedge(xx,zz,a,1.31+i%4*.14,811+17*i+k);
  }
 }
 source.dispose();
 return root;
}

