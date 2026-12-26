// Only an installation credential or an administrator credential crosses this boundary.
const reply=(body,status=200)=>Response.json(body,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"
}});
const fail=(status,error)=>reply({error},status);
const validCode=s=>typeof s==='string'&&/^[0-9A-F]{12}$/.test(s);
const encoder=new TextEncoder();
async function digest(value){
 const bytes=await crypto.subtle.digest('SHA-256',encoder.encode(value));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
async function authorized(req,env){
 const auth=req.headers.get('Authorization')||'';
 if(!/^Bearer [A-Za-z0-9_-]{43}$/.test(auth))return false;
 const [a,b]=await Promise.all([digest(auth.slice(7)),digest(env.ADMIN_KEY)]);
 let diff=0;
 for(let i=0;i<64;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0;
}
const conflict=()=>fail(409,'El estado cambió o el destino no está pendiente. Actualizá el panel.');
// Cupo diario por conexión. Se guarda un hash que cambia cada día, nunca la IP.
const perConnection=20;
function network(ip){
 if(!ip.includes(':')||ip.includes('.'))return ip;
 // En IPv6 una misma conexión dispone de muchas direcciones: se agrupa por /48.
 const head=ip.split('::')[0].split(':').filter(Boolean).slice(0,3);
 while(head.length<3)head.push('0');
 return head.map(x=>parseInt(x,16).toString(16)).join(':');
}
async function withinQuota(db,ip,secret,now,kind='',max=perConnection){
 const day=Math.floor(now/86400000);
 const id=await digest(secret+'|'+day+'|'+kind+network(ip));
 const result=await db.batch([
  db.prepare('DELETE FROM quotas WHERE day<?').bind(day),
  db.prepare('INSERT INTO quotas(id,day,uses) VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET uses=uses+1 WHERE uses<?').bind(id,day,max)
 ]);
 return result[1].meta.changes>0;
}
// Estadísticas: una fila por navegador, con el día en que ocurrió cada hito.
const localDay=now=>Math.floor((now-3*3600000)/86400000);
const newPerConnection=50,newPerDay=5000;
async function visit(db,b,now,ip,secret){
 if(typeof b.visitor!=='string'||!/^[a-f0-9]{32}$/.test(b.visitor))return fail(400,'Identificador inválido.');
 if(b.action==='forget'){
  await db.prepare('DELETE FROM visitors WHERE id=?').bind(b.visitor).run();
  return reply({ok:true});
 }
 const day=localDay(now),[installed,added,limited]=['installed','added','limited'].map(k=>b[k]===true?day:null);
 const known=await db.prepare(`UPDATE visitors SET last=max(last,?1),installed=coalesce(installed,?2),added=coalesce(added,?3),
   limited=coalesce(limited,?4),returned=coalesce(returned,CASE WHEN ?1-first>=7 THEN ?1 END) WHERE id=?5`)
  .bind(day,installed,added,limited,b.visitor).run();
 if(known.meta.changes)return reply({ok:true});
 if(!await withinQuota(db,ip,secret,now,'visit|',newPerConnection)||!await withinQuota(db,'total',secret,now,'visits|',newPerDay))return reply({ok:false});
 await db.prepare('INSERT OR IGNORE INTO visitors(id,first,last,installed,added,limited) VALUES(?,?,?,?,?,?)')
  .bind(b.visitor,day,day,installed,added,limited).run();
 return reply({ok:true});
}
async function stats(db,now){
 const day=localDay(now)-29,since=(day*86400000)+3*3600000;
 const [v,l,s]=await db.batch([
  db.prepare(`SELECT count(*) visitors,total(last>=?1) visitors30,count(installed) installed,total(installed>=?1) installed30,
   count(added) added,total(added>=?1) added30,count(returned) returned,total(returned>=?1) returned30,
   count(limited) limited,total(limited>=?1) limited30 FROM visitors`).bind(day),
  db.prepare('SELECT count(*) requests,total(created>=?) requests30 FROM licenses').bind(since),
  db.prepare('SELECT currency,count(*) sales,total(at>=?1) sales30,sum(cents) cents,total(CASE WHEN at>=?1 THEN cents END) cents30 FROM sales GROUP BY currency').bind(since)
 ]);
 return reply({...v.results[0],...l.results[0],sales:s.results});
}
async function deviceRequest(db,action,token,now,ip,secret){
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return fail(400,'Identificador inválido.');
 const id=await digest(token);
 const code=id.slice(0,12).toUpperCase();
 const lookup=()=>db.prepare('SELECT state,code FROM licenses WHERE device=?').bind(id).first();
 let row=await lookup();
 if(action==='request'&&(!row||row.state==='revoked')){
  if(!row){
   if(!await withinQuota(db,ip,secret,now))return fail(429,'Hubo demasiados pedidos desde esta conexión. Volvé a intentar mañana.');
   await db.prepare(`INSERT OR IGNORE INTO licenses(device,code,state,created,updated,rev)
    SELECT ?,?,'pending',?,?,? WHERE (SELECT count(*) FROM licenses WHERE created>=?)<500`)
    .bind(id,code,now,now,crypto.randomUUID(),now-86400000).run();
  }else{
   await db.prepare("UPDATE licenses SET state='pending',updated=?,rev=? WHERE device=? AND state='revoked'")
    .bind(now,crypto.randomUUID(),id).run();
  }
  row=await lookup();
  if(!row)return fail(429,'No se pudo registrar el pedido. Volvé a intentar más tarde.');
 }
 return reply(row||{state:'free',code});
}
// Datos de venta: son públicos, se muestran en la app a cualquiera que abra Mi plan.
// before es el precio anterior, que se muestra tachado. 0 si no hay oferta.
const emptyOffer={cents:0,before:0,currency:'ARS',whatsapp:'',link:''};
async function readOffer(db){
 const row=await db.prepare("SELECT value FROM settings WHERE name='offer'").first();
 return row?{...emptyOffer,...JSON.parse(row.value)}:emptyOffer;
}
function validOffer({cents,before=0,currency,whatsapp,link}){
 if(!Number.isSafeInteger(before)||before<0||before>99999999999||before&&(!cents||before<=cents))return null;
 if(!Number.isSafeInteger(cents)||cents<0||cents>99999999999||!['ARS','USD','EUR'].includes(currency))return null;
 if(typeof whatsapp!=='string'||!/^(?:[1-9]\d{9,14})?$/.test(whatsapp))return null;
 if(typeof link!=='string'||link.length>300)return null;
 if(link){
  try{const url=new URL(link);if(url.protocol!=='https:'||url.username||url.password)return null;link=url.href}catch{return null}
 }
 return {cents,before,currency,whatsapp,link};
}
async function admin(db,b,now){
 const {action,code,rev,target}=b;
 if(action==='list'){
  const {results:rows}=await db.prepare("SELECT l.code,state,created,updated,rev,coalesce(note,'') note FROM licenses l LEFT JOIN notes n ON n.code=l.code ORDER BY updated DESC,l.code LIMIT 1001").all();
  return reply({rows:rows.slice(0,1000),more:rows.length>1000});
 }
 if(action==='stats')return stats(db,now);
 if(action==='configure'){
  const offer=validOffer(b);
  if(!offer)return fail(400,'Revisá el precio, el WhatsApp y el link de pago.');
  await db.prepare("INSERT INTO settings(name,value) VALUES('offer',?) ON CONFLICT(name) DO UPDATE SET value=excluded.value").bind(JSON.stringify(offer)).run();
  return reply(offer);
 }
 if(!validCode(code))return fail(400,'Código incorrecto.');
 if(action==='find'){
  const row=await db.prepare("SELECT l.code,state,created,updated,rev,coalesce(note,'') note FROM licenses l LEFT JOIN notes n ON n.code=l.code WHERE l.code=?").bind(code).first();
  return reply({rows:row?[row]:[]});
 }
 if(action==='note'){
  if(typeof b.note!=='string'||b.note.length>200)return fail(400,'La nota admite hasta 200 caracteres.');
  const note=b.note.trim();
  if(!note)await db.prepare('DELETE FROM notes WHERE code=?').bind(code).run();
  else{
   const saved=await db.prepare('INSERT INTO notes(code,note) SELECT code,? FROM licenses WHERE code=? ON CONFLICT(code) DO UPDATE SET note=excluded.note').bind(note,code).run();
   if(!saved.meta.changes)return fail(404,'Esa licencia no existe.');
  }
  return reply({note});
 }
 if(typeof rev!=='string'||rev.length!==36)return conflict();
 const src=await db.prepare('SELECT state FROM licenses WHERE code=? AND rev=?').bind(code,rev).first();
 if(!src)return conflict();
 const active=['active','gift'].includes(src.state);
 const revision=crypto.randomUUID();
 if(action==='transfer'){
  if(!active||!validCode(target)||code===target)return fail(400,'Elegí un código pendiente distinto.');
  // D1 executes a batch transactionally. The new revision links both writes.
  const result=await db.batch([
   db.prepare(`UPDATE licenses SET state='revoked',rev=?,updated=? WHERE code=? AND rev=?
    AND EXISTS(SELECT 1 FROM licenses WHERE code=? AND state='pending')`)
    .bind(revision,now,code,rev,target),
   db.prepare(`UPDATE licenses SET state=?,rev=?,updated=? WHERE code=? AND state='pending'
    AND EXISTS(SELECT 1 FROM licenses WHERE code=? AND rev=?)`)
    .bind(src.state,crypto.randomUUID(),now,target,code,revision),
   // La nota acompaña a la persona, salvo que el código nuevo ya tenga una.
   db.prepare(`INSERT INTO notes(code,note) SELECT ?,note FROM notes WHERE code=?
    AND EXISTS(SELECT 1 FROM licenses WHERE code=? AND rev=?) ON CONFLICT(code) DO NOTHING`)
    .bind(target,code,code,revision),
   db.prepare('UPDATE OR IGNORE sales SET code=? WHERE code=? AND EXISTS(SELECT 1 FROM licenses WHERE code=? AND rev=?)')
    .bind(target,code,code,revision)
  ]);
  return result[1].meta.changes===1?reply({ok:true}):conflict();
 }
 const state=({activate:'active',gift:'gift',revoke:'revoked'})[action];
 if(!['activate','gift','revoke'].includes(action)||active&&action!=='revoke'||src.state==='revoked'&&action==='revoke')return conflict();
 const {cents=0,currency='ARS'}=b;
 if(action==='activate'&&!validOffer({cents,currency,whatsapp:'',link:''}))return fail(400,'Revisá el importe cobrado.');
 const steps=[db.prepare('UPDATE licenses SET state=?,rev=?,updated=? WHERE code=? AND rev=?').bind(state,revision,now,code,rev)];
 // Una venta por código: reactivar a alguien que ya pagó no la duplica.
 if(action==='activate')steps.push(db.prepare('INSERT OR IGNORE INTO sales(code,cents,currency,at) SELECT code,?,?,? FROM licenses WHERE code=? AND rev=?').bind(cents,currency,now,code,revision));
 if(action==='revoke'&&b.refund===true)steps.push(db.prepare('DELETE FROM sales WHERE code=? AND EXISTS(SELECT 1 FROM licenses WHERE code=? AND rev=?)').bind(code,code,revision));
 const [result]=await db.batch(steps);
 return result.meta.changes===1?reply({ok:true}):conflict();
}
export async function onRequest({request:req,env}){
 if(req.method!=='POST')return fail(405,'Usá POST.');
 if(req.headers.get('Origin')!==new URL(req.url).origin)return fail(403,'Origen no permitido.');
 if(req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return fail(415,'Se requiere JSON.');
 if(!env.DB||!/^[A-Za-z0-9_-]{43}$/.test(env.ADMIN_KEY||''))return fail(503,'Falta configurar las licencias.');
 if(Number(req.headers.get('Content-Length'))>2048)return fail(413,'Solicitud demasiado grande.');
 let b;
 try{
  const text=await req.text();
  if(text.length>2048)return fail(413,'Solicitud demasiado grande.');
  b=JSON.parse(text);
 }catch{return fail(400,'Solicitud incorrecta.')}
 if(typeof b?.action!=='string')return fail(400,'Falta la acción.');
 try{
  if(['request','status'].includes(b.action))return await deviceRequest(env.DB,b.action,b.token,Date.now(),req.headers.get('CF-Connecting-IP')||'',env.ADMIN_KEY);
  if(['ping','forget'].includes(b.action))return await visit(env.DB,b,Date.now(),req.headers.get('CF-Connecting-IP')||'',env.ADMIN_KEY);
  if(b.action==='offer')return reply(await readOffer(env.DB));
  if(!await authorized(req,env))return fail(401,'Clave de administración incorrecta.');
  return await admin(env.DB,b,Date.now());
 }catch{return fail(503,'Licencias temporalmente fuera de servicio. Intentá de nuevo.')}
}
