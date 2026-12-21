// Seamless frequency bands shared by the soil, the crowns and the ocean.
import * as T from './vendor/three.module.min.js';
export function lightMap(){
 const N=256, a=new Uint8Array(N*N*4);
 let seed=748;
 for(let k=0;k<4;k++){
  const n=[5,13,32,85][k],g=new Float32Array(n*n);
  for(let i=0;i<g.length;i++)g[i]=((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x*n/N,v=y*n/N,i=Math.floor(u),j=Math.floor(v),i1=(i+1)%n,j1=(j+1)%n;
   const dx=u-i,dy=v-j,t=dx*dx*(3-2*dx),s=dy*dy*(3-2*dy);
   a[4*(y*N+x)+k]=255*((1-s)*((1-t)*g[j*n+i]+t*g[j*n+i1])+s*((1-t)*g[j1*n+i]+t*g[j1*n+i1]));
  }
 }
 const tex=new T.DataTexture(a,N,N);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return {value:tex};
}
export const mottling=`
uniform sampler2D light24;
float sunfleck(vec2 p,float sec){
 vec2 v=vec2(.057*sin(sec*.65+p.y*.66),.036*cos(sec*.74+p.x*.38));
 vec4 b=texture2D(light24,(p+v)*.097);
 float d=dot(b,vec4(.44,.23,.19,.14));
 return smoothstep(.44,.66,d);
}`;
export function woodlandFloor(mat,wind,sky,map){
 mat.onBeforeCompile=sh=>{
  sh.uniforms.wet25=sky.wet25;sh.uniforms.cloud25=sky.cloud25;sh.uniforms.woodlandTime=wind;sh.uniforms.woodlandDusk=sky.dusk;sh.uniforms.woodlandNight=sky.night;sh.uniforms.light24=map;
  sh.vertexShader='varying vec2 woodlandXZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n woodlandXZ=position.xz;');
  sh.fragmentShader=mottling+'\nvarying vec2 woodlandXZ; uniform float woodlandTime,woodlandDusk,woodlandNight,wet25,cloud25;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=woodlandXZ;
   float forest=1.-smoothstep(21.,34.,length(p));
   float day=(1.-woodlandNight)*(1.-.48*woodlandDusk);
   float sunlight=mix(sunfleck(p,woodlandTime),.15,cloud25);
   vec4 grit=texture2D(light24,p*.53);
   vec3 sand=vec3(1.21,1.15,1.05);
   vec3 earth=mix(vec3(.82,.94,.86),vec3(1.26,1.19,1.06),grit.r*.67+grit.g*.33);
   vec3 amber=mix(vec3(.79,.92,.88),vec3(1.91,1.64,1.21),sunlight);
   diffuseColor.rgb*=mix(sand,earth,forest)*mix(vec3(1.),amber,day*forest)*(.91+.16*grit.a+.08*grit.b);
   vec4 low=texture2D(light24,p*.134);
   float slope=dot(normalize(vNormal),normalize(mat3(viewMatrix)*vec3(0.,1.,0.)));
   float pools=smoothstep(.585,.748,dot(low,vec4(.61,.28,.08,.03))+.03*grit.r)*wet25*smoothstep(.94,.994,slope);
   float shine25=pow(1.-clamp(dot(normalize(vViewPosition),normalize(mat3(viewMatrix)*vec3(0.,1.,0.))),0.,1.),2.);
   diffuseColor.rgb*=1.-.31*wet25;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.24,.26)*(.64+shine25+.08*sin(p.x*35.+woodlandTime*2.3+low.a*4.))*(1.-.74*woodlandNight),.78*pools);`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.20,pools);');
 };
 mat.customProgramCacheKey=()=>'24-dappled-light';
}
