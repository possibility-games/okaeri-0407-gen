const clamp=x=>Math.max(0,Math.min(1,x));
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const pulse=(a,b,c,d,u)=>ease(a,b,u)*(1-ease(c,d,u));
export function hopWeight(phase,speed,blend){
 const u=(phase%1+1)%1,b=clamp(blend),pace=.76+.24*clamp(speed);
 const impact=(1-ease(.025,.19,u)+ease(.94,1,u))*b;
 const coil=pulse(.15,.28,.32,.44,u)*b;
 const launch=pulse(.29,.43,.45,.60,u)*b;
 const airborne=pulse(.43,.67,.73,.965,u)*b;
 return {impact,coil,launch,airborne,body:pace*(-.063*impact-.076*coil+.062*launch-.017*airborne),pitch:.10*impact-.12*coil+.075*launch,shift:-.051*coil+.038*launch};
}
export function landingWeight(age,power=1){
 const x=Math.max(0,age);
 return ease(0,.053,x)*(1-ease(.055,.235,x))*clamp(power);
}
