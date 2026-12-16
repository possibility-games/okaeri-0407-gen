const Lines=(()=>{
 const clips=document.documentElement.lang==='en'?[
 ["Huh. You’re next?","Forget the bell. Let’s go.","Got the guts?","Here, catch!","Still standing?","Feel that?","Ugh… Nice punch.","Can’t fight on empty.","That takes skill, too.","I’m not done yet!",["Sorry.",1.02,"I’ve got too much riding on this."],["Ha! You got me.",1.98,"If you get out, say hi to my girl."]],
 ["Oh, you beat Kotetsu.","You look like a terrible liar.","I can see it.","A little gift. Like it?","Oh, that face…","That’s the look I wanted.","Aren’t you rough?","A little early for my last meal.","Let me peek.","No… That can’t be right.",["Relax.",1.43,"You won’t feel a thing soon."],["Tell me something.",2.08,"Do you remember before you came here?"]],
 ["I’ve been waiting.",["Your coffin…",1.81,"I have your measurements."],"Allow me.","Time to say goodbye.","It’ll only hurt for a moment.","My condolences.","Impressive.",["Clinging to life…",1.98,"How very ugly."],"A moment to prepare, please.",["My…",1.01,"I’ll need a coffin of my own."],"Rest in peace.",["One word of advice.",2.03,"That man…",3.79,"Never believe a word he says."]],
 ["At last, we meet.","Let the final game begin.","Fate is fascinating.","I’ll give you a choice.","Oh, pardon me.","What a sound.","Oh…","Delicious.","Use the rules to your advantage.","Delightful.","A pity. Perhaps next time.",["Congratulations.",1.47,"Now I can finally go home."]]
 ]:[
 ['へえ……次はお前か。','ゴングはいらねえ、始めようぜ。','男は度胸だろ？','ほらよ、受け取りな！','まだ立てるよな！','こいつは効くだろ！','ぐっ……いいの持ってんじゃねえか。','腹が減ってちゃ戦えねえ。','これも実力のうちだぜ。','まだだ……まだ終わっちゃいねえ！',['悪いな。',1.02,'俺にも負けられねえ理由があんだ。'],['ははっ、完敗だ。',1.98,'上に戻れたら、娘によろしくな。']],
 ['あら、虎鉄を倒したのね。','あなた、嘘をつくのが苦手そう。','私には見えているの。','プレゼントよ。喜んで？','ふふっ……可愛い顔。','その顔が見たかった。','ずいぶんと乱暴なのね。','最後の晩餐には、まだ早いわ。','秘密を覗かせて。','おかしいわ……こんなはずじゃ。',['安心して。',1.43,'すぐに何も感じなくなるから。'],['ねえ、あなた。',2.08,'ここに来る前のこと、覚えてる？']],
 ['お待ちしておりました。',['棺の寸法は、',1.81,'既に測ってございます。'],'では、私から。','どうぞ、お別れの時間です。','痛みは一瞬でございます。','ご愁傷様です。','なるほど、お見事です。',['生への執着とは、',1.98,'醜いものですね。'],'少々、準備をさせていただきます。',['まさか……',1.01,'私の棺が必要になるとは。'],'どうか、安らかに。',['一つだけ忠告を。',2.03,'あの男の言葉を、',3.79,'決して信じてはなりません。']],
 ['ようやく、お会いできましたね。','それでは最後のゲームを始めましょう。','運命とは、実に面白い。','あなたに選択肢を差し上げましょう。','おや、失礼。','素晴らしい音だ。','おお……。','美味しい。','ルールは有効に使うものです。','実に愉快だ。','残念です。また次の機会に。',['おめでとうございます。',1.47,'これで私も、ようやく帰れる。']]
 ];
 const lengths=[[2.61, 2.708, 1.528, 1.848, 1.458, 1.368, 2.178, 1.958, 1.898, 2.408, 3.178, 4.578], [3.17, 3.268, 2.048, 2.718, 2.638, 2.248, 2.318, 3.038, 1.878, 3.128, 4.078, 5.248], [1.9, 4.1, 1.808, 2.76, 2.588, 1.838, 2.44, 3.98, 3.088, 3.948, 1.983, 6.155], [2.498, 2.348, 2.468, 2.198, 1.561, 1.487, 0.728, 0.714, 2.198, 1.418, 2.498, 3.818]];
 const el=id=>document.getElementById(id),caption=el('caption'),cache=new Map();
 let stage=0,who='',current=null,seq=0,last=-1,turns=0,lastTurn=-10;
 const file=(s,n)=>'voices/'+s+'-'+String(n).padStart(2,'0')+'.mp3';
 function prepare(s){for(let i=0;i<12;i++){
  const key=file(s,i);
  if(!cache.has(key))cache.set(key,readClip(key));
 }}
 function stop(){
  seq++;const old=current;current=null;caption.hidden=true;
  if(!old)return;
  if(old.source){const now=old.ctx.currentTime;old.gain.gain.setTargetAtTime(0,now,.008);old.source.stop(now+.045)}
  Cinema.duck(false);
 }
 function draw(){
  if(!current)return;
  caption.hidden=!el('captions').checked;
  el('quote').textContent=current.text;
 }
 el('captions').onchange=draw;
 async function say(i,priority=1){
  if(current&&priority<=current.priority)return;
  if(current&&priority===2&&current.i<=3)return;
  if(priority<3&&i===last&&turns-lastTurn<3)return;
  stop();const id=seq,s=stage;
  const job=current={priority,text:'',i};last=i;lastTurn=turns;
  const ctx=Cinema.context();
  if(ctx&&el('sound').checked&&Number(el('voiceVol').value)){
   try{
    const data=await cache.get(file(s,i));
    if(id!==seq)return;
    if(data){
     const buf=await new Promise((ok,no)=>ctx.decodeAudioData(data.slice(0),ok,no));
     if(id!==seq)return;
     if(el('sound').checked){
      job.ctx=ctx;job.source=ctx.createBufferSource();job.source.buffer=buf;
      job.gain=ctx.createGain();job.gain.gain.value=0;job.source.connect(job.gain);job.gain.connect(ctx.destination);
      job.gain.gain.setTargetAtTime(Number(el('voiceVol').value)/100,ctx.currentTime,.003);
      Cinema.duck(true);job.source.start();
     }
    }
   }catch(e){console.warn('Voice unavailable',s,i)}
  }
  if(id!==seq)return;
  const line=clips[s][i],parts=Array.isArray(line)?line:[line];
  const clock=job.source?()=>ctx.currentTime:()=>performance.now()/1000;
  const began=clock(),length=job.source?.buffer.duration||lengths[s][i];
  el('speaker').textContent=who;
  let part=-1;
  function tick(){
   if(id!==seq)return;
   const t=clock()-began;
   if(t>=Math.max(1.15,length+.1)){
    stop();if(i===0&&turns===0)say(1);return;
   }
   let k=0;while(k+1<parts.length&&t>=parts[k+1])k+=2;
   if(part!==k){part=k;job.text=parts[k];draw()}
   requestAnimationFrame(tick);
  }
  tick();
 }
 function volume(){
  if(!current?.gain)return;
  const value=el('sound').checked?Number(el('voiceVol').value)/100:0;
  current.gain.gain.setTargetAtTime(value,current.ctx.currentTime,.018);
  Cinema.duck(value>0);
 }
 el('voiceVol').oninput=volume;el('sound').addEventListener('change',volume);
 return {stop,
  reset(s,name,lobby){stop();stage=s;who=name;turns=0;last=-1;lastTurn=-10;prepare(s);
   el('seat').hidden=!lobby;el('choices').hidden=lobby;
   if(!lobby)say(0);
  },
  item(){say(8)},
  open(turn,p,used){turns++;if(turn===1&&!used)say(p===1?2:3)},
  result(r,winner,hp,was){
   if(winner!==null){say(winner===0?11:10,5);return}
   if(r.target===1&&r.delta<0&&hp<=2&&was>2){say(9,3);return}
   if(r.card===0&&r.p===1)say(7,2);
   else if(r.delta<0)say(r.target===1?6:r.delta<=-2?5:4,2);
  }
 };
})();
