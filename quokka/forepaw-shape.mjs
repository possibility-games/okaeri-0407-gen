// Hand-local geometry: +Z along the fingers, +Y over the fur, mirrored on X.
export function digits(side){
 return [
  [-.038,.006,.039,-.32],[-.026,.026,.062,-.12],[-.005,.036,.073,0],
  [.017,.032,.068,.13],[.037,.021,.052,.26],
 ].map(([x,z,length,fan],i)=>({x:side*x,z,length,fan:side*fan,width:i===0||i===4?.010:.0115}));
}
export function toePose(i,support,air,speed,dt,old){
 const spread=(support?1:.52),target=air?.34:support?-.025:.18+.08*speed;
 return {spread,curl:old+(target+(support?0:i*.011)-old)*(1-Math.exp(-dt*20))};
}
