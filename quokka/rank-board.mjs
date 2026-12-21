const hostPath=new URL('./api/quokka/',import.meta.url);
async function api(path,body,legacy=false){
 const headers=body?{'Content-Type':'application/json'}:{};
 const r=await fetch(new URL((legacy?'':'points/')+path,hostPath),{method:body?'POST':'GET',...(body?{body:JSON.stringify(body)}:{}),headers,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(9000)});
 let out;try{out=await r.json();}catch{throw Error('ランキングに接続できません。');}
 if(!r.ok)throw Error(out.error??'ランキングに接続できません。');
 return out;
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
   name.textContent=row.nickname;score.textContent=row.score+(archive?'個':'点');
   li.append(name,score);list.append(li);
  }
  $('rank-none').hidden=!!list.childElementCount;
 }
 async function open(mode){
  const n=++view;form.hidden=archive||mode!=='result'||!finish||saved;
  $('rank-points-tab').setAttribute('aria-pressed',String(!archive));$('rank-count-tab').setAttribute('aria-pressed',String(archive));submit.disabled=busy;
  $('rank-personal').textContent=mode==='result'&&finish&&!archive?'今回の記録：'+finish.score+'点（写真 '+finish.photos+'枚）':'';
  hint.textContent='ランキングを読み込み中…';list.replaceChildren();$('rank-none').hidden=true;
  try{const data=await api('board',null,archive);if(n!==view)return;fill(data);hint.textContent='';}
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
   if(!run)throw Error('開始時にオンライン接続できなかったため、この回は登録できません。');
   const data=await api('submit',{id:run.id,nickname:name,score:f.score,photos:f.photos,parts:f.parts});
   try{localStorage.setItem('quokka-rank-name',name);}catch{}
   if(f!==finish||n!==view)return;
   saved=true;form.hidden=true;fill(data);
   hint.textContent='登録できたよ。このブラウザの最高記録：'+(data.best?.score??f.score)+'点。';
  }catch(e){if(f===finish&&n===view)hint.textContent=e.message||'登録できませんでした。';}
  finally{busy=false;submit.disabled=saved;}
 });
 return {
  start(){finish=null;saved=false;ticket=api('start',{}).catch(()=>null);},
  end(score,photos,parts){finish={score,photos,parts:[...parts]};},
  show(from){source=from;archive=false;void open(from);},
  close(){++view;},
 };
}
