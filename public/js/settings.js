// Menú de configuración.
import {totals} from './logic.js';
import {license} from './license.js';
import {icon} from './html.js';
import {show} from './dom.js';
import {brands} from './brands.js';
import {upcoming, data} from './store.js';
import {planMessage} from './premium.js';
import {calendarStale} from './reminders.js';

export function settings(){
 const soon=upcoming();
 show('Configuración',`<div id="settingsView"><button class="summary" data-a="bell">${icon('bell')}<div><strong>Próximos 7 días</strong><p>${soon.items.length?soon.items.length+(soon.items.length===1?' cobro · ':' cobros · ')+totals(soon.items).join(' + '):'Sin cobros previstos'}</p></div>${icon('next')}</button>
 <button class="settings" data-a="all">${icon('list')}<span>Mis suscripciones</span><b>${data.length}</b>${icon('next')}</button>
 <button class="settings" data-a="new">${icon('plus')}<span>Catálogo de servicios</span><b>${brands.length}</b>${icon('next')}</button>
 <button class="settings" data-a="premium"><span class="diamond">◇</span><span>Mi plan</span><b>${planMessage(license())}</b>${icon('next')}</button>
 <button class="settings" data-a="widget">${icon('cal')}<span>Avisos y widget</span>${!license().premium?'<small>Premium</small>':calendarStale()?'<small>Actualizar</small>':''}${icon('next')}</button>
 <button class="settings" data-a="import"><svg class="ico" viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5"/></svg><span>Importar lista</span>${icon('next')}</button>
 <button class="settings" data-a="sync"><svg class="ico" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg><span>Datos y respaldo</span>${icon('next')}</button>
 <button class="settings" data-a="privacy"><svg class="ico" viewBox="0 0 24 24"><path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/></svg><span>Privacidad</span>${icon('next')}</button></div>`)
}
