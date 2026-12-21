// The photo's lower water, the navigable shallows and the 3D offshore water
// converge on this palette. Values are in display sRGB for Canvas and the photo.
const near=[116,169,156],deep=[53,106,112],horizon=[75,128,150];
export const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const mix=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*t);
const tint=(rgb,d,n)=>mix(mix(rgb,[158,110,89],.22*d),[26,45,73],.73*n);
export const offshoreColor=(x,d,n)=>tint(mix(deep,horizon,smooth(33,91,-x)),d,n);
export const seaHorizon=(d,n)=>tint(horizon,d,n);
export const seaCss=rgb=>'rgb('+rgb.map(Math.round).join(',')+')';
export function shoreShade(x,shallow,d,n){
 return mix(offshoreColor(x,d,n),tint(near,d,n),shallow*(1-smooth(34,45,-x)));
}
const shaderRGB=c=>'vec3('+c.map(n=>(n/255).toFixed(6)).join(',')+')';
export const coastShader=`
varying vec3 vW;
varying float vShallow;
uniform float time,dusk,night;
vec3 coastTint(vec3 rgb){return mix(mix(rgb,${shaderRGB([158,110,89])},.22*dusk),${shaderRGB([26,45,73])},.73*night);}
vec3 coastWater(){
 vec2 p=vW.xz;
 float farMix=smoothstep(33.,91.,-p.x);
 float shallows=vShallow*(1.-smoothstep(34.,45.,-p.x));
 vec3 c=mix(mix(${shaderRGB(deep)},${shaderRGB(horizon)},farMix),${shaderRGB(near)},shallows);
 float waves=sin(p.x*1.7+p.y*2.5-time*1.4)*.48+sin(p.x*3.9-p.y*1.4+time*.8)*.20+sin(p.y*4.2+time*.9)*.22;
 float shine=pow(clamp(waves+.17,0.,1.),4.);
 float ripple=1.-smoothstep(34.,95.,-p.x);
 return coastTint(c+vec3(.13,.17,.15)*shine*ripple);
}`;
