// The PB wallet uses the existing housing balance. It never modifies challenge scores.
export const deliveryPB=25;
export const formatPB=n=>n.toLocaleString('ja-JP')+' PB';
export const shortMessage='可能性が足りないよ';
export function payPB(data,price){
 if(!Number.isSafeInteger(price)||price<=0||!Number.isSafeInteger(data.money)||data.money<price)return false;
 data.money-=price;return true
}
export function deliver(data){
 if(!Number.isSafeInteger(data.money+deliveryPB))return 0;
 data.money+=deliveryPB;return deliveryPB
}

// Inline vector artwork keeps the shop sharp at small sizes and available offline.
export function createClerk(){
 const el=document.createElement('div');el.id='clerk30';el.hidden=true;
 el.innerHTML=`<svg viewBox="0 0 134 119" role="img" aria-label="エプロンをつけた三毛猫の店員" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="fur30" x2="0" y2="1"><stop stop-color="#fffdf1"/><stop offset="1" stop-color="#ffe3bd"/></linearGradient>
  <linearGradient id="apron30" x2="0" y2="1"><stop stop-color="#52947c"/><stop offset="1" stop-color="#236251"/></linearGradient>
  <path id="face30" d="M21 47Q16 22 21 9Q24 5 33 12L51 25Q66 20 81 25L101 10Q109 5 111 14Q114 27 109 46Q120 59 110 72Q100 86 65 86Q32 86 21 73Q10 61 21 47Z"/>
  <clipPath id="mask30"><use href="#face30"/></clipPath>
 </defs>
 <g stroke="#4d3128" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <path fill="url(#fur30)" d="M30 114Q29 85 50 76H86Q102 82 103 114"/>
  <path fill="url(#apron30)" d="M43 82L49 79L55 88H79L85 79L91 83L86 92L92 114H41L47 92Z"/>
  <path fill="#ffce64" d="M56 102Q56 90 67 90Q78 90 78 102Q78 112 67 112Q56 112 56 102Z" stroke-width="2"/>
  <text x="67" y="105" fill="#533423" stroke="none" font-size="11" font-weight="900" font-family="system-ui,sans-serif" text-anchor="middle">PB</text>
  <g class="face30">
   <use href="#face30" fill="url(#fur30)"/>
   <g clip-path="url(#mask30)" stroke="none">
    <path d="M8 5H65Q62 38 51 44Q34 55 14 49Z" fill="#ec9149"/>
    <path d="M71 14H116V52Q88 52 79 41Q75 34 71 14Z" fill="#534946"/>
    <path d="M20 9L41 29M51 17L52 30M46 21L47 32" stroke="#bf6126" stroke-width="3"/>
   </g>
   <use href="#face30" fill="none"/>
   <path d="M26 37L26 18L42 31ZM91 31L105 18L104 38Z" fill="#f69b8e" stroke-width="1.6"/>
   <g fill="#ef9f85" stroke="none"><ellipse cx="35" cy="64" rx="8" ry="4.2"/><ellipse cx="97" cy="64" rx="8" ry="4.2"/></g>
   <g class="blink30" stroke="none">
    <g fill="#35251f"><ellipse cx="46" cy="55" rx="5.5" ry="7.7"/><ellipse cx="86" cy="55" rx="5.5" ry="7.7"/></g>
    <g fill="#fff"><circle cx="48" cy="52.3" r="2.3"/><circle cx="88" cy="52.3" r="2.3"/></g>
   </g>
   <path d="M61 59Q66 56 71 59L66 64Z" fill="#a5524a" stroke-width="1.5"/>
   <path d="M59 68Q66 70 73 68Q70 78 66 78Q62 78 59 68" fill="#ed8776" stroke-width="1.7" class="smile30"/>
   <path d="M55 66Q61 72 66 64Q71 72 77 66M66 64V62" fill="none" stroke-width="2.2"/>
   <path d="M30 59L10 56M29 65L11 68M102 59L122 56M103 65L121 68" stroke-width="2.2"/>
   <path class="worry30" d="M38 46Q44 47 50 42M82 42Q88 47 94 46" fill="none"/>
  </g>
  <path d="M9 107H125V118H9Z" fill="#b27141" stroke-width="2"/>
  <path d="M6 105Q6 102 10 102H124Q128 102 128 106V110H6Z" fill="#f2be76" stroke-width="2"/>
  <path d="M31 109Q24 108 28 99Q33 91 42 95Q51 98 47 108Q44 111 31 109Z" fill="#fff0d6" stroke-width="2.4"/>
  <g class="wave30">
   <path d="M91 100Q94 95 96 88Q94 79 101 77Q105 71 110 76Q119 74 119 84Q119 93 108 104Q100 111 91 100Z" fill="#fff2dc" stroke-width="2.5"/>
   <g fill="#f49b8a" stroke="none"><circle cx="101" cy="84" r="2"/><circle cx="107" cy="80" r="2"/><circle cx="113" cy="83" r="2"/><ellipse cx="107" cy="89" rx="4.7" ry="4"/></g>
  </g>
 </g>
 </svg><div class="talk30" role="status" aria-live="polite" aria-atomic="true"><b></b><span></span></div>`;
 const title=el.querySelector('b'),line=el.querySelector('span');
 const speak=(message,detail,low=false)=>{
  el.classList.toggle('low30',low);title.textContent=message;line.textContent=detail;
 };
 const hello=()=>speak('いらっしゃい！','巣にごはんを届けると ＋'+formatPB(deliveryPB));
 function quote(name,cost,balance){
  if(balance<cost){
   const gap=cost-balance;
   speak(shortMessage,'あと '+formatPB(gap)+' ・ ごはん'+Math.ceil(gap/deliveryPB)+'個分',true);
   return false
  }
  speak(name,'購入後の残高　'+formatPB(balance-cost));return true
 }
 return {el,hello,quote}
}
