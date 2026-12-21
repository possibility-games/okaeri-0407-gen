const STEPS=[[0,.32],[.36,.33],[.73,.24],[1.01,.33],[1.38,.36],[1.78,.32]];
const LANDINGS=[[2.14,.58],[2.76,.55],[3.35,.58]];

export function inletAudio(){
 let buffer=null,loading=null,previous=[-1,-1],last=-Infinity,played=0;
 return {
  load(context){
   if(buffer||loading)return loading;
   loading=fetch(new URL('./art/sfx/inlet-water.wav',import.meta.url))
    .then(r=>{if(!r.ok)throw new Error('water audio '+r.status);return r.arrayBuffer();})
    .then(b=>context.decodeAudioData(b))
    .then(b=>{buffer=b;}).catch(()=>{}).finally(()=>{loading=null;});
   return loading;
  },
  play(audio,landing=false){
   if(!buffer||audio.state!=='running')return false;
   const t=audio.currentTime;if(!landing&&t-last<.10)return false;
   last=t;
   const type=Number(landing),list=landing?LANDINGS:STEPS;
   let i=Math.floor(Math.random()*(list.length-(previous[type]>=0?1:0)));
   if(previous[type]>=0&&i>=previous[type])i++;
   previous[type]=i;
   const [offset,duration]=list[i];
   const source=audio.createBufferSource(),gain=audio.createGain();
   source.buffer=buffer;source.playbackRate.value=(landing?.99:1.08)+(Math.random()-.5)*.12;
   gain.gain.value=(landing?.60:.48)+Math.random()*.035;
   source.connect(gain);gain.connect(audio.destination);
   source.onended=()=>{source.disconnect();gain.disconnect();};
   source.start(t,offset,duration);played++;return true;
  },
  count(){return played;},ready(){return !!buffer;},
 };
}
