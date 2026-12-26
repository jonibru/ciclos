import {readFileSync,writeFileSync,existsSync,cpSync,mkdirSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';
import {stampWorker} from './version.mjs';

const cwd=resolve('privado');
const wrangler=resolve('node_modules/wrangler/bin/wrangler.js');
const env={...process.env,WRANGLER_SEND_METRICS:'false',WRANGLER_HIDE_BANNER:'true',NO_COLOR:'1'};
const config=resolve(cwd,'wrangler.json');
const stateFile=resolve(cwd,'acceso.json');
function run(args,{capture=false,input}={}){
 const child=spawnSync(process.execPath,[wrangler,...args],{cwd,env,encoding:'utf8',input,
   stdio:[input?'pipe':'inherit',capture?'pipe':'inherit','inherit']});
 if(child.status!==0)throw Error('No se pudo completar '+args.slice(0,2).join(' ')+'. Revisá el mensaje anterior.');
 return child.stdout;
}
const ask=async text=>{
 const q=createInterface({input:process.stdin,output:process.stdout});
 try{return (await q.question(text)).trim()}finally{q.close()}
};
async function publish(){
 if(!existsSync(wrangler))throw Error('Primero ejecutá npm ci.');
 mkdirSync(cwd,{recursive:true,mode:0o700});
 const who=()=>JSON.parse(run(['whoami','--json'],{capture:true}));
 let user;
 try{user=who()}catch{run(['login']);user=who()}
 const accounts=user.accounts||[];
 if(!accounts.length)throw Error('No hay cuentas disponibles en Cloudflare.');
 let state=existsSync(stateFile)?JSON.parse(readFileSync(stateFile,'utf8')):null;
 let account=state?accounts.find(a=>a.id===state.account):accounts[0];
 if(!state&&accounts.length>1){
  accounts.forEach((a,i)=>console.log(i+1,a.name));
  account=accounts[Number(await ask('Elegí el número de tu cuenta de Cloudflare: '))-1];
 }
 if(!account)throw Error('Revisá la cuenta. Usá la misma que en la primera publicación.');
 env.CLOUDFLARE_ACCOUNT_ID=account.id;
 console.log('Cuenta:',account.name);
 console.log('Se publicará la app vacía con un panel protegido. Usá únicamente una cuenta Workers Free. No se contratará ningún plan.');
 if((await ask('¿Confirmás que usás Workers Free y querés publicar? Escribí SI: ')).toUpperCase()!=='SI')return;
 const save=()=>writeFileSync(stateFile,JSON.stringify(state,null,2),{mode:0o600});
 if(!state){
  if(existsSync(config))throw Error('Falta privado/acceso.json. Restaurá la carpeta privado original.');
  state={name:'ciclos-'+randomBytes(5).toString('hex'),account:account.id,ADMIN_KEY:randomBytes(32).toString('base64url')};
  save();
 }
 const {name,ADMIN_KEY}=state;
 if(!/^ciclos-[a-f0-9]{10}$/.test(name)||!/^[A-Za-z0-9_-]{43}$/.test(ADMIN_KEY))throw Error('Verificá privado/acceso.json.');
 // Keep the local test environment completely separate from the production build.
 // Las copias se rehacen desde cero para no publicar archivos que ya no existen.
 for(const item of ['public','functions'])rmSync(resolve(cwd,item),{recursive:true,force:true});
 for(const item of ['public','functions','schema.sql'])cpSync(item,resolve(cwd,item),{recursive:true});
 stampWorker(resolve('public'),resolve(cwd,'public'));
 if(!existsSync(config))writeFileSync(config,JSON.stringify({name,compatibility_date:'2026-06-01',pages_build_output_dir:'./public'},null,2));
 if(!state.project){
  run(['pages','project','create',name,'--production-branch','main']);
  state.project=true;save();
 }
 if(!readFileSync(config,'utf8').includes('"database_id"')){
  run(['d1','create',name+'-licencias','--binding','DB','--update-config']);
 }
 if(!readFileSync(config,'utf8').includes('"database_id"'))throw Error('Falta la vinculación de D1 en privado/wrangler.json.');
 run(['d1','execute','DB','--remote','--file=schema.sql','--yes']);
 run(['pages','secret','put','ADMIN_KEY','--project-name',name],{input:ADMIN_KEY+'\n'});
 run(['pages','deploy','--project-name',name,'--branch','main','--commit-dirty=true']);
 const host='https://'+name+'.pages.dev';
 console.log('Abrí el dominio estable de Pages. Si Cloudflare asignó un sufijo, usá el dominio que figura en el proyecto.');
 console.log('App:',host+'/','\nPanel:',host+'/admin/');
 console.log('La clave ADMIN_KEY está en privado/acceso.json. Guardala en tu gestor de contraseñas. Nunca compartas la carpeta privado.');
}
publish().catch(e=>{console.error(e.message);process.exitCode=1});
