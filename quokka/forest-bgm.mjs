export function forestBgm(context,element){
 let output;try{
  output=context.createGain();output.gain.value=.36;
  context.createMediaElementSource(element).connect(output);
  output.connect(context.destination);
 }catch{output=null;}
 const setLevel=(v)=>{
  if(output){const now=context.currentTime;output.gain.cancelScheduledValues(now);output.gain.setTargetAtTime(v,now,.09);}
  else element.volume=v;
 };
 let active=false,lastLevel=-1;
 return {
  play(){
   active=true;
   if(!element.paused)return;
   element.play().catch(()=>{});
  },
  pause(){active=false;element.pause();},
  level(wading,warning){
   const v=warning?.23:wading?.25:.36;
   if(v!==lastLevel){lastLevel=v;setLevel(v);}
  },
  get running(){return active&&!element.paused;},
 };
}
