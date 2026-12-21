export function guidedFood(s,f,available){return !!f&&!f.secret&&!f.bonus&&!f.done&&available(s,f);}
export function nearestFood(s,available,prior=null,goal='near'){
 if(s.carry||(!s.rankedDay&&s.got>=3))return null;
 const high=s.rankedDay&&goal==='high';
 const priority=f=>high?(f?.value??0):0;
 let best=null,bestDistance=Infinity;
 for(const f of s.foods){
  if(!guidedFood(s,f,available))continue;
  const d=Math.hypot(f.x-s.x,f.y-s.y);
  if(priority(f)>priority(best)||priority(f)===priority(best)&&d<bestDistance){best=f;bestDistance=d;}
 }
 if(best&&prior&&priority(best)===priority(prior)&&guidedFood(s,prior,available)&&Math.hypot(prior.x-s.x,prior.y-s.y)<bestDistance+13)return prior;
 return best;
}
