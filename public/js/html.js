// Piezas de HTML y textos. No usa el documento, así se puede probar con Node.
import {parse} from './logic.js';

export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const icons={next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',x:'m6 6 12 12M6 18 18 6',check:'m4 12 5 5L20 6',list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',cal:'M4 5h16v16H4zM8 3v4M16 3v4M4 10h16M8 14h1M12 14h1M8 17h1',plus:'M12 5v14M5 12h14',pen:'m4 16 12-12 4 4-12 12-5 1zM13 7l4 4',bell:'M6 8a6 6 0 0 1 12 0c0 6 3 6 3 9H3c0-3 3-3 3-9M10 20q2 3 4 0'};
export const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="ico"><path d="${icons[k]}"/></svg>`;
export const button=(a,label,cl='soft')=>`<button class="${cl}" data-a="${a}">${label}</button>`;
export const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
export const weekdays='Lun Mar Mié Jue Vie Sáb Dom'.split(' ');
export const monthName=m=>months[Number(m.slice(5,7))-1];
export const pretty=d=>`${weekdays[(parse(d).getUTCDay()+6)%7]} ${+d.slice(8)} de ${monthName(d).toLowerCase().slice(0,3)}`;
export function options(list,selected){return Object.entries(list).map(([k,v])=>`<option value="${k}" ${selected===k?'selected':''}>${v}</option>`).join('')}
