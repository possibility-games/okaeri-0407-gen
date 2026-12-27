// Keep the six-minute track compressed in memory, loaded only on entry.
export function nestMusic(ctx) {
 const track=document.createElement('audio'), gain=ctx.createGain();
 track.id='nest31';track.loop=true;track.hidden=true;document.body.append(track);
 gain.gain.value=0;ctx.createMediaElementSource(track).connect(gain).connect(ctx.destination);
 let pending, wanted=false, timer;
 async function load(){
  const parts=await Promise.all(Array.from({length:10},async (_,i)=>{
   const res=await fetch('./art/sfx/nest31-0'+i);
   if(!res.ok)throw Error('BGM '+res.status);
   const raw=atob(await res.text()), bytes=new Uint8Array(raw.length);
   for(let j=0;j<bytes.length;j++)bytes[j]=raw.charCodeAt(j);
   return bytes;
  }));
  track.src=URL.createObjectURL(new Blob(parts,{type:'audio/mpeg'}));
 }
 function play(){
  if(wanted&&track.src&&track.paused)track.play().catch(()=>{});
 }
 document.addEventListener('pointerdown',play,true);
 function set(on,instant=false){
  wanted=on;clearTimeout(timer);
  const now=ctx.currentTime, v=gain.gain;
  v.cancelScheduledValues(now);v.setValueAtTime(instant&&!on?0:v.value,now);
  v.linearRampToValueAtTime(on?.36:0,now+(on?.65:.38));
  if(!on){if(instant)track.pause();else timer=setTimeout(()=>track.pause(),410);return}
  if(track.src)play();
  else (pending??=load()).then(play).catch(e=>{pending=null;console.warn(e)});
 }
 return set;
}
