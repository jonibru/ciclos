// Reglas de fechas, importes y marcas. Sin DOM, para poder probarlas con Node.
export const frequencies ={weekly:"Semanal",monthly:"Mensual",quarterly:"Trimestral",semiannual:"Semestral",annual:"Anual",once:"Una sola vez"};
const currencies=['ARS','USD','EUR'];
export const stamp=d=>d.toISOString().slice(0,10);
export const parse=s=>new Date(s+"T00:00:00Z");
export const shift=(s,n)=>stamp(new Date(+parse(s)+n*86400000));
export function valid(s){return /^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(+parse(s))&&stamp(parse(s))===s}
export function due(s,day){
 if(day<s.start)return false;
 if(s.frequency==="once")return day===s.start;
 if(s.frequency==="weekly")return parse(day).getUTCDay()===parse(s.start).getUTCDay();
 const [y,m,d]=day.split("-").map(Number),[a,b,c]=s.start.split("-").map(Number);
 const interval=({monthly:1,quarterly:3,semiannual:6,annual:12})[s.frequency];
 return ((y-a)*12+m-b)%interval===0&&d===Math.min(c,new Date(Date.UTC(y,m,0)).getUTCDate())
}

// Historial: "past" guarda las condiciones anteriores, en tramos contiguos [from,to).
// Los días que no están en ningún tramo usan las condiciones actuales.
const terms=({cents,currency,frequency,start})=>({cents,currency,frequency,start});
export const versionAt=(s,day)=>s.past?.find(p=>day>=p.from&&day<p.to)||s;
function archive(s,cut){
 const past=s.past||[];
 if(!past.length&&s.start>=cut)return;
 const from=past.at(-1)?.to||'2000-01-01';
 if(from<cut)s.past=[...past,{from,to:cut,...terms(s),paused:s.paused}]
}
export function changeTerms(s,next,today,everything=false){
 const fresh=terms(next);
 if(everything)s.past=s.past?.map(p=>p.paused?p:{...p,...fresh});
 else if(Object.keys(fresh).some(k=>fresh[k]!==s[k]))archive(s,today);
 Object.assign(s,fresh)
}
export function togglePause(s,today){
 // Si hoy había un cobro, la pausa empieza mañana para no perderlo.
 archive(s,!s.paused&&due(versionAt(s,today),today)?shift(today,1):today);
 s.paused=!s.paused
}
const validTerms=s=>Number.isSafeInteger(s.cents)&&s.cents>=1&&s.cents<=99999999999&&currencies.includes(s.currency)&&
 typeof s.frequency==='string'&&Object.hasOwn(frequencies,s.frequency)&&typeof s.start==='string'&&valid(s.start)&&s.start.startsWith('20')&&typeof s.paused==='boolean';
export function readRecord(raw){
 if(typeof raw?.name!=='string'||!raw.name.trim()||raw.name.length>60||!validTerms(raw))throw Error('Registro inválido');
 const record={name:raw.name,...terms(raw),paused:raw.paused};
 if(raw.past!==undefined){
  if(!Array.isArray(raw.past)||raw.past.length>1000)throw Error('Historial inválido');
  let last='';
  record.past=raw.past.map(p=>{
   if(!validTerms(p)||typeof p.from!=='string'||typeof p.to!=='string'||!valid(p.from)||!valid(p.to)||p.from>=p.to||(last&&p.from!==last))throw Error('Historial inválido');
   last=p.to;
   return {from:p.from,to:p.to,...terms(p),paused:p.paused}
  })
 }
 return record
}

