// Arranque de la app y reparto de los clics.
import {license, monitor} from './license.js';
import {noticePending, noticeSeen} from './stats.js';
import {pretty} from './html.js';
import {$, modal, toast, show} from './dom.js';
import {move, key, refreshToday, read, today, month, data, bills, current} from './store.js';
import {row, updateRates, render, turn, swipeClick} from './home.js';
import {premium, passChanged, updatePass, copyCode} from './premium.js';
import {settings} from './settings.js';
import {pickBrand, edit, manage, showAll, bell, confirmRemove, removeCurrent, pauseCurrent, submitForm} from './editor.js';
import {file, sync, share, download, confirmImport} from './backup.js';
import {standalone, track, privacy, toggleStats} from './privacy.js';
import {startCatalog, showCatalog, batchSave, toggleChoice, onlySelected, chooseCustom, review, dropChoice} from './picker.js';
import {widgets, saveICS} from './reminders.js';

modal.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='batch')batchSave();else submitForm(e.target)
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 if(swipeClick(b))return;
 const {a,date,i}=b.dataset;
 switch(a){
  case 'pick':pickBrand(b.dataset.brand);break;
  case 'new':startCatalog(date);break;
  case 'only':onlySelected();break;
  case 'select':toggleChoice(b);break;
  case 'custom':chooseCustom();break;
  case 'continue':review();break;
  case 'back':showCatalog();break;
  case 'drop':dropChoice(b.dataset.brand);break;
  case 'premium':premium();break;
  case 'requestPass':updatePass(true,b);break;
  case 'checkPass':updatePass(false,b);break;
  case 'copyCode':copyCode(false);break;
  case 'sendCode':copyCode(true);break;
  case 'resume':showCatalog();break;
  case 'widget':if(license().premium)widgets();else premium();break;
  case 'ics':if(license().premium)saveICS();else premium();break;
  case 'prev':case 'next':turn(move(month,a==='prev'?-1:1));break;
  case 'today':turn(today.slice(0,7));break;
  case 'date':{
   if(date.slice(0,7)!==month){turn(date.slice(0,7));break}
   const list=bills.filter(x=>x.date===date);
   if(!list.length)startCatalog(date);
   else show(pretty(date)+' de '+date.slice(0,4),list.map(x=>row(x)).join('')+`<div class="actions"><button class="soft" data-a="new" data-date="${date}">Agregar este día</button></div>`);
   break
  }
  case 'detail':manage(data[i],date);break;
  case 'settings':settings();break;
  case 'all':showAll();break;
  case 'manage':manage(data[i]||current);break;
  case 'edit':edit(current);break;
  case 'pause':pauseCurrent();break;
  case 'delete':confirmRemove();break;
  case 'remove':removeCurrent();break;
  case 'bell':bell();break;
  case 'sync':sync();break;
  case 'export':download();break;
  case 'privacy':privacy();break;
  case 'statsToggle':toggleStats();break;
  case 'statsOk':noticeSeen();$('#notice').hidden=true;break;
  case 'share':share();break;
  case 'import':file.click();break;
  case 'confirmImport':confirmImport();break;
  case 'close':modal.close()
 }
});
window.addEventListener('storage',e=>{if(e.key===key){modal.close();read();render();toast('Lista actualizada en otra pestaña')}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&refreshToday()){render();track()}});

read();render();monitor(passChanged);updateRates();
setInterval(()=>{if(!document.hidden)updateRates()},3600000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateRates()});

let installEvent=null;
const installButton=$('#install');
function refreshInstall(){installButton.hidden=standalone()}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;refreshInstall()});
window.addEventListener("appinstalled",()=>{installEvent=null;installButton.hidden=true;track(true);toast("Ciclos se instaló")});
installButton.onclick=async()=>{
 if(installEvent){
  const prompt=installEvent; installEvent=null;
  try{await prompt.prompt();await prompt.userChoice;return}catch{}
 }
 const apple=/iPhone|iPad|iPod/i.test(navigator.userAgent);
 show("Instalar Ciclos",'<p>'+(location.protocol==="file:"?"Abrí la dirección HTTPS de la app publicada para instalarla.":apple?"Abrí esta página en Safari, tocá Compartir y elegí <b>Agregar a inicio</b>.":"Abrí esta página en Chrome y tocá <b>⋮</b>. Elegí <b>Instalar aplicación</b> o <b>Agregar a la pantalla principal</b> y luego <b>Instalar</b>.")+'</p><p class="hint">Instalá la app antes de importar tu lista. Los datos quedan en este dispositivo. Si cambiás de celular, exportá una copia.</p>')
};
refreshInstall();
$('#notice').hidden=!noticePending();track();
if("serviceWorker" in navigator&&location.protocol!=="file:"){
 navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>toast("No se pudo activar el uso sin conexión. Volvé a abrir con internet."))
}
const intent=new URLSearchParams(location.search).get("accion");
if(intent==="nueva")startCatalog();
if(intent==="lista")showAll();
if(intent&&location.protocol!=="file:")history.replaceState(null,"","./");
document.addEventListener("error",e=>{if(e.target.matches?.("img.autoLogo"))e.target.remove()},true);
