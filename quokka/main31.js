import {deliveryPB,formatPB} from './shop30.mjs';
import {housing} from './home27.js';
import {photoStudio} from './photo26.js';
import {immersion} from './immersion26.js';
import {season} from './season25.js';
import {livingIsland} from './island25.js';
import {field24} from "./field24.js";
import {woodland23} from './woodland23.js';
import {adaptiveQuality} from './adaptive-quality.mjs';
import {setupSkyWeather} from './sky-weather.js';
import {outskirtsArt} from './outskirts-art.js';
import {trailCamera,foliageOpacity,quietEncounter} from './quiet-inlet.mjs';
import {walkPart,usesWalkClock,addWalkTime} from './walk-clock.mjs';
import {earnedPhoto,loadPhoto,storePhoto} from './feast-photo.mjs';
import {curiosity} from './curious-face.mjs';
import {nearestFood,guidedFood} from './food-guide.mjs';
import {bearing,blendAngle} from './home-bearing.mjs';
import {T,S,X,Z,Y,setup,food,shade,cone} from './world.js';
import {visitor} from './visitors.js';
import {animal} from './animal.js';
import {softLanding} from './quokka-stride.mjs';
import {pawRig} from './paws.js';
import {touristEarCue} from './tourist-ear-cue.mjs';
import {mealPose} from './meal-motion.mjs';
import {nestMusic} from './nest31.mjs';
import {forestBgm} from './forest-bgm.mjs';
import {inletAudio} from './inlet-audio.mjs';
import {waterSteps} from './water-steps.js';
import {begin,stepLodge,target as lodgeTarget,hint as lodgeHint,lodge,ledges,nearLodge,windowView,visitorBlock,cameraClip} from './lookout-path.mjs';
import {lookoutArt} from './lookout-art.js';
import {rankBoard} from './rank-board.mjs';
import {possum} from './night-animal.js';
import {LiteRenderer} from './lite.js';
const $=id=>document.getElementById(id), Q=window.QuokkaStealth, canvas=$('view');
const extension=window.QuokkaOutskirts;
const rankings=rankBoard($);let rankReturn='menu';
const params=new URLSearchParams(location.search), quietStroll=params.get('stroll')!=='before', expanding=params.get('outskirts')!=='before', weighted=!params.has('compare'), spring=weighted&&params.get('body')!=='before', wildlife=params.get('wildlife')!=='before', characterPolish=wildlife&&params.get('characters')!=='before';
$('game').dataset.motionVersion=weighted?'new':'original';
$('motion-label').textContent=spring?'新モデルを読み込み中…':weighted?'比較中 · 前の足運び':'比較中 · 初期の顔と足運び';
$('game').dataset.bodyMotion=spring?'spring':'previous';
let renderer, fallback=params.has('lite');
try{if(fallback)throw Error('Lite');renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});}
catch{fallback=true;renderer=new LiteRenderer(canvas);$('quality').textContent='簡易3D';$('quality').disabled=true;}
if(!fallback){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;}
$('game').dataset.renderer=fallback?'canvas-3d':'webgl2';
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
const scene=new T.Scene(), world=setup(scene,Q,fallback,params.get('trail')!=='before',quietStroll), player=animal(scene,fallback,weighted), shadow=shade(scene,1.65), camera=new T.PerspectiveCamera(49,1,.08,160), photoCamera=new T.PerspectiveCamera(32,210/135,.08,60);
const weather=setupSkyWeather(scene,fallback), outskirts=outskirtsArt(scene,fallback,extension);
const field=field24(scene,world,Q,extension,outskirts,fallback,$("game").dataset,player);
const sky25=season(scene,world,fallback,Q);
const island=livingIsland(scene,world,outskirts,extension,Q,fallback,$('game').dataset);
scene.userData.trail=world.trailLayers>0;$('game').dataset.trailDetails=world.trailLayers;
Q.setFixtureBlock((x,y)=>visitorBlock(X(x),Z(y)));
const nightPos=Array.from({length:3},(_,i)=>possum(scene,i,fallback,wildlife,characterPolish));
const critters=()=>s.day?[s.critter,...s.roaming]:[];
let duskBlend=0,nightBlend=0,toneKey="",walkSeconds=0;
const cabin=lookoutArt(scene,fallback,quietStroll), berry=food(scene,'red'),marker=new T.Vector3();
berry.o.visible=false;berry.ring.visible=false;
const ambientAnimal=quietStroll?possum(scene,0,fallback,wildlife,characterPolish):null, encounter=quietEncounter();
let strollEase=0;
let queuedSniff=false,lastLodgeView='',lodgeInputYaw=0,lodgeSteering=false;
const inlet=inletAudio(),earCue=touristEarCue();
let bgm=null,nest,startingHome=false;
let mealAge=99,rollOK=false,rollView=0,justAimed=false;
const splashes=waterSteps(T,scene,Q);
const feastCamera=new T.PerspectiveCamera(34,420/270,.08,60);
const feastPlatter=['leaf','sprout','red'].map(k=>food(scene,k));feastPlatter.forEach(m=>m.o.visible=false);
let photoStorage=null;try{photoStorage=window.localStorage;}catch{}
let savedFeast=loadPhoto(photoStorage),freshFeast=null,feastPending=false,albumReturn='menu';
const rig=pawRig(player,weighted,spring),furClose=[];player.root.traverse(o=>{if(o.userData.furDetail)furClose.push(o);});
let rigTravel=0;
const color=['#b66144','#6e6487','#5c8297'];
const tourists=color.map((c,i)=>({model:visitor(scene,c,i,fallback,wildlife,characterPolish,characterPolish&&params.get('visitor')!=='before',characterPolish&&params.get('visitor')!=='before'&&params.get('outfit')!=='before'),shadow:shade(scene,.95),cone:cone(scene),last:null,pace:0,aim:0}));
const kinds=['leaf','sprout','red','dew','tide','moon'];
const meals=Object.fromEntries(kinds.map(k=>[k,food(scene,k)]));
const carries=kinds.map(k=>food(scene,k));
const v=new T.Vector3(),look=new T.Vector3(),want=new T.Vector3(),dbg=new T.Vector3();
const pos=new T.Vector2(),velocity=new T.Vector2(),keys=new Set();
const coarse=matchMedia('(pointer:coarse)'), small=matchMedia('(max-width:650px)'), useTouch=()=>coarse.matches||new URLSearchParams(location.search).has('touch');
let rainGain25,surf26,pan26;
let s=Q.make(), mode='menu', hard=false,playKind=false, yaw=0, targetYaw=0, pitch=.38,targetPitch=.38, dist=4.28, hopY=0,hopV=0, gait=0, face=Math.PI, time=0, flash=0,picture=false,waitingShot=false,notice='',until=0,deadTime=0,last=0,boot=false,muted=false,audio=null,noise=null,windGain=null,footAt=0,economy=useTouch(),manualQuality=false,quietToggle=false,sprintToggle=false,restQueued=false,lastPhase=0,dayBlend=0,leanZ=0,leanX=0,uiAt=0,pitchMask='',birdAt=2.6;
let inspectAge=0;
let inspect=false,inspectYaw=0,inspectEase=0,lookUp=false,upEase=0,pawLook=false,pawEase=0,pawYaw=0;
let joystick=null,drag=null,jx=0,jy=0,queuedJump=false,totalFrames=0,slow=0,lastPaint=0;
const homeArrow=$('home-arrow'),homeDistance=$('home-distance'),homePointer=$('home-pointer'),camForward=new T.Vector3();
let arrowAngle=0,arrowWas=false,lastDistance=-1;
function drawHomeArrow(dt){
 const deltaX=(Q.home.x-s.x)*S,deltaZ=(Q.home.y-s.y)*S,distance=Math.hypot(deltaX,deltaZ);
 const active=mode==='play'&&!!s.carry&&distance>Q.home.r*S;
 homeArrow.hidden=!active;
 if(!active){arrowWas=false;return;}
 camera.getWorldDirection(camForward);
 const aim=bearing(deltaX,deltaZ,camForward.x,camForward.z);
 arrowAngle=arrowWas?blendAngle(arrowAngle,aim,1-Math.exp(-dt*19)):aim;arrowWas=true;
 homePointer.style.transform='rotate('+arrowAngle.toFixed(3)+'rad)';
 const shown=Math.ceil(distance);
 if(shown!==lastDistance){lastDistance=shown;homeDistance.textContent='巣まで約'+shown+'m';}
}
const foodArrow=$('food-arrow'),foodDistance=$('food-distance'),foodPointer=$('food-pointer'),foodPin=$('food-pin'),foodPoint=new T.Vector3(),fromCamera=new T.Vector3();
let targetFood=null,foodAngle=0,foodText='',foodGoal='near';
const tierColor=p=>p===3?'#a7edd8':p===2?'#ffbc83':'#dcf69e';
function drawFoodGuide(dt){
 const next=mode==='play'?nearestFood(s,Q.available,targetFood,foodGoal):null,changed=targetFood!==next;
 targetFood=next;foodArrow.hidden=!next;foodPin.hidden=true;
 if(!next)return;
 const dx=(next.x-s.x)*S,dz=(next.y-s.y)*S,n=Math.hypot(dx,dz);
 camera.getWorldDirection(camForward);
 const direction=bearing(dx,dz,camForward.x,camForward.z);
 foodAngle=changed?direction:blendAngle(foodAngle,direction,1-Math.exp(-dt*21));
 foodPointer.style.transform='rotate('+foodAngle.toFixed(3)+'rad)';
 const tier=s.rankedDay?next.value||1:1;
 foodPointer.querySelector('path').setAttribute('fill',tierColor(tier));
 foodPin.querySelector('span').textContent=s.rankedDay?'+'+tier+'点':'ごはん';
 const text=(next.name??({leaf:'木の葉',sprout:'若芽',red:'赤い実'}[next.kind]||'ごはん'))+(s.rankedDay?' ＋'+tier+'点':'')+' ／ 約'+Math.ceil(n)+'m';
 if(text!==foodText){foodText=text;foodDistance.textContent=text;}
 const x=X(next.x),z=Z(next.y);foodPoint.set(x,Y(x,z)+1.20,z);
 if(fromCamera.subVectors(foodPoint,camera.position).dot(camForward)<=0)return;
 foodPoint.project(camera);
 if(Math.abs(foodPoint.x)>.88||foodPoint.y>.40||foodPoint.y<-.60)return;
 foodPin.style.left=(50+foodPoint.x*50).toFixed(1)+'%';
 foodPin.style.top=(50-foodPoint.y*50).toFixed(1)+'%';
 foodPin.hidden=false;
}
const minimap=document.createElement('canvas');minimap.width=150;minimap.height=104;minimap.id='mini';minimap.setAttribute('aria-label','地図：金色の家が巣、茶色の屋根が休憩所、白い矢印が現在地、緑のひし形がごはん');minimap.hidden=true;$('game').appendChild(minimap);const mapc=minimap.getContext('2d');
const exploring=s=>expanding&&usesWalkClock(s);
const mapBounds=()=>exploring(s)?extension.bounds:Q.bounds;
const mapPos=(x,y)=>{const b=mapBounds();return [33+(x-b.left)*83/(b.right-b.left),10+(y-b.top)*83/(b.bottom-b.top)];};
function mapDraw(){
 mapc.clearRect(0,0,150,104);mapc.fillStyle='#283e30d9';mapc.fillRect(30,7,89,89);
 mapc.fillStyle='#8b9c70';mapc.fillRect(33,10,83,83);mapc.strokeStyle='#eed6a28c';mapc.lineWidth=1.3;mapc.strokeRect(33,10,83,83);
 const waterStart=mapPos(577,445),waterEnd=mapPos(Q.bounds.right,683);
 mapc.fillStyle='#548f88';mapc.beginPath();mapc.moveTo(waterEnd[0],waterEnd[1]-9);mapc.quadraticCurveTo(waterStart[0]+1,waterStart[1]-2,waterStart[0],waterStart[1]);mapc.quadraticCurveTo(waterStart[0]+7,waterStart[1]+12,waterEnd[0],waterEnd[1]+1);mapc.fill();
 if(exploring(s)){
  const west=Array.from({length:23},(_,i)=>extension.outer.top+i*(extension.outer.bottom-extension.outer.top)/22);
  mapc.fillStyle='#528987';mapc.beginPath();mapc.moveTo(33,10);
  for(const z of west){const [a,b]=mapPos(extension.u(extension.shore(z)+1.1),extension.v(z));mapc.lineTo(a,b);}
  mapc.lineTo(33,93);mapc.closePath();mapc.fill();
  mapc.strokeStyle='#d9c091';mapc.lineWidth=1.1;
  for(const route of [extension.coast,extension.city]){mapc.beginPath();route.forEach(([x,z],i)=>{const m=mapPos(extension.u(x),extension.v(z));i?mapc.lineTo(...m):mapc.moveTo(...m);});mapc.stroke();}
  for(const p of extension.points){const [x,y]=mapPos(extension.u(p.x),extension.v(p.z));mapc.fillStyle=p.key==='city'?'#4f5d64':'#e4d198';mapc.fillRect(x-3,y-3,6,6);}
 }
 if(s.walk)for(const p of Q.places.slice(0,3)){
  const [x,y]=mapPos(p.x,p.y);mapc.fillStyle='#f5e1aa';mapc.strokeStyle='#405340';mapc.beginPath();mapc.moveTo(x,y-3.2);mapc.lineTo(x+4,y+2.9);mapc.lineTo(x-4,y+2.9);mapc.closePath();mapc.fill();mapc.stroke();
 }
 const [lx,lz]=mapPos(lodge.x/S+358,lodge.z/S+300);
 mapc.fillStyle='#463c38';mapc.beginPath();mapc.arc(lx,lz,5.6,0,6.283);mapc.fill();
 mapc.strokeStyle='#f3be99';mapc.lineWidth=1.2;mapc.beginPath();mapc.moveTo(lx-3.4,lz);mapc.lineTo(lx,lz-3);mapc.lineTo(lx+3.4,lz);mapc.stroke();mapc.strokeRect(lx-2.25,lz,4.5,2.65);
 const [hx,hy]=mapPos(Q.home.x,Q.home.y),[a,b]=mapPos(s.x,s.y),distance=Q.meters(s,Q.home);
 if(s.carry&&distance>Q.home.r){
  mapc.strokeStyle='#322e20dc';mapc.lineWidth=3.4;mapc.beginPath();mapc.moveTo(a,b);mapc.lineTo(hx,hy);mapc.stroke();
  mapc.setLineDash([3,2.4]);mapc.strokeStyle='#fff0a9';mapc.lineWidth=1.6;mapc.stroke();mapc.setLineDash([]);
 }
 s.foods.forEach(f=>{
  if(!Q.available(s,f)||f===s.carry||f.secret&&!s.secretFound)return;
  const [x,y]=mapPos(f.x,f.y),isTarget=f===targetFood;
  if(f.moon){mapc.fillStyle='#a7edd8';mapc.beginPath();mapc.arc(x,y,3.6,0,6.29);mapc.fill();return;}
  if(!guidedFood(s,f,Q.available)){mapc.fillStyle='#eac894';mapc.beginPath();mapc.arc(x,y,2.6,0,6.29);mapc.fill();return;}
  if(isTarget){mapc.strokeStyle='#ecffbc';mapc.lineWidth=1.1;mapc.beginPath();mapc.arc(x,y,5.35+(1+Math.sin(s.t*5))*.6,0,6.29);mapc.stroke();}
  const r=isTarget?4.4:3.5;mapc.beginPath();mapc.moveTo(x,y-r);mapc.lineTo(x+r,y);mapc.lineTo(x,y+r);mapc.lineTo(x-r,y);mapc.closePath();mapc.fillStyle=s.rankedDay?tierColor(f.value):'#dcf69e';mapc.fill();mapc.strokeStyle='#263c2a';mapc.lineWidth=1.2;mapc.stroke();
 });
 s.campers.forEach(w=>{if(s.day&&!w.active)return;const [x,y]=mapPos(w.x,w.y);mapc.beginPath();mapc.arc(x,y,2.3,0,6.29);mapc.fillStyle='#96422c';mapc.fill();});
 for(const o of critters()){
  if(o.state==='sleep'||Q.meters(s,o)>135)continue;
  const [x,y]=mapPos(o.x,o.y),pulse=(o.rustleUntil??0)>s.t;
  if(pulse){mapc.beginPath();mapc.arc(x,y,5+(o.rustleUntil-s.t)*3.0,0,6.29);mapc.strokeStyle='#ffd9a2';mapc.lineWidth=1.1;mapc.stroke();}
  mapc.beginPath();mapc.moveTo(x,y-3.8);mapc.lineTo(x+3.5,y+2.9);mapc.lineTo(x-3.5,y+2.9);
  mapc.closePath();mapc.fillStyle='#ffbc79';mapc.fill();mapc.strokeStyle='#4b2922';mapc.lineWidth=.9;mapc.stroke();
 }
 mapc.save();mapc.translate(a,b);mapc.rotate(-yaw);mapc.beginPath();mapc.moveTo(0,-6);mapc.lineTo(4.3,4);mapc.lineTo(0,2.2);mapc.lineTo(-4.3,4);mapc.closePath();mapc.fillStyle='#fff8de';mapc.strokeStyle='#253829';mapc.fill();mapc.stroke();mapc.restore();
 const pulse=s.carry?(Math.sin(s.t*7)+1)*.5:0;
 mapc.beginPath();mapc.arc(hx,hy,10+pulse*2.4,0,6.284);
 mapc.fillStyle='#242b23dd';mapc.fill();
 mapc.strokeStyle='#ffe9a0';mapc.lineWidth=1.8+pulse*.39;mapc.stroke();
 mapc.fillStyle='#ffe186';mapc.beginPath();mapc.moveTo(hx-6.1,hy-.8);mapc.lineTo(hx,hy-6.4);mapc.lineTo(hx+6.1,hy-.8);mapc.lineTo(hx+4.9,hy-.8);mapc.lineTo(hx+4.9,hy+5.1);mapc.lineTo(hx-4.9,hy+5.1);mapc.lineTo(hx-4.9,hy-.8);mapc.closePath();mapc.fill();
 mapc.fillStyle='#56472a';mapc.fillRect(hx-1.65,hy+1,3.3,4.1);
 mapc.strokeStyle='#ffe7a2';mapc.lineWidth=1.35;mapc.beginPath();mapc.moveTo(hx-7,hy+7);mapc.lineTo(hx-12,hy+13);mapc.stroke();
 mapc.beginPath();mapc.roundRect(hx-22,hy+10,17,17,4);mapc.fillStyle='#283027';mapc.fill();mapc.stroke();
 mapc.fillStyle='#fff0bc';mapc.font='bold 13px system-ui';mapc.textAlign='center';mapc.textBaseline='middle';mapc.fillText('巣',hx-13.5,hy+19.1);
}
const adaptive=adaptiveQuality();
function resize(){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
 renderer.setPixelRatio(adaptive.ratio(Math.min(window.devicePixelRatio||1,economy?1:1.55)));
 $('game').dataset.renderScale=String(adaptive.level);
 if(!fallback){renderer.shadowMap.enabled=!economy;world.sun.castShadow=!economy;}renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.fov=camera.aspect<.86?57:49;camera.updateProjectionMatrix();
 // Resizing clears the drawing buffer, even while the simulation is paused.
 if(mode==='paused'){if(studio.active)studio.draw();else renderer.render(scene,camera);}
}
new ResizeObserver(resize).observe(canvas);resize();
const stats={last:0,n:0,start:0,max:0};
function track(now){if(mode!=='play'){stats.start=stats.last=stats.n=stats.max=0;return;}if(!stats.start){stats.start=stats.last=now;return;}stats.n++;stats.max=Math.max(stats.max,now-stats.last);stats.last=now;if(now-stats.start>=3000){$('game').dataset.fps=(stats.n*1000/(now-stats.start)).toFixed(1);$('game').dataset.maxGap=stats.max.toFixed(1);stats.start=now;stats.n=stats.max=0;}}
function controls(){const show=mode==='play';$('dayhud').hidden=!show||!s.day;$('crouch').hidden=$('sprint').hidden=!show||!s.day;$('touch').hidden=!show||!useTouch();
 $('sniff').hidden=!show||!closeLookout();
 if(closeLookout())$('crouch').hidden=!show;
 $('desktop').hidden=!show||useTouch();$('desktop').textContent=s.day?'WASD：移動　ドラッグ：視点　Space：跳ぶ　Shift：走る　C：伏せる　F：巣で休む':'WASD / 矢印：移動　・　ドラッグ / Q E：視点　・　Space：ジャンプ';if(closeLookout())$('desktop').textContent='WASD：移動　・　C：伏せる　・　Space：跳ぶ　・　F：くんくん';
 minimap.hidden=!show;$('pause').hidden=!show;$('inspect').hidden=$('look-up').hidden=$('paw-look').hidden=!show||!s.walk||closeLookout();$('paw-look').textContent=pawLook?'元の視点':'前足を見る';$('paw-look').setAttribute('aria-pressed',pawLook);$('look-up').textContent=lookUp?'見下ろす':'見上げる';$('look-up').setAttribute('aria-pressed',lookUp);$('inspect').setAttribute('aria-pressed',inspect);$('inspect').textContent=inspect?'元の視点':'顔を観察';}
