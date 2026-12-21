import * as T from './vendor/three.module.min.js';
import {knee} from './paw-path.mjs';

const down=new T.Vector3(0,-1,0);
const clamp=x=>Math.max(0,Math.min(1,x));
export function cameraGripPose(camera,arms,forearms,anchors){
 const wrist=new T.Vector3(), elbow=new T.Vector3(), direction=new T.Vector3(), lower=new T.Quaternion();
 return function pose(aim, sway=0) {
  const v=clamp(aim), k=v*v*(3-2*v);
  camera.position.set(.014*(1-k),1.09+.53*k+.014*sway*(1-k),.205+.132*k);
  camera.rotation.set(.16+.15*k,.028*sway*(1-k),-.042*(1-k));
  camera.updateMatrix(); // camera and shoulders share the root's coordinate system
  for(let i=0;i<arms.length;i++){
   const arm=arms[i], forearm=forearms[i], a=arm.position;
   wrist.copy(anchors[i].position).applyMatrix4(camera.matrix);
   const bend=knee(a,wrist,.255,.257,{x:(i===0?-1:1)*(.47+.16*k),y:-1,z:-.23});
   elbow.set(bend.x,bend.y,bend.z);
   arm.quaternion.setFromUnitVectors(down,direction.subVectors(elbow,a).normalize());
   lower.copy(arm.quaternion).invert();
   forearm.position.copy(elbow).sub(a).applyQuaternion(lower);
   forearm.quaternion.setFromUnitVectors(down,direction.subVectors(wrist,elbow).normalize().applyQuaternion(lower));
  }
 };
}
