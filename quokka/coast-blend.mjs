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
varying float vShallow,vRim24,bottom25;uniform float cloud25;
uniform float time,dusk,night;
uniform sampler2D light24;
vec3 coastTint(vec3 rgb){return mix(mix(rgb,${shaderRGB([158,110,89])},.22*dusk),${shaderRGB([26,45,73])},.73*night);}
vec3 coastWater(){
 vec2 p=vW.xz;
 float farMix=smoothstep(33.,91.,-p.x);
 float shallows=vShallow*(1.-smoothstep(34.,45.,-p.x));
 vec3 c=mix(mix(${shaderRGB(deep)},${shaderRGB(horizon)},farMix),${shaderRGB(near)},shallows);
 vec2 swell=vec2(p.x+.36*sin(p.y*.88-time*.71),p.y+.34*cos(p.x*.82+time*.88));
 vec4 w=texture2D(light24,swell*vec2(.166,.062)+time*vec2(-.048,.019));
 vec4 chop=texture2D(light24,swell*vec2(.33,.103)+time*vec2(.032,-.021));
 float ripple=1.-smoothstep(33.,88.,-p.x);
 float ridges=.46*w.g+.32*w.b+.22*chop.g;
 float glints=smoothstep(.72,.91,ridges);
 float bank=smoothstep(.48,.94,vRim24+.09*sin(p.y*2.12+time*1.53)+.14*(w.g-.5));
 float foam=bank*smoothstep(.36,.77,chop.r*.33+chop.b*.67+.14*sin(p.x*6.-time*2.2+w.g*3.));
 vec3 reflection=vec3(.17,.22,.19)*glints+(ridges-.43)*vec3(.13,.18,.21);
 reflection+=vec3(.29,.34,.31)*foam+vec3(.05,.06,.033)*vRim24;
 reflection+=vec3(.075,.11,.09)*smoothstep(.66,.84,chop.b)*vRim24;
 vec3 viewDir=normalize(vW-cameraPosition);
 float lane=1.-smoothstep(.0,.23,abs(viewDir.z+.10)+.055*(w.r-.46));
 reflection+=vec3(.87,.44,.15)*dusk*lane*(.1+glints*1.64+smoothstep(.54,.77,ridges)*.55);
 float shore25=(1.-smoothstep(.085,.46,bottom25))*(1.-smoothstep(37.,45.,-p.x));
 vec4 sand=texture2D(light24,p*.45+(w.gb-.5)*.032);
 float net=pow(max(0.,1.-abs(.51-.49*w.g-.51*chop.b)*7.5),3.);
 vec3 bed=mix(vec3(.39,.62,.55),vec3(.82,.79,.55),sand.r*.52+sand.g*.31);
 bed*=.81+.25*sand.a;
 vec3 azure=mix(bed,vec3(.09,.57,.56),smoothstep(.015,.30,bottom25)*.84);
 c=mix(c,azure,.75*shore25)+vec3(.21,.23,.15)*net*shore25*(1.-cloud25);
 float wash=1.-smoothstep(.003,.026,abs(bottom25-.041-.023*sin(time*1.37+w.r*5.+p.y*2.1)));
 reflection+=vec3(.32,.38,.36)*wash*smoothstep(.16,.6,chop.r)*shore25;
 return coastTint(mix(c,c*vec3(.82,.84,.92),cloud25*ripple)+reflection*ripple*(1.-.43*cloud25));
}`;