export function range(list,from,to){
 const out=[];
 for(let day=from;day<=to;day=shift(day,1))for(const sub of list){
  const v=versionAt(sub,day);
  if(!v.paused&&due(v,day))out.push({sub,date:day,cents:v.cents,currency:v.currency})
 }
 return out
}
export function money(cents,code){
 return ({ARS:"$",USD:"US$",EUR:"€"}[code]||code)+" "+(cents/100).toLocaleString("es-AR",{minimumFractionDigits:cents%100===0?0:2,maximumFractionDigits:2})
}
export function totals(list){
 const map=new Map();
 for(const {cents,currency} of list)map.set(currency,(map.get(currency)||0)+cents);
 return currencies.filter(c=>map.has(c)).map(c=>money(map.get(c),c))
}
// Suma todo en pesos y en dólares. rate tiene los pesos por unidad. Devuelve null si falta una cotización.
export function convert(list,rate){
 let ars=0,usd=0;
 for(const {cents,currency} of list){
  const pesos=currency==='ARS'?1:rate[currency];
  if(!pesos)return null;
  ars+=cents*pesos;
  usd+=currency==='USD'?cents:cents*pesos/rate.USD
 }
 return {ARS:Math.round(ars),USD:Math.round(usd)}
}
// Precio en pesos a la cotización de la app, redondeado hacia abajo a la centena: $ 7.654 queda en $ 7.600.
// Los precios cargados en pesos no se tocan. Devuelve 0 si falta la cotización.
export function pesos(cents,currency,rate){
 if(currency==='ARS')return cents;
 return rate?.[currency]?Math.floor(Math.round(cents*rate[currency])/10000)*10000:0
}
// Acepta 15000 · 15.000 · 15.000,50 · 15000,50 · 15.50 · 1,234.56. Devuelve centavos, o 0 si no es válido.
export function parseAmount(text){
 let s=String(text).replace(/[\s$]/g,'');
 if(/^[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/.test(s))s=s.replace(/\./g,'').replace(',','.');
 else if(/^[1-9]\d{0,2}(,\d{3})+\.\d{1,2}$/.test(s))s=s.replace(/,/g,'');
 else s=s.replace(',','.');
 return /^\d{1,9}(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):0
}

export const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\+/g,'plus').replace(/[^a-z0-9]/g,'');
// Palabras comunes: solas, o seguidas de un número, son la marca. "Personal trainer" no lo es.
const generic=new Set(['personal','claro','max','prime','flow','medium','linear','render','calm','runway','copilot','notion','zoom','cursor','monday']);
export function findBrand(brands,name){
 const key=clean(name);
 if(!key)return;
 const exact=brands.find(b=>clean(b.name)===key)||brands.find(b=>b.keys.includes(key));
 if(exact)return exact;
 const words=name.trim().split(/\s+/).map(clean).filter(Boolean);
 for(let n=words.length-1;n>0;n--){
  const start=words.slice(0,n).join('');
  if(start.length<3||(generic.has(start)&&!words.slice(n).every(w=>/^\d+$/.test(w))))continue;
  const brand=brands.find(b=>clean(b.name)===start)||brands.find(b=>b.keys.includes(start));
  if(brand)return brand
 }
}
export function freeName(name,used){
 const taken=new Set(used.map(clean));
 if(!taken.has(clean(name)))return name;
 let n=2;
 while(taken.has(clean(name+' '+n)))n++;
 return name+' '+n
}

// Devuelve el número listo para wa.me, o '' si no es válido. Sin código de país se asume un celular argentino.
export function phoneNumber(text){
 const raw=String(text).trim();
 let n=raw.replace(/\D/g,'').replace(/^00/,'');
 const international=/^(\+|00)/.test(raw)||n.startsWith('54')&&n.length>=12;
 if(!international){
  n=n.replace(/^0/,'');
  return n.length===10&&!n.startsWith('15')?'549'+n:''
 }
 if(/^54[1-9]\d{9}$/.test(n)&&n[2]!=='9')n='549'+n.slice(2);
 if(n.startsWith('54')&&!/^549\d{10}$/.test(n))return '';
 return /^[1-9]\d{9,14}$/.test(n)?n:''
}
export const whatsappLink=(number,text='')=>'https://wa.me/'+number+(text?'?text='+encodeURIComponent(text):'');
export const isMercadoPago=link=>/^https:\/\/([a-z0-9-]+\.)*(mercadopago\.com(\.[a-z]{2})?|mpago\.(la|li))(\/|$)/i.test(link);
