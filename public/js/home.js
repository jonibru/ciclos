// Pantalla principal: total, calendario y lista del mes.
import {frequencies, parse, shift, money, totals, convert} from './logic.js';
import {license} from './license.js';
import {rates, refreshRates} from './rates.js';
import {esc, icon, button, weekdays, monthName, pretty} from './html.js';
import {$, modal, pad} from './dom.js';
import {logo} from './brands.js';
import {zone, move, setMonth, setBills, defaultCurrency, monthBills, today, month, data, bills, stored} from './store.js';
import {calendarStale} from './reminders.js';

export function calendar(m){
 const rows=monthBills(m),first=m+'-01',offset=(parse(first).getUTCDay()+6)%7,days=+shift(move(m,1)+'-01',-1).slice(-2);
 const count=7*Math.ceil((days+offset)/7);
 let cells=weekdays.map(d=>`<span class="wd">${d}</span>`).join('');
 for(let i=0;i<count;i++){
  const d=shift(first,i-offset),num=Number(d.slice(-2)),out=d.slice(0,7)!==m;
  const events=rows.filter(b=>b.date===d),event=events[0];
  const tile=event?`<span class="tile">${logo(event.sub.name,event.sub.website)}<span class="tag">${num}</span>${events.length>1?`<span class="extra">+${events.length-1}</span>`:''}</span>`:`<span class="num">${num}</span>`;
  const title=pretty(d)+(event?' · '+events.map(b=>b.sub.name).join(', '):'');
  cells+=`<button class="day ${out?'out':''} ${d===today?'today':''}" ${d===today?'aria-current="date"':''} data-a="date" data-date="${d}" aria-label="${esc(title)}" title="${esc(title)}">${tile}</button>`
 }
 return `<div class="sheet"><div class="month"><strong>${monthName(m)} <em>${m.slice(0,4)}</em></strong><nav>${m!==today.slice(0,7)?button("today","Hoy","small"):''}<button class="arrow" data-a="prev" aria-label="Mes anterior">${icon('prev')}</button><button class="arrow" data-a="next" aria-label="Mes siguiente">${icon('next')}</button></nav></div><div class="grid">${cells}</div><button class="fold" data-a="next" aria-label="Pasar hoja"></button></div>`
}
export function when(b){
 const day=pretty(b.date);
 return b.date===today?'Hoy · '+day:b.date===shift(today,1)?'Mañana · '+day:day
}
export function row(b,manage=false){
 const s=b.sub,subtext=manage?(s.paused?'En pausa':frequencies[s.frequency]+' · '+s.currency):when(b);
 return `<button class="item" data-a="${manage?'manage':'detail'}" data-i="${data.indexOf(s)}" data-date="${b.date||''}">${logo(s.name,s.website)}<span class="desc"><strong>${esc(s.name)}</strong><span>${subtext}</span></span><b>${money(b.cents??s.cents,b.currency??s.currency)}</b>${icon('next')}</button>`
}
export const group=(title,rows)=>rows.length?`<div class="group"><div class="bar"><h2>${title}</h2><span>${rows.length} ${rows.length===1?'cobro':'cobros'}</span></div>${rows.map(b=>row(b)).join('')}</div>`:'';
export const rateDay=d=>new Intl.DateTimeFormat('es-AR',{timeZone:zone,day:'numeric',month:'short'}).format(new Date(d));
export const updateRates=()=>refreshRates().then(changed=>{if(changed)render()});
export function render(){
 setBills(monthBills(month));
 const rate=rates(),both=rate&&convert(bills,rate),sums=totals(bills);
 const show=both?[money(both.ARS,'ARS'),money(both.USD,'USD')]:sums.length?sums:[money(0,defaultCurrency())];
 const caption='Total de '+monthName(month).toLowerCase();
 $('#balance').innerHTML=`<div class="money ${both?'both':show.length>1?'multi':''}">${show.map(t=>`<span><small>${t.split(' ')[0]}</small>${t.slice(t.indexOf(' ')+1)}</span>`).join('')}</div>${caption}${both?`<p class="hint">Dólar Mercado Pago estimado: ${money(Math.round(rate.USD*100),'ARS')} · ${rateDay(rate.date)}</p>`:''}`;
 pad.innerHTML=calendar(month);
 $('#list').innerHTML=group('Fechas del mes',bills)+(!bills.length?`<h2>Fechas del mes</h2><div class="empty">${data.length?'No hay cobros previstos en '+monthName(month).toLowerCase()+'.':'Agregá tu primer servicio o importá una lista guardada desde Configuración.'}<div class="welcome">${button('new',icon('plus')+'Agregar','black')}</div></div>`:'')+
 (license().premium&&calendarStale()?`<button class="summary" data-a="widget">${icon('cal')}<div><strong>Actualizá tus avisos</strong><p>Tu lista cambió desde la última descarga</p></div>${icon('next')}</button>`:'')+
 (!stored?'<p class="error">El navegador bloqueó el guardado. Exportá una copia antes de cerrar.</p>':'');
}
let flip;
export function turn(to){
 if(to===month||to<'2000-01'||to>'2099-12'||flip)return;
 const old=pad.innerHTML,back=to<month;setMonth(to);render();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const layer=document.createElement('div');layer.className='turn';layer.inert=true;layer.setAttribute('aria-hidden','true');
 layer.innerHTML=(back?pad.innerHTML:old)+'<div class="paper"></div>';
 if(back)pad.innerHTML=old;
 pad.append(layer);
 const page=layer.firstElementChild,fold=layer.lastElementChild;
 const H=pad.clientHeight,W=pad.clientWidth,begin=performance.now();
 page.style.height='100%';
 function tick(now){
  const progress=Math.min(1,(now-begin)/520),a=(1-Math.cos(progress*Math.PI))/2,t=back?1-a:a;
  const slope=.34*Math.sin(t*Math.PI),right=(H+18)*(1-t)-.5*slope*W-10*t,left=right+slope*W;
  page.style.clipPath=`polygon(0 0,100% 0,100% ${right}px,0 ${left}px)`;
  fold.style.transform=`translateY(${right}px) rotate(${-Math.atan(slope)}rad) scaleY(${Math.max(.001,.19*Math.sin(Math.PI*t))})`;
  fold.style.height=H+'px';fold.style.top=0;fold.style.bottom='auto';
  fold.style.opacity=String(Math.min(1,8*t,8*(1-t)));
  if(progress<1)flip=requestAnimationFrame(tick);else{flip=0;pad.innerHTML=calendar(month)}
 }
 flip=requestAnimationFrame(tick)
}
let drag=null,ignoreClick=false;
// Después de deslizar el calendario, el navegador también dispara un clic que hay que ignorar.
export function swipeClick(b){
 if(!ignoreClick||!pad.contains(b))return false;
 ignoreClick=false;return true
}
pad.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,fold:e.target.closest('.fold')};ignoreClick=false;if(drag.fold)drag.fold.setPointerCapture(e.pointerId)});
pad.addEventListener('pointercancel',()=>drag=null);
pad.addEventListener('pointerup',e=>{
 if(!drag)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if((drag.fold&&dy<-22)||(Math.abs(dx)>43&&Math.abs(dx)>Math.abs(dy)*1.3)){ignoreClick=true;turn(move(month,drag.fold||dx<0?1:-1));setTimeout(()=>ignoreClick=false,450)}
 drag=null
});
document.addEventListener('keydown',e=>{if(!modal.open&&['ArrowLeft','ArrowRight'].includes(e.key))turn(move(month,e.key==='ArrowLeft'?-1:1))});
