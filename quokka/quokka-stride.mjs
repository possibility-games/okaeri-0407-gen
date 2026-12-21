// Distance-driven visual stride. World movement and collision are owned by logic.js.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function stride(phase,speed,blend){
 const u=(phase%1+1)%1, run=smooth(.68,.98,speed), b=clamp(blend);
 // Forepaws touch first, then tuck against the chest for rear support and the hop.
 const fore=1-smooth(.11,.31-.075*run,u)+smooth(.83+.065*run,1,u);
 const flight=Math.sin(Math.PI*clamp((u-.47)/.53))**1.45;
 const rearLoad=smooth(.12,.25,u)*(1-smooth(.29,.48,u));
 return {fore:fore*b,flight:flight*b,run,
  body:b*(-.122*fore-.047*rearLoad+(.155+.12*run)*flight),
  pitch:b*(-.36+.534*fore+.13*flight),
  hips:b*(-.084+.123*fore-.061*rearLoad)};
}
export function softLanding(age, hopSettle, flight){
 const t=Math.max(0,age);
 const flick=Math.sin(32*t)*Math.exp(-14*t)*clamp(hopSettle);
 return {ear:-.094*flight+.18*flick,cheek:-.078*flight+.20*flick,
  tail:.16*flight-.133*flick,head:.029*flick};
}
