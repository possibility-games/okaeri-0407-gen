import * as T from './vendor/three.module.min.js';
import {profile,grain} from './character-surface.js';
const smooth=(a,b,y)=>{const t=Math.min(1,Math.max(0,(y-a)/(b-a)));return t*t*(3-2*t);};
export const shirtProfiles=[
 [[-.075,.181,.117],[-.032,.183,.124],[.044,.176,.129],[.121,.169,.119],[.196,.186,.129],[.290,.210,.146],[.371,.228,.142],[.428,.227,.118],[.477,.160,.099],[.519,.085,.069]],
 [[-.069,.159,.113],[-.024,.170,.119],[.050,.164,.119],[.132,.160,.112],[.219,.179,.131],[.307,.198,.132],[.377,.213,.133],[.433,.213,.112],[.474,.154,.089],[.517,.084,.066]],
 [[-.074,.194,.122],[-.030,.198,.131],[.045,.186,.132],[.120,.177,.123],[.211,.198,.133],[.314,.219,.146],[.380,.233,.145],[.435,.228,.121],[.479,.162,.099],[.519,.089,.070]],
];
export function pantSkin(parent,thigh,knee,material,index,small){
 const build=[1.00,.93,1.075][index];
 const stations=[[-.444,.050,.052,.006],[-.416,.056,.059,.006],[-.368,.052,.057,.000],[-.297,.060,.064,-.008],[-.209,.070,.078,-.011],[-.126,.073,.075,-.004],[-.060,.064,.066,.012],[0,.076,.072,.014],[.064,.079,.078,.003],[.170,.095,.084,-.008],[.267,.106,.091,-.008],[.330,.108,.097,-.007],[.400,.110,.102,-.006],[.455,.096,.093,-.009],[.493,.067,.077,-.012]];
 const geo=profile(stations.map(([y,w,d,z])=>[y,w*build,d*build,z]),small?12:20,
    (x,y,z,a)=>{const t=.94+.035*Math.cos(a*3+y*17)+.035*Math.cos(a*5-y*29)+.025*grain(x,y,z);return [t,t,t];},
    (x,y,z,a)=>[x*(1+.048*Math.sin(a*5+y*38)),y,z+.004*Math.sin(a*3+y*42)]);
 const mesh=new T.Mesh(geo,material);
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
 const p=geo.attributes.position, rest=p.array.slice(), mix=[];
 for(let i=0;i<p.count;i++){const y=rest[i*3+1];mix.push([smooth(.21,.50,y),1-smooth(-.087,.074,y)]);}
 p.setUsage(T.DynamicDrawUsage);
 const upper=new T.Matrix4(),lower=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3();
 function sync(){
  thigh.updateMatrix();knee.updateMatrix();upper.copy(thigh.matrix);lower.multiplyMatrices(upper,knee.matrix);
  const L=-knee.position.y;
  for(let i=0;i<p.count;i++){
   const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2],[hip,shank]=mix[i];
   a.set(x,y-L,z).applyMatrix4(upper);
   if(shank>0)a.lerp(b.set(x,y,z).applyMatrix4(lower),shank);
   if(hip>0)a.lerp(v.set(thigh.position.x+x,thigh.position.y+y-L,thigh.position.z+z),hip);
   p.setXYZ(i,a.x,a.y,a.z);
  }
  p.needsUpdate=true;geo.computeVertexNormals();
 }
 sync();
 return {mesh,sync};
}
