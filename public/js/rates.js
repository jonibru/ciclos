// Estimación del dólar que cobra Mercado Pago por consumos del exterior con dinero en cuenta.
// Mercado Pago publica su valor pero no permite leerlo automáticamente. El contado con liquidación
// (dolarapi.com) más 2 % lo aproxima: 1.519,70 real contra 1.527 el 3/2/2026 y 1.794,23 contra 1.786 el 25/12/2026.
// Para comparar: https://www.mercadopago.com.ar/cards/commons/dollar-exchange
const margin=1.02;
// Se guarda en el dispositivo para usarla sin conexión.
const key='ciclos.rates.v2',maxAge=4*3600000;
const good=n=>Number.isFinite(n)&&n>0;
export function readRates(dollars,euro){
 const sell=house=>dollars.find(d=>d.casa===house)?.venta;
 const ccl=dollars.find(d=>d.casa==='contadoconliqui'),official=sell('oficial');
 if(!good(ccl?.venta)||!Number.isFinite(Date.parse(ccl.fechaActualizacion)))throw Error('Cotización inválida');
 const usd=Math.round(ccl.venta*margin);
 // La API solo da el euro oficial: se le aplica la misma diferencia que hay con el dólar oficial.
 const eur=good(euro?.venta)&&good(official)?euro.venta*usd/official:null;
 return {USD:usd,EUR:eur,date:ccl.fechaActualizacion}
}
export function rates(){
 try{
  const r=JSON.parse(localStorage.getItem(key));
  return good(r?.USD)&&Number.isFinite(Date.parse(r.date))?r:null
 }catch{return null}
}
async function get(path){
 const r=await fetch('https://dolarapi.com/v1/'+path,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('Sin cotización');
 return r.json()
}
// Devuelve true si hay una cotización nueva. Si falla, sigue valiendo la última guardada.
export async function refreshRates(){
 const age=Date.now()-(rates()?.checked??0);
 if(age>=0&&age<maxAge)return false;
 try{
  const [dollars,euro]=await Promise.all([get('dolares'),get('cotizaciones/eur').catch(()=>null)]);
  localStorage.setItem(key,JSON.stringify({...readRates(dollars,euro),checked:Date.now()}));
  return true
 }catch{return false}
}
