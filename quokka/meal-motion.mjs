const ramp=(a,b,t)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
export const mealTime={leaf:.77,sprout:1.01,red:.72,dew:.93,tide:1.12};
export function mealPose(kind,age,busy,full){
 const duration=mealTime[kind]??mealTime.leaf,q=Math.max(0,age),eating=q<duration;
 const strength=(q<.13?ramp(0,.13,q):1-ramp(duration-.16,duration,q))*Number(eating);
 const [tempo,bite,pitch,tilt]=({leaf:[31,.032,.22,.045],sprout:[23,.054,.29,-.07],red:[17,.085,.33,.02],dew:[21,.06,.20,.16],tide:[25,.062,.23,-.16]})[kind]??[25,.045,.22,.02];
 const rock=full&&!busy?ramp(duration+.06,duration+.57,q)*(1-ramp(duration+1.22,duration+1.61,q)):0;
 return {frame:rock>.16?'roll':eating?'chew':'idle',chew:strength*bite*(.4+.6*Math.sin(q*tempo)),bow:strength*pitch,tilt:strength*tilt,roll:rock};
}
