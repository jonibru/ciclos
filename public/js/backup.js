// Copia de respaldo: exportar, compartir e importar.
import {money, readRecord} from './logic.js';
import {esc, button} from './html.js';
import {$, show} from './dom.js';
import {hostOf} from './brands.js';
import {setData, data} from './store.js';
import {checkCount} from './premium.js';
import {persist} from './editor.js';

export const file=document.createElement('input');
file.type='file';file.accept='.txt,.json';file.id='file';document.body.append(file);
export function sync(){
 show('Datos y respaldo',`<p>Tu lista se guarda en este dispositivo. Exportá una copia antes de borrar datos o cambiar de celular.</p>
 <p>El respaldo no incluye tu licencia.</p>
 <div class="actions">${button('export','Descargar copia','black')}${navigator.canShare?.({files:[snapshot()]})?button('share','Compartir lista…'):''}${button('import','Importar una copia')}</div><p class="hint">La copia incluye nombres, importes y fechas. También podés usarla para pasar los datos a otro dispositivo.</p>`)
}
export function snapshot(){
 const savedAt=new Date().toISOString();
 const text=JSON.stringify({format:'ciclos-v1',savedAt,subscriptions:data},null,2);
 return new File([text],'Ciclos-suscripciones-'+savedAt.replace(/\D/g,'').slice(0,14)+'.txt',{type:'text/plain'})
}
export async function share(){
 try { await navigator.share({title:'Copia de mis suscripciones',files:[snapshot()]}) }
 catch(err){if(err.name!=='AbortError')$('#modal .error').textContent='Descargá el archivo y compartilo desde tus archivos.'}
}
export function download(){
 const f=snapshot(),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let incoming;
file.onchange=async()=>{
 const source=file.files[0];if(!source)return;
 file.value='';
 try{
  if(source.size>2000000)throw Error();
  const raw=JSON.parse(await source.text());
  if(raw.format!=='ciclos-v1'||!Array.isArray(raw.subscriptions))throw Error();
  incoming=raw.subscriptions.map(s=>({...readRecord(s),id:crypto.randomUUID?.()||String(Math.random()),website:hostOf(s.website)}));
  if(!checkCount(incoming.length))return;
  show('Importar copia',`<p>${data.length?'Vas a reemplazar los datos locales por':'Se van a importar'} ${incoming.length} suscripciones de la copia.</p><p>${incoming.map(s=>esc(s.name)+' · '+money(s.cents,s.currency)).join('<br>')}${incoming.some(s=>s.website)?'</p><p>Se solicitarán a Google los íconos de los dominios incluidos.':''}</p><div class="actions">${button('confirmImport',data.length?'Reemplazar lista':'Importar lista','black')}${button('close','Cancelar')}</div>`)
 }catch{show('No se pudo importar','<p>Elegí una lista válida exportada desde este calendario.</p>'+button('import','Reintentar'))}
};
export function confirmImport(){
 if(!checkCount(incoming.length))return;
 setData(incoming);persist()
}
