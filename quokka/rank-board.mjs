const hostPath=new URL('https://quokka-island-scores.dryradish3.chatgpt.site/api/quokka/');
let browserId;
function identity(){
 if(browserId)return browserId;
 const key='quokka-rank-device-v1';
 try{browserId=localStorage.getItem(key)}catch{}
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(browserId)){
  browserId=crypto.randomUUID();
  try{localStorage.setItem(key,browserId)}catch{}
 }
 return browserId;
}
async function api(path,body,legacy=false){
 const headers=body?{'Content-Type':'text/plain;charset=UTF-8'}:{};
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const r=await fetch(new URL((legacy?'':'points/')+path,hostPath),{
   method:body?'POST':'GET',...(body?{body:JSON.stringify({...body,player:identity()})}:{}),
   headers,credentials:'omit',cache:'no-store',signal:controller.signal,referrerPolicy:'no-referrer'});
  const out=await r.json();
  if(!r.ok){const error=new Error(out.error||'ランキングに接続できません。');error.server=true;throw error}
  if(path==='start'?!out.id:!Array.isArray(out.rows))throw Error();
  return out;
 }catch(e){
  if(e.server)throw e;
  throw Error('通信できませんでした。接続を確認してもう一度試してね。');
 }finally{clearTimeout(timer)}
}
export function rankBoard($){
 const list=$('rank-rows'),hint=$('rank-status'),form=$('rank-form'),input=$('rank-name'),submit=$('rank-submit'),refresh=$('rank-refresh');
 let ticket=null,finish=null,busy=false,saved=false,view=0,source='menu',archive=false;
 try{input.value=localStorage.getItem('quokka-rank-name')??'';}catch{}
 function fill(data){
  list.replaceChildren();
  for(let i=0;i<(data.rows??[]).length;i++){
   const row=data.rows[i],li=document.createElement('li');
   const name=document.createElement('span'),score=document.createElement('strong');
   name.textContent=row.nickname;score.textContent=row.score+(archive?'個':'点')+' ・ 写真'+row.photos+'枚';
   li.append(name,score);list.append(li);
  }
  $('rank-none').hidden=!!list.childElementCount;
 }
 async function open(mode){
  const n=++view;form.hidden=archive||mode!=='result'||!finish||saved;
  $('rank-points-tab').setAttribute('aria-pressed',String(!archive));$('rank-count-tab').setAttribute('aria-pressed',String(archive));submit.disabled=busy;
  $('rank-personal').textContent=mode==='result'&&finish&&!archive?'今回の記録：'+finish.score+'点（写真 '+finish.photos+'枚）':'';
  hint.textContent='ランキングを読み込み中…';list.replaceChildren();$('rank-none').hidden=true;
  try{const data=await api('board',null,archive);if(n!==view)return;fill(data);hint.textContent=data.rows.length?'上位20名 ・ ブラウザごとの最高記録':'';}
  catch(e){if(n===view)hint.textContent='ランキングを読み込めません。再読み込みを試してね。';}
 }
 refresh.onclick=()=>{if(!busy)void open(source);};
 $('rank-points-tab').onclick=()=>{if(!busy){archive=false;void open(source);}};
 $('rank-count-tab').onclick=()=>{if(!busy){archive=true;void open(source);}};
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||saved||!finish)return;
  const name=input.value.normalize('NFKC').trim();
  if(!name||[...name].length>16||/[\p{C}<>]/u.test(name)){hint.textContent='ニックネームは1〜16文字で入力してね。';return;}
  const t=ticket,f=finish,n=view;busy=true;submit.disabled=true;
  hint.textContent='記録を登録中…';
  try{
   const run=await t;
   if(!run?.id)throw Error('開始時に接続できなかったため、この回は登録できません。次の挑戦から登録できます。');
   const data=await api('submit',{id:run.id,nickname:name,score:f.score,photos:f.photos,parts:f.parts});
   try{localStorage.setItem('quokka-rank-name',name);}catch{}
   if(f!==finish)return;
   if(n!==view){saved=true;if(!archive&&source==='result')void open(source);return;}
   saved=true;form.hidden=true;fill(data);
   hint.textContent='登録できたよ。このブラウザの最高記録：'+(data.best?.score??f.score)+'点。';
  }catch(e){if(f===finish&&n===view)hint.textContent=e.message||'登録できませんでした。';}
  finally{busy=false;submit.disabled=saved;}
 });
 return {
  start(){finish=null;saved=false;ticket=api('start',{}).catch(e=>({error:e.message}));},
  end(score,photos,parts){finish={score,photos,parts:[...parts]};},
  show(from){source=from;archive=false;void open(from);},
  close(){++view;},
 };
}
