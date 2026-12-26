// Privacidad y estadísticas anónimas.
import {limit, license} from './license.js';
import {statsOn, noticeSeen, reportStats, setStats} from './stats.js';
import {esc, button} from './html.js';
import {$, show} from './dom.js';
import {data} from './store.js';

export const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
export const milestones=(installed=standalone())=>({installed,added:data.length>0,limited:data.length>=limit&&!license().premium});
export function track(installed){return reportStats(milestones(installed))}
export function privacy(message=''){
 const on=statsOn();
 $('#notice').hidden=true;noticeSeen();
 show('Privacidad',`<p>Tu lista queda en este dispositivo. No vemos qué servicios tenés, cuánto gastás ni cuándo te cobran.</p>
 <p>Para mostrar el total en pesos y dólares, la app consulta la cotización en dolarapi.com. Ese pedido no incluye tu lista ni tus importes.</p>
 <h3>Estadísticas anónimas</h3>
 <p>Para saber cuánta gente usa Ciclos, este navegador envía como máximo una vez por día, y cuando se cumple un paso nuevo:</p>
 <ul class="facts"><li>Un identificador al azar, separado de tu licencia.</li><li>Si la app está instalada.</li><li>Si cargaste alguna suscripción, sin decir cuál.</li><li>Si llegaste al límite gratuito.</li></ul>
 <p>Guardamos el día de cada paso. No guardamos tu dirección IP: para frenar abusos se usa un código que cambia a diario.</p>
 <p class="planLine">${on?'Estadísticas activadas':'Estadísticas desactivadas'}</p>
 <div class="actions">${button('statsToggle',on?'Desactivar y borrar mis estadísticas':'Activar estadísticas')}</div><p class="hint" role="status">${esc(message)}</p>`)
}
export async function toggleStats(){
 const on=!statsOn();
 try{setStats(on,milestones())}catch{$('#modal .error').textContent='El navegador bloqueó el guardado.';return}
 privacy(on?'Gracias por ayudar.':'Ya no se envían datos. Se pidió borrar los anteriores; sin conexión, se completa la próxima vez que abras la app.')
}
