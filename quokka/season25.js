import {T,rng,Y} from './world.js';
import {climate,footprints} from './island-rules.mjs';
export function season(scene,world,lite,Q){
 const r=rng(51825),count=760,seed=Array.from({length:count},()=>[r()*19-9.5,r()*10,r()*19-9.5,.073+r()*.165]);
 const geom=new T.BufferGeometry(),lines=new Float32Array(count*6);
 const pos=new T.BufferAttribute(lines,3).setUsage(T.DynamicDrawUsage);
 geom.setAttribute('position',pos);
 const rain=new T.LineSegments(geom,new T.LineBasicMaterial({color:0xd0e4ef,transparent:true,opacity:0,depthWrite:false}));
 rain.frustumCulled=false;rain.visible=false;rain.renderOrder=8;if(!lite)scene.add(rain);
 const state={cloud:0,mist:0,rain:0,wet:0},memory=footprints(8);
 const grey=new T.Color();
 function reset(){
  Object.assign(state,{cloud:0,mist:0,rain:0,wet:0});
  memory.reset();rain.visible=false;
 }
 function update(dt,t,seconds,walk,p,skyMode,night,economy,air,inside,debug){
  const next=climate(seconds,walk?skyMode:'sun'),f=1-Math.exp(-dt*1.32);
  for(const k of ['cloud','rain','mist'])state[k]+=(next[k]-state[k])*f;
  state.wet+=(state.rain-state.wet)*(1-Math.exp(-dt*(state.rain>state.wet?.65:.043)));
  const {rain:fall,mist,cloud,wet}=state;
  world.sky.cloud25.value=cloud;world.sky.wet25.value=wet;
  scene.userData.cover25=cloud;
  if(lite){scene.userData.mist25=mist;scene.userData.rain25=inside?0:fall;scene.userData.windTime25=t;}
  memory.step(p.x,p.y,dt,!air&&!inside);
  world.sky.tracks25.value.forEach((v,i)=>{const o=memory.points[i];v.set(o.x,o.y,o.z);});
  world.sun.intensity*=1-.62*cloud-.18*mist;world.hemi.intensity*=1-.18*cloud;
  grey.setRGB(.38-.33*night,.47-.38*night,.54-.4*night);
  scene.fog.color.lerp(grey,Math.min(.96,cloud*.52+mist*.68));
  scene.fog.density+=mist*.058+cloud*.008+fall*.012;
  rain.visible=fall>.018&&!inside&&!lite;
  if(rain.visible){
   const n=economy?320:count;geom.setDrawRange(0,2*n);
   rain.material.opacity=fall*(.48-.15*night);
   for(let i=0;i<n;i++){
    const [a,h,b,l]=seed[i],k=i*6;
    const y=((h-t*(5.3+l*9))%10+10)%10-1;
    const x=a-.16*y,z=b+.04*y;
    lines[k]=x;lines[k+1]=y;lines[k+2]=z;lines[k+3]=x-.16*l;lines[k+4]=y+l;lines[k+5]=z+.04*l;
   }
   pos.needsUpdate=true;rain.position.set(p.x,Y(p.x,p.y),p.y);
  }
  debug.weather=next.kind;debug.wet=wet.toFixed(2);
  return state;
 }
 return {update,reset,state};
}
