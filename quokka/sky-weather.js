import * as T from './vendor/three.module.min.js';
const TAU=2*Math.PI;
const clamp=x=>Math.max(0,Math.min(1,x));
const direction=(az,elev,r=86)=>new T.Vector3(Math.sin(az)*Math.cos(elev)*r,Math.sin(elev)*r,-Math.cos(az)*Math.cos(elev)*r);
function painted(w,h,draw){
 const img=document.createElement('canvas');img.width=w;img.height=h;draw(img.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(img);tex.colorSpace=T.SRGBColorSpace;return tex;
}
function rng(seed){return()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;}
const blend=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
function orb(kind){
 return painted(160,160,(c)=>{
  const cx=80,cy=80,moon=kind==='moon',dusk=kind==='dusk',r=moon?37:31;
  const glow=c.createRadialGradient(cx,cy,r*.60,cx,cy,78);
  glow.addColorStop(0,moon?'#96bbff40':dusk?'#ff6c3e97':'#ffe794a8');
  glow.addColorStop(.23,moon?'#76a7ff21':dusk?'#ff62375e':'#ffdb6268');
  glow.addColorStop(1,moon?'#76a7ff00':dusk?'#ff623700':'#ffdb6200');c.fillStyle=glow;c.fillRect(0,0,160,160);
  const face=c.createLinearGradient(59,54,99,110);
  face.addColorStop(0,moon?'#fdf5dc':dusk?'#fff0a1':'#fffced');
  face.addColorStop(1,moon?'#b1c4d9':dusk?'#ff9a48':'#ffe6a2');
  c.beginPath();c.arc(cx,cy,r,0,TAU);c.fillStyle=face;c.fill();
  if(moon){
   c.save();c.clip();const ran=rng(393);
   for(let i=0;i<36;i++){
    const a=ran()*TAU,d=ran()*35,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,sz=1.4+ran()*7;
    const crater=c.createRadialGradient(x,y,.1,x,y,sz);
    crater.addColorStop(0,i%5===0?'#7f91aa66':'#94a2b343');crater.addColorStop(1,'#94a2b300');
    c.fillStyle=crater;c.fillRect(x-sz,y-sz,sz*2,sz*2);
   }
   c.restore();
  }
 });
}
function cloud(seed,tone){
 return painted(320,112,(c)=>{
  const r=rng(seed);
  const upper=[[255,251,229],[255,190,126],[152,164,203]][tone];
  const lower=[[166,191,203],[141,98,129],[68,82,120]][tone];
  // Three long banks plus many feathered, irregular lobes. Draw once and reuse during play.
  function tuft(x,y,rx,ry,k){
   c.save();c.translate(x,y);c.scale(rx,ry);
   const top=blend(upper,lower,clamp((y-30)/63)*.69);
   const color=c.createRadialGradient(-.11,-.13,.06,0,0,1);
   color.addColorStop(0,`rgba(${top.join(',')},${k})`);
   color.addColorStop(.45,`rgba(${top.join(',')},${k*.59})`);
   color.addColorStop(1,`rgba(${lower.join(',')},0)`);
   c.fillStyle=color;c.fillRect(-1,-1,2,2);c.restore();
  }
  for(let i=0;i<19;i++){
   const t=i/18,x=34+t*251,y=56+Math.sin(t*9+seed)*6+(r()-.5)*12;
   tuft(x,y,13+r()*35,11+r()*14,.44+Math.sin(Math.PI*t)*.18);
  }
  for(let i=0;i<44;i++){
   const t=r(),x=31+t*252,y=50-13*Math.sin(Math.PI*t)+r()*12;
   tuft(x,y,7+r()*27,4+r()*16,.13+r()*.37);
  }
  for(let i=0;i<27;i++){
   const t=r(),x=28+t*263,y=66+r()*18;
   tuft(x,y,10+r()*35,3+r()*7,.07+r()*.15);
  }
 });
}
/**
 * Draws the same horizon objects in WebGL and Canvas. Positions are recentered on
 * the camera so a long walk does not move the sky; directions still respond to orbit.
 */
export function setupSkyWeather(scene,lite){
 // A world-origin dome can fall outside the far plane at the expanded map's edges.
 const dome=!lite&&scene.children.find(o=>o.geometry?.type==='SphereGeometry'&&o.material?.isShaderMaterial&&o.material.uniforms?.dusk&&o.material.uniforms?.night);
 const root=new T.Group();root.name='sky-weather';
 root.userData.skyWeather=true;scene.add(root);
 const bodies=[], clouds=[];
 const add=(texture,scale,order)=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
  s.scale.set(scale,scale,1);s.renderOrder=order;s.userData.skyWeather=true;root.add(s);return s;
 };
 const sunDay=add(orb('sun'),7.4,-40),sunLow=add(orb('dusk'),10.5,-39),moon=add(orb('moon'),8.4,-40);
 bodies.push(sunDay,sunLow,moon);
 const plans=[
  [-1.36,.155,35,9,.80],[-.77,.33,33,9,.60],[-.22,.17,27,7,.71],[.34,.24,34,9,.79],
  [.95,.35,37,10,.64],[1.54,.21,28,8,.72],[2.18,.36,33,9,.70],[2.80,.18,34,8,.77],
  [-2.82,.33,38,10,.66],[-2.14,.23,31,8,.77],
 ];
 const atlases=[433,152,901].map(seed=>[0,1,2].map(t=>cloud(seed,t)));
 plans.forEach(([az,elev,w,h,a],i)=>{
  const sprites=atlases[i%3].map((tex,j)=>{
   const s=add(tex,w,-30+(i%3)+j*.01);s.scale.y=h;return s;
  });
  clouds.push({az,elev,a,sprites,i});
 });
 scene.userData.skyWeatherSprites=[...bodies,...clouds.flatMap(c=>c.sprites)];
 function update(time,dusk,night,camera){
  const d=clamp(dusk),n=clamp(night),dayWeight=(1-d)*(1-n),duskWeight=d*(1-n);
  if(dome){dome.position.copy(camera.position);dome.renderOrder=-100;}
  root.position.copy(camera.position);root.updateMatrixWorld();
  for(const [o,az,alt,a] of [[sunDay,-.34,.26,dayWeight],[sunLow,-1.47,.048,duskWeight],[moon,-.23,.28,n]]){
   o.position.copy(direction(az,alt));o.visible=a>.007;o.material.opacity=a*(1-.94*(scene.userData.cover25||0));
  }
  for(const {az,elev,a,sprites,i} of clouds){
   const p=direction(az+Math.sin(time*.035+i)*.035+time*.0010,elev+Math.sin(i+time*.052)*.013,80);
   [dayWeight,duskWeight,n].forEach((weight,j)=>{
    const o=sprites[j];o.position.copy(p);o.visible=weight>.008;
    o.material.opacity=clamp((a+.32*(scene.userData.cover25||0))*weight*(j===2?.85:1));
   });
  }
  root.updateMatrixWorld(true);
 }
 return {update};
}
