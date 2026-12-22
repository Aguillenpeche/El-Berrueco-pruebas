import {readFileSync,copyFileSync,mkdirSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
for(const args of [['test'],['run','build']]) execFileSync('npm',args,{cwd:'fuente',stdio:'inherit'});
const html=readFileSync('index.html','utf8');
const paquetes=html.match(/luces-[A-Z0-9]+\.(?:css|js)/g);
if(new Set(paquetes).size!==2)throw Error('Paquetes incompletos');
rmSync('public',{recursive:true,force:true});
mkdirSync('public');
for(const f of [...paquetes,'manifest.webmanifest','index.html','version.json','sw.js','estancias.webp','manrope.woff2','simbolo.svg','casa.js','apple-touch-icon.png','icono-192.png','icono-512.png','icono-maskable.png']) copyFileSync(f,'public/'+f);
