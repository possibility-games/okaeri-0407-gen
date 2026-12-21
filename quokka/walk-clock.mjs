export const WALK_PHASE_SECONDS=180;
const parts=[
 Object.freeze({name:'朝',index:0}),
 Object.freeze({name:'夕方',index:2}),
 Object.freeze({name:'夜',index:3}),
];
export function walkPart(seconds){
 return parts[Math.floor(Math.max(0,seconds)/WALK_PHASE_SECONDS)%parts.length];
}
export const usesWalkClock=s=>s.walk&&!s.challenge&&!s.day;
export function addWalkTime(seconds,elapsed,isActive,isVisible){
 return isActive&&isVisible ? seconds+Math.max(0,elapsed) : seconds;
}
