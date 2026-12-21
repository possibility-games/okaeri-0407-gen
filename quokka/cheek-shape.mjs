const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function cheekShape(x,y,z){
 // Round crown, narrower temples, broad cheek pads, small chin.
 // Fade towards the nose so the eyes and mouth remain seated in the surface.
 const face=smooth(-.20,.04,z)*(1-smooth(.17,.315,z));
 const pad=Math.exp(-(((y+.078)/.086)**2));
 const temple=Math.exp(-(((y-.096)/.061)**2));
 const brow=Math.exp(-(((y-.197)/.061)**2));
 const chin=smooth(.112,.186,-y);
 return [
  x*(1+face*(.175*pad-.118*temple+.127*brow-.139*chin)),
  y+face*(.032*brow-.023*chin),
  z+face*(.015*pad-.007*temple)*smooth(.045,.20,Math.abs(x))
 ];
}
