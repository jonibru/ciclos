// Estado de la app. Las demás partes lo leen directo y lo cambian solo con estas funciones.
import {stamp, parse, shift, range} from './logic.js';

export const zone="America/Argentina/Buenos_Aires";
export const todayAR=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:zone}).format(new Date());
export function move(m,delta){const d=parse(m+"-01"); d.setUTCMonth(d.getUTCMonth()+delta);return stamp(d).slice(0,7)}
export const key='ciclos.suscripciones.v1';
export let today=todayAR(),month=today.slice(0,7),data=[],bills=[],current=null,stored=true;
export const setMonth=m=>{month=m};
export const setData=list=>{data=list};
export const setCurrent=s=>{current=s};
export const setBills=list=>{bills=list};
// Devuelve true si cambió el día. Si se veía el mes actual, pasa al nuevo mes.
export function refreshToday(){
 if(todayAR()===today)return false;
 const prev=today;today=todayAR();
 if(month===prev.slice(0,7))month=today.slice(0,7);
 return true
}
export function read(){
 try{
 const saved=JSON.parse(localStorage.getItem(key));
 data=(saved?.subscriptions??[]).map(({marks,...service})=>service)
 }catch{stored=false;data=[]}
}
export const defaultCurrency=()=>data.at(-1)?.currency||'ARS';
export function save(){
 try{localStorage.setItem(key,JSON.stringify({subscriptions:data}));stored=true;navigator.storage?.persist?.().catch(()=>{})}catch{stored=false}
}
export const monthBills=m=>range(data,m+'-01',shift(move(m,1)+'-01',-1));
export function upcoming(){
 const first=today,last=shift(first,6);
 return {first,last,items:range(data,first,last)}
}
export function exportable(){return data.filter(s=>!s.paused&&(s.frequency!=='once'||s.start>=today))}
