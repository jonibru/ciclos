// Mi plan: cupo gratuito, solicitud y contacto.
import {money, whatsappLink, isMercadoPago} from './logic.js';
import {limit, formatCode, license, allowed, check, offer, loadOffer} from './license.js';
import {esc, button} from './html.js';
import {$, modal, show} from './dom.js';
import {data} from './store.js';
import {render} from './home.js';
import {settings} from './settings.js';

let returnCatalog=false;
export function planMessage(pass){
 if(pass.premium)return 'Premium activo';
 if(pass.expired)return 'Verificar Premium';
 if(pass.state==='pending')return 'Solicitud pendiente';
 return 'Gratis · '+data.length+' de '+limit;
}
export function checkCount(size,back=false){
 if(allowed(size))return true;
 premium(back);return false
}
export const requestText=()=>'Hola, quiero activar Ciclos Premium. Mi código es '+formatCode(license().code);
export function premium(back=false,message='',refresh=true){
 returnCatalog=back;
 const p=license(),code=formatCode(p.code);
 const waiting=p.state==='pending',{cents,currency,whatsapp,link}=offer(),selling=!p.premium&&!p.expired;
 const line=p.premium?'Podés agregar todas las suscripciones que quieras y recibir avisos antes de cada cobro con tu calendario.':
 p.expired?'Conectate para renovar la verificación. La licencia no vence.':
 waiting?whatsapp?(link?'Pagá y avisanos por WhatsApp. ':'Escribinos por WhatsApp para coordinar el pago. ')+'Cuando lo confirmemos, activamos tu instalación.':'Pasale este código a quien te compartió Ciclos para que habilite tu instalación.':
 p.state==='revoked'?'El acceso Premium está desactivado. Tus datos siguen en este dispositivo.':
 'El plan gratis incluye hasta 5 suscripciones, incluso las pausadas. Con Premium podés agregar más y recibir avisos antes de cada cobro con tu calendario.';
 show('Ciclos Premium',`<div id="licenseView">
 <p class="planLine">${esc(planMessage(p))}</p>${selling&&cents?`<p class="price"><strong>${money(cents,currency)}</strong> pago único</p>`:''}<p>${line}</p>
 ${!p.premium&&!waiting&&!p.expired?'<p class="hint">La activación es manual, por única vez y para esta instalación. Solo se envía un identificador aleatorio. No se envían tus suscripciones. Pedirlo no te cobra nada.</p>':''}
 ${code?`<div class="codebox"><small>Tu código de instalación</small><strong>${code}</strong>${button('copyCode','Copiar código')}</div>`:''}
 <div class="actions">
 ${!p.premium&&!waiting&&!p.expired?button('requestPass','Solicitar Premium','black'):''}
 ${waiting&&link?`<a class="black" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${isMercadoPago(link)?'Pagar con Mercado Pago':'Ir a pagar'}</a>`:''}
 ${waiting&&whatsapp?`<a class="${link?'soft':'black'}" href="${esc(whatsappLink(whatsapp,requestText()))}" target="_blank" rel="noopener noreferrer">${link?'Ya pagué, avisar por WhatsApp':'Escribir por WhatsApp'}</a>`:''}
 ${waiting&&!whatsapp&&navigator.share?button('sendCode','Compartir código','black'):''}
 ${code?button('checkPass','Verificar acceso'):''}
 ${back?button('resume','Volver a la selección'):''}
 </div><p class="hint" role="status" id="passNotice">${esc(message)}</p>
 ${code?'<p class="hint">Si cambiás de celular, pedí el traslado con el código nuevo y el anterior. Hacé una copia de tu lista antes del cambio.</p>':''}</div>`);
 if(refresh&&selling)loadOffer().then(changed=>{
  if(changed&&modal.open&&$('#licenseView'))premium(returnCatalog,$('#passNotice').textContent,false)
 }).catch(()=>{});
}
export function passChanged(p){
 render();
 if(modal.open&&$('#settingsView'))settings();
 if(modal.open&&$('#licenseView'))premium(returnCatalog,p.premium?'Ya podés usar Premium.':'Estado actualizado.');
}
export async function updatePass(request,b){
 const output=$('#passNotice');b.disabled=true;output.textContent='Consultando…';
 try{passChanged(await check(request))}
 catch(e){const now=$('#passNotice');if(now)now.textContent=e.message}
 finally{b.disabled=false}
}
export async function copyCode(share){
 const code=formatCode(license().code);
 try{
  if(share)await navigator.share({text:requestText()});
  else {await navigator.clipboard.writeText(code);$('#passNotice').textContent='Código copiado.'}
 }catch(e){if(e.name!=='AbortError'&&$('#passNotice'))$('#passNotice').textContent='Seleccioná el código y copialo manualmente.'}
}
