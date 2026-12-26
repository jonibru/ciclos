import {formatCode} from '/js/license.js';
import {parseAmount,money,pesos,phoneNumber,whatsappLink} from '/js/logic.js';
import {rates,refreshRates} from '/js/rates.js';
const $=q=>document.querySelector(q);
const login=$('#login'),panel=$('#panel'),exit=$('#exit'),search=$('#search input'),dialog=$('#confirm');
const labels={pending:'Pendiente',gift:'Regalo',active:'Premium',revoked:'Revocada'};
const names={activate:'Activar',gift:'Regalar',revoke:'Revocar',transfer:'Trasladar'};
const clean=s=>s.toUpperCase().replace(/[-\s]/g,'');
let secret='',rows=[],filter='all',intent=null,generation=0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let fade,sale=null;
function report(text='',bad=false){
 clearTimeout(fade);if(text&&!bad&&!text.endsWith('…'))fade=setTimeout(report,4000);
 $('#message').textContent=text;
 $('#message').className=bad?'bad':'';
}
function logout(){
 generation++;secret='';rows=[];filter='all';intent=null;
 login.reset();search.value='';$('#rows').replaceChildren();$('#stats').replaceChildren();
 $('#metrics').open=false;$('#metricRows').replaceChildren();sale=null;
 $('#offer').reset();$('#sales').open=false;$('#salesNow').textContent='';
 panel.hidden=exit.hidden=true;login.hidden=false;dialog.close();report();
}
exit.onclick=logout;
addEventListener('pagehide',logout);
let idle;
function touch(){
 clearTimeout(idle);
 if(secret)idle=setTimeout(logout,15*60000);
}
for(const e of ['keydown','pointerdown'])addEventListener(e,touch);
async function call(action,params={}){
 let res,data;
 try{
  res=await fetch('/api/license',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(12000),
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret},body:JSON.stringify({action,...params})});
  data=await res.json();
 }catch{throw Error('No se pudo conectar. Actualizá para comprobar el estado.')}
 if(res.status===401)logout();
 if(!res.ok)throw Error(data.error||'No se pudo completar la acción.');
 return data;
}
const bucket=s=>s==='gift'||s==='active'?'premium':s;
const plain=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function paint(){
 const code=clean(search.value),text=plain(search.value);
 const list=rows.filter(r=>!text||(code&&r.code.includes(code))||plain(r.note).includes(text));
 $('#stats').innerHTML=Object.entries({all:'Todas',pending:'Pendientes',premium:'Premium',revoked:'Revocadas'}).map(([k,t])=>
  `<button data-filter="${k}" aria-pressed="${filter===k}"><strong>${list.filter(x=>k==='all'||bucket(x.state)===k).length}</strong>${t}</button>`).join('');
 const cards=list.filter(x=>filter==='all'||bucket(x.state)===filter).map(r=>{
  const actions=bucket(r.state)==='premium'?['transfer','revoke']:['activate','gift',...(r.state==='pending'?['revoke']:[])];
  const date=new Date(r.updated).toLocaleString('es-AR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Argentina/Buenos_Aires'});
  return `<article class="record"><div class="id"><strong>${formatCode(r.code)}</strong><small>${date} · Argentina</small></div>
  <span class="state ${r.state}">${labels[r.state]}</span><div class="options">${actions.map(a=>`<button data-action="${a}" data-code="${r.code}" class="${a==='activate'?'black':'soft'}">${names[a]}</button>`).join('')}</div>
  <details class="note"><summary>${r.note?esc(r.note):'Agregar nota'}</summary><form data-code="${r.code}"><input name="note" maxlength="200" autocomplete="off" aria-label="Nota para ${formatCode(r.code)}" placeholder="Ej. Ana, pagó el 26/12" value="${esc(r.note)}"><button class="soft">Guardar</button></form></details></article>`;
 });
 $('#rows').innerHTML=cards.join('')||'<p class="emptyRow">'+(rows.length||code?'No hay licencias que coincidan.':'Todavía no hay solicitudes. Van a aparecer cuando alguien toque «Solicitar Premium» en Ciclos.')+'</p>';
}
async function refresh(){
 const session=++generation;const code=clean(search.value);
 const [data,current]=await Promise.all([call('list'),call('offer'),refreshRates()]);
 if(session!==generation)return;
 rows=data.rows;$('#limit').hidden=!data.more;
 if(data.more&&code.length===12&&!rows.some(r=>r.code===code)){
  const extra=await call('find',{code});
  if(session!==generation)return;
  rows.push(...extra.rows);
 }
 if(!$('#sales').open)fillOffer(current);
 sale=current;if($('#metrics').open)await loadStats();
 if(session!==generation)return;
 login.hidden=true;panel.hidden=exit.hidden=false;paint();touch();
}
const count=n=>Number(n).toLocaleString('es-AR');
async function loadStats(){
 const session=generation,s=await call('stats');
 if(session!==generation)return;
 const sum=k=>s.sales.reduce((n,x)=>n+x[k],0);
 const billed=k=>s.sales.filter(x=>x[k]>0).map(x=>money(x[k],x.currency)).join(' + ')||'$ 0';
 $('#metricRows').innerHTML=[
  ['Visitantes únicos',count(s.visitors),count(s.visitors30)],
  ['Instalaciones detectadas',count(s.installed),count(s.installed30)],
  ['Cargaron una suscripción',count(s.added),count(s.added30)],
  ['Volvieron después de 7 días',count(s.returned),count(s.returned30)],
  ['Llegaron al límite gratuito',count(s.limited),count(s.limited30)],
  ['Solicitudes Premium',count(s.requests),count(s.requests30)],
  ['Ventas confirmadas',count(sum('sales')),count(sum('sales30'))],
  ['Facturación',billed('cents'),billed('cents30')]
 ].map(([name,...v])=>`<tr><th scope="row">${name}</th>${v.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('');
}
$('#metrics').ontoggle=()=>{if($('#metrics').open&&secret)loadStats().catch(e=>report(e.message,true))};
function fillOffer(o){
 const f=$('#offer').elements;
 f.price.value=o.cents?money(o.cents,o.currency).split(' ')[1]:'';f.currency.value=o.currency;
 f.before.value=o.before?money(o.before,o.currency).split(' ')[1]:'';
 f.whatsapp.value=o.whatsapp?'+'+o.whatsapp:'';f.link.value=o.link;
 const ars=pesos(o.cents,o.currency,rates());
 $('#salesNow').textContent=!o.cents?'Sin precio':money(o.cents,o.currency)+(ars&&o.currency!=='ARS'?' ≈ '+money(ars,'ARS'):'');
 $('#tryChat').hidden=!o.whatsapp;if(o.whatsapp)$('#tryChat').href=whatsappLink(o.whatsapp,'Prueba de Ciclos');
 $('#tryPay').hidden=!o.link;if(o.link)$('#tryPay').href=o.link;
}
$('#offer').noValidate=true;
$('#offer').onsubmit=async e=>{
 e.preventDefault();
 const f=$('#offer').elements,issue=$('#offerIssue'),price=f.price.value.trim(),phone=f.whatsapp.value.trim();
 const old=f.before.value.trim(),cents=price?parseAmount(price):0,before=old?parseAmount(old):0,whatsapp=phone?phoneNumber(phone):'';
 let link=f.link.value.trim();
 if(link&&!/^[a-z]+:/i.test(link))link='https://'+link;
 issue.textContent=price&&!cents?'Revisá el precio. Ejemplo: 15.000':old&&(!before||before<=cents||!cents)?'El precio anterior tiene que ser mayor que el actual.':phone&&!whatsapp?'Revisá el WhatsApp. Ejemplo: 11 2345 6789':link&&!(URL.canParse(link)&&link.startsWith('https://'))?'El link tiene que empezar con https://':'';
 if(issue.textContent)return;
 $('#saveOffer').disabled=true;
 try{sale=await call('configure',{cents,before,currency:f.currency.value,whatsapp,link});fillOffer(sale);report('Precio y contacto guardados.')}
 catch(e){if(secret)issue.textContent=e.message;else report(e.message,true)}
 finally{$('#saveOffer').disabled=false}
};
$('#rows').onsubmit=async e=>{
 e.preventDefault();
 const form=e.target,code=form.dataset.code,b=form.querySelector('button');b.disabled=true;
 try{
  const {note}=await call('note',{code,note:form.elements.note.value});
  const row=rows.find(r=>r.code===code);if(row)row.note=note;
  if(secret){paint();report('Nota guardada.')}
 }catch(e){report(e.message,true);b.disabled=false}
};
login.onsubmit=async e=>{
 e.preventDefault();secret=$('#key').value.trim();login.reset();report('Verificando…');
 try{await refresh();report()}catch(e){logout();report(e.message,true)}
};
$('#refresh').onclick=async()=>{
 report('Actualizando…');
 try{await refresh();report()}catch(e){report(e.message,true)}
};
search.oninput=()=>{filter='all';paint()};
$('#search').onsubmit=e=>{e.preventDefault();filter='all';$('#refresh').click()};
$('#stats').onclick=e=>{const b=e.target.closest('button');if(b){filter=b.dataset.filter;paint()}};
$('#rows').onclick=e=>{
 const button=e.target.closest('[data-action]');if(!button)return;
 const {action,code}=button.dataset;
 intent={action,code,rev:rows.find(r=>r.code===code).rev};
 $('#confirmTitle').textContent=names[action]+' Premium';
 $('#detail').textContent=formatCode(code)+' · '+({
  activate:'Confirmá que verificaste el pago por tu cuenta. Ciclos no procesa cobros.',
  gift:'Esta instalación recibirá Premium sin cargo.',
  transfer:'Pedile al titular que solicite Premium en el nuevo celular. La instalación anterior perderá el acceso. El traslado no mueve su lista.',
  revoke:'Se desactiva la licencia cuando el dispositivo vuelva a consultar. Se conservan los datos locales.'
 })[action];
 $('#dest').hidden=action!=='transfer';$('#dest input').value='';
 const box=$('#intent').elements,state=rows.find(r=>r.code===code).state;
 $('#saleBox').hidden=action!=='activate';$('#refundBox').hidden=!(action==='revoke'&&state==='active');box.refund.checked=false;
 const ars=pesos(sale?.cents||0,sale?.currency||'ARS',rates()),due=ars?money(ars,'ARS'):sale?.cents?money(sale.cents,sale.currency):'';
 box.paid.value=due.split(' ')[1]||'';box.paidCurrency.value=ars?'ARS':sale?.currency||'ARS';
 $('#issue').textContent='';$('#ok').textContent=names[action];$('#ok').className=action==='revoke'?'danger':'black';
 dialog.showModal();
};
$('#cancel').onclick=()=>dialog.close();
$('#intent').onsubmit=async e=>{
 e.preventDefault();
 if(!intent||$('#ok').disabled)return;
 const {action,code,rev}=intent,target=clean($('#dest input').value);
 if(action==='transfer'&&(!/^[A-F0-9]{12}$/.test(target)||target===code)){
  $('#issue').textContent='Ingresá otro código válido de 12 caracteres.';return;
 }
 const box=$('#intent').elements,paid=box.paid.value.trim(),extra={};
 if(action==='activate'){
  extra.cents=paid?parseAmount(paid):0;extra.currency=box.paidCurrency.value;
  if(paid&&!extra.cents&&!/^0+([.,]0+)?$/.test(paid)){$('#issue').textContent='Revisá el importe. Ejemplo: 4.000';return}
 }
 if(action==='revoke')extra.refund=box.refund.checked;
 $('#ok').disabled=$('#cancel').disabled=true;
 try{
  await call(action,{code,rev,target,...extra});dialog.close();
  if(!secret)return;
  search.value='';filter='all';report('Cambio guardado para '+formatCode(code)+'.');
  await refresh();
 }catch(e){if(dialog.open)$('#issue').textContent=e.message;else report(e.message,true)}
 finally{$('#ok').disabled=$('#cancel').disabled=false}
};
