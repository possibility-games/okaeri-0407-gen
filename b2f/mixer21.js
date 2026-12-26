const clipOffsets={"fx/baku.mp3": ["fx", 0, 54188], "fx/blade.mp3": ["fx", 54188, 97432], "fx/blast.mp3": ["fx", 97432, 147012], "fx/button.mp3": ["fx", 147012, 196592], "fx/case.mp3": ["fx", 196592, 236380], "fx/coin.mp3": ["fx", 236380, 285960], "fx/end.mp3": ["fx", 285960, 335540], "fx/heal.mp3": ["fx", 335540, 385120], "fx/meal.mp3": ["fx", 385120, 420300], "fx/mirror.mp3": ["fx", 420300, 469880], "fx/report.mp3": ["fx", 469880, 519460], "fx/slide.mp3": ["fx", 519460, 569040], "fx/strike.mp3": ["fx", 569040, 618620], "fx/lounge.mp3": ["amb", 0, 513260], "voices/0-00.mp3": ["0", 0, 37346], "voices/0-01.mp3": ["0", 37346, 76155], "voices/0-02.mp3": ["0", 76155, 98507], "voices/0-03.mp3": ["0", 98507, 125247], "voices/0-04.mp3": ["0", 125247, 146501], "voices/0-05.mp3": ["0", 146501, 166658], "voices/0-06.mp3": ["0", 166658, 198152], "voices/0-07.mp3": ["0", 198152, 226355], "voices/0-08.mp3": ["0", 226355, 253827], "voices/0-09.mp3": ["0", 253827, 288613], "voices/0-10.mp3": ["0", 288613, 334005], "voices/0-11.mp3": ["0", 334005, 399145], "voices/1-00.mp3": ["1", 0, 45392], "voices/1-01.mp3": ["1", 45392, 92246], "voices/1-02.mp3": ["1", 92246, 121912], "voices/1-03.mp3": ["1", 121912, 161086], "voices/1-04.mp3": ["1", 161086, 198798], "voices/1-05.mp3": ["1", 198798, 231390], "voices/1-06.mp3": ["1", 231390, 264713], "voices/1-07.mp3": ["1", 264713, 308276], "voices/1-08.mp3": ["1", 308276, 335382], "voices/1-09.mp3": ["1", 335382, 380042], "voices/1-10.mp3": ["1", 380042, 438234], "voices/1-11.mp3": ["1", 438234, 512517], "voices/2-00.mp3": ["2", 0, 27472], "voices/2-01.mp3": ["2", 27472, 85664], "voices/2-02.mp3": ["2", 85664, 112038], "voices/2-03.mp3": ["2", 112038, 151578], "voices/2-04.mp3": ["2", 151578, 188924], "voices/2-05.mp3": ["2", 188924, 215664], "voices/2-06.mp3": ["2", 215664, 250816], "voices/2-07.mp3": ["2", 250816, 307545], "voices/2-08.mp3": ["2", 307545, 351839], "voices/2-09.mp3": ["2", 351839, 408202], "voices/2-10.mp3": ["2", 408202, 436771], "voices/2-11.mp3": ["2", 436771, 523854], "voices/3-00.mp3": ["3", 0, 35883], "voices/3-01.mp3": ["3", 35883, 69572], "voices/3-02.mp3": ["3", 69572, 105089], "voices/3-03.mp3": ["3", 105089, 136949], "voices/3-04.mp3": ["3", 136949, 159666], "voices/3-05.mp3": ["3", 159666, 181286], "voices/3-06.mp3": ["3", 181286, 192300], "voices/3-07.mp3": ["3", 192300, 203314], "voices/3-08.mp3": ["3", 203314, 235174], "voices/3-09.mp3": ["3", 235174, 256063], "voices/3-10.mp3": ["3", 256063, 291946], "voices/3-11.mp3": ["3", 291946, 346480]};
Object.assign(clipOffsets,{"fx/reaper.mp3":["relic29",0,28124],"fx/seraph.mp3":["relic29",28124,56248],"fx/viper.mp3":["relic29",56248,77892],"fx/abyss.mp3":["relic29",77892,101264],"fx/swarm.mp3":["relic29",101264,123340],"fx/shackle.mp3":["relic29",123340,146280],"fx/pulse.mp3":["relic29",146280,170516],"fx/cerberus.mp3":["relic29",170516,197344],"fx/oracle.mp3":["relic29",197344,223740],"fx/porcelain.mp3":["relic29",223740,250136]});
Object.assign(clipOffsets,{"fx/wave00.mp3": ["waves31", 0, 17324], "fx/wave01.mp3": ["waves31", 17324, 45016], "fx/wave10.mp3": ["waves31", 45016, 62340], "fx/wave11.mp3": ["waves31", 62340, 90032], "fx/wave20.mp3": ["waves31", 90032, 107356], "fx/wave21.mp3": ["waves31", 107356, 135048], "fx/wave30.mp3": ["waves31", 135048, 152372], "fx/wave31.mp3": ["waves31", 152372, 180064], "fx/wave40.mp3": ["waves31", 180064, 197388], "fx/wave41.mp3": ["waves31", 197388, 225080]});
Object.assign(clipOffsets,{"fx/heartbeat21.mp3": ["skill21", 0, 32644], "fx/bell21.mp3": ["skill21", 32644, 81171]});
const soundBanks=new Map();
async function readClip(path){
 const [bank,a,b]=clipOffsets[path];
 if(!soundBanks.has(bank))soundBanks.set(bank,fetch(bank+'.bin').then(r=>{if(!r.ok)throw Error(bank);return r.arrayBuffer()}).catch(()=>null));
 const bytes=await soundBanks.get(bank);
 return bytes?bytes.slice(a,b):null;
}
const Cinema=(()=>{
 const names='heartbeat21 bell21 case meal wave00 wave01 wave10 wave11 wave20 wave21 wave30 wave31 wave40 wave41 blade baku strike button slide mirror coin heal end lounge reaper seraph viper abyss swarm shackle pulse cerberus oracle porcelain'.split(' ');
 const byId=id=>document.getElementById(id), loaded={}, pending={}, active=new Set();
 const song=byId("bgm");
 let charging=false,outside=false,speaking=false,music,ctx,master,bed,ambience,serial=0;
 const bytes=Object.fromEntries(names.map(n=>[n,readClip('fx/'+n+'.mp3')]));
 function mix(){
  const db=Number(byId('bgmVol').value);
  byId('bgmLevel').textContent=db<=-45?'OFF':db+' dB';
  if(!ctx)return;
  const gain=byId('sound').checked&&db>-45?10**(db/20):0;
  music.gain.setTargetAtTime(gain*(charging ? .065 : outside ? .13:speaking ? .29:1),ctx.currentTime,speaking ? .045:.18);
  master.gain.setTargetAtTime(byId('sound').checked?Number(byId('fxVol').value)/100*(speaking ? .52:1):0,ctx.currentTime,.018);
  bed.gain.setTargetAtTime(!outside&&!charging&&byId('sound').checked?Number(byId('ambVol').value)/100*(speaking ? .42:1):0,ctx.currentTime,.08);
 }
 function decode(n){
  return pending[n]??=bytes[n].then(data=>data?new Promise((ok,no)=>ctx.decodeAudioData(data,ok,no)):null).then(b=>loaded[n]=b).catch(()=>null)
 }
 function unlock(){
  const movie=byId('movie');
  if(!movie.hidden&&movie.paused&&!document.hidden)movie.play().catch(()=>{});
  if(!byId('sound').checked)return;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=4;comp.attack.value=.003;
    master=ctx.createGain();bed=ctx.createGain();master.connect(comp);bed.connect(comp);comp.connect(ctx.destination);
    music=ctx.createGain();music.gain.value=0;
    ctx.createMediaElementSource(song).connect(music);music.connect(ctx.destination);mix();
    names.forEach(decode);
    decode('lounge').then(buf=>{
     if(!buf)return;
     ambience=ctx.createBufferSource();ambience.buffer=buf;ambience.loop=true;ambience.connect(bed);ambience.start();
    });
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(song.paused&&!document.hidden)song.play().catch(()=>{});
  }catch{}
 }
 async function play(n,vol=1,wait=0,pan=0){
  if(!byId('sound').checked)return;
  unlock();if(!ctx)return;
  const token=serial,when=ctx.currentTime+wait,b=loaded[n]||await decode(n);
  if(!b||token!==serial||!byId('sound').checked||ctx.currentTime-when>.65)return;
  const voice=ctx.createBufferSource(),gain=ctx.createGain();
  voice.buffer=b;gain.gain.value=vol;voice.playbackRate.value=n.startsWith("wave")?1:.975+Math.random()*.05;
  voice.connect(gain);
  if(ctx.createStereoPanner){const pos=ctx.createStereoPanner();pos.pan.value=pan;gain.connect(pos);pos.connect(master)}else gain.connect(master);
  active.add(voice);voice.onended=()=>active.delete(voice);voice.start(Math.max(ctx.currentTime,when));
 }
 function stop(){serial++;active.forEach(v=>v.stop());active.clear()}
 byId('sound').onchange=()=>{unlock();mix();if(byId('sound').checked)play('button');else {song.pause();stop()}};
 for(const id of ['fxVol','ambVol','bgmVol'])byId(id).oninput=()=>{unlock();mix()};
 byId('fxVol').onchange=()=>play('button');
 document.addEventListener('pointerdown',unlock,{passive:true});
 document.addEventListener('click',e=>{unlock();if(e.target.closest('button')&&!e.target.closest('#choices,#items,[data-fx]'))play('button',.69)},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){song.pause();byId('movie').pause();ctx?.suspend().catch(()=>{})}else if(ctx)unlock()});
 return {play,unlock,stop,charge(on){charging=on;mix()},ending(on){outside=on;mix()},context:()=>ctx,duck(on){speaking=on;mix()}}
})();