coarse.addEventListener('change',()=>{if(!manualQuality){economy=useTouch();resize();}$('quality').setAttribute('aria-pressed',economy);controls();});
$('quality').setAttribute('aria-pressed',economy);
$('quality').onclick=()=>{economy=!economy;manualQuality=true;adaptive.reset();$('quality').setAttribute('aria-pressed',economy);resize();};
function audioReady(){if(!audio){try{
 audio=new(window.AudioContext||window.webkitAudioContext)();bgm=forestBgm(audio,$('bgm'));noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const wave=audio.createBufferSource(),f=audio.createBiquadFilter();wave.buffer=noise;wave.loop=true;f.type='lowpass';f.frequency.value=410;windGain=audio.createGain();windGain.gain.value=.09;wave.connect(f);f.connect(windGain);windGain.connect(audio.destination);wave.start();
 const shower=audio.createBiquadFilter();shower.type='bandpass';shower.frequency.value=3300;shower.Q.value=.45;
 const surf=audio.createBiquadFilter();surf.type='bandpass';surf.frequency.value=760;surf.Q.value=.52;
 surf26=audio.createGain();surf26.gain.value=0;
 pan26=audio.createStereoPanner?.();wave.connect(surf);surf.connect(surf26);
 if(pan26){surf26.connect(pan26);pan26.connect(audio.destination)}else surf26.connect(audio.destination);
 rainGain25=audio.createGain();rainGain25.gain.value=0;wave.connect(shower);shower.connect(rainGain25);rainGain25.connect(audio.destination);
 }catch{}}if(audio)inlet.load(audio);if(audio?.state==='suspended')audio.resume().catch(()=>{});}
