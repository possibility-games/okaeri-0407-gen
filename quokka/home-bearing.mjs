export function bearing(dx,dz,forwardX,forwardZ){
 const distance=Math.hypot(dx,dz),f=Math.hypot(forwardX,forwardZ);
 if(distance<1e-6||f<1e-6)return 0;
 return Math.atan2(dz*forwardX-dx*forwardZ,dx*forwardX+dz*forwardZ);
}
export function blendAngle(from,to,t){
 const delta=Math.atan2(Math.sin(to-from),Math.cos(to-from));
 return from+delta*t;
}
