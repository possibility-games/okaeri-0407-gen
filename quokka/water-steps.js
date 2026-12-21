export function waterSteps(T,scene,Q){
 const ringGeo=new T.RingGeometry(.83,1,21),dropGeo=new T.IcosahedronGeometry(1,0);
 const slots=Array.from({length:6},()=>{
  const ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xe0fff6,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
  const drops=Array.from({length:8},()=>{
   const o=new T.Mesh(dropGeo,new T.MeshBasicMaterial({color:0xc7f6ef,transparent:true,depthWrite:false}));
   o.visible=false;scene.add(o);return o;
  });
  const echo=ring.clone();echo.material=ring.material.clone();scene.add(echo);
  return {ring,echo,drops,t:1,end:.66,x:0,z:0,k:0};
 });
 let i=0;
 function hide(e){e.echo.visible=e.ring.visible=false;e.drops.forEach(o=>o.visible=false);}
 return {
  clear(){i=0;for(const e of slots){e.t=e.end;hide(e);}},
  step(x,z,heavy){
   const e=slots[i++%slots.length];e.t=0;e.x=x;e.z=z;e.k=heavy?1.35:.88;
   e.ring.visible=true;e.ring.position.set(x,Q.WATER+.022,z);
  },
  tick(dt){
   for(const e of slots){
    if(e.t>=e.end)continue;
    e.t+=dt;if(e.t>=e.end){hide(e);continue;}
    const frac=e.t/e.end,scale=(.045+.59*frac)*e.k;
    e.ring.scale.set(scale,scale,1);e.ring.material.opacity=.71*(1-frac)**1.5;
    e.echo.visible=frac>.18;
    if(e.echo.visible){e.echo.position.copy(e.ring.position);e.echo.scale.set(scale*.64,scale*.64,1);e.echo.material.opacity=.44*(1-frac);}
    for(let j=0;j<e.drops.length;j++){
     const a=j*2.4+e.x*.24,spread=e.t*(.83+(j%3)*.28)*e.k;
     const y=e.t*((2.25+(j%3)*.37)*e.k-6.45*e.t);
     const o=e.drops[j];o.visible=y>0;
     if(o.visible){o.position.set(e.x+Math.cos(a)*spread,Q.WATER+.025+y,e.z+Math.sin(a)*spread);o.scale.set(.023,.041,.023);o.material.opacity=.93*(1-frac*.75);}
    }
   }
  },
  active(){return slots.filter(e=>e.t<e.end).length;}
 };
}
