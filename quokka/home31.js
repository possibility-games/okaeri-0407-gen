import {createClerk,deliver,formatPB,payPB,shortMessage} from './shop30.mjs';
import {sunroom} from './sunroom29.mjs';
import icons from './icons28.mjs';
import * as T from './vendor/three.module.min.js';
import {build} from './woodland23.js';
import {catalog,walls,floors,tint,canTint,colorNames} from './interior28.mjs';
import {snapshot,load,persist,reason,inside,limits,align} from './layout28.mjs';
import {shapes} from './furniture27.js';
export function housing(renderer,canvas,cpu,enter,leave){
 const $=id=>document.getElementById(id);
 const root=document.createElement('section');root.id='den27';root.hidden=true;
 root.innerHTML=`<div id="space27"></div><div id="bar27"><button id="out27">外へ</button><button id="music31">音あり</button><b id="balance27" title="PB（Possibility）"></b><div id="history28" hidden><button id="undo28" aria-label="元に戻す">↶</button><button id="redo28" aria-label="やり直す">↷</button></div><button id="edit27">模様替え</button></div>
 <div id="msg27" role="status"></div><button id="rest27" hidden></button>
 <div id="joy27"><i></i></div><aside id="tools27" hidden><nav><button>家具</button><button>お店</button><button>内装</button><button>保存</button></nav><div id="list27"></div><div id="choice27"></div></aside>`;
 $('game').append(root);
 const clerk=createClerk();
 $('list27').before(clerk.el);
 const door=document.createElement('button');door.id='door27';door.hidden=true;door.textContent='おうちに入る';$('game').append(door);
 const fade=document.createElement('div');fade.id='fade27';$('game').append(fade);
 let {data,volatile=false,note}=load();
 const past=[],future=[];
 let drag=null,previewBox=[],placeButton,help;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.05,80),hemi=new T.HemisphereLight(0xffefce,0xd59b7d,1.75),sun=new T.DirectionalLight(0xffedc5,2.1),lamp=new T.PointLight(0xffb050,12,10);
 const finish=sunroom(cpu);
 sun.position.set(3,7,-4);lamp.position.set(1,3,1);
 if(!cpu){
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.022;
  Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.1,far:25});sun.shadow.camera.updateProjectionMatrix()
 }
 scene.add(hemi,sun,lamp);
 let model,stage,tab=-1,draft=null,owner=null,sleep=null,near=null,busy=false,elapsed=0,x=0,z=2,dx=0,dz=0,angle=0,R=4;
 const keys=new Set(),objects=new Map(),materials=new Map(),shape={};
 for(const [key,a] of Object.entries(shapes)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();shape[key]=g;
 }
 function part(parent,key,c,x,y,z,w,h,d,a=0){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:'#'+c,roughness:.83,side:T.FrontSide}));
  const o=new T.Mesh(shape[key],materials.get(c));o.position.set(x,y,z);o.rotation.z=a;o.scale.set(w,h,d);if(cpu&&parent===stage)o.userData.roomLayer=y<-.1?80:y<0?55:20;
  if(cpu&&parent===stage&&z>=-R+.29&&z<-R+.65&&y>=1.12&&Math.abs(x)<1.75)o.userData.roomLayer=16;
  if(parent===stage){
   finish.surface(o,key,c,null,y<0&&y>-.1);
   if(!cpu)o.receiveShadow=true
  }
  parent.add(o);return o;
 }
 const tile=document.createElement('canvas');tile.width=tile.height=96;
 const pen=tile.getContext('2d'),shade=pen.createRadialGradient(48,48,2,48,48,48);
 shade.addColorStop(0,'#241106b5');shade.addColorStop(.64,'#27140966');shade.addColorStop(1,'#24110600');
 pen.fillStyle=shade;pen.fillRect(0,0,96,96);
 const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(tile),transparent:true,depthWrite:false});
 const shadeGeo=new T.PlaneGeometry(1,1);
 function shadow(parent,w,d){
  const o=new T.Mesh(shadeGeo,shadeMat);o.rotation.x=-Math.PI/2;o.position.y=.06;o.scale.set(w,d,1);parent.add(o);return o
 }
 for(const c of ['ff5241','b5ff78'])materials.set(c,new T.MeshBasicMaterial({color:'#'+c}));
 const under=shadow(scene,1.5,1.14);under.visible=false;
 function room(){
  if(stage)scene.remove(stage);stage=new T.Group();scene.add(stage);objects.clear();
  R=4+data.level;
  const box=(...p)=>part(stage,'box',...p),wood='633d2b',trim='d99f58',wall=walls[data.wall];
  scene.userData.den27=['#261e22','#1f2729','#171525'][data.light];scene.background=new T.Color(scene.userData.den27);
  scene.userData.homeLight=data.light;
  hemi.color.set([0xffebd3,0xfffaf3,0xafbeff][data.light]);
  hemi.groundColor.set([0xe8a186,0xebc098,0x967195][data.light]);
  hemi.intensity=[1.99,2.3,1.18][data.light];sun.intensity=[1.76,2.35,.55][data.light];sun.color.set([0xffd292,0xfff8ed,0xabb5ff][data.light]);lamp.intensity=[9,3,13][data.light];
  box(wood,0,-.21,0,R*2+.32,.34,R*2+.32);
  for(let j=0;j<R*4;j++){
   const n=1.05+(j*13%7)*.37,breakAt=R-1.07-(j*7%5)*.46;
   for(const [a,b] of [[-R,-R+n],[-R+n,breakAt],[breakAt,R]])box(floors[data.floor][(j+Math.round(b*9)+90)%3],(a+b)/2,-.06,j*.5-R+.25,b-a-.016,.12,.493);
  }
  for(let i=0;i<R*2;i++){
   box(wall,i-R+.5,1.6,-R-.08,.999,3.2,.22);
   for(const side of [-1,1]){
    const h=i<R+1?3.2:1.1;
    box(wall,side*(R+.08),h/2,i-R+.5,.22,h,.997);
    box(wood,side*(R+.08),h,i-R+.5,.32,.16,1);
   }
  }
  for(const h of [.18,1,3.2])box(wood,0,h,-R,2*R+.42,.19,.29);
  for(const i of [-R,-1.67,1.67,R])box(wood,i,1.65,-R,.23,3.42,.32);
  box(trim,0,2.07,-R+.07,2.84,1.88,.23);
  finish.decorate(stage,part,R,data.light);
  for(const i of [-.44,.44])box(wood,i,2.07,-R+.33,.082,1.7,.09);
  box(wood,0,2.15,-R+.32,2.66,.075,.09);box(trim,0,1.17,-R+.30,3,.13,.6);
  for(const i of [-1,1]){
   const u=i*(R+1.7)/2;box(trim,u,2.06,-R+.14,.99,1.22,.11);box('ffe7bc',u,2.06,-R+.21,.82,1.04,.05);
   for(let j=-1;j<2;j++)part(stage,'ball',j===0?'53815b':'8caa62',u+j*.18,2.08,-R+.255,.23,.57,.04,j*-.57);
   box(wood,i*R,.17,0,.22,.28,2*R);
  }
  for(const p of data.layout)if(!draft||p[0]!==draft[0])furniture(p);
  if(draft)furniture(draft,true);
 }
 function furniture(p,preview=false){
  const [id,a,b,r]=p,g=new T.Group();objects.set(id,g);stage.add(g);g.position.set(a,0,b);g.rotation.y=r*Math.PI/2;
  const [,w,d,,pieces]=catalog[id],off=p[5]===1;g.userData.off=off;
  if(id!==4&&!cpu)shadow(g,w*1.62,d*1.62);
  for(const [i,piece] of pieces.entries()){let [k,c,...args]=piece;
   if(off&&id===14&&k==='ball')continue;
   if(off&&id===5&&c==='ffce77')c='806b59';
   const o=part(g,k,tint(id,c,p[4]),...args);if(id===4)o.userData.roomLayer=15-i*1.2;
   finish.surface(o,k,tint(id,c,p[4]),id);
   if(!cpu){o.castShadow=id!==4;o.receiveShadow=true}
   if(id===14&&k==='ball')finish.fire(g,o,i);
   if(id===5&&k==='pot'&&c==='ffce77')o.material=finish.lit(0xffda86)
  }
  if(!off&&(id===5||id===14)){
   const glow=new T.PointLight(0xffac42,id===5?3:5,3.8);glow.position.set(0,id===5?1.25:.6,.51);g.add(glow);if(id===14){g.userData.firelight=glow;finish.embers(g)}
  }
  if(preview){
   previewBox=[];
   for(const side of [-1,1]){
    previewBox.push(part(g,'box','b5ff78',side*w/2,.085,0,.065,.05,d),part(g,'box','b5ff78',0,.085,side*d/2,w,.05,.065))
   }
  }
 }
 const invalid=()=>reason(draft,data.layout,R);
 function free(a,b){return Math.max(Math.abs(a),Math.abs(b))<R-.35&&!data.layout.some(p=>p[0]!==4&&inside(p,a,b,.27))}
 let timer;
 function say(t){
  clearTimeout(timer);$('msg27').textContent=t;timer=setTimeout(()=>$('msg27').textContent='',3200)
 }
 function balance(){$('balance27').textContent=formatPB(data.money)+'　Lv.'+(data.level+1)+(volatile?' ・ 保存不可':'')}
 function save(){
  try{persist(data);volatile=false}catch{volatile=true}
  balance();return !volatile
 }
 function report(t){say(volatile?'一時変更のみ ・ 保存できません':t)}
 function record(){
  past.push(snapshot(data));if(past.length>20)past.shift();future.length=0;
 }
 function update(){
  draft=null;drag=null;save();room();panel()
 }
 function recall(plan){
  Object.assign(data,snapshot(plan));update()
 }
 function travel(from,to){
  if(draft||!from.length)return;
  to.push(snapshot(data));recall(from.pop());report(from===past?'元に戻しました':'やり直しました')
 }
 $('undo28').onclick=()=>travel(past,future);
 $('redo28').onclick=()=>travel(future,past);
 function button(el,name,fn,on=false){
  const b=document.createElement('button');b.textContent=name;b.classList.toggle('active',on);b.onclick=fn;el.append(b);return b
 }
 const scroll=[0,0,0,0];
 function select(id){
  draft=data.layout.find(p=>p[0]===id)?.slice()||[id,0,1,0];
  room();panel()
 }
 function moveDraft(a,b){
  const [mx,mz]=limits(draft,R);
  draft[1]=Math.min(mx,Math.max(-mx,Math.round(a*4)/4));
  draft[2]=Math.min(mz,Math.max(-mz,Math.round(b*4)/4));
  const g=objects.get(draft[0]);
  g.position.set(draft[1],0,draft[2]);g.rotation.y=draft[3]*Math.PI/2;
  const err=invalid(),color=err?'ff5241':'b5ff78';
  for(const o of previewBox)o.material=materials.get(color);
  placeButton.disabled=!!err;
  help.textContent=err||'床をタップ・ドラッグで移動';
  help.classList.toggle('error',!!err)
 }
 function options(){
  const el=$('choice27');el.replaceChildren();
  if(!draft){
   if(tab===1){clerk.hello();return}
   el.textContent=['家具を選んで配置 ・ 矢印で微調整','','内装は自動保存 ・ ↶ で元に戻す','配置・色・内装を記録。PBや持ち物は変わりません。'][tab];return
  }
  const id=draft[0],tag=document.createElement('strong');
  tag.textContent=catalog[id][0];
  const icon=document.createElement('img');icon.src=icons[id];icon.alt='';tag.prepend(icon);
  help=document.createElement('span');el.append(tag,help);
  const row=()=>{const v=document.createElement('div');el.append(v);return v};
  const step=row();
  for(const [name,a,b,label] of [['←',-1,0,'左'],['↑',0,-1,'奥'],['↓',0,1,'手前'],['→',1,0,'右']]){
   button(step,name,()=>moveDraft(draft[1]+a*.25,draft[2]+b*.25)).setAttribute('aria-label',label+'に移動')
  }
  const act=row();
  button(act,'回転 ↻',()=>{draft[3]=(draft[3]+1)%4;moveDraft(draft[1],draft[2])});
  button(act,'壁寄せ',()=>{align(draft,R);moveDraft(draft[1],draft[2])});
  if(id===5||id===14){
   button(act,draft[5]?'点灯':'消灯',()=>{
    draft[4]??=0;draft[5]=draft[5]?0:1;room();options()
   })
  }
  if(canTint(id)){
   const paint=button(act,'色・'+colorNames[draft[4]||0],()=>{
    draft[4]=((draft[4]||0)+1)%3;paint.textContent='色・'+colorNames[draft[4]];
    stage.remove(objects.get(id));furniture(draft,true);moveDraft(draft[1],draft[2])
   })
  }
  const actions=row();
  if(data.layout.some(o=>o[0]===id))button(actions,'収納',()=>{record();data.layout=data.layout.filter(o=>o[0]!==id);update();report('収納しました')});
  button(actions,'取消',()=>{draft=null;drag=null;room();panel()});
  placeButton=button(actions,'ここに置く',()=>{
   if(invalid())return;
   record();data.layout=data.layout.filter(p=>p[0]!==id).concat([draft]);update();report('配置を保存しました')
  },true);
  moveDraft(draft[1],draft[2])
 }
 function confirmAction(text,label,fn){
  const el=$('choice27');el.replaceChildren();el.append(text+' ');
  button(el,'取消',options);button(el,label,fn,true)
 }
 function plans(list){
  for(const [i,plan] of data.plans.entries()){
   const row=document.createElement('div');row.className='plan28';
   const name='部屋 '+(i+1),tag=document.createElement('span');
   tag.textContent=name+(plan?'　'+plan.layout.length+'点':'　空き');
   if(plan)tag.style.borderColor='#'+walls[plan.wall];
   row.append(tag);list.append(row);
   const write=()=>{data.plans[i]=snapshot(data);save();panel();report(name+' に保存しました')};
   button(row,plan?'上書き':'保存',()=>plan?confirmAction(name+' を更新？','上書きする',write):write());
   button(row,'呼び出す',()=>{record();recall(plan);report(name+' に模様替えしました')},true).disabled=!plan
  }
 }
 function panel(){
  clerk.el.hidden=tab!==1||!!draft;
  $('tools27').classList.toggle('shop30',!clerk.el.hidden);
  const list=$('list27');list.replaceChildren();list.hidden=!!draft;
  list.classList.toggle('plans28',tab===3);
  $('undo28').disabled=!!draft||!past.length;$('redo28').disabled=!!draft||!future.length;
  document.querySelectorAll('#tools27 nav button').forEach((b,i)=>{b.classList.toggle('active',i===tab);b.disabled=!!draft;b.onclick=()=>switchTab(i)});
  if(draft){options();return}
  if(tab===3)plans(list);
  else if(tab===2){
   for(const [k,t,labels,swatches] of [['wall','壁',['若葉','テラコッタ','海','砂色','桜','藤','深緑'],walls],['floor','床',['オーク','くるみ','白木','流木','赤樫'],floors.map(f=>f[1])],['light','光',['夕暮れ','昼','夜'],['ffba72','ffefbd','7390d7']]]){
    for(const [i,name] of labels.entries()){
     const b=button(list,t+'・'+name,()=>{if(data[k]===i)return;record();data[k]=i;update();if(volatile)report('')},data[k]===i);
     b.style.setProperty('--chip','#'+swatches[i]);b.className+=' chip28'
    }
   }
   const cost=150+data.level*100;
   if(data.level<2)button(list,'増築 '+formatPB(cost),()=>{
    if(data.money<cost){say(shortMessage);$('choice27').textContent='あと '+formatPB(cost-data.money)+' で増築できます';return}
    confirmAction('増築しますか？',formatPB(cost)+' で増築',()=>{
     if(!payPB(data,cost))return say(shortMessage);
     data.level++;update();report('おうちが広くなりました')
    })
   },true);
  }else for(const [id,[name,,,price]] of catalog.entries()){
   const own=data.owned.includes(id);
   if(tab===0&&!own)continue;
   const b=button(list,name,()=>{
    if(!own){
     $('choice27').replaceChildren();
     if(!clerk.quote(name,price,data.money))return;
     confirmAction('',formatPB(price)+' で購入',()=>{
      if(data.owned.includes(id))return;
      if(!payPB(data,price)){clerk.quote(name,price,data.money);return}
      data.owned.push(id);save();switchTab(0);select(id);report('ありがとう！ 床をタップして置いてね')
     });return
    }
    if(tab!==0)switchTab(0);select(id)
   });
   b.dataset.item=id;
   const img=document.createElement('img');img.src=icons[id];img.alt='';img.draggable=false;b.prepend(img);
   const sub=document.createElement('small');sub.textContent=tab===0?(objects.has(id)?'配置中':'収納中'):(own?'所持':formatPB(price));
   b.append(sub)
  }
  list.scrollTop=scroll[tab];options()
 }
 $('list27').onscroll=()=>{if(tab>=0&&!draft)scroll[tab]=$('list27').scrollTop};
 function switchTab(i){
  if(draft)return say('「ここに置く」か「取消」を選んでね');
  if(i<0&&!free(x,z)){x=0;z=R-.6}
  $('history28').hidden=i<0;
  if(i>=0)say('');
  reset();sleep=null;draft=null;tab=i;root.classList.toggle('editing',i>=0);$('joy27').hidden=i>=0;$('tools27').hidden=i<0;
  $('edit27').textContent=i<0?'模様替え':'完了';room();if(i>=0)panel()
 }
 const space=$('space27'),ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
 function point(e){
  if(tab!==0)return;
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam);
  if(!draft){
   const hits=ray.intersectObjects([...objects.values()],true);
   if(hits.length)for(const [id,g] of objects)if(hits[0].object.parent===g){select(id);return}
  }else if(ray.ray.intersectPlane(floor,hit)){
   moveDraft(hit.x+(drag?.dx||0),hit.z+(drag?.dz||0))
  }
 }
 space.onpointerdown=e=>{
  if(tab!==0||drag!==null||!e.isPrimary)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,old:draft?.slice()};
  space.setPointerCapture(e.pointerId);point(e);
  if(!drag.old&&draft){
   drag.old=draft.slice();
   if(ray.ray.intersectPlane(floor,hit)){drag.dx=draft[1]-hit.x;drag.dz=draft[2]-hit.z}
  }
 };
 space.onpointermove=e=>{
  if(draft&&drag?.id===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>3)point(e)
 };
 function cancelDrag(){
  if(drag?.old&&draft)moveDraft(drag.old[1],drag.old[2]);
  drag=null
 }
 space.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null};
 space.onlostpointercapture=space.onpointercancel=e=>{if(drag?.id===e.pointerId)cancelDrag()};
 const joy=$('joy27');
 function reset(){cancelDrag();keys.clear();dx=dz=0;owner=null;joy.firstChild.style.transform=''}
 function stick(e){
  const r=joy.getBoundingClientRect(),a=e.clientX-r.x-r.width/2,b=e.clientY-r.y-r.height/2,n=Math.hypot(a,b);
  dx=n<6?0:a/Math.max(28,n);dz=n<6?0:b/Math.max(28,n);joy.firstChild.style.transform='translate('+dx*26+'px,'+dz*26+'px)'
 }
 joy.onpointerdown=e=>{if(owner!==null)return;owner=e.pointerId;joy.setPointerCapture(owner);stick(e)};
 joy.onpointermove=e=>{if(e.pointerId===owner)stick(e)};
 for(const k of ['pointercancel','pointerup','lostpointercapture'])window.addEventListener(k,e=>{if(e.pointerId===owner)reset()},true);
 for(const k of ['blur','pagehide','resize','orientationchange'])window.addEventListener(k,reset);
 document.addEventListener('visibilitychange',reset);
 for(const k of ['touchend','touchcancel'])window.addEventListener(k,e=>{if(owner!==null&&![...e.touches].some(t=>joy.contains(t.target)))reset()},true);
 window.addEventListener('keydown',e=>{if(!root.hidden){if(e.code==='Escape'){if(draft){reset();draft=null;room();panel()}else if(tab>=0)switchTab(-1);else exit();return}if(tab<0)keys.add(e.code)}});
 window.addEventListener('keyup',e=>keys.delete(e.code));
 $('edit27').onclick=()=>switchTab(tab<0?0:-1);
 $('rest27').onclick=()=>{sleep=sleep?null:near;reset()};
 function transition(fn){
  if(busy)return;busy=true;fade.style.opacity=1;
  setTimeout(()=>{fn();fade.style.opacity=0;busy=false},200)
 }
 function exit(){if(draft)return say('先に配置を確定するか取り消してね');transition(()=>{root.hidden=true;reset();sleep=null;$('game').classList.remove('indoors');leave()})}
 $('out27').onclick=exit;
 async function open(){
  if(busy||!root.hidden)return;
  if(!model){
   busy=true;door.textContent='おうちを準備中…';
   try{model=await build('mobile',cpu);scene.add(model.anchor)}
   catch{door.textContent='再読み込み';return}finally{busy=false}
  }
  door.textContent='おうちに入る';if(!enter())return;
  transition(()=>{door.hidden=true;door.textContent='おうちに入る';root.hidden=false;$('game').classList.add('indoors');R=4+data.level;x=0;z=R-.6;angle=0;balance();switchTab(-1);say(note||'左下のスティックか WASD で歩こう');note=''})
 }
 door.onclick=open;
 function draw(dt){
  if(!model||root.hidden)return;
  elapsed+=dt;if(!objects.get(14)?.userData.off)finish.animate(objects.get(14),elapsed);
  const a=dx+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),b=dz+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));
  const n=Math.hypot(a,b),step=dt*3.25/Math.max(1,n),walk=n>.05&&tab<0;
  if(walk){sleep=null;angle=Math.atan2(a,b);if(free(x+a*step,z))x+=a*step;if(free(x,z+b*step))z+=b*step}
  near=data.layout.find(p=>[0,1,7,19,23,28].includes(p[0])&&inside(p,x,z,1.1));
  const rest=$('rest27');rest.hidden=tab>=0||!near;rest.textContent=sleep?'起きる':near?.[0]===0?'眠る':near?.[0]===1?'くつろぐ':'座る';
  const {anchor,actions}=model;anchor.visible=tab<0;
  for(const [name,act] of Object.entries(actions)){act.setEffectiveWeight(name===(walk?'Walk':'Idle')?1:0);act.time=(elapsed*(walk?1.7:.35)%1)*act.getClip().duration}
  model.sample();model.sleeping.visible=sleep?.[0]===0;
  const blink=model.sleeping.visible?1:0;
  for(const l of model.lids)if(l.previous!==blink){l.previous=blink;l.changes.forEach((pair,i)=>{const v=pair[blink];l.pos.setXYZ(i,v.x,v.y,v.z)});l.pos.needsUpdate=true}
  under.visible=!cpu&&!sleep&&tab<0;under.position.set(x,.063,z);
  anchor.position.set(x,0,z);anchor.rotation.set(0,angle,0,'YXZ');anchor.scale.setScalar(1);
  if(sleep){
   const [id,u,v,r]=sleep;anchor.position.set(u,({0:1.08,1:.67,7:.54,19:.5,23:.64,28:.63})[id],v);anchor.rotation.set(id?.13:-1.35,r*Math.PI/2,0,'YXZ');anchor.scale.y=(id?.79:.84)+Math.sin(elapsed*2)*.018;
   if(id!==0){
    anchor.rotation.x=.07+.055*Math.sin(elapsed*1.9);
    anchor.rotation.z=.045*Math.sin(elapsed*1.25)
   }
  }
  const W=canvas.clientWidth,H=canvas.clientHeight,r=space.getBoundingClientRect(),ratio=r.width/r.height;
  if(!r.height)return;
  cam.aspect=ratio;
  const edit=tab>=0,dist=edit?(R+1.25)*Math.max(1,1/ratio)*3.45:Math.max(9.15,6.95/ratio);
  const cx=edit?0:anchor.position.x*.7,cz=edit?0:anchor.position.z*.56;
  cam.position.set(cx,dist*(edit?.9:.535),cz+dist*(edit?.436:.845));cam.lookAt(cx,edit?0:1.03,cz);
  const cr=canvas.getBoundingClientRect();
  cam.setViewOffset(r.width,r.height,cr.left-r.left,cr.top-r.top,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  renderer.render(scene,cam)
 }
 return {draw,open,offer(v){door.hidden=!v},get pb(){return data.money},reward(){const amount=deliver(data);save();return amount}};
}
