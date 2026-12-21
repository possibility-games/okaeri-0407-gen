export function touristEarCue(){
 let target=null,elapsed=0,ease=0;
 return {
  reset(){target=null;elapsed=ease=0;},
  step(s,dt,{visible=()=>true}={}){
   dt=Math.max(0,Math.min(.1,dt));let active=null,best=93;
   for(const v of s.campers??[]){
    if(v.active===false||v.state!=='aim')continue;
    const d=Math.hypot(v.x-s.x,v.y-s.y);
    if(d<best&&visible(v,s)){best=d;active=v;}
   }
   const onset=!!active&&active!==target;
   if(onset){elapsed=0;ease=.52;}target=active;if(active)elapsed+=dt;
   const charge=active?Math.max(0,Math.min(1,active.charge||0)):0;
   ease+=((active?1:0)-ease)*(1-Math.exp(-dt*15));
   const twitch=elapsed<.33?Math.sin(elapsed*25)*Math.exp(-elapsed*8):0;
   const urgent=charge>.66?Math.sin(elapsed*34)*(charge-.66)*.35:0;
   return {onset,danger:!!active,charge,target:active,ears:[
    {pitch:ease*(-.27-.23*twitch+urgent),yaw:ease*(.10+.12*twitch)},
    {pitch:ease*(-.34-.26*twitch-urgent),yaw:ease*(-.12-.10*twitch)}
   ]};
  }
 };
}
