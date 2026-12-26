import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
// La versión de la caché sale del contenido: si cambia un archivo, los usuarios reciben la actualización.
export function contentVersion(dir){
 const hash=createHash('sha256');
 const files=readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name)).sort();
 for(const file of files)hash.update(file.slice(dir.length).replaceAll('\\','/')).update('\0').update(readFileSync(file)).update('\0');
 return 'ciclos-app-'+hash.digest('hex').slice(0,16);
}
export function stampWorker(source,target){
 const version=contentVersion(source),worker=readFileSync(join(source,'sw.js'),'utf8'),line=/^const version="[^"]*";/;
 if(!line.test(worker))throw Error('No se encontró la versión en public/sw.js.');
 writeFileSync(join(target,'sw.js'),worker.replace(line,`const version="${version}";`));
 return version;
}
