// Acceso a la página: elementos fijos, ventana modal y mensajes.
import {esc, icon} from './html.js';

export const $=s=>document.querySelector(s);
export const modal=$('#modal'),pad=$('#pad');
let timeout;
export function toast(msg){clearTimeout(timeout);$('#toast').textContent=msg;$('#toast').hidden=false;timeout=setTimeout(()=>$('#toast').hidden=true,2800)}
export function show(title,content){
 modal.className='';
 modal.innerHTML=`<div class="between"><h2 id="title">${esc(title)}</h2><button class="round" data-a="close" aria-label="Cerrar">${icon('x')}</button></div>${content}<p class="error" role="alert"></p>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0
}
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