function syncBgm(){if(surf26&&(muted||mode!=='play'||document.hidden))surf26.gain.setTargetAtTime(0,audio.currentTime,.06);if(rainGain25&&(muted||mode!=='play'||document.hidden))rainGain25.gain.setTargetAtTime(0,audio.currentTime,.06);if(!bgm)return;
 const quiet=muted||document.hidden;
 if(windGain)windGain.gain.value=quiet||mode==='house'?0:.09;
 if(mode==='house'&&!nest)nest=nestMusic(audio);
 nest?.(mode==='house'&&!quiet,quiet);
 $('music31').textContent=muted?'音なし':'音あり';
 if(!startingHome&&(mode==='play'||mode==='finishing')&&!muted&&!document.hidden){bgm.level(Q.depth(s.x,s.y)>.005,justAimed);bgm.play();}else bgm.pause();}
function sonic(f,d,delay=0,type='sine',pan=0){if(muted||!audio)return;const t=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,t);a.gain.setValueAtTime(.052,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);if(pan&&audio.createStereoPanner){const p=audio.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));a.connect(p);p.connect(audio.destination);}else a.connect(audio.destination);o.start(t);o.stop(t+d);}
function foley(kind){if(muted||!audio||!noise)return;if(kind==='water'||kind==='waterLanding'){inlet.play(audio,kind==='waterLanding');return;}const t=audio.currentTime,o=audio.createBufferSource(),f=audio.createBiquadFilter(),a=audio.createGain();const sand=extension.inCoast(pos.x,pos.y)||Q.isBay(pos.x,pos.y),grass=!sand&&!Q.footpath(pos.x,pos.y)&&extension.path(pos.x,pos.y)>.92;
 o.buffer=noise;f.type='bandpass';f.frequency.value=kind==='sniff'?1230:kind==='wood'?410:kind==='eat'?970:kind==='land'?230:sand?570:grass?923:335;f.Q.value=.62;
 const d=kind==='land'?.14:kind==='eat'?.13:.078;a.gain.value=kind==='land'?.085:.06;a.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(f);f.connect(a);a.connect(audio.destination);o.start(t,Math.random());o.stop(t+d);}
function rustlePan(o){
 const dx=o.x-s.x,dz=o.y-s.y,dist=Math.hypot(dx,dz);
 if(muted||!audio||!noise||dist>125)return;
 const p=audio.createStereoPanner?.(),t=audio.currentTime;
 if(p){p.pan.value=Math.max(-.88,Math.min(.88,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(24,dist)));p.connect(audio.destination);}
 for(let i=0;i<3;i++){
  const n=audio.createBufferSource(),b=audio.createBiquadFilter(),g=audio.createGain(),at=t+i*.048;
  n.buffer=noise;b.type='bandpass';b.frequency.value=1120+i*390;b.Q.value=.82;
  g.gain.setValueAtTime(.001,at);
  g.gain.linearRampToValueAtTime(.112*(1-.68*dist/125)*(1-.18*i),at+.012);
  g.gain.exponentialRampToValueAtTime(.001,at+.091);
  n.connect(b);b.connect(g);g.connect(p??audio.destination);n.start(at,Math.random());n.stop(at+.096);
 }
 if(p){const gainEnd=audio.createBufferSource();gainEnd.buffer=noise;gainEnd.onended=()=>p.disconnect();gainEnd.start(t);gainEnd.stop(t+.25);}
}
function updateRustles(){
 const animals=critters();
 for(let i=0;i<animals.length;i++){
  const o=animals[i];
  if(o.state==='sleep'||Q.meters(s,o)>125||s.t<(o.nextRustle??Q.nightStart+1.45+i*.73))continue;
  o.rustleUntil=s.t+.69;o.nextRustle=s.t+1.67+i*.19;rustlePan(o);
 }
}
 $('sound').onclick=()=>{muted=!muted;if(windGain)windGain.gain.value=muted?0:.09;$('sound').textContent=muted?'音なし':'音あり';$('sound').setAttribute('aria-pressed',!muted);if(!muted){audioReady();sonic(470,.12);}syncBgm();};
const closeLookout=()=>!!s.lodge&&(s.lodge.level>=0||!!s.lodge.jump||nearLodge(X(s.x),Z(s.y)));
const stop=()=>{keys.clear();quietToggle=sprintToggle=restQueued=false;$('crouch').setAttribute('aria-pressed',false);$('sprint').setAttribute('aria-pressed',false);resetPad();drag=null;queuedJump=queuedSniff=false;velocity.set(0,0);};
let tripPB=0;
function show(goto){
 if(goto==='paused'||goto==='result'){
  $(goto==='paused'?'pausePB':'resultPB').textContent='今回 ＋'+formatPB(tripPB)+'　所持 '+formatPB(house.pb);
 }
 if(goto!=='rank')rankings.close();$('rank').hidden=goto!=='rank';mode=goto;window.quokkaStats?.change(goto);syncBgm();$('album').hidden=goto!=='album';$('album-menu').hidden=goto!=='menu'||!savedFeast;$('album-den').hidden=goto!=='play'||!savedFeast||Q.meters(s,Q.home)>Q.home.r;$('menu').hidden=goto!=='menu';$('hud').hidden=goto!=='play';$('result').hidden=goto!=='result';$('paused').hidden=goto!=='paused';controls();if(goto!=='play'){$('feedback').textContent='';$('region').hidden=$('ledge-pin').hidden=true;homeArrow.hidden=true;arrowWas=false;foodArrow.hidden=foodPin.hidden=true;targetFood=null;}}
function setStart(kind){tripPB=0;sky25.reset();$('forecast').value='auto';walkSeconds=0;strollEase=0;encounter.reset();freshFeast=null;feastPending=false;splashes.clear();earCue.reset();mealAge=99;rollView=0;rollOK=justAimed=false;inspect=lookUp=pawLook=false;inspectEase=upEase=pawEase=0;$('game').dataset.camera='follow';playKind=kind;hard=kind===true;foodGoal='near';$('guide-goal').textContent='近い餌を案内';$('guide-goal').setAttribute('aria-pressed','false');s=Q.make(kind,{ranked:kind==='day'});if(s.rankedDay)rankings.start();lastLodgeView='';lodgeInputYaw=0;lodgeSteering=false;s.lodge=begin(X(s.x),Z(s.y));footAt=gait=rigTravel=0;rig.reset();lastPhase=0;dayBlend=duskBlend=nightBlend=0;uiAt=0;birdAt=2.6;stop();audioReady();yaw=targetYaw=0;pitch=targetPitch=.38;face=Math.PI;hopY=hopV=flash=until=deadTime=0;picture=waitingShot=false;notice='';tourists.forEach(o=>o.last=null);pos.set(X(s.x),Z(s.y));look.set(pos.x,Y(pos.x,pos.y)+.8,pos.y-.6);camera.position.set(pos.x+.46,look.y+2.0,pos.y+4.35);show('play');window.quokkaStats?.start(kind);if(s.challenge){notice='撮られずに3つ届けよう。時間制限なし';until=4;}updateUI();sonic(435,.15);sonic(618,.17,.13);}
function menu(){sky25.reset();walkSeconds=0;strollEase=0;encounter.reset();splashes.clear();earCue.reset();mealAge=99;rollView=0;rollOK=justAimed=false;inspect=lookUp=pawLook=false;inspectEase=upEase=pawEase=0;rig.reset();rigTravel=0;stop();s=Q.make();face=2.45;hopY=hopV=flash=0;pos.set(X(s.x),Z(s.y));show('menu');}
function pause(){if(mode!=='play')return;$('open26').hidden=!usesWalkClock(s);$('climate').hidden=!usesWalkClock(s);stop();show('paused');$('resume').focus();}
$('zero').onclick=()=>setStart('zero');
 $('sniff').onclick=()=>{queuedSniff=true;};
