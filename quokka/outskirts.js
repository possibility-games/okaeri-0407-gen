(function(root){
'use strict';
const S=.055,u=x=>x/S+358,v=z=>z/S+300;
const outer={left:-37,right:35,top:-36.4,bottom:35};
const bounds=Object.freeze({left:u(outer.left),right:u(outer.right),top:v(outer.top),bottom:v(outer.bottom)});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
const coast=[[-17.6,3.05],[-20.9,3.21],[-24.1,3.73],[-26.8,5.3],[-29.7,6.5],[-32.8,8.2],[-34.18,8.65]];
const city=[[-.24,-18.65],[.15,-22.2],[.35,-25.1],[1.95,-28.45],[4.22,-31.28],[4.25,-33.62]];
const points=[{key:'coast',name:'潮風の浜',x:-33.2,z:8.15},{key:'city',name:'街を望む高台',x:4.22,z:-33.22}];
function project(x,z,route){
 let d=Infinity;
 for(let j=1;j<route.length;j++){const points=route[j-1],b=route[j],u=b[0]-points[0],v=b[1]-points[1],t=clamp(((x-points[0])*u+(z-points[1])*v)/(u*u+v*v));d=Math.min(Math.hypot(x-points[0]-t*u,z-points[1]-t*v),d);}
 return d;
}
const shore=z=>-35.5+1.35*Math.sin((z-6)*.29)+.50*Math.sin(z*.71);
function extraGround(x,z,current){
 const edge=Math.max(Math.abs(x),Math.abs(z));
 if(edge<=25.31)return current;
 const grad=smooth(25.3,28.55,edge);
 const noise=.62+.30*Math.sin(x*.35-z*.21)+.24*Math.cos(z*.43+x*.32);
 const hill=(.89+1.28*Math.exp(-((x-4.2)**2/68+(z+33)**2/30)))*(1-smooth(-27,-24,z));
 const dune=.78*Math.exp(-((x+28.1)**2/31+(z-10)**2/105));
 let soil=lerp(current,noise+hill+dune,grad);
 if(z<-36.5&&x>-24){
  const d=-z,blend=smooth(36.5,45,d),swell=.55*Math.sin(x*.19+d*.14)+.31*Math.cos(x*.28-d*.45);
  const valley=.32+swell*.49+.65*smooth(47,60,d);
  soil=lerp(soil,valley,blend);
 }
 if(x<-29){
  const tide=smooth(shore(z)-1.6,shore(z)+3.3,x);
  soil=lerp(-.65,soil,tide);
 }
 if(x<-29.7&&Math.abs(z-15)<2.43){const bay=(1-smooth(-32.3,-29.7,x))*(1-smooth(.52,2.43,Math.abs(z-15)));soil=lerp(soil,Math.min(soil,-.26+.08*Math.sin((z-15)*.77)**2),bay)}
 return soil;
}
const path=(x,z)=>Math.min(project(x,z,coast),project(x,z,city));
const inCoast=(x,z)=>x<shore(z)+3.5&&x<-28;
const inCity=(x,z)=>z<-33.9&&x>-.8&&x<9.8;
function region(x,z){if(x<-30&&z>3&&z<15)return '潮風の浜';if(z<-30&&x>-2&&x<11)return '街を望む高台';if(x<-23&&project(x,z,coast)<2.6)return '浜へ続く小道';if(z<-23&&project(x,z,city)<2.6)return '高台へ続く小道';return '';}
const safeInside=(x,z)=>x>=outer.left&&x<=outer.right&&z>=outer.top&&z<=outer.bottom&&!inCity(x,z);
const api={bounds,outer,coast,city,points,shore,extraGround,path,inCoast,inCity,region,safeInside,u,v};
if(typeof module!=='undefined')module.exports=api;else root.QuokkaOutskirts=api;
})(globalThis);
