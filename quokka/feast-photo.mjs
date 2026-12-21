const KEY='quokka-feast-photo-1';
export function earnedPhoto(s){return s.challenge===true&&s.phase==='win'&&s.got===3&&s.photos===0;}
function valid(p){
 return !!p&&typeof p.image==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.image)&&p.image.length<430000
 &&typeof p.date==='string'&&!Number.isNaN(Date.parse(p.date));
}
export function loadPhoto(storage){
 try{const p=JSON.parse(storage.getItem(KEY));return valid(p)?p:null;}catch{return null;}
}
export function storePhoto(storage,s,image,date=new Date()){
 if(!earnedPhoto(s))return null;
 const p={image,date:date.toISOString()};
 if(!valid(p))return null;
 try{storage.setItem(KEY,JSON.stringify(p));return {...p,saved:true};}catch{return {...p,saved:false};}
}
