export const lodge={x:8.00,z:8.45,deck:1.22,doorHalf:.96};
export const spawn={x:lodge.x,z:lodge.z+3.2};
export const ledges=[
 {x:lodge.x-.08,z:lodge.z-2.21,y:.89,w:1.04,d:.74,name:'木箱'},
 {x:lodge.x+1.00,z:lodge.z-1.89,y:1.36,w:1.06,d:.68,name:'ベンチ'},
 {x:lodge.x+1.13,z:lodge.z-1.61,y:1.92,w:1.00,d:.93,name:'窓台'}
];
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),smo=t=>t*t*(3-2*t),inside=(o,x,z,p=0)=>Math.abs(x-o.x)<o.w/2+p&&Math.abs(z-o.z)<o.d/2+p;
export const under=(x,z)=>Math.abs(x-lodge.x)<1.96&&Math.abs(z-lodge.z)<1.12;
export const floorRoom=(x,z)=>Math.abs(x-lodge.x)<lodge.doorHalf&&Math.abs(z-lodge.z)<1.36;
export const nearLodge=(x,z)=>Math.abs(x-lodge.x)<2.85&&Math.abs(z-lodge.z)<3.18;
export const windowView=a=>a.level>=0||a.jump||!a.under&&Math.abs(a.x-lodge.x)<1.45&&a.z<lodge.z-1.25&&a.z>lodge.z-2.53;
export const visitorBlock=(x,z)=>Math.abs(x-lodge.x)<2.24&&Math.abs(z-lodge.z)<1.37||ledges.slice(0,2).some(o=>inside(o,x,z,.21));
export function begin(x=spawn.x,z=spawn.z){
 return {x,z,level:-1,edgeTime:0,jump:null,got:false,under:false,seenUnder:false,scent:0,sniffed:false,v:0,vy:0,air:false,foot:null};
}
export function target(a,q){
 if(q||a.jump||a.air)return null;
 if(a.level===2)return {x:ledges[1].x,z:ledges[1].z,y:ledges[1].y,index:1,name:'ベンチへ降りる'};
 if(a.level===1){const index=a.got?0:2;return {...ledges[index],index};}
 if(a.level===0&&a.got)return {x:lodge.x-.10,z:lodge.z-1.53,index:-1,name:'地面へ降りる'};
 const index=a.level===0?1:0;
 if(a.got||a.under||d(a,ledges[index])>1.58)return null;
 return {...ledges[index],index};
}
export function hint(a){
 if(a.got&&a.level>=0)return 'ジャンプで下の足場へ';
 if(a.got&&a.under)return '床下は観光客からの隠れ場所';
 if(a.got)return '';
 if(a.level===2)return '窓台に木の実を見つけた！';
 if(a.level>=0)return a.level===0?'次はベンチへ':'窓台へ跳ぼう';
 if(a.under)return '床下をまっすぐ抜けよう';
 if(a.z<lodge.z-1.1)return a.scent>0?'甘い匂いが窓のほうからする':'「くんくん」で甘い匂いを探す';
 return '床下は C / 身を伏せる で通れるよ';
}
export function stepLodge(a,input,dt,ground,solid){
 a.scent=Math.max(0,a.scent-dt);
 if(input.sniff){a.scent=4;if(a.z<lodge.z-1.1||a.level>=0)a.sniffed=true;}
 const q=input.quiet||a.under,near=target(a,q);
 if(input.hop&&!a.jump){
  if(near){a.jump={from:{x:a.x,z:a.z,y:a.level>=0?ledges[a.level].y:ground(a.x,a.z)},to:{...near,y:near.y??ground(near.x,near.z)},t:0};a.air=true;}
  else if(!q&&a.level===-1&&a.foot===null){a.foot=ground(a.x,a.z);a.vy=3.0;a.air=true;}
 }
 if(a.jump){
  const j=a.jump;j.t=Math.min(1,j.t+dt/.43);const f=smo(j.t);
  a.x=j.from.x+(j.to.x-j.from.x)*f;a.z=j.from.z+(j.to.z-j.from.z)*f;
  a.foot=j.from.y+(j.to.y-j.from.y)*f+Math.sin(j.t*Math.PI)*.46;
  if(j.t===1){a.level=j.to.index;a.jump=null;a.air=false;a.foot=a.level<0?null:ledges[a.level].y;if(a.level===2&&!a.got){a.got=true;return 'lookout-fruit';}return 'wood';}
  return '';
 }
 if(a.level>=0){
  const ledge=ledges[a.level],speed=.93;
  const cap=(x,v,w)=>Math.max(v-w,Math.min(v+w,x));
  const nx=a.x+input.x*speed*dt,nz=a.z+input.z*speed*dt;
  a.x=cap(nx,ledge.x,Math.max(.1,ledge.w/2-.22));
  a.z=cap(nz,ledge.z,Math.max(.10,ledge.d/2-.20));
  // A sustained move off the forest-facing rim is also a safe way down.
  if(input.z<-.40&&a.z<=ledge.z-Math.max(.10,ledge.d/2-.20)+.015)a.edgeTime+=dt;
  else a.edgeTime=0;
  if(a.edgeTime>.24){
   const to=a.level===0?{x:lodge.x-.10,z:lodge.z-1.53,index:-1}:a.level===1?{...ledges[0],index:0}:{...ledges[1],index:1};
   a.jump={from:{x:a.x,z:a.z,y:ledge.y},to:{...to,y:to.y??ground(to.x,to.z)},t:0};a.air=true;a.edgeTime=0;
  }
  return '';
 }
 if(a.foot!==null){a.vy-=dt*13;a.foot+=a.vy*dt;if(a.foot<=ground(a.x,a.z)){a.foot=null;a.vy=0;a.air=false;}}
 const speed=q?1.60:input.speed??3.87,mv=Math.min(1,Math.hypot(input.x,input.z));a.v=mv*speed;
 const blocked=(x,z)=>{
  if(solid(x,z))return true;
  const body=Math.abs(x-lodge.x)<2.04&&Math.abs(z-lodge.z)<1.20;
  if(body&&(!q||!floorRoom(x,z)||a.air))return true;
  return ledges.slice(0,2).some(o=>inside(o,x,z,.095));
 };
 const dx=input.x*speed*dt,dz=input.z*speed*dt;
 const edge=a.z-lodge.z,offset=a.x-lodge.x;
 // A little inward steering only when approaching the low doorway, never
 // when trying to leave it or moving alongside the building.
 if(q&&!a.air&&Math.abs(edge)>.98&&Math.abs(edge)<1.80&&edge*dz<0&&Math.abs(dz)>=Math.abs(dx)*.64&&Math.abs(offset)<1.30){
  const guide=Math.sign(offset)*Math.min(Math.abs(offset),2.4*dt);
  if(!blocked(a.x-guide,a.z))a.x-=guide;
 }
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.072));
 for(let i=0;i<n;i++){
  const x=dx/n,z=dz/n;
  const tries=[[x,z],...(Math.abs(x)>Math.abs(z)?[[x,0],[0,z]]:[[0,z],[x,0]])];
  if(q&&Math.abs(a.z-lodge.z)<1.4&&Math.abs(a.x-lodge.x)>.62&&Math.abs(z)>.006){
    tries.push([-Math.sign(a.x-lodge.x)*Math.abs(z)*.7,z*.60]);
  }
  const delta=tries.find(([h,v])=>Math.abs(h)+Math.abs(v)>1e-8&&!blocked(a.x+h,a.z+v));
  if(delta){a.x+=delta[0];a.z+=delta[1];}
 }
 a.under=under(a.x,a.z);a.seenUnder||=a.under;
 return '';
}
export function cameraClip(anchor,want,a){
 // Keep the camera below the floor during the tunnel shot; outside, retract rather
 // than looking through the shed or its raised porch.
 if(a.under){return {x:anchor.x+(want.x-anchor.x)*.12,y:Math.min(want.y,lodge.deck-.19),z:anchor.z+(want.z-anchor.z)*.49};}
 const at=(k)=>({x:anchor.x+(want.x-anchor.x)*k,y:anchor.y+(want.y-anchor.y)*k,z:anchor.z+(want.z-anchor.z)*k});
 for(let i=2;i<=24;i++){
  const p=at(i/24),xx=Math.abs(p.x-lodge.x),zz=p.z-lodge.z;
  if(xx<2.03&&zz>-1.10&&zz<.66&&p.y>lodge.deck-.1&&p.y<4.25)return at(Math.max(0,(i-2)/24));
 }
 return want;
}
