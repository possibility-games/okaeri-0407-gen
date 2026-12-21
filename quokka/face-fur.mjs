const smooth=(x,a,b)=>{const r=Math.min(1,Math.max(0,(x-a)/(b-a)));return r*r*(3-2*r);};
export function faceFur(x,y,z,muzzle=false,plush=false){
 const q=Math.abs(x);
 const eye=Math.hypot((q-.140)*1.10,(y-.087)*1.43,(z-.217)*.99);
 if(eye<.081)return null;
 // Preserve the nose bridge and a clear band along the smile.
 if(z>.30&&q<.060&&y>-.137&&y<-.005)return null;
 if(z>.288&&q<.155&&Math.abs(y-(-.130+.046*(q/.155)**3))<.032)return null;
 const chin=(1-smooth(y,-.16,-.079))*smooth(z,-.065,.198);
 const cheek=smooth(q,.082,.239)*smooth(z,-.163,.118)*(1-smooth(y,.014,.135));
 const gold=Math.max(cheek,chin*.86);
 const cheekRuff=plush?smooth(q,.143,.255)*smooth(z,-.15,.11)*(1-smooth(y,-.032,.083)):0;
 return {gold:Math.max(gold,cheekRuff*.88),baseLength:plush?Math.min(.061,(muzzle?.014+.029*gold:.020+.052*gold)+.011*cheekRuff):(muzzle?.014+.029*gold:.020+.052*gold),raise:.009+.031*gold+.014*cheekRuff,chin};
}
