// Avisos antes del cobro y widget, a través del calendario del celular.
import {shift, money} from './logic.js';
import {makeICS} from './calendar.js';
import {button} from './html.js';
import {$, toast, show} from './dom.js';
import {exportable, data} from './store.js';
import {render} from './home.js';

export const noticeKey='ciclos.avisos.v1';
export const noticeDays={1:'1 día antes, a las 9',3:'3 días antes, a las 9',7:'7 días antes, a las 9',0:'El mismo día, a las 9',none:'Sin aviso'};
export const listMark=()=>JSON.stringify(data.filter(s=>!s.paused).map(s=>[s.name,s.cents,s.currency,s.frequency,s.start]));
export function noticePrefs(){
 try{
  const p=JSON.parse(localStorage.getItem(noticeKey))||{};
  return {days:Object.hasOwn(noticeDays,p.days)?String(p.days):'1',price:p.price===true,mark:typeof p.mark==='string'?p.mark:null}
 }catch{return {days:'1',price:false,mark:null}}
}
// Avisa si la lista cambió después de la última descarga, porque el calendario no se entera solo.
export const calendarStale=()=>{const {mark}=noticePrefs();return mark!==null&&mark!==listMark()};
export function widgets(){
 const active=exportable(),prefs=noticePrefs();
 const isApple=/iPhone|iPad|iPod/i.test(navigator.userAgent);
 show('Avisos y widget',`
 <p>Pasá tus cobros al calendario del celular para recibir un aviso antes de cada uno y verlos en un widget.</p>
 ${calendarStale()?'<p class="planLine">Tu lista cambió desde la última descarga</p>':''}
 ${active.length?`<label>¿Cuándo querés el aviso?<select id="noticeDays">${[1,3,7,0,'none'].map(k=>`<option value="${k}" ${String(k)===prefs.days?'selected':''}>${noticeDays[k]}</option>`).join('')}</select></label>
 <label class="checkPrice"><input id="showPrice" type="checkbox" ${prefs.price?'checked':''}>Incluir importes junto a los nombres</label>
 <div class="actions">${button('ics','Descargar calendario (.ics)','black')}</div>`:`<p class="hint">Primero agregá un servicio activo.</p>${button('new','Elegir servicios','black')}`}
 <div class="guide">
 <h3>Cómo agregarlo</h3>
 <details ${isApple?'':'open'}><summary>Google Calendar</summary><p>Hacelo desde una computadora. Google no permite importar desde la app del celular.</p>
 <ol><li>En <a href="https://calendar.google.com/calendar/u/0/r/settings/createcalendar" rel="noreferrer" target="_blank">Google Calendar</a>, creá un calendario llamado <b>Ciclos</b>.</li>
 <li>En Configuración, elegí ese calendario y buscá <b>Notificaciones de eventos de todo el día</b>. Agregá una con el mismo plazo que elegiste acá. Hacelo antes de importar.</li>
 <li>En <a href="https://calendar.google.com/calendar/u/0/r/settings/export" rel="noreferrer" target="_blank">Importar y exportar</a>, elegí el archivo y el calendario Ciclos.</li>
 <li>Abrí un cobro y comprobá que tenga su notificación. En el celular, permití las notificaciones de Google Calendar.</li></ol></details>
 <details ${isApple?'open':''}><summary>Calendario de iPhone</summary><ol><li>Descargá el archivo y abrilo desde Descargas o desde la app Archivos.</li><li>Tocá <b>Agregar todos</b>. Si podés elegir, usá un calendario aparte llamado Ciclos.</li><li>Abrí un cobro y comprobá que tenga su alerta.</li></ol></details>
 <h3>Cómo agregar el widget</h3>
 <p>Mantené presionado un espacio vacío de la pantalla de inicio. En Android elegí <b>Widgets</b> y en iPhone <b>Editar → Agregar widget</b>. Después buscá tu calendario y elegí un diseño.</p>
 <h3>Si cambiás tu lista</h3>
 <p>El calendario no se actualiza solo. Para no repetir cobros, eliminá el calendario Ciclos, crealo de nuevo e importá el archivo nuevo.</p></div>`)
}
export function saveICS(){
 const rows=exportable();
 if(!rows.length)return;
 const days=$('#noticeDays').value,price=$('#showPrice').checked;
 const url=URL.createObjectURL(new Blob([makeICS(rows,money,shift,price,days==='none'?null:Number(days))],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='Ciclos.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 try{localStorage.setItem(noticeKey,JSON.stringify({days,price,mark:listMark()}))}catch{}
 render();toast('Archivo descargado. Seguí los pasos para agregarlo.')
}
