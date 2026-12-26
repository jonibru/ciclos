import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,cpSync,readFileSync,appendFileSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {range,totals,convert,parseAmount,findBrand,freeName,changeTerms,togglePause,readRecord,money,shift,pesos,phoneNumber,whatsappLink,isMercadoPago} from '../public/js/logic.js';
import {readRates} from '../public/js/rates.js';
import {brands} from '../public/js/brands.js';
import {makeICS} from '../public/js/calendar.js';
import {stampWorker} from '../herramientas/version.mjs';

const sub=(o={})=>({id:'1',name:'Netflix',cents:1000,currency:'ARS',frequency:'monthly',start:'2026-01-26',paused:false,...o});
const month=(s,m)=>range([s],m+'-01',m+'-28').map(b=>b.cents);
test('Los días 29 a 31 usan el último día del mes',()=>{
 const dates=o=>range([sub(o)],o.start,'2028-03-31').map(b=>b.date).slice(0,4);
 assert.deepEqual(dates({start:'2026-01-31'}),['2026-01-31','2026-02-28','2026-03-31','2026-04-30']);
 assert.deepEqual(dates({start:'2024-02-29',frequency:'annual'}),['2024-02-29','2025-02-28','2026-02-28','2027-02-28']);
});
test('Importes con formato argentino',()=>{
 for(const [text,cents] of [['15.000',1500000],['15.000,50',1500050],['1.234.567',123456700],['15000',1500000],['15,5',1550],['15.50',1550],['$ 15.000',1500000],['1,234.56',123456],['0,50',50],
  ['0',0],['',0],['-5',0],['abc',0],['1.50.000',0],['0.500',0],['1,234',0],['15,000,00',0]])assert.equal(parseAmount(text),cents,text);
});
test('Pausar y reactivar conserva los meses anteriores',()=>{
 const s=sub();togglePause(s,'2026-06-10');
 assert.deepEqual(month(s,'2026-05'),[1000]);assert.deepEqual(month(s,'2026-06'),[]);
 togglePause(s,'2026-08-10');
 assert.deepEqual(month(s,'2026-05'),[1000]);assert.deepEqual(month(s,'2026-07'),[]);assert.deepEqual(month(s,'2026-08'),[1000]);
});
test('Pausar el día del cobro conserva ese cobro, también al reactivar',()=>{
 const s=sub();togglePause(s,'2026-06-26');
 assert.deepEqual(month(s,'2026-06'),[1000]);assert.deepEqual(month(s,'2026-07'),[]);
 togglePause(s,'2026-06-26');
 assert.deepEqual(month(s,'2026-06'),[1000]);assert.deepEqual(month(s,'2026-07'),[1000]);
});
test('Un precio nuevo vale desde hoy, salvo que se corrija todo',()=>{
 const s=sub();changeTerms(s,{...s,cents:2000},'2026-06-10');
 assert.deepEqual(month(s,'2026-05'),[1000]);assert.deepEqual(month(s,'2026-06'),[2000]);
 changeTerms(s,{...s,cents:3000},'2026-06-10');
 assert.equal(s.past.length,1);assert.deepEqual(month(s,'2026-06'),[3000]);
 changeTerms(s,{...s,cents:4000},'2026-07-01',true);
 assert.deepEqual(month(s,'2026-05'),[4000]);assert.deepEqual(month(s,'2026-06'),[4000]);
 const same=sub();changeTerms(same,{...same},'2026-06-10');assert.equal(same.past,undefined);
 const future=sub({start:'2026-09-01'});changeTerms(future,{...future,start:'2026-05-05'},'2026-06-10');
 assert.deepEqual(month(future,'2026-05'),[1000]);
});
test('Los totales usan el importe y la moneda de cada fecha',()=>{
 const s=sub();changeTerms(s,{...s,cents:500,currency:'USD'},'2026-06-10');
 assert.deepEqual(totals(range([s],'2026-05-01','2026-06-30')),['$ 10','US$ 5']);
});
test('El total del mes se convierte a pesos y dólares',()=>{
 const rate={USD:2000,EUR:2200},list=[{cents:100000,currency:'ARS'},{cents:500,currency:'USD'},{cents:100,currency:'EUR'}];
 assert.deepEqual(convert(list,rate),{ARS:1320000,USD:660});
 assert.deepEqual(convert([],rate),{ARS:0,USD:0});
 assert.equal(convert(list,{USD:2000,EUR:null}),null);
 const day='2026-12-24T18:55:00.000Z',api=[{casa:'oficial',venta:1000},{casa:'contadoconliqui',venta:1300,fechaActualizacion:day}];
 assert.deepEqual(readRates(api,{venta:1100}),{USD:1326,EUR:1458.6,date:day});
 assert.equal(readRates(api,null).EUR,null);
 assert.throws(()=>readRates([],null));
});
test('El respaldo conserva el historial y rechaza datos inválidos',()=>{
 const s=sub();togglePause(s,'2026-06-10');
 const copy=readRecord(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(copy.past,s.past);assert.deepEqual(month(copy,'2026-05'),[1000]);
 assert.equal(readRecord(sub()).past,undefined);
 for(const bad of [{cents:0},{frequency:'toString'},{start:'2026-02-30'},{name:' '},{past:[{}]},{past:'x'},{past:[{...s.past[0],to:'1999-01-01'}]}])
  assert.throws(()=>readRecord(sub(bad)),undefined,JSON.stringify(bad));
});
test('Las marcas coinciden por palabras completas',()=>{
 for(const [text,brand] of [['Maxikiosco'],['Primera cuota'],['Uberaba'],['Personal trainer'],['Flower'],['Sunoco'],['Claro que si'],
  ['Max','HBO Max'],['Netflix familiar','Netflix'],['Movistar 2','Movistar'],['Personal 2','Personal'],['Disney+ hogar','Disney+'],['GitHub Copilot','GitHub Copilot']])
  assert.equal(findBrand(brands,text)?.name,brand,text);
 assert.equal(freeName('Movistar',['Netflix']),'Movistar');
 assert.equal(freeName('Movistar',['movistar','Movistar 2']),'Movistar 3');
});
test('El calendario exportado repite en el último día y omite pausadas',()=>{
 const ics=makeICS([sub({start:'2026-01-31'}),sub({paused:true})],money,shift);
 assert.match(ics,/BYMONTHDAY=28,29,30,31;BYSETPOS=-1/);assert.equal(ics.match(/BEGIN:VEVENT/g).length,1);
});
test('La versión de la caché cambia con el contenido',t=>{
 const dir=mkdtempSync(join(tmpdir(),'ciclos-'));t.after(()=>rmSync(dir,{recursive:true}));
 const src=join(dir,'a'),out=join(dir,'b');cpSync('public',src,{recursive:true});cpSync('public',out,{recursive:true});
 const one=stampWorker(src,out);assert.equal(stampWorker(src,out),one);
 assert.ok(readFileSync(join(out,'sw.js'),'utf8').startsWith(`const version="${one}";`));
 appendFileSync(join(src,'js/app.js'),'\n');assert.notEqual(stampWorker(src,out),one);
});
test('WhatsApp y link de pago',()=>{
 for(const text of ['11 2345-6789','011 2345 6789','+54 9 11 2345 6789','+54 11 2345-6789','5491123456789','0054 9 11 2345 6789'])assert.equal(phoneNumber(text),'5491123456789',text);
 assert.equal(phoneNumber('+598 99 123 456'),'59899123456');
 for(const text of ['','2345-6789','15 2345 6789','011 15 2345 6789','abc','+54 9 11 15 2345 6789'])assert.equal(phoneNumber(text),'',text);
 assert.equal(whatsappLink('5491123456789','Mi código'),'https://wa.me/5491123456789?text=Mi%20c%C3%B3digo');
 for(const ok of ['https://mpago.la/x','https://link.mercadopago.com.ar/ciclos'])assert.ok(isMercadoPago(ok));
 for(const no of ['https://mercadopago.com.evil.io/x','https://evilmpago.la/x'])assert.ok(!isMercadoPago(no));
});
test('El calendario incluye el aviso elegido',()=>{
 const ics=days=>makeICS([sub({name:'Netflix, familiar'})],money,shift,true,days).replaceAll('\r\n ','');
 for(const [days,trigger] of [[0,'PT9H'],[1,'-PT15H'],[3,'-PT63H'],[7,'-PT159H']])assert.match(ics(days),new RegExp('BEGIN:VALARM\r\nACTION:DISPLAY\r\n.*\r\nTRIGGER:'+trigger+'\r\nEND:VALARM\r\nEND:VEVENT'));
 assert.ok(ics(1).includes('DESCRIPTION:Se cobra Netflix\\, familiar · $ 10'));
 assert.ok(!ics(null).includes('VALARM'));
 assert.ok(makeICS([sub({name:'ñ'.repeat(60)})],money,shift,true,1).split('\r\n').every(l=>Buffer.byteLength(l)<=75));
});
test('La app sin conexión guarda todos sus módulos',()=>{
 const worker=readFileSync('public/sw.js','utf8');
 for(const f of readdirSync('public/js'))assert.ok(worker.includes('"./js/'+f+'"'),f);
});
test('El precio en dólares se redondea hacia abajo a la centena de pesos',()=>{
 const rate={USD:1786,EUR:null};
 assert.equal(pesos(499,'USD',rate),890000);assert.equal(pesos(799,'USD',rate),1420000);
 assert.equal(pesos(100,'USD',{USD:7654}),760000);assert.equal(pesos(100,'USD',{USD:7600}),760000);assert.equal(pesos(100,'USD',{USD:7599}),750000);
 assert.equal(pesos(765400,'ARS',rate),765400);
 assert.equal(pesos(499,'USD',null),0);assert.equal(pesos(499,'EUR',rate),0);
});
