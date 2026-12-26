// Medición anónima: un identificador al azar, sin relación con la licencia ni con la lista.
// Solo se envían tres respuestas de sí o no. Nunca servicios, importes, fechas ni cantidades.
const key='ciclos.stats.v1';
const today=()=>new Date(Date.now()-3*3600000).toISOString().slice(0,10);
const signal=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
function load(){
 try{const s=JSON.parse(localStorage.getItem(key));return s&&typeof s==='object'?s:{}}catch{return {}}
}
function save(changes){localStorage.setItem(key,JSON.stringify({...load(),...changes}))}
export const statsOn=()=>!(load().off??signal());
export const noticePending=()=>statsOn()&&!load().seen;
export function noticeSeen(){try{save({seen:true})}catch{}}
async function send(body){
 const r=await fetch('/api/license',{method:'POST',cache:'no-store',keepalive:true,signal:AbortSignal.timeout(10000),
  headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 return r.ok&&(await r.json()).ok===true
}
async function run(flags){
 const s=load();
 if(!statsOn()){
  // Si el pedido de borrado falla, el identificador queda guardado para reintentar al volver.
  if(s.id&&await send({action:'forget',visitor:s.id}))save({id:undefined,day:undefined,sent:undefined});
  return
 }
 const marks=Object.keys(flags).filter(k=>flags[k]),sent=s.sent||[];
 if(s.day===today()&&marks.every(m=>sent.includes(m)))return;
 const id=s.id||Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
 if(!s.id)save({id});
 if(await send({action:'ping',visitor:id,...flags}))save({day:today(),sent:[...new Set([...sent,...marks])]})
}
let queue=Promise.resolve();
export const reportStats=flags=>queue=queue.then(()=>run(flags)).catch(()=>{});
export function setStats(on,flags){
 save({off:!on,seen:true});
 return reportStats(flags)
}
