import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const run=(...args)=>{
 const r=spawnSync(process.execPath,['node_modules/wrangler/bin/wrangler.js',...args],{stdio:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
 if(r.status!==0)process.exit(r.status||1);
};
if(!existsSync('.dev.vars'))writeFileSync('.dev.vars','ADMIN_KEY='+randomBytes(32).toString('base64url')+'\n',{mode:0o600,flag:'wx'});
run('d1','execute','DB','--local','--file=schema.sql');
console.log('App de prueba en http://127.0.0.1:8788/  ·  Panel en http://127.0.0.1:8788/admin/');
console.log('Clave local (solo para pruebas)',readFileSync('.dev.vars','utf8').match(/^ADMIN_KEY=(.+)$/m)?.[1]);
run('pages','dev','--ip','127.0.0.1','--port','8788','--inspector-port','9234');
