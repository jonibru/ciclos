// Catálogo: elegir servicios y completar sus datos.
import {frequencies, valid, parseAmount, clean, freeName} from './logic.js';
import {esc, icon, options} from './html.js';
import {$, modal, show} from './dom.js';
import {brands, groups, matchBrand, logo} from './brands.js';
import {setMonth, defaultCurrency, today, month, data} from './store.js';
import {checkCount} from './premium.js';
import {persist, suggest, edit} from './editor.js';

export const chosen=new Map();
let groupIndex=-1,phrase='',defaultDate,offset=0;

export const activeBrand=name=>data.some(s=>matchBrand(s.name)?.name===name);
export function startCatalog(d){
 if(!checkCount(data.length+1))return;
 chosen.clear();phrase='';groupIndex=-1;offset=0;
 defaultDate=d||(month===today.slice(0,7)?today:month+'-01');
 showCatalog()
}
export function showCatalog(){
 show('Elegí tus servicios',`<div class="catLayout">
 <div class="find"><svg class="ico" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="filter" autocomplete="off" aria-label="Buscar servicio" placeholder="Buscar entre ${brands.length} servicios" value="${esc(phrase)}"></div>
 <div class="catNav"><select id="category" aria-label="Filtrar por categoría">${[[-1,'Todas las categorías'],...groups.map(g=>[g.index,g.category])].map(([i,t])=>`<option value="${i}" ${i===groupIndex?'selected':''}>${t}</option>`).join('')}</select>
 <button data-a="only" id="only" class="small"></button></div>
 <div class="catScroll" id="results"></div>
 <footer class="catFoot"><button data-a="custom" class="custom">${icon('plus')}Otro servicio</button><button class="black" id="continue" data-a="continue">Continuar</button></footer></div>`);
 modal.className='chooser';
 $('#filter').oninput=e=>{phrase=e.target.value;groupIndex=-1;$('#category').value='-1';paintCatalog()};
 $('#category').onchange=e=>{phrase='';$('#filter').value='';groupIndex=+e.target.value;paintCatalog()};
 paintCatalog();$('#results').scrollTop=offset
}
export function paintCatalog(){
 const q=clean(phrase),only=groupIndex===-2;
 $('#results').innerHTML=groups.filter(g=>groupIndex<0||g.index===groupIndex).map(g=>{
  const found=g.items.filter(b=>(!only||chosen.has(b.name))&&(!q||b.keys.some(k=>k.includes(q))||clean(g.category).includes(q)));
  if(!found.length)return '';
  return `<section><h3>${g.category}<span>${found.length}</span></h3><div class="pickGrid">${found.map(b=>{
   const exists=activeBrand(b.name);
   return `<button class="option" data-a="select" data-brand="${esc(b.name)}" aria-pressed="${chosen.has(b.name)}" ${exists?'data-owned':''}>${logo(b.name)}<span class="serviceName">${esc(b.name)}</span><span class="tick">${icon('check')}</span>${exists?'<span class="added">Ya está en tu lista</span>':''}</button>`
  }).join('')}</div></section>`
 }).join('')||`<p class="none">${only?'No elegiste servicios todavía.':'No hay coincidencias. Podés agregar otro servicio.'}</p>`;
 $('#results').scrollTop=0;updateCount()
}
export function updateCount(){
 $('#only').textContent=groupIndex===-2?'Ver todos':`Elegidos (${chosen.size})`;
 $('#only').disabled=!chosen.size&&groupIndex!==-2;
 $('#continue').textContent=chosen.size?'Continuar ('+chosen.size+')':'Continuar';
 $('#continue').disabled=!chosen.size;
}
export function details(){
 const title=chosen.size===1?'Completá tu suscripción':'Completá tus suscripciones';
 show(title,`<form id="batch"><div class="catScroll">${[...chosen].map(([name,s],i)=>`<fieldset>
 <legend>${logo(name)}<b>${esc(name)}</b><button type="button" class="round" data-a="drop" data-brand="${esc(name)}" aria-label="Quitar ${esc(name)}">${icon('x')}</button></legend>
 <div class="batchFields">
 <label>Importe<input name="price${i}" inputmode="decimal" placeholder="0,00" value="${esc(s.price)}" maxlength="14" required></label>
 <label>Moneda<select name="currency${i}">${options({ARS:'ARS',USD:'USD',EUR:'EUR'},s.currency)}</select></label>
 <label>Primer cobro<input name="start${i}" type="date" min="2000-01-01" max="2099-12-31" value="${s.start}" required></label>
 <label>Frecuencia<select name="frequency${i}">${options(frequencies,s.frequency)}</select></label></div>
 </fieldset>`).join('')}</div><footer class="catFoot"><button type="button" class="custom" data-a="back">Volver a elegir</button><button class="black" type="submit">Guardar ${chosen.size===1?'servicio':chosen.size+' servicios'}</button></footer></form>`);
 modal.className='chooser review';
 $('#batch').oninput=readBatch;$('#batch').onchange=readBatch
}
export function readBatch(){
 const values=new FormData($('#batch'));
 [...chosen.values()].forEach((s,i)=>{for(const key of ['start','frequency','price','currency'])s[key]=values.get(key+i)})
}
export function batchSave(){
 readBatch();
 const records=[];
 for(const [name,s] of chosen){
  const cents=parseAmount(s.price);
  if(!cents||!valid(s.start)){
   const input=$('#batch').elements.namedItem('price'+records.length);
   input.setCustomValidity('Usá un importe válido, por ejemplo 15.000 o 15.000,50.');
   input.oninput=()=>input.setCustomValidity('');input.reportValidity();return
  }
  records.push({name:freeName(name,[...data,...records].map(r=>r.name)),id:crypto.randomUUID(),cents,start:s.start,currency:s.currency,frequency:s.frequency,paused:false,website:''})
 }
 if(!records.length||!checkCount(data.length+records.length,true))return;
 data.push(...records);setMonth(records.map(r=>r.start).sort()[0].slice(0,7));chosen.clear();persist()
}
export function toggleChoice(b){
 const name=b.dataset.brand;
 if(chosen.has(name))chosen.delete(name);
 else if(!checkCount(data.length+chosen.size+1,true))return;
 else chosen.set(name,{price:'',currency:defaultCurrency(),start:defaultDate,frequency:'monthly'});
 b.setAttribute('aria-pressed',String(chosen.has(name)));
 if(groupIndex===-2)paintCatalog();else updateCount()
}
export function onlySelected(){
 groupIndex=groupIndex===-2?-1:-2;
 phrase='';$('#filter').value='';$('#category').value='-1';paintCatalog()
}
export function chooseCustom(){
 if(!checkCount(data.length+chosen.size+1,true))return;
 const name=phrase.trim().slice(0,60);
 if(!chosen.size){edit(null,defaultDate);if(name){$('#form [name=service]').value=name;suggest()}return}
 const other=prompt('Nombre del servicio que querés sumar',name);
 if(!other?.trim())return;
 const short=other.trim().slice(0,60);
 if(![...chosen.keys()].some(k=>clean(k)===clean(short)))chosen.set(short,{price:'',currency:defaultCurrency(),start:defaultDate,frequency:'monthly'});
 details()
}
export function review(){offset=$('#results').scrollTop;details()}
export function dropChoice(name){
 chosen.delete(name);
 if(chosen.size)details();else showCatalog()
}
