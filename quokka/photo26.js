import {T,Y} from './world.js';
export function photoStudio($,source,camera,player,paint,resume){
 const layer=$('studio'),frame=$('capture26'),ctx=frame.getContext('2d'),mask=document.createElement('canvas'),mc=mask.getContext('2d');
 const target=new T.Vector3(),eye=new T.Vector3();
 let a=0,pitch=.23,drag=null,dirty=false,shift=0;
 const studio={active:false,phase:0,draw,close,pose(){
  target.copy(player.root.position);target.y+=.71+shift;
  const r=Number($('distance26').value);
  eye.set(target.x+Math.sin(a)*r*Math.cos(pitch),target.y+Math.sin(pitch)*r,target.z+Math.cos(a)*r*Math.cos(pitch));
  eye.y=Math.max(eye.y,Y(eye.x,eye.z)+.16);
  camera.position.copy(eye);camera.lookAt(target);camera.updateMatrixWorld();
 }};
 function draw(){
  dirty=false;if(!studio.active)return;
  paint();
  const w=source.width,h=source.height;
  if(frame.width!==w||frame.height!==h){frame.width=mask.width=w;frame.height=mask.height=h;}
  const b=Number($('blur26').value)*w/960;
  ctx.drawImage(source,0,0);
  if(b>0){
   mc.clearRect(0,0,w,h);mc.filter='blur('+b+'px)';mc.drawImage(source,0,0);mc.filter='none';
   const centre=player.root.position.clone();centre.y+=.71;centre.project(camera);
   const x=(centre.x+1)*w*.5,y=(1-centre.y)*h*.5,r=h*1.05/Number($('distance26').value);
   const gradient=mc.createRadialGradient(x,y,r*.56,x,y,r*1.16);
   gradient.addColorStop(0,'#000');gradient.addColorStop(1,'#0000');
   mc.globalCompositeOperation='destination-out';mc.fillStyle=gradient;mc.fillRect(0,0,w,h);mc.globalCompositeOperation='source-over';
   ctx.drawImage(mask,0,0);
  }
 }
 function queue(){if(!dirty){dirty=true;requestAnimationFrame(draw);}}
 function close(){
  if(!studio.active)return;
  studio.active=false;drag=null;layer.hidden=true;layer.classList.remove('clean');
  resume();
 }
 $('open26').onclick=()=>{
  studio.active=true;layer.hidden=false;studio.phase=Number($('hour26').value);
  a=player.root.rotation.y+.19;pitch=.16;shift=0;$('height26').value=0;
  draw();$('exit26').focus();
 };
 $('exit26').onclick=close;
 $('hour26').onchange=e=>{studio.phase=Number(e.target.value);queue();};
 $('height26').oninput=e=>{shift=+e.target.value;queue();};
 $('distance26').oninput=$('blur26').oninput=queue;
 $('clear26').onclick=()=>layer.classList.add('clean');
 frame.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId,travel:0};frame.setPointerCapture(e.pointerId);};
 frame.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  drag.travel+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
  a-=dx*.009;pitch=T.MathUtils.clamp(pitch+dy*.007,-.4,1.32);queue();
 };
 frame.onpointerup=e=>{if(drag&&drag.travel<6)layer.classList.remove('clean');drag=null;};
 frame.onpointercancel=()=>drag=null;
 $('save26').onclick=()=>{
  if(dirty)draw();
  frame.toBlob(blob=>{
   if(!blob)return;
   const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Quokka-'+Date.now()+'.png';
   document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  },'image/png');
 };
 return studio;
}
