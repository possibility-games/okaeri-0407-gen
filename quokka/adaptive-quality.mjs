// Adjust only render resolution, never simulation or scenery density.
export function adaptiveQuality(){
 let level=0,slow=0,fast=0;
 return {reset(){level=slow=fast=0;},sample(dt){
  if(!Number.isFinite(dt)||dt<=0||dt>.25){slow=fast=0;return false;}
  if(dt>.043){slow+=dt;fast=0;}else if(dt<.026){fast+=dt;slow=Math.max(0,slow-dt);}else{slow=Math.max(0,slow-dt);fast=0;}
  if(slow>=2&&level<2){level++;slow=fast=0;return true;}
  if(fast>=12&&level>0){level--;slow=fast=0;return true;}
  return false;
 },ratio(base){return base*[1,.85,.70][level];},get level(){return level;}};
}
