// Alta manual, edición y listado de suscripciones.
import {frequencies, valid, versionAt, changeTerms, togglePause, money, totals, parseAmount, clean} from './logic.js';
import {esc, button, pretty} from './html.js';
import {$, modal, toast, show} from './dom.js';
import {brands, hostOf, logo} from './brands.js';
import {setMonth, setData, setCurrent, defaultCurrency, save, upcoming, today, month, data, current, stored} from './store.js';
import {row, render} from './home.js';
import {checkCount} from './premium.js';
import {track} from './privacy.js';

// Guarda y vuelve a la pantalla principal.
export function persist(){
 save();modal.close();render();track();toast(stored?'Guardado en este dispositivo':'No se pudo guardar. Exportá una copia antes de salir.')
}
export function suggest(){
 const input=$('#form [name=service]'),q=clean(input.value);
 $('#brand-symbol').innerHTML=logo(input.value.trim());
 $('#suggests').innerHTML=brands.filter(b=>!q||b.keys.some(k=>k.includes(q))).slice(0,8).map(b=>`<button type="button" data-a="pick" data-brand="${esc(b.name)}">${logo(b.name)}${esc(b.name)}</button>`).join('');
}
modal.addEventListener("input",e=>{if(e.target.name==='service'||e.target.name==='website')suggest()});
export function pickBrand(name){
 $('#form [name=service]').value=name;$('#form [name=website]').value='';suggest();$('#form [name=price]').focus()
}
export function edit(s=null,d=month===today.slice(0,7)?today:month+'-01'){
 setCurrent(s);
 const opts=(o,value)=>Object.entries(o).map(([k,v])=>`<option value="${k}" ${k===value?'selected':''}>${v}</option>`).join('');
 show(s?'Editar suscripción':'Nueva suscripción',`<form id="form">
 <label>Servicio<span id="brand-preview"><span id="brand-symbol"></span><input name="service" placeholder="Ej. Spotify" required maxlength="60" value="${esc(s?.name||'')}" autocomplete="off"></span></label>
 <div id="suggests" aria-label="Servicios sugeridos"></div>
 <details id="service-host" ${s?.website?'open':''}><summary>Usar el logo de un sitio web</summary><p class="hint">Si no aparece el logo, ingresá su dominio. Al guardar, se consulta el ícono en Google con ese dominio.</p><input name="website" inputmode="url" autocomplete="off" autocapitalize="none" placeholder="ejemplo.com" aria-label="Dominio del servicio" maxlength="180" value="${esc(s?.website||'')}"></details>
 <div class="pair"><label>Importe<input inputmode="decimal" name="price" required placeholder="0,00" value="${s?(s.cents/100).toFixed(2).replace('.',','):''}"></label><label>Moneda<select name="currency">${opts({ARS:'ARS',USD:'USD',EUR:'EUR'},s?.currency||defaultCurrency())}</select></label></div>
 <label>Primer cobro en el calendario<input name="start" type="date" min="2000-01-01" max="2099-12-31" required value="${s?.start||d}"></label>
 <label>Frecuencia<select name="frequency">${opts(frequencies,s?.frequency||'monthly')}</select></label>
 ${s&&(s.past?.length||s.start<today)?'<label class="checkPrice"><input type="checkbox" name="everything">Corregir también los cobros anteriores</label><p class="hint">Si no lo marcás, el importe y las fechas nuevas valen desde hoy.</p>':''}
 <p class="hint">Si el día no existe en un mes, se usa el último día.</p>
 <div class="actions"><button type="submit" class="black">${s?'Guardar cambios':'Agregar suscripción'}</button></div></form>`);
 suggest();
 if(!s)$('#form [name=service]').focus()
}
export function manage(s,date){
 setCurrent(s);
 const v=date?versionAt(s,date):s;
 const label=date?pretty(date)+' de '+date.slice(0,4):'Desde el '+pretty(s.start)+' de '+s.start.slice(0,4);
 show(s.name,`<div class="line">${logo(s.name,s.website)}<strong>${money(v.cents,v.currency)}</strong></div>
 <div class="line"><b>${label}</b><span>${s.paused?'En pausa':frequencies[v.frequency]}</span></div>
 <div class="actions">${button('edit','Editar suscripción','black')}${button('pause',s.paused?'Reactivar':'Pausar suscripción')}${button('delete','Eliminar','danger')}</div>`)
}
export function showAll(){
 show('Mis suscripciones',data.map(sub=>row({sub},true)).join('')+`<div class="actions">${button('new','Agregar suscripción','black')}</div>`)
}
export function bell(){
 const {first,last,items}=upcoming(),sum=totals(items);
 show('Próximos 7 días',` <h3>Del ${pretty(first).toLowerCase()} al ${pretty(last).toLowerCase()}</h3>${items.map(b=>row(b)).join('')||'<p class="muted">No hay cobros programados para estos días.</p>'}
 ${sum.length?`<div class="line">Total <b>${sum.join(' + ')}</b></div>`:''}
`)
}
export function confirmRemove(){
 show('Eliminar suscripción',`<p>¿Querés eliminar ${esc(current.name)} del calendario?</p><div class="actions">${button('remove','Eliminar definitivamente','danger')}${button('close','Cancelar')}</div>`)
}
export function removeCurrent(){setData(data.filter(s=>s!==current));persist()}
export function pauseCurrent(){togglePause(current,today);persist()}
export function submitForm(form){
 const fields=Object.fromEntries(new FormData(form)),name=fields.service.trim(),cents=parseAmount(fields.price);
 if(!name||!cents||!valid(fields.start)){
  $('#modal .error').textContent='Ingresá un nombre, una fecha y un importe válido, por ejemplo 15.000 o 15.000,50.';return
 }
 const website=hostOf(fields.website);
 if(fields.website?.trim()&&!website){$('#modal .error').textContent='Revisá el dominio del servicio.';return}
 const item={name,cents,frequency:fields.frequency,currency:fields.currency,start:fields.start,website};
 if(!current){if(!checkCount(data.length+1))return;data.push({...item,id:crypto.randomUUID?.()||String(Math.random()),paused:false});setMonth(item.start.slice(0,7))}
 else{if(current.start!==item.start||current.frequency!==item.frequency)setMonth(item.start.slice(0,7));changeTerms(current,item,today,!!fields.everything);Object.assign(current,{name,website})}
 persist()
}
