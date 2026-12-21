import * as T from './vendor/three.module.min.js';
import {profile,grain} from './character-surface.js';
import {shirtProfiles} from './visitor-body.js';

export const outfits=[
 {hair:'cropped',pack:'roll-top',cloth:'trail-jacket',bag:'#85825b',trim:'#494c39',hem:'#743f31'},
 {hair:'side-part',pack:'sling',cloth:'field-shirt',bag:'#4e646e',trim:'#303e42',hem:'#304858'},
 {hair:'curly',pack:'camera-pack',cloth:'windbreaker',bag:'#987448',trim:'#594536',hem:'#46513c'},
];
const point=a=>new T.Vector3(...a);
const dye=(x,y,z,a)=>{const c=.94+.033*grain(x,y,z)+.034*Math.cos(a*6+y*31);return [c,c*.985,c*.97];};
export function outfitBody(body,index,small,{group,mat,add,block,oval,line,fine}){
 const spec=outfits[index],side=index===1?.054:0;
 const pack=group(body,side,0,0);pack.name=spec.pack;
 const canvas=mat(spec.bag,{vertexColors:true}), trim=mat(spec.trim), clasp=mat('#a69980',{roughness:.61}),shadow=mat('#292b25');
 const path=(p,m,points,r,near=false)=>{
  const curve=new T.CatmullRomCurve3(points.map(point));
  const o=add(p,new T.TubeGeometry(curve,small?8:13,r,small?4:6),m,0,0,0);if(near)fine.push(o);return o;
 };
 const shelves=[
  [[.047,.024,.022,-.16],[.083,.115,.066,-.163],[.133,.151,.086,-.178],[.340,.151,.093,-.181],[.447,.131,.085,-.170],[.500,.116,.052,-.166],[.516,.064,.036,-.169]],
  [[.133,.020,.024,-.146],[.157,.089,.065,-.162],[.205,.130,.076,-.178],[.297,.139,.082,-.177],[.386,.117,.073,-.165],[.423,.074,.046,-.149],[.433,.005,.011,-.143]],
  [[.036,.024,.022,-.158],[.064,.109,.082,-.175],[.106,.147,.106,-.186],[.349,.147,.105,-.183],[.435,.126,.092,-.173],[.478,.072,.062,-.158],[.482,.022,.019,-.150]],
 ][index];
 add(pack,profile(shelves,small?12:20,dye,(x,y,z,a)=>[x*(1+.029*Math.sin(a*5+y*29)),y,z]),canvas,0,0,0);
 if(index===0){
  const roll=oval(pack,trim,0,.504,-.185,.139,.035,.070);
  roll.rotation.z=.025;
  path(pack,trim,[[-.047,.512,-.198],[0,.454,-.26],[.038,.332,-.276]],.011);
  block(pack,clasp,.033,.355,-.277,.043,.025,.014);
  oval(pack,canvas,.147,.19,-.190,.033,.103,.052);
  fine.push(oval(pack,clasp,.155,.280,-.181,.023,.031,.031));
 }else if(index===1){
  path(pack,trim,[[-.093,.326,-.219],[-.071,.300,-.253],[.018,.278,-.263],[.108,.299,-.237]],.007);
  fine.push(line(pack,clasp,[.072,.284,-.264],[.081,.249,-.274],.006));
  oval(pack,trim,.054,.213,-.239,.036,.037,.022);
 }else{
  const pocket=add(pack,profile([[.111,.019,.010,-.245],[.136,.106,.025,-.276],[.171,.12,.035,-.279],[.281,.118,.035,-.282],[.309,.091,.029,-.267],[.317,.025,.007,-.265]],small?10:16,dye),canvas,0,0,0);
  pocket.material=canvas.clone();pocket.material.color.multiplyScalar(.90);
  path(pack,trim,[[-.111,.288,-.293],[-.078,.307,-.313],[.076,.309,-.313],[.112,.291,-.294]],.007);
  fine.push(line(pack,clasp,[-.073,.304,-.318],[-.074,.267,-.320],.006));
  path(pack,trim,[[-.052,.470,-.169],[-.028,.535,-.178],[.034,.536,-.181],[.058,.474,-.167]],.012);
  block(pack,trim,.004,.217,-.317,.058,.028,.009);
 }
 // Contoured shoulder webbing, not detached straps floating over the chest.
 if(index===1){
  path(body,trim,[[-.139,.445,-.061],[-.150,.450,.049],[-.126,.365,.120],[.020,.235,.146],[.172,.117,.064]],.016);
  fine.push(block(body,clasp,.001,.264,.144,.044,.029,.015));
 }else for(const s of [-1,1]){
  path(body,trim,[[s*.122,.430,-.102],[s*.146,.462,-.024],[s*.156,.406,.114],[s*.155,.284,.113],[s*.142,.174,.091]],index===2?.018:.015);
  const buckle=block(body,clasp,s*.153,.271,.125,.040,.034,.017);buckle.rotation.z=-s*.08;fine.push(buckle);
 }
 const hem=mat(spec.hem,{vertexColors:true}), bands=shirtProfiles[index].slice(0,2).map(([y,w,d],i)=>i===0?[y-.004,.232,d+.028]:[y-.023,.222,d+.021]);
 const border=add(body,profile([bands[0],bands[1]],small?14:23,dye),hem,0,0,0);border.name='layered shirt hem';
 if(index!==1){
  path(body,shadow,[[0,.031,.133],[0,.145,.124],[0,.305,.151],[0,.424,.122],[0,.485,.090]],.006);
  fine.push(line(body,clasp,[0,.347,.147],[.007,.319,.150],.006));
 }else{
  path(body,mat('#49606e'),[[0,.053,.122],[0,.161,.119],[0,.305,.136],[0,.455,.110]],.004);
  fine.push(oval(body,clasp,0,.313,.137,.006,.006,.003));
 }
}
export function outfitHair(head,index,small,{mat,add,oval,fine}){
 const shade=['#312b24','#473128','#252120'][index],gloss=mat(shade,{vertexColors:true,roughness:.93});
 const crown=[
 [[.108,.108,.071,-.053],[.150,.119,.089,-.031],[.184,.122,.107,-.017],[.225,.111,.103,-.014],[.253,.084,.077,-.014],[.268,.022,.026,-.009]],
 [[.105,.103,.064,-.056],[.151,.112,.090,-.035],[.188,.120,.108,-.016],[.228,.116,.109,-.012],[.257,.093,.084,-.017],[.279,.052,.052,-.025],[.286,.002,.002,-.030]],
 [[.105,.111,.073,-.053],[.146,.126,.099,-.035],[.182,.128,.111,-.020],[.224,.125,.111,-.018],[.260,.101,.091,-.021],[.289,.065,.063,-.022],[.303,.004,.004,-.020]],
 ][index];
 const hair=add(head,profile(crown,small?24:38,
  (x,y,z,a,j)=>{const strand=index===2?Math.cos(a*15+j*1.11):Math.sin(a*25+j*(index===1?1.9:.47));const c=.92+strand*.09+grain(x,y,z)*.035;return [c*1.055,c,c*.956];},
  (x,y,z,a,j)=>{
   const front=Math.max(0,Math.cos(a)),low=Math.max(0,1-j/3);
   const ripple=index===2?.010*Math.sin(11*a-j*1.7)*Math.sin(.62+j*.79):0;
   const sweep=index===1?.045*Math.max(0,1-Math.abs(x+.037)/.079)*front*low:0;
   return [x+ripple*Math.sin(a)+(index===1?.016*Math.max(0,1-Math.abs(j-4)/3):0),y+front*.065*low-sweep+ripple,z+ripple*Math.cos(a)+(index===1?.014*front*Math.sin(j*.55):0)];
  }),gloss,0,0,0);hair.name=outfits[index].hair;
 if(index===0){
  const cap=oval(head,mat('#8f8468'),0,.252,-.015,.127,.055,.109);cap.rotation.z=.025;
  const bill=oval(head,mat('#a3987b'),0,.208,.103,.119,.015,.113);bill.rotation.x=.15;
  fine.push(oval(head,mat('#b7a587'),0,.304,-.008,.013,.005,.016));
 }
}
