import * as T from './vendor/three.module.min.js';
// Cross-section rings, baked colour and wrinkles for both WebGL and light Canvas renderer.
export function profile(rings, n, shade, shape){
 const p=[],c=[],uv=[],ix=[];
 for(let j=0;j<rings.length;j++){
  const [y,w,d,z=0]=rings[j];
  for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2; let x=w*Math.sin(a),xx=z+d*Math.cos(a),yy=y;
   if(shape)[x,yy,xx]=shape(x,yy,xx,a,j);
   p.push(x,yy,xx); uv.push(i/n,j/(rings.length-1)); c.push(...shade(x,yy,xx,a,j));
   if(j&&i){const k=j*(n+1)+i;ix.push(k-n-2,k-n-1,k-1,k-n-1,k,k-1);}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 return g;
}
export function grain(x,y,z){
 return Math.sin(x*79+y*131+z*57)*Math.sin(x*187-y*47+z*123);
}
