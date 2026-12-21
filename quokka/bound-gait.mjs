const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function boundPose(phase,speed,blend=1){
 const u=(phase%1+1)%1,k=clamp(speed),support=1-smooth(.13,.31,u)+smooth(.89,1,u);
 const vault=Math.sin(Math.PI*clamp((u-.44)/.56))**1.38;
 const crouch=Math.cos(u*Math.PI*2);
 return {
  fore:support*blend,flight:vault*blend,
  body:blend*(.055-.199*support+.235*vault*(.66+.34*k)),
  pitch:blend*(-.43+.73*support+.09*vault),
  hips:blend*(-.13+.19*support+.03*crouch)
 };
}
