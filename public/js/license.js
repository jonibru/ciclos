// The calendar backup deliberately excludes these two keys.
const identity='ciclos.device.v1', cache='ciclos.pass.v1';
const grace=72*3600000;
export const limit=5;
export const formatCode=code=>code.match(/.{4}/g)?.join('-')||'';
export function license(){
 try{
  const entry=JSON.parse(localStorage.getItem(cache));
  if(entry&&entry.id===localStorage.getItem(identity)&&/^[0-9A-F]{12}$/.test(entry.code)){
   const age=Date.now()-entry.checked;
   const paid=['active','gift'].includes(entry.state);
   return {...entry,premium:paid&&age>=0&&age<grace,expired:paid&&(age<0||age>=grace)};
  }
 }catch{}
 return {state:'free',code:'',premium:false};
}
export const allowed=(size,pass=license())=>size<=limit||pass.premium;
let pending=null;
export async function check(apply=false){
 if(pending){await pending.catch(()=>{});if(!apply)return license()}
 pending=load(apply);
 try{return await pending}finally{pending=null}
}
async function load(apply){
 let id;
 try{
  id=localStorage.getItem(identity);
  if(!id&&!apply)return license();
  if(!id){
   id=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
   localStorage.setItem(identity,id);
  }
 }catch{throw Error('Habilitá el almacenamiento de este sitio para pedir Premium.')}
 let json,response;
 try{
  response=await fetch('/api/license',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(10000),
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action:apply?'request':'status',token:id})});
  json=await response.json();
 }catch{throw Error('No se pudo conectar. Revisá tu conexión e intentá de nuevo.')}
 if(!response.ok||!['active','gift','free','pending','revoked'].includes(json.state))throw Error(json.error||'Respuesta inválida.');
 if(localStorage.getItem(identity)===id)localStorage.setItem(cache,JSON.stringify({...json,id,checked:Date.now()}));
 return license();
}
export function monitor(refresh){
 let last=0;
 const run=()=>{
  if(document.hidden||Date.now()-last<8000)return;
  last=Date.now();
  const old=license();
  check().then(p=>{if(old.state!==p.state||old.expired!==p.expired)refresh(p)}).catch(()=>{});
 };
 addEventListener('storage',e=>{if([identity,cache].includes(e.key))refresh(license())});
 addEventListener('online',run);
 document.addEventListener('visibilitychange',run);
 setInterval(()=>{if(license().state==='pending')run()},30000);
 setInterval(run,3600000);
 run();
}

// Precio y contacto los define el administrador. La última respuesta queda guardada para verla sin conexión.
const offerKey='ciclos.offer.v1';
export function offer(){
 try{
  const o=JSON.parse(localStorage.getItem(offerKey));
  return {cents:Number.isSafeInteger(o.cents)&&o.cents>0?o.cents:0,before:Number.isSafeInteger(o.before)&&o.before>o.cents?o.before:0,currency:o.currency||'ARS',
   whatsapp:/^[1-9]\d{9,14}$/.test(o.whatsapp)?o.whatsapp:'',link:/^https:\/\//.test(o.link)?o.link:''}
 }catch{return {cents:0,before:0,currency:'ARS',whatsapp:'',link:''}}
}
export async function loadOffer(){
 const before=JSON.stringify(offer());
 const response=await fetch('/api/license',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(10000),
  headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'offer'})});
 if(!response.ok)throw Error('Precio no disponible');
 localStorage.setItem(offerKey,JSON.stringify(await response.json()));
 return JSON.stringify(offer())!==before
}
