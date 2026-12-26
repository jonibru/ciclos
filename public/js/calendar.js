// Export as all-day events, preserving the original billing day in short months.
function recurrence(s){
 const n={monthly:1,quarterly:3,semiannual:6,annual:12}[s.frequency];
 if(!n)return s.frequency==='weekly'?'FREQ=WEEKLY':'';
 const d=Number(s.start.slice(-2));
 const days=Array.from({length:d-Math.min(d,28)+1},(_,i)=>Math.min(d,28)+i);
 return 'FREQ=MONTHLY;INTERVAL='+n+';BYMONTHDAY='+days.join(',')+(d>28?';BYSETPOS=-1':'')
}
const safe=x=>String(x).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/[,;]/g,'\\$&');
function fold(s){
 const enc=new TextEncoder();let n=0,result='';
 for(const c of s){
  const len=enc.encode(c).length;
  if(n+len>75){result+='\r\n ';n=1}
  result+=c;n+=len
 }
 return result
}
// Los eventos duran todo el día y empiezan a las 0: el aviso queda a las 9 de la mañana.
const trigger=days=>days?'-PT'+(days*24-9)+'H':'PT9H';
// days: cuántos días antes avisar (0 es el mismo día) o null para no avisar.
export function makeICS(records,money,shift,showPrice=true,days=null){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ciclos//Calendario ES//ES','CALSCALE:GREGORIAN','X-WR-CALNAME:Ciclos'];
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 for(const s of records){
  if(s.paused)continue;
  const start=s.start.replaceAll('-',''),end=shift(s.start,1).replaceAll('-','');
  const title=s.name+(showPrice?' · '+money(s.cents,s.currency):'');
  lines.push('BEGIN:VEVENT','UID:ciclos-'+s.id.replace(/[^a-z0-9-]/ig,'')+'@ciclos.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+end,'SUMMARY:'+safe(title),'DESCRIPTION:Renovación prevista en Ciclos','TRANSP:TRANSPARENT','CLASS:PRIVATE');
  const repeat=recurrence(s);
  if(repeat)lines.push('RRULE:'+repeat);
  if(days!==null)lines.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+safe('Se cobra '+title),'TRIGGER:'+trigger(days),'END:VALARM');
  lines.push('END:VEVENT')
 }
 return lines.concat('END:VCALENDAR').map(fold).join('\r\n')+'\r\n'
}
