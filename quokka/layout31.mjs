import {catalog,canTint,walls,floors} from './interior28.mjs';
export const slot='woodland.housing.28',legacy='woodland.housing.27';
export const fresh=()=>({money:120,level:0,wall:0,floor:0,light:0,owned:[0,1,3,4,5,6],layout:[[0,-2.75,-2,0],[1,.25,-2.75,0],[3,3,-2.75,0],[4,0,-.25,0],[5,-1.5,-2.75,0],[6,0,-.5,0]],plans:[null,null,null]});
export const snapshot=({wall,floor,light,layout})=>({wall,floor,light,layout:layout.map(p=>p.slice())});
export function dims([id,,,r]){const [,w,d]=catalog[id];return r%2?[d,w]:[w,d]}
export function inside(p,a,b,m){const [w,h]=dims(p);return Math.abs(p[1]-a)<w/2+m&&Math.abs(p[2]-b)<h/2+m}
export function reason(p,layout,R){
 const [id,a,b]=p,[w,h]=dims(p);
 if(Math.abs(a)+w/2>R-.139999||Math.abs(b)+h/2>R-.139999)return '壁の外です';
 if(id===4)return '';
 if(inside(p,0,R-.6,.6))return '入口を空けてね';
 for(const o of layout){
  if(o[0]===id||o[0]===4)continue;
  const [u,v]=dims(o);
  if(Math.abs(o[1]-a)<(u+w)/2-.010001&&Math.abs(o[2]-b)<(v+h)/2-.010001)return catalog[o[0]][0]+'と重なります'
 }
 return ''
}
const range=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
function readPlan(s,d){
 if(!s||!range(s.wall,walls.length)||!range(s.floor,floors.length)||!range(s.light,3)||!Array.isArray(s.layout)||s.layout.length>d.owned.length)return null;
 const layout=[];
 for(const p of s.layout){
  if(!Array.isArray(p)||![4,5,6].includes(p.length)||!d.owned.includes(p[0])||layout.some(q=>q[0]===p[0])||!Number.isFinite(p[1])||!Number.isFinite(p[2])||!range(p[3],4)||(p.length>=5&&!range(p[4],canTint(p[0])?3:1))||(p.length===6&&(![5,14].includes(p[0])||!range(p[5],2)))||reason(p,layout,4+d.level))return null;
  layout.push(p);
 }
 return snapshot(s)
}
export function parse(raw){
 try{
  const d=JSON.parse(raw);
  if(!d||!range(d.level,3)||!Number.isSafeInteger(d.money)||d.money<0||!Array.isArray(d.owned)||d.owned.length>catalog.length||new Set(d.owned).size!==d.owned.length||!d.owned.every(id=>range(id,catalog.length)))return null;
  const plan=readPlan(d,d);
  if(!plan)return null;
  const plans=[0,1,2].map(i=>readPlan(d.plans?.[i],d));
  return {...plan,level:d.level,money:d.money,owned:d.owned.slice(),plans}
 }catch{return null}
}
export function load(){
 try{
  const current=localStorage.getItem(slot),backup=localStorage.getItem(slot+'.bak'),old=localStorage.getItem(legacy);
  for(const [raw,note] of [[current,''],[backup,'前回のバックアップを復元しました'],[old,'27版のおうちを読み込みました']]){
   const data=parse(raw);if(data)return {data,note}
  }
  return {data:fresh(),note:current||backup||old?'保存データを読み込めませんでした':''}
 }catch{return {data:fresh(),volatile:true,note:'保存できない環境です'}}
}
export function persist(data){
 const next=JSON.stringify(data);
 if(!parse(next))throw Error('Invalid room');
 const previous=localStorage.getItem(slot);
 if(previous===next)return;
 if(parse(previous))localStorage.setItem(slot+'.bak',previous);
 localStorage.setItem(slot,next)
}
export function limits(p,R){return dims(p).map(w=>Math.floor((R-.14-w/2+1e-8)*4)/4)}
export function align(p,R){
 const m=limits(p,R),axis=Math.abs(p[1])-m[0]>=Math.abs(p[2])-m[1]?0:1;
 p[axis+1]=(p[axis+1]>0?1:-1)*m[axis]
}
