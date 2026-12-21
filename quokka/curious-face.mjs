const sat=x=>Math.max(0,Math.min(1,x));
const ramp=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t);};
const blip=(x,at,w)=>1-ramp(0,w,Math.abs(x-at));
export function curiosity(age,close,moving,alert){
 const soften=close*(1-ramp(.04,.26,moving))*(alert?0:1);
 const t=Math.max(0,age),p=t%6.8,direction=Math.floor(t/6.8)%2===0?-1:1;
 const cant=ramp(.19,.68,p)*(1-ramp(1.93,2.69,p));
 const wake=ramp(.12,.32,p)*(1-ramp(.38,.62,p));
 return {
  strength:soften,tilt:soften*direction*.184*cant,
  pitch:soften*(.043*cant-.10*wake),
  blink:1-.93*soften*Math.max(blip(p,1.46,.16),blip(p,5.15,.10)),
  ear:soften*.088*cant*direction
 };
}