function openAlbum(){
 if(!savedFeast)return;
 albumReturn=mode;stop();$('feast-saved').src=savedFeast.image;
 $('feast-date').textContent=new Intl.DateTimeFormat('ja-JP',{dateStyle:'long'}).format(new Date(savedFeast.date))+' ・ 撮影ゼロ';
 show('album');$('album-back').focus();
}
$('album-den').onclick=$('album-menu').onclick=openAlbum;
$('album-back').onclick=()=>{last=performance.now();if(albumReturn==='play')audioReady();show(albumReturn);if(albumReturn==='play')updateUI();};
$('day').onclick=()=>setStart('day');
function showRank(from){rankReturn=from;show('rank');rankings.show(from);$('rank-back').focus();}
$('rank-menu').onclick=()=>showRank('menu');
$('rank-result').onclick=()=>showRank('result');
$('rank-back').onclick=()=>{show(rankReturn);$(rankReturn==='result'?'rank-result':'rank-menu').focus();};$('normal').onclick=()=>setStart(false);$('hard').onclick=()=>setStart(true);$('explore').onclick=()=>setStart('walk');$('retry').onclick=()=>setStart(playKind);$('title').onclick=$('quit').onclick=menu;$('pause').onclick=pause;$('resume').onclick=()=>{last=performance.now();audioReady();show('play');};
window.addEventListener('blur',()=>{stop();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else last=performance.now();});
const mk={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',KeyQ:'orbitL',KeyE:'orbitR',ShiftLeft:'sprint',ShiftRight:'sprint',KeyC:'quiet',ControlLeft:'quiet'};
window.addEventListener('keydown',e=>{if(studio.active){if(e.code==='Escape')studio.close();return;}if(e.code==='Escape'){if(mode==='play')pause();else if(mode==='paused')$('resume').click();else if(mode==='album')$('album-back').click();return;}if(mode!=='play')return;if(mk[e.code]){e.preventDefault();keys.add(mk[e.code]);}
 if(e.code==='Space'&&!e.repeat&&(!(e.target instanceof HTMLButtonElement)||closeLookout())){e.preventDefault();queuedJump=true;}if(e.code==='KeyR')resetView();if(e.code==='KeyV'&&!e.repeat)toggleInspect();if(e.code==='KeyU'&&!e.repeat)toggleUp();if(e.code==='KeyF'&&!e.repeat){if(closeLookout())queuedSniff=true;else if(s.day)restQueued=true;}});
window.addEventListener('keyup',e=>keys.delete(mk[e.code]));
const pad26=$('stick');
let stickTouch=false;
function resetPad(){
 joystick=null;stickTouch=false;jx=jy=0;
 pad26.firstElementChild.style.transform='';
}
function releaseControl(e){
 if(e.pointerId===joystick)resetPad();
 if(e.pointerId===drag?.id)drag=null;
}
function localStick(e){
 const r=pad26.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const d=Math.hypot(x,y),dead=r.width*.08;
 const scale=d<=dead?0:Math.min(1,(d-dead)/(r.width*.33-dead))/d;
 jx=x*scale;jy=y*scale;
 pad26.firstElementChild.style.transform='translate('+jx*r.width*.25+'px,'+jy*r.height*.25+'px)';
}
function grab(el,e){
 try{el.setPointerCapture(e.pointerId)}catch{releaseControl(e)}
}
window.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary){
  if(stickTouch)resetPad();
  if(drag?.touch)drag=null;
 }
},true);
pad26.addEventListener('pointerdown',e=>{
 if(mode!=='play'||joystick!==null||e.button!==0)return;
 e.preventDefault();joystick=e.pointerId;stickTouch=e.pointerType==='touch';localStick(e);grab(pad26,e);
});
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||mode!=='play'||drag)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'};grab(canvas,e);
});
window.addEventListener('pointermove',e=>{
 if(e.buttons===0&&e.pointerType!=='touch'){releaseControl(e);return}
 if(e.pointerId===joystick)localStick(e);
 if(!drag||drag.id!==e.pointerId)return;
 targetYaw-=(e.clientX-drag.x)*.008;targetPitch=T.MathUtils.clamp(targetPitch+(e.clientY-drag.y)*.005,.16,.88);drag.x=e.clientX;drag.y=e.clientY;
},true);
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,releaseControl,true);
// Touch identifiers and pointer IDs are separate on Safari. Check the original target.
function reconcileTouches(e){
 if(stickTouch&&!Array.from(e.touches).some(t=>pad26.contains(t.target)))resetPad();
 if(drag?.touch&&!Array.from(e.touches).some(t=>t.target===canvas))drag=null;
}
for(const name of ['touchend','touchcancel'])window.addEventListener(name,reconcileTouches,{capture:true,passive:true});
document.addEventListener('touchmove',e=>{
 if(mode==='play'&&e.cancelable)e.preventDefault();
},{capture:true,passive:false});
for(const name of ['pagehide','pageshow','orientationchange','resize'])window.addEventListener(name,()=>{if(mode==='play')stop()});
canvas.addEventListener('wheel',e=>{if(mode==='play'){e.preventDefault();dist=T.MathUtils.clamp(dist+e.deltaY*.004,3.05,6.35);}},{passive:false});
function resetView(){targetYaw=yaw+Math.atan2(Math.sin(face-Math.PI-yaw),Math.cos(face-Math.PI-yaw));targetPitch=.38;}
function toggleInspect(){
 if(mode!=='play'||!s.walk)return;
 inspect=!inspect;inspectAge=0;lookUp=pawLook=false;controls();inspectYaw=yaw;const b=$('inspect');
 b.setAttribute('aria-pressed',inspect);
 b.textContent=inspect?'元の視点':'顔を観察';
 $('game').dataset.camera=inspect?'inspect':'follow';
}
function toggleUp(){
 if(mode!=='play'||!s.walk)return;
 lookUp=!lookUp;inspect=pawLook=false;controls();
 $('game').dataset.camera=lookUp?'canopy':'follow';
}
$('look-up').onclick=toggleUp;
$('paw-look').onclick=()=>{
 if(mode!=='play'||!s.walk)return;
 pawLook=!pawLook;inspect=lookUp=false;pawYaw=yaw;controls();$('game').dataset.camera=pawLook?'forepaw':'follow';
};
$('inspect').onclick=toggleInspect;
$('center').onclick=resetView;$('hop').addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='play')queuedJump=true;});$('hop').addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')queuedJump=true;});
$('crouch').onclick=()=>{quietToggle=!quietToggle;if(quietToggle)sprintToggle=false;$('crouch').setAttribute('aria-pressed',quietToggle);$('sprint').setAttribute('aria-pressed',sprintToggle)};
$('sprint').onclick=()=>{sprintToggle=!sprintToggle;if(sprintToggle)quietToggle=false;$('sprint').setAttribute('aria-pressed',sprintToggle);$('crouch').setAttribute('aria-pressed',quietToggle)};
$('guide-goal').onclick=()=>{
 foodGoal=foodGoal==='near'?'high':'near';targetFood=null;
 $('guide-goal').textContent=foodGoal==='high'?'高得点を案内':'近い餌を案内';$('guide-goal').setAttribute('aria-pressed',String(foodGoal==='high'));
};
$('rest').onclick=()=>{restQueued=true;};
function updateUI(){
 const left=Math.max(0,Math.ceil((s.day?Q.dayLimit:Q.limit)-s.t)),walkClock=usesWalkClock(s)?walkPart(walkSeconds):null;const clockLabel=$('clock-label');clockLabel.textContent=walkClock?'時間帯':'残り';$('bag-label').textContent=s.rankedDay?'得点':'巣のごはん';$('bag').textContent=(s.rankedDay?s.points+'点':s.got+' / 3')+(s.carry?(s.rankedDay?' ＋'+s.carry.value:' ・運搬中'):'');$('clock').textContent=s.challenge?'制限なし':walkClock?walkClock.name:s.day?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):left+'秒';$('clock').classList.toggle('urgent',!s.walk&&left<=10);
 const hunger=$('hunger');hunger.style.width=(Math.min(1,s.hunger)*100).toFixed(0)+'%';$('hungry').textContent=s.hunger<.34?'満腹':s.hunger>.62?'はらぺこ':'小腹';
 const d=$('game').dataset;d.inletFound=s.inletFound?'yes':'no';d.inletEaten=s.inletEaten?'yes':'no';d.mealKind=s.mealKind??'';d.wading=Q.depth(s.x,s.y)>.005?'yes':'no';d.x=Math.round(s.x);d.y=Math.round(s.y);d.lift=s.lift.toFixed(2);d.got=s.got;d.carry=s.carry?'yes':'no';d.photos=s.photos;d.cover=Q.safe(s)&&Q.meters(Q.home,s)>Q.home.r?'yes':'no';d.yaw=yaw.toFixed(2);d.photoPose=(s.photoPose??0).toFixed(2);d.search=s.day?s.campers.filter(x=>x.state==='search').length:0;d.quiet=s.quiet?'yes':'no';d.stamina=(s.stamina??1).toFixed(2);d.evaded=s.evaded??0;d.secret=s.secretFound?'yes':'no';
 $('photos').textContent=s.challenge?s.photos+'枚 / 目標0':hard?s.photos+' / 2':s.photos;$('photos').classList.toggle('urgent',s.photos>0&&(hard||s.challenge));
 if(mode!=='play')return;
 $('album-den').hidden=!savedFeast||Q.meters(s,Q.home)>Q.home.r;
 d.rankedDay=s.rankedDay?'yes':'no';d.dayPart=s.day?Q.info(s).name:(walkClock?.name??'');d.possum=s.critter?.state??'';d.possums=critters().filter(o=>o.state!=='sleep').length;d.rustles=critters().filter(o=>(o.rustleUntil??0)>s.t).length;d.moonStolen=s.moonStolen??0;d.visitors=s.campers.filter(o=>o.active!==false).length;
 const nearby=closeLookout();
 const outside=exploring(s)?extension.region(X(s.x),Z(s.y)):'';
 d.outskirts=exploring(s)?'open':'closed';d.outskirtsRegion=outside;
 const zone=nearby?'入江の休憩所':outside|| (Q.depth(s.x,s.y)>.005?'入江の浅瀬':s.walk?Q.region(s.x,s.y):'');
 if($('region').textContent!==zone)$('region').textContent=zone;
 $('region').hidden=!zone;
 const danger=s.exposure>.15;
 if(s.day){
  $('dayTime').textContent=Q.info(s).name;$('energy').style.width=(s.stamina*100).toFixed(0)+'%';
  const searching=s.campers.some(o=>o.active&&o.state==='search'),listening=s.campers.some(o=>o.active&&o.state==='listen');
  $('alertLevel').textContent=Q.safe(s)&&Q.meters(s,Q.home)>Q.home.r?'隠れている':danger?'追われている':searching?'周囲を捜索中':listening?'聞き耳':'安全';
  $('guide-goal').hidden=!s.rankedDay;
  $('rest').hidden=!(s.restReady&&Q.meters(s,Q.home)<=Q.home.r);
 }
 const covered=Q.safe(s)&&Q.meters(Q.home,s)>Q.home.r,room=s.day&&Math.hypot(s.x-526,s.y-385)<54;
 let f=justAimed?'耳がピクッ！ カメラを構えた。物陰へ':notice&&s.t<until?notice:danger?(s.exposure>.52?'カメラを構えた！ 岩陰へ':'観光客が近づいてくる！'):s.carry?'ごはん運搬中':Q.depth(s.x,s.y)>.005?'浅瀬をパシャパシャ。奥は深いので入れないよ':covered?'身を隠せた。観光客をやり過ごそう':s.day&&s.alert?s.alert:s.day&&s.clock===3&&s.critter.state==='eat'&&Q.meters(s,s.critter)<100?'月明かりの実をポッサムが狙っている！':s.day&&room?'低い岩のすきま。身を伏せると中を通れる':s.day&&s.restReady?'巣で休むと終了。夜の実を探し続けてもOK':'ごはんに近づくと拾える';
 if(nearby){
  const a=s.lodge;
  d.lookoutStage=a.level>=0?'ledge-'+a.level:a.under?'tunnel':'approach';
  const how=lodgeHint(a);
  if(!danger&&!justAimed&&(!notice||s.t>=until)&&how)f=how;
  if(!danger&&!justAimed&&d.inletPossum==='visible'&&a.level<0&&!a.under)f='休憩所の梁に、小さな影が。';
 }else d.lookoutStage='forest';
 d.lookoutCrawl=s.lodge?.seenUnder?'yes':'no';d.lookoutScent=s.lodge?.sniffed?'yes':'no';
 d.lookoutLevel=s.lodge?.level??-1;d.lookoutFruit=s.lodge?.got?'yes':'no';
 $('sniff').hidden=!nearby;$('crouch').hidden=!s.day&&!nearby;
 if($('feedback').textContent!==f)$('feedback').textContent=f;$('feedback').classList.toggle('danger',justAimed||danger||notice.startsWith('パシャ')&&s.t<until);
}
function emit(event){
 if(event==='photo'){flash=1;waitingShot=true;until=s.t+1.35;notice=s.notice?'パシャッ！ ごはんを落とした':'パシャッ！ そのまま逃げよう';const at=s.photoAt,pan=at?((X(at.x)-pos.x)*Math.cos(yaw)-(Z(at.y)-pos.y)*Math.sin(yaw))*.18:0;sonic(139,.09,0,'triangle',pan);sonic(292,.10,.08,'triangle',pan);}
 if(event==='pickup'){sonic(615,.13);sonic(825,.10,.095);notice=s.carry.bonus?'隠し餌を発見！ 潮風の実を巣へ':s.day?'拾った：'+s.carry.name+'。巣に持っていこう':'拾った！ 巣に持っていこう';notice+='（巣で'+formatPB(deliveryPB)+'）';until=s.t+1.35;}
 if(event==='moon-stolen'&&Q.meters(s,s.critter)<110){notice='ポッサムに先を越された！ 月明かりの実は少し待つとまた出る。';until=s.t+2.7;sonic(440,.13);}
 if(event==='deposit'){const amount=house.reward();tripPB+=amount;mealAge=0;rollOK=!s.rankedDay&&s.got>=3;foley('eat');notice=s.mealBonus?'潮風の実を味わった！':s.rankedDay?'巣に届けた！ ＋'+s.lastValue+'点（合計 '+s.points+'点）':s.meal+'を食べた！';notice+='　＋'+formatPB(amount);until=s.t+1.65;sonic(560,.13);sonic(720,.13,.10);sonic(950,.15,.20);}
 if(earnedPhoto(s))feastPending=true;
 if(s.phase!=='play'){deadTime=s.phase==='caught'?.76:s.phase==='win'?(event==='deposit'?2.53:.83):.45;mode='finishing';window.quokkaStats?.change(mode);stop();}
}
function tick(dt){
 if(mode==='play'){
  const a=1-Math.exp(-dt*11),faceLerp=1-Math.exp(-dt*13);
  targetYaw+=(Number(keys.has('orbitL'))-Number(keys.has('orbitR')))*dt*1.85;
  yaw+=(targetYaw-yaw)*a;pitch+=(targetPitch-pitch)*a;
  let x=jx+Number(keys.has('right'))-Number(keys.has('left')), z=jy+Number(keys.has('down'))-Number(keys.has('up')),norm=Math.max(1,Math.hypot(x,z));x/=norm;z/=norm;if(queuedJump||Q.meters(s,Q.home)>Q.home.r+8)rollOK=false;
  const localNow=closeLookout(), aL=s.lodge;
  if(localNow){
   const active=Math.hypot(x,z)>.085;
   if(!aL.under&&!aL.jump&&(!lodgeSteering||!active))lodgeInputYaw=windowView(aL)?Math.PI:yaw;
   if(!lodgeSteering&&active&&aL.under)lodgeInputYaw=lastLodgeView==='window'?Math.PI:lodgeInputYaw;
   lodgeSteering=active;
  }else lodgeSteering=false;
  const angleForMove=localNow?lodgeInputYaw:yaw,sin=Math.sin(angleForMove),cos=Math.cos(angleForMove),u=x*cos+z*sin,w=z*cos-x*sin;
  const oldLift=s.lift,oldX=s.x,oldY=s.y,jump=queuedJump,quiet=quietToggle||keys.has('quiet');queuedJump=false;
  let detour='';
  const event=Q.update(s,u,w,dt,jump,{quiet,sprint:sprintToggle||keys.has('sprint'),rest:restQueued,
   expanded:exploring(s),featureMove:localNow||(!s.day&&quiet)?state=>{
    const a=state.lodge,carry=!!state.carry;
    a.x=X(state.x);a.z=Z(state.y);
    if(!a.jump&&a.level<0){a.air=state.lift>.018;a.foot=a.air?Y(a.x,a.z)+state.lift:null;a.vy=state.vy;}
    detour=stepLodge(a,{x:u,z:w,quiet,hop:jump,sniff:localNow&&queuedSniff,speed:(state.sprinting?6.8:carry?3.38:4.45)*Q.waterDrag(state.x,state.y)},dt,Y,(x,z)=>state.day?Q.dayCollision(x/S+358,z/S+300,3.55,quiet||a.under,true):(exploring(state)?Q.strollCollision:Q.collision)(x/S+358,z/S+300,3.55,true));
    state.x=a.x/S+358;state.y=a.z/S+300;state.lift=a.air?Math.max(.023,(a.foot??Y(a.x,a.z))-Y(a.x,a.z)):0;state.vy=a.vy;
    state.quiet=quiet||a.under;state.mvx=state.mvy=0;
    return true;
   }:null
  });
  if(s.lodge?.scent>0&&!localNow)s.lodge.scent=Math.max(0,s.lodge.scent-dt);
  if(!localNow&&!s.day){if(quietToggle){quietToggle=false;$('crouch').setAttribute('aria-pressed',false);}if(!keys.has('quiet'))s.quiet=false;}
  if(queuedSniff&&localNow)foley('sniff');queuedSniff=false;
  if(detour==='wood')foley('wood');
  if(detour==='lookout-fruit'&&s.phase==='play'){
   if(s.day){s.hunger=Math.max(0,s.hunger-.16);s.stamina=Math.min(1,s.stamina+.10);}
   sonic(615,.13);sonic(825,.13,.09);if(!s.carry){s.mealKind='red';mealAge=0;rollOK=false;foley('eat');}
   notice='窓辺の実をひとくち（クリア条件には含まれない）';until=s.t+3.2;
  }
  restQueued=false;
  hopY=s.lift;hopV=s.vy;
  if(jump&&hopV>0&&oldLift===0)sonic(310,.085);
  if(Q.depth(s.x,s.y)>.005&&((oldLift>.02&&hopY===0)||Q.depth(oldX,oldY)<=.005)){splashes.step(X(s.x),Z(s.y),true);foley('waterLanding');}
  else if(oldLift>.02&&hopY===0)foley('land');
  const moveX=s.x-oldX,moveZ=s.y-oldY,pace=Math.hypot(moveX,moveZ),speed=Math.min(1.12,pace/(Math.max(.005,dt)*158));
  velocity.lerp(dbg.set(moveX/Math.max(.005,dt)/158,moveZ/Math.max(.005,dt)/158,0),1-Math.exp(-dt*14));
  if(speed>.065){const angle=Math.atan2(moveX,moveZ);face+=Math.atan2(Math.sin(angle-face),Math.cos(angle-face))*faceLerp;gait+=pace*S*(6.1+2.9*speed);}
  if(s.lodge?.level===2&&!s.lodge.air)face+=Math.atan2(Math.sin(-1.30-face),Math.cos(-1.30-face))*(1-Math.exp(-dt*8));
  if(windGain){let ambient=.028+.055*Math.exp(-((pos.x-10)**2+(pos.y-8)**2)/9)+.012*Math.sin(s.t*.64);windGain.gain.value=muted?0:ambient*(s.exposure>.18?.60:1);}
  if(s.day&&s.clock<3&&s.exposure<.12&&s.t>=birdAt){const pan=Math.sin(s.t*.72)*.72;sonic(1040+s.clock*80,.10,0,'sine',pan);sonic(1320,.089,.11,'sine',pan);birdAt=s.t+5.5+Math.sin(s.t)*1.3;}

  if(s.day&&lastPhase!==s.clock){lastPhase=s.clock;notice=Q.info(s).name+(lastPhase===3?'。ポッサムが3匹。ガサガサ音と地図の橙色の印が手がかり。':'になった。');until=s.t+2.4;sonic(lastPhase===3?345:512,.22);}
  updateRustles();
  if(event)emit(event);
  pos.set(X(s.x),Z(s.y));if(event||s.t>=uiAt){updateUI();uiAt=s.t+.055;}
 }else if(mode==='finishing'){
  deadTime-=dt;s.eat=Math.max(0,s.eat-dt*.65);if(deadTime<=0){const win=s.phase==='win';$('result-label').textContent=win?(s.photos===0?'PERFECT STEALTH':'MISSION COMPLETE'):s.phase==='caught'?'CAUGHT ON CAMERA':'TIME UP';$('result-title').textContent=s.challenge?(win?'撮影ゼロ、達成！':'撮られちゃった！'):win?'ごちそうさま！':s.phase==='caught'?'撮られすぎた！':'まだ、おなかぺこぺこ。';$('result-copy').textContent=s.got+' / 3 個 ・ 写真 '+s.photos+' 枚'+(s.day?' ・ やり過ごした回数 '+s.evaded+(s.secretFound?' ・ 夜露の実を発見':''):'')+(win?' ・ '+s.t.toFixed(1)+'秒':'');$('photo-card').hidden=!picture;$('feast-card').hidden=!freshFeast;
 if(freshFeast)$('feast-result').src=freshFeast.image;
 if(s.challenge){$('result-copy').textContent=win?(freshFeast?.saved?'3つ完食。ごちそう写真を巣に飾ったよ。':freshFeast?'3つ完食。この環境では写真を永続保存できないよ。':'3つ完食。撮影ゼロでクリア！'):'観光客に1枚撮られた。茂みや岩陰でやり過ごして、もう一度。';}
 $('rank-result').hidden=!s.rankedDay;
 if(s.rankedDay){
  rankings.end(s.points,s.photos,s.pointCounts);
  $('result-label').textContent='5 MINUTE FOOD RUN';
  $('result-title').textContent='合計 '+s.points+'点！';
  $('result-copy').textContent='巣に届けた餌 '+s.got+'個（1点×'+s.pointCounts[0]+'／2点×'+s.pointCounts[1]+'／3点×'+s.pointCounts[2]+'）・ 撮影 '+s.photos+'枚'+(s.carry?'。運搬中の実は集計外。':'。');
 }
 show('result');$(s.rankedDay?'rank-result':'retry').focus();}
 }
}
function render(dt){
 time+=dt;mealAge+=dt;if(inspect)inspectAge+=dt;
 for(const f of world.leafCards){
  const dist=(f.x-pos.x)**2+(f.z-pos.y)**2;
  if(dist<18**2){const gust=(.65+.35*Math.sin(time*.48+f.x*.12))*(1-Math.min(1,Math.max(0,(Math.sqrt(dist)-12)/6)));f.o.position.x=f.x+Math.sin(time*1.7+f.phase)*.085*gust;f.o.position.y=f.y+Math.cos(time*.92+f.phase)*.037*gust;f.o.position.z=f.z+Math.sin(time*1.45+f.phase)*.062*gust;}
 }
 upEase+=((lookUp?1:0)-upEase)*(1-Math.exp(-dt*7));
 pawEase+=((pawLook?1:0)-pawEase)*(1-Math.exp(-dt*7));
 inspectEase+=((inspect?1:0)-inspectEase)*(1-Math.exp(-dt*8));world.water.value=time;world.wind.value=time;
 const walkClock=usesWalkClock(s), timeOfDay=studio.active&&studio.phase>=0?studio.phase:s.day?s.clock:walkClock?walkPart(walkSeconds).index:1;
 const dark=[.12,0,.36,.75][timeOfDay];dayBlend+=(dark-dayBlend)*(1-Math.exp(-dt*1.85));const shade=(Math.round(dayBlend*55)/55).toFixed(3);if(shade!==pitchMask){pitchMask=shade;$('game').style.setProperty('--night',shade);}
 const dtone=1-Math.exp(-dt*1.75);
 duskBlend+=((timeOfDay===2?1:0)-duskBlend)*dtone;
 nightBlend+=((timeOfDay===3?1:0)-nightBlend)*dtone;
 const dusk=studio.active&&studio.phase>=0?Number(timeOfDay===2):duskBlend,night=studio.active&&studio.phase>=0?Number(timeOfDay===3):nightBlend;
 outskirts.update(exploring(s),time,dusk,night,camera.position,pos);
 const cm=dusk.toFixed(2)+':'+night.toFixed(2);
 if(cm!==toneKey){toneKey=cm;$('game').style.setProperty('--dusk-tint',dusk.toFixed(2));$('game').style.setProperty('--night-tint',night.toFixed(2));}
 world.sky.dusk.value=scene.userData.dusk=dusk;world.sky.night.value=scene.userData.night=night;
 if(scene.userData.trail){
  world.sun.target.position.set(pos.x,Y(pos.x,pos.y),pos.y);world.sun.target.updateMatrixWorld();
  world.sun.position.set(pos.x-9-5*dusk,Y(pos.x,pos.y)+14-6*dusk,pos.y+3+2*dusk);
 }
 world.sun.intensity=2.46*(1-.11*dusk)*(1-.74*night);
 world.sun.color.setRGB(1-.40*night,1-.40*dusk-.20*night,1-.73*dusk-.03*night);
 world.hemi.intensity=1.66-.44*dusk-.92*night;
 world.hemi.color.setRGB(.68-.32*night,.81-.35*dusk-.30*night,.83-.47*dusk+.085*night);
 const dawn=timeOfDay===0?1-dusk-night:0;
 scene.fog.density=.036+.005*dawn+.009*night;
 scene.fog.color.setRGB(.33+.27*dusk-.279*night+.075*dawn,.436-.166*dusk-.345*night+.032*dawn,.42-.24*dusk-.26*night-.018*dawn);
 const atmosphere=sky25.update(dt,time,walkSeconds,walkClock,pos,$('forecast').value,night,economy,hopY>.05,!!s.lodge?.under,$('game').dataset);
 if(surf26&&mode==='play'){
  const near=Math.exp(-Math.max(0,pos.x-extension.shore(pos.y))*.155);
  surf26.gain.setTargetAtTime(muted||document.hidden?0:near*(.074+.034*Math.sin(time*1.25)+.016*Math.sin(time*1.89)),audio.currentTime,.14);
  if(pan26)pan26.pan.setTargetAtTime(-.66*Math.cos(yaw),audio.currentTime,.13);
 }
 if(rainGain25&&mode==='play')rainGain25.gain.setTargetAtTime(muted||document.hidden?0:atmosphere.rain*.052,audio.currentTime,.15);
 island.update(dt,time,pos,night,dusk,atmosphere,exploring(s),economy);
 world.shelter.visible=!!s.day;world.birds.visible=dayBlend<.66;world.birds.position.set((time*1.73)%64-32,4.4+Math.sin(time*.44)*.8,-9+Math.sin(time*.35)*2.5);
 world.birds.children.forEach((e,i)=>e.rotation.z=.29*Math.sin(time*5.3+i));
flash=Math.max(0,flash-dt*4.6);$('flash').style.opacity=flash*.78;
 const aiming=earCue.step(mode==='play'?s:{campers:[]},dt,{visible:(o,player)=>!Q.safe(player)&&!Q.occluded(o,player)});
 if(aiming.onset){sonic(750,.055,0,'sine');sonic(930,.056,.062,'sine');}
 justAimed=aiming.danger;
 if(bgm){bgm.level(Q.depth(s.x,s.y)>.005,justAimed);const d=$('game').dataset;d.bgm=bgm.running?'playing':'paused';d.bgmTime=$('bgm').currentTime.toFixed(2);}
 const local=closeLookout()?s.lodge:null, elevated=local&&local.level>=0&&!local.air?ledges[local.level].y:null;
 cabin.root.visible=true;
 const lantern=s.day?Math.min(1,Math.max(0,(dayBlend-.20)*2.1)):walkClock?.48+.52*night:.48;
 cabin.light(lantern*(.97+Math.sin(time*6)*.03));
 const animals=critters();
 nightPos.forEach((n,i)=>{const o=animals[i], near=!!o&&(X(o.x)-camera.position.x)**2+(Z(o.y)-camera.position.z)**2<(fallback?6**2:10**2);n.animate(o,time,Math.max(0,((o?.rustleUntil??0)-s.t)/.69),near);});
 berry.o.visible=!s.lodge?.got;berry.o.position.set(ledges[2].x,ledges[2].y+.19+Math.sin(time*2)*.052,ledges[2].z);berry.o.rotation.y=time*.75;
 const ambient=encounter.step({eligible:quietStroll&&mode==='play'&&walkClock,night:timeOfDay===3&&night>.42,now:walkSeconds,distance:Math.hypot(pos.x-lodge.x,pos.y-lodge.z)});
 const sceneData=$('game').dataset;
 sceneData.inletPossum=ambient&&ambient.opacity>.25?'visible':'hidden';
 if(cabin.nightBeam)cabin.nightBeam.visible=!!walkClock;
 if(ambientAnimal){
  const near=ambient&&ambient.opacity>.025;
  ambientAnimal.animate(near?{x:(lodge.x+ambient.x)/S+358,y:(lodge.z+ambient.z)/S+300,speed:ambient.pace,angle:0,state:'patrol'}:null,time,0,true);
  if(near){ambientAnimal.root.position.y=ambient.y;ambientAnimal.root.scale.setScalar(.88*(.62+.38*ambient.opacity));}
 }
 const nestDistance=Math.hypot(pos.x-X(Q.home.x),pos.y-Z(Q.home.y)-.15);
 const nestHeight=.052*(1-T.MathUtils.smoothstep(nestDistance,.19,.93));
 const ground=elevated??(Y(pos.x,pos.y)+nestHeight), move=Math.min(1,Math.hypot(velocity.x,velocity.y)), cycle=Math.sin(gait), step=Math.max(0,Math.sin(gait-.62)), snap=waitingShot||s.photoPose>0;
 const breathing=Math.sin(time*3.5)*.014;
 const meal=mealPose(s.mealKind,mealAge,move>.22||hopY>.02,rollOK);
 player.root.position.set(pos.x,ground+hopY+meal.roll*.35,pos.y);player.root.rotation.set(0,face,-1.22*meal.roll,'YXZ');
 rollView+=(meal.roll-rollView)*(1-Math.exp(-dt*6));
 const ax=Math.sin(face),az=Math.cos(face),slopeX=(Y(pos.x+ax*.39,pos.y+az*.39)-Y(pos.x-ax*.39,pos.y-az*.39))/.78,slopeZ=(Y(pos.x+az*.33,pos.y-ax*.33)-Y(pos.x-az*.33,pos.y+ax*.33))/.66;
 const leanA=1-Math.exp(-dt*10),sitting=(s.day||local)&&s.quiet;
 leanX+=(Math.max(-.23,Math.min(.23,-slopeX))*(hopY>.02?.2:1)-leanX)*leanA;leanZ+=(Math.max(-.19,Math.min(.19,slopeZ))*(hopY>.02?.2:1)-leanZ)*leanA;


 const chew=meal.chew;
 const recovery=meal.bow/.31;
 player.hip.position.y=breathing+step*.074*move-.081*recovery;
 player.hip.rotation.x=leanX+(.105-.093*cycle)*move-hopV*.027+.13*recovery;player.hip.rotation.z=leanZ+.038*cycle*move;
 player.head.rotation.x=.066*cycle*move+Math.sin(time*2.1)*.026+.28*recovery+chew;player.jaw.rotation.x=chew*2+.055*recovery;
 const sweet=curiosity(inspectAge,inspectEase,move,aiming.danger||snap||meal.roll>.1);
 const curious=sweet.strength;
 player.head.rotation.z=.024*cycle*move+sweet.tilt+meal.tilt-.19*meal.roll;
 player.head.rotation.x+=sweet.pitch;
 $('game').dataset.headTilt=sweet.tilt.toFixed(3);
 player.relaxed.rotation.x=chew*.24;
 const alert=aiming.target??(s.day?s.campers.find(o=>o.active&&['listen','pursue'].includes(o.state)):null);
 const viewerAngle=Math.atan2(camera.position.x-pos.x,camera.position.z-pos.y)-face;
 const eyeAngle=alert?Math.atan2(X(alert.x)-pos.x,Z(alert.y)-pos.y)-face:0;
 player.head.rotation.y+=( (snap?.65:alert?Math.max(-.52,Math.min(.52,Math.atan2(Math.sin(eyeAngle),Math.cos(eyeAngle)))):curious>.03?Math.max(-.38,Math.min(.38,Math.atan2(Math.sin(viewerAngle),Math.cos(viewerAngle))))*curious:Math.sin(time*1.1)*.11*(1-move))-player.head.rotation.y)*leanA;
 if(s.day&&s.hunger>.82)player.head.rotation.x-=.046;

 player.tail.rotation.x=.13*move+.20*cycle*move+Math.sin(time*2.7)*.055;
 player.tail.rotation.y=.16*Math.sin(time*2)*(.5+.5*move);
 player.ears.forEach((e,i)=>e.rotation.x=step*.19*move+Math.sin(time*(i?2.9:2.3))*.045-(alert?.11:0)+aiming.ears[i].pitch);
 player.ears.forEach((e,i)=>e.rotation.y=e.position.x*.55+Math.sin(time*2.18+i*1.8)*.046+curious*.09*Math.sin(time*5.1+i*1.8)+aiming.ears[i].yaw+sweet.ear*(i?.52:1));
 let visiblePawLayers=0,visibleFaceLayers=0;
 for(const o of furClose){
  o.visible=o.userData.pawFur?(!o.userData.pawCloseOnly||pawEase>.24||mode==='menu'):o.userData.faceFur?(!o.userData.faceCloseOnly||inspectEase>.27||mode==='menu'):(o.userData.groomed?(inspectEase>.52||(!fallback&&mode==='menu')):(!fallback||inspectEase>.38||mode==='menu'));
  if(o.visible&&o.geometry.attributes.position.count){if(o.userData.pawFur)visiblePawLayers++;if(o.userData.faceFur)visibleFaceLayers++;}
 }
 $('game').dataset.pawFurLayers=visiblePawLayers;$('game').dataset.faceFurLayers=visibleFaceLayers;
 player.eyes.forEach((e,i)=>{const t=time+i*.016,pulse=t%4.6;e.scale.y=Math.max(.085,(curious>.40?sweet.blink:1-.88*Math.max(0,1-Math.abs(pulse-.16)/.115))-meal.roll*.78);});
 const distance=Math.max(0,s.travel-rigTravel);rigTravel=s.travel;
 const direction=Math.hypot(velocity.x,velocity.y);
 const motion=rig.animate({x:pos.x,z:pos.y,face,dx:direction>.05?velocity.x/direction:ax,dz:direction>.05?velocity.y/direction:az,
   dt,speed:direction,sitting:sitting||meal.roll>.32,air:hopY>.018,hopY,hopV,distance,floor:elevated},()=>{if(Q.depth(s.x,s.y)>.005&&hopY<.02){splashes.step(pos.x,pos.y,false);foley('water');}else foley(local&&local.level>=0?'wood':'foot');});
 if(spring){
  const fade=(1-motion.crawl)*(1-meal.roll), air=motion.bounce*(.55+.45*direction);
  const landing=softLanding(motion.landingAge,motion.landingPower,air);
  // A small follow-through after each contact, independent of blink/alert poses.
  const rebound=Math.sin(motion.phase*2*Math.PI*2)*motion.foreReach*motion.bound;
  const ear=(landing.ear+.104*rebound)*fade;
  player.ears.forEach((e,i)=>e.rotation.x+=ear*(i===0?.88:1.08));
  player.tail.rotation.x+=landing.tail*fade;
  player.head.rotation.x+=landing.head*fade;
  const cheek=Math.round((landing.cheek+.153*rebound)*fade*36)/36;
  for(const o of furClose){
   const weights=o.userData.cheekFlex;
   if(!weights||!o.visible||o.userData.cheekLast===cheek)continue;
   const rest=o.userData.cheekRest, attr=o.geometry.attributes.position, p=attr.array;
   for(let i=0;i<weights.length;i++)p[i*3+1]=rest[i]+weights[i]*cheek;
   attr.needsUpdate=true;o.userData.cheekLast=cheek;
  }
  $('game').dataset.earFollow=ear.toFixed(3);
 }
 splashes.tick(dt);$('game').dataset.ripples=splashes.active();$('game').dataset.waterAudio=inlet.ready()?'ready':'loading';$('game').dataset.waterSounds=inlet.count();
 const debug=$('game').dataset;debug.cameraWarning=aiming.danger?'yes':'no';debug.mealPose=meal.frame;player.head.rotation.x-=motion.pitch*.33*(1-motion.crawl)*(1-meal.roll);
 debug.coil=motion.coil.toFixed(2);debug.impact=motion.impact.toFixed(2);if(mode==='play'&&motion.coil>.30)debug.seenCoil='yes';if(mode==='play'&&motion.impact>.45)debug.seenImpact='yes';debug.paws=motion.planted;debug.frontPlanted=motion.frontPlanted;debug.bounce=motion.bounce.toFixed(2);debug.foreReach=motion.foreReach.toFixed(2);if(mode==='play'){if(motion.bounce>.37)debug.seenHop='yes';if(motion.frontPlanted>0&&direction>.18)debug.seenFrontTouch='yes';if(motion.planted>0&&motion.frontPlanted===0)debug.seenRearSupport='yes';}debug.stance=motion.crawl>.8?'crawl':hopY>.018?'air':'stand';
 avatar.update({dt,time,move,gait,hopY,hopV,meal,kind:s.mealKind,mealAge,leanX,leanZ,crawl:motion.crawl,local,terrain:Y,freeIdle:mode==='play'&&walkClock&&!s.carry&&!lookUp&&!pawLook});
 shadow.position.set(pos.x,ground+.04,pos.y);shadow.material.opacity=(Q.depth(s.x,s.y)>.005?.17:.82-pawEase*.42)-hopY*.51;shadow.scale.setScalar(1-hopY*.22);
 for(let i=0;i<tourists.length;i++){
  const t=tourists[i],o=s.campers[i],x=X(o.x),z=Z(o.y),yy=Y(x,z);
  const near=(x-camera.position.x)**2+(z-camera.position.z)**2<(fallback?6.5**2:12**2);for(const q of t.model.fine)q.visible=near;
  if(s.day&&!o.active){t.model.root.visible=t.shadow.visible=false;t.cone({...o,range:.001},false);continue;}t.model.root.visible=t.shadow.visible=true;
  t.model.root.position.set(x,yy,z);t.model.root.rotation.y=Math.PI/2-o.angle;
  t.shadow.position.set(x,yy+.055,z);t.cone(o,o.state==='aim'||o.state==='notice');
  const aiming=o.state==='aim'||o.state==='notice';t.aim+=((aiming?1:0)-t.aim)*Math.min(1,dt*9);
  const moved=t.last?Math.hypot(x-t.last[0],z-t.last[1]):0;t.last=[x,z];
  if(moved>.001)t.pace+=moved*7;const stride=Math.min(1,moved/Math.max(.005,dt)*1.5);
  if(t.model.poseGrip)t.model.poseGrip(t.aim,Math.sin(t.pace*2)*stride);
  else{t.model.hands.position.y=-.59*(1-t.aim);t.model.hands.position.z=-.175*(1-t.aim);t.model.hands.rotation.x=.27*(1-t.aim);}
  t.model.head.rotation.x=.025*Math.sin(time+i)+(t.model.poseGrip?.12:-.070)*t.aim;
  t.model.head.rotation.y=.070*Math.sin(time*1.3+i)*(1-t.aim);
  t.model.body.rotation.z=.030*Math.sin(t.pace)*stride;
  t.model.feet.forEach((leg,j)=>{
   const a=Math.sin(t.pace+j*Math.PI),s=j===0?-1:1;
   leg.rotation.x=a*.37*stride;t.model.knees[j].rotation.x=.11+.49*Math.max(0,-a)*stride;
   if(!t.model.poseGrip){t.model.arms[j].rotation.x=-.13+.16*a*stride-1.01*t.aim;
   t.model.arms[j].rotation.z=.07*s*(1-t.aim)-.30*s*t.aim;
   t.model.forearms[j].rotation.x=-.53-.61*t.aim;}
  });
  t.model.shapeClothes();
 }
 Object.values(meals).forEach(m=>m.o.visible=false);
 s.foods.forEach((f,i)=>{const m=meals[f.kind]??meals.leaf,x=X(f.x),z=Z(f.y),yy=Y(x,z);m.o.visible=Q.available(s,f)&&f!==s.carry;m.o.position.set(x,Math.max(yy,Q.WATER)+.24+Math.sin(time*3+i)*.068,z);m.o.rotation.y=time*.88+i*2;m.ring.position.y=-.205-Math.sin(time*3+i)*.068;m.ring.visible=!f.bonus;if(f.moon){m.ring.material.opacity=.65+.22*Math.sin(time*4);m.ring.scale.setScalar(1.1+(1+Math.sin(time*4))*.19);}});
 for(const m of carries)m.o.visible=false;
 if(s.carry){const idx=Math.max(0,kinds.indexOf(s.carry.kind)),carry=carries[idx];carry.o.visible=true;carry.ring.visible=false;carry.o.scale.setScalar(.77);carry.o.position.copy(avatar.point('mouth',player.head.localToWorld(v.set(0,-.196,.405))));carry.o.rotation.y=face+player.head.rotation.y;}
 const k=1-Math.exp(-dt*(local?12.4:8.1+Math.min(1,move)*2.8));
 const onTrail=quietStroll&&mode==='play'&&walkClock&&!(local&&(local.under||windowView(local)))?trailCamera(s.x,s.y):0;
 const strollWanted=onTrail*(1-Math.max(inspectEase,upEase,pawEase,rollView));
 strollEase+=(strollWanted-strollEase)*(1-Math.exp(-dt*5.5));
 const stroll=strollEase;
 sceneData.strollCamera=stroll.toFixed(2);
 const lodgeView=local?(local.under?'tunnel':windowView(local)?'window':'porch'):'';
 if(mode==='menu'){const initPose=3.8+Math.sin(time*.31)*.36;look.lerp(v.set(pos.x-.28,ground+.71,pos.y-.13),k);want.set(pos.x+Math.sin(initPose)*3.30,ground+1.7,pos.y+Math.cos(initPose)*3.30);}
 else{const off=T.MathUtils.lerp(local?.14:small.matches?.16:.52,.22,stroll),reach0=(local?local.under?1.95:Math.min(dist,3.65):dist)+(s.sprinting?.38:0),reach=T.MathUtils.lerp(reach0,Math.min(3.42,reach0),stroll);
 const pitchFollow=T.MathUtils.lerp(pitch,Math.max(.095,pitch-.255),stroll),h=reach*Math.sin(pitchFollow),d=reach*Math.cos(pitchFollow);
 const aim=v.set(pos.x-Math.sin(yaw)*.67+Math.cos(yaw)*off*.35,ground+.90-.24*stroll+hopY*.18,pos.y-Math.cos(yaw)*.67-Math.sin(yaw)*off*.35);
 if(inspectEase>.001)aim.lerp(avatar.point('focus',player.head.localToWorld(new T.Vector3(0,-.010,.125))),inspectEase);
 if(pawEase>.001)aim.lerp(new T.Vector3(pos.x+Math.sin(face)*.31,ground+.43+hopY*.37,pos.y+Math.cos(face)*.31),pawEase);
 if(upEase>.001)aim.lerp(new T.Vector3(pos.x-Math.sin(yaw)*1.55,ground+2.74+(pitch-.38)*1.18,pos.y-Math.cos(yaw)*1.55),upEase);
 if(local&&inspectEase<.01&&pawEase<.01&&upEase<.01){aim.y=ground+(local.under?.32:.60)+hopY*.60;if(local.under){aim.x=pos.x;aim.z=pos.y+(Math.cos(lodgeInputYaw)<0?.27:-.27);}else if(lodgeView==='window'){aim.x=pos.x+.14;aim.z=pos.y+.43;}}
 look.lerp(aim,k);
 want.set(pos.x+Math.sin(yaw)*d+Math.cos(yaw)*off,ground+.63-.10*stroll+h+hopY*.24,pos.y+Math.cos(yaw)*d-Math.sin(yaw)*off);
 if(inspectEase>.001){
   const a=face+(yaw-inspectYaw)+.16,base=Math.atan2(want.x-pos.x,want.z-pos.y);
   const turn=Math.atan2(Math.sin(a-base),Math.cos(a-base)),angle=base+turn*inspectEase;
   const radius=Math.hypot(want.x-pos.x,want.z-pos.y);const range=T.MathUtils.lerp(radius,small.matches?2.21:1.98,inspectEase);
   want.set(pos.x+Math.sin(angle)*range,T.MathUtils.lerp(want.y,ground+1.09+hopY*.82+(pitch-.30)*.65,inspectEase),pos.y+Math.cos(angle)*range);

 }
 if(pawEase>.001){
   const from=Math.atan2(want.x-pos.x,want.z-pos.y),to=face+(yaw-pawYaw)+.92;
   const a=from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*pawEase,reach=T.MathUtils.lerp(Math.hypot(want.x-pos.x,want.z-pos.y),1.70,pawEase);
   want.set(pos.x+Math.sin(a)*reach,T.MathUtils.lerp(want.y,ground+.72+hopY*.40,pawEase),pos.y+Math.cos(a)*reach);
 }
 if(rollView>.01){want.lerp(new T.Vector3(pos.x+Math.sin(face+.86)*2.20,ground+1.36,pos.y+Math.cos(face+.86)*2.20),rollView*.87);look.lerp(new T.Vector3(pos.x,ground+.49,pos.y),rollView*.18);}
 if(upEase>.001)want.lerp(new T.Vector3(pos.x+Math.sin(yaw)*2.50+Math.cos(yaw)*.28,ground+.59+hopY*.12,pos.y+Math.cos(yaw)*2.50-Math.sin(yaw)*.28),upEase);
 want.y=Math.max(want.y,Y(want.x,want.z)+.44);
 const anchor={x:pos.x,y:ground+(s.day&&s.quiet?.61:1.02)+hopY*.23,z:pos.y};
 let hit=window.CoastCamera.resolve(Q,anchor,want,s.day);
 if(stroll>.25&&!local&&hit.t<.62){
  const raised=window.CoastCamera.resolve(Q,anchor,{x:want.x,y:want.y+.83,z:want.z},s.day);
  if(raised.t>hit.t+.12)hit=raised;
 }
 want.set(hit.x,hit.y,hit.z);
 if(local){
  const a={x:pos.x,y:ground+(local.under?.30:.65)+hopY*.66,z:pos.y};
  if(lodgeView==='window'){
    want.set(pos.x-.16,ground+1.24+hopY*.55,pos.y-2.92);
  }else if(local.under){
    want.x=pos.x-.26;want.z=pos.y+(Math.cos(lodgeInputYaw)<0?-1.72:1.72);
    want.y=Math.min(lodge.deck-.18,ground+.48);
  }
  const c=cameraClip(a,want,local);want.set(c.x,c.y,c.z);
  if(lodgeView!==lastLodgeView&&lodgeView!=='porch'){camera.position.copy(want);look.copy(aim);}
  lastLodgeView=lodgeView;
 }
 }
 camera.position.lerp(want,want.distanceTo(look)+.7<camera.position.distanceTo(look)?1-Math.exp(-dt*19):k);
 if(mode!=='menu'&&!local){
  const anchor={x:pos.x,y:ground+(s.day&&s.quiet?.61:1.02)+hopY*.23,z:pos.y};
  const safe=window.CoastCamera.resolve(Q,anchor,camera.position,s.day);
  if(safe.t<1)camera.position.set(safe.x,safe.y,safe.z);
 }
 if(local?.under)camera.position.y=Math.min(camera.position.y,lodge.deck-.16);
 camera.lookAt(look);
 if(studio.active)studio.pose();
 beauty.update(dt,pos,move,s.sprinting,!!local,studio.active,timeOfDay,dusk,night,atmosphere,exploring(s),time,economy);
 const subject={x:pos.x,y:ground+.54+hopY,z:pos.y};
 let faded=0;
 for(const fern of world.trailFoliage){
  const target=stroll>.03?T.MathUtils.lerp(1,foliageOpacity(fern,camera.position,subject),stroll):1;
  fern.opacity+=(target-fern.opacity)*(1-Math.exp(-dt*15));
  const clear=fern.opacity>.996;
  fern.o.material.opacity=clear?1:fern.opacity;
  if(fern.o.material.transparent===clear){fern.o.material.transparent=!clear;fern.o.material.depthWrite=clear;fern.o.material.needsUpdate=true;}
  if(!clear)faded++;
 }
 sceneData.fadedLeaves=String(faded);
 sceneData.strollHeight=(camera.position.y-ground).toFixed(2);
 if(local){
  drawHomeArrow(dt);drawFoodGuide(dt);
  const hop=lodgeTarget(local,s.quiet),point=hop;
  const pin=$('ledge-pin');pin.hidden=true;
  const hopLabel=hop?.name??'ジャンプ'; if($('hop').textContent!==hopLabel)$('hop').textContent=hopLabel;
  if(mode==='play'&&point){
   marker.set(point.x,point.y+.15,point.z).project(camera);
   if(marker.z<1&&Math.abs(marker.x)<.94&&Math.abs(marker.y)<.9){
    pin.hidden=false;pin.style.left=((marker.x+1)*50)+'%';pin.style.top=((1-marker.y)*50)+'%';pin.textContent=point===hop?'◇ '+point.name:'⌂ 巣';
   }
  }
 }else{ if($('hop').textContent!=='ジャンプ')$('hop').textContent='ジャンプ';$('ledge-pin').hidden=true;drawHomeArrow(dt);drawFoodGuide(dt); }

 if(feastPending&&mealAge>.16){
  feastPending=false;
  const facing=face+.25,fx=Math.sin(facing),fz=Math.cos(facing),rx=fz,rz=-fx;
  // A little feast set at the den. It is visible only in the memento shot.
  for(let i=0;i<feastPlatter.length;i++){
   const m=feastPlatter[i],a=(i-1)*.29;
   const x=pos.x+.58*fx+a*rx,z=pos.y+.58*fz+a*rz;
   m.o.visible=true;m.ring.visible=false;
   m.o.position.set(x,Y(x,z)+.12,z);m.o.scale.setScalar(.84);m.o.rotation.y=face+i*1.16;
  }
  feastCamera.position.set(pos.x+fx*2.48,ground+1.34,pos.y+fz*2.48);
  feastCamera.lookAt(pos.x+fx*.19,ground+.56,pos.y+fz*.19);
  const drawW=canvas.width,drawH=canvas.height,photoAspect=420/270;
  feastCamera.aspect=drawW/drawH;
  const keepH=Math.min(drawH,drawW/photoAspect);
  feastCamera.fov=2*Math.atan(Math.tan(19*Math.PI/180)*drawH/keepH)*180/Math.PI;
  feastCamera.updateProjectionMatrix();
  field.update(pos.x,pos.y,dusk,night,economy,feastCamera);renderer.render(scene,feastCamera);
  const snap=document.createElement('canvas');snap.width=420;snap.height=270;
  const c=snap.getContext('2d'),cw=canvas.width,ch=canvas.height,aspect=420/270,sw=Math.min(cw,ch*aspect),sh=Math.min(ch,cw/aspect);
  c.drawImage(canvas,(cw-sw)*.5,(ch-sh)*.5,sw,sh,0,0,420,270);
  try{freshFeast=storePhoto(photoStorage,s,snap.toDataURL('image/jpeg',.82));if(freshFeast)savedFeast=freshFeast;}catch{}
  feastPlatter.forEach(m=>m.o.visible=false);
 }
 if(waitingShot){
  const a=face+.34;const pct=s.photoAt;photoCamera.position.set(pct?X(pct.x):pos.x+Math.sin(a)*2.25,Math.max(ground+1.55,pct?Y(X(pct.x),Z(pct.y))+1.55:0),pct?Z(pct.y):pos.y+Math.cos(a)*2.25);photoCamera.lookAt(pos.x,ground+hopY+.78,pos.y);
  field.update(pos.x,pos.y,dusk,night,economy,photoCamera);renderer.render(scene,photoCamera);const c=$('print').getContext('2d'),cw=canvas.width,ch=canvas.height,aspect=210/135;
  const sw=Math.min(cw,ch*aspect),sh=Math.min(ch,cw/aspect);c.drawImage(canvas,(cw-sw)*.5,(ch-sh)*.5,sw,sh,0,0,210,135);waitingShot=false;picture=true;
 }
 weather.update(time,dusk,night,camera);
 field.update(pos.x,pos.y,dusk,night,economy,camera);renderer.render(scene,camera);
 if(mode==='play'&&++totalFrames%4===0)mapDraw();
}
document.addEventListener('visibilitychange',()=>{last=0;});
function frame(now){
 house.offer(mode==="play"&&playKind==="walk"&&Q.meters(s,Q.home)<=Q.home.r+6);
 if(mode==="house"){house.draw(Math.min(.06,(now-last)/1000));last=now;requestAnimationFrame(frame);return}
 avatar.select(economy);
 const elapsed=last?(now-last)/1000:0;last=now;const dt=Math.min(.12,elapsed);
 walkSeconds=addWalkTime(walkSeconds,elapsed,mode==='play'&&usesWalkClock(s),!document.hidden);
 if(mode==='play'&&!manualQuality&&!economy&&elapsed>.052){slow+=dt;if(slow>1.2){economy=true;$('quality').setAttribute('aria-pressed',true);resize();}}
 else slow=Math.max(0,slow-dt*.5);
 if(mode==='play'&&!document.hidden&&!manualQuality&&adaptive.sample(elapsed))resize();
 if(mode!=='paused'){const steps=Math.max(1,Math.ceil(dt/.028));for(let i=0;i<steps;i++)tick(dt/steps);if(!fallback||now-lastPaint>=24){render(Math.min(.08,(now-lastPaint)/1000));lastPaint=now;track(now);}}if(!boot){boot=true;$('start27').disabled=$('zero').disabled=$('day').disabled=$('normal').disabled=$('hard').disabled=$('explore').disabled=false;$('loading').textContent='';}requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();$('loading').textContent='3D表示が中断されました。再読み込みしてください。';show('menu');$('normal').disabled=$('hard').disabled=true;});
const avatar=woodland23(scene,player,fallback,spring,$('game').dataset,$('motion-label'));
avatar.select(economy);
const beauty=immersion(scene,world,outskirts,renderer,camera,extension,Q,fallback);
const studio=photoStudio($,canvas,camera,player,()=>{
 const q=camera.position.clone(),rot=camera.quaternion.clone();render(0);camera.position.copy(q);camera.quaternion.copy(rot);
},()=>{last=0;$('resume').click();});
const house=housing(renderer,canvas,fallback,()=>{
 if(mode!=='play'||playKind!=='walk'||Q.meters(s,Q.home)>Q.home.r+6)return false;
 stop();show('house');return true
},()=>{stop();last=performance.now();show('play')});
$('start27').onclick=()=>{startingHome=true;setStart('walk');startingHome=false;house.open().finally(syncBgm)};
$('music31').onclick=()=>$('sound').click();
document.addEventListener('visibilitychange',()=>{if(mode==='house')syncBgm()});
menu();camera.position.set(pos.x-2,2,pos.y-3);look.set(pos.x,Y(pos.x,pos.y)+.7,pos.y);requestAnimationFrame(frame);

