import {fondoInicial} from './menus/Arranque.mjs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFileSync as leer,writeFileSync as poner} from 'node:fs'
const html=leer('plantilla.html','utf8').replace('@@ARRANQUE@@',fondoInicial({
  blanco:['#fff3df','#fff'],claro:['#fff0d8','#faf3e6'],noche:['#35251d','#191816']
}))
const {version}=JSON.parse(leer('package.json'))
const result=await build({entryPoints:['main.jsx'],bundle:true,minify:true,jsx:'automatic',format:'iife',target:'safari16',outdir:'..',entryNames:'luces-[hash]',plugins:[{name:'recursos-casa',setup(b){b.onResolve({filter:/.*/},r=>r.kind==='url-token'?{path:r.path,external:true}:undefined)}}],define:{'process.env.NODE_ENV':'"production"',VERSION:JSON.stringify(version)},legalComments:'none',metafile:true})
const [js,css]=['.js','.css'].map(ext=>Object.keys(result.metafile.outputs).find(p=>p.endsWith(ext)).slice(3))
const marca='data:image/svg+xml;base64,'+leer('../simbolo.svg').toString('base64')
const index=html.replace('@@SIMBOLO@@',marca).replace('@@INICIO@@',()=>leer('inicio.js','utf8')).replace('@@JS@@',js).replace('@@CSS@@',css)
poner('../index.html',index)
const recursos=['./','index.html','manifest.webmanifest',js,css,'./casa.js?v=7','./simbolo.svg?v=6','./estancias.webp?v=7','./manrope.woff2','./icono-192.png?v=6','./icono-512.png?v=6','./icono-maskable.png?v=6','./apple-touch-icon.png?v=6']
const servicio=leer('servicio.js','utf8')
const id=createHash('sha256').update(servicio).update(index).update(leer('../manifest.webmanifest')).digest('hex').slice(0,12)
poner('../version.json',JSON.stringify({version,id})+'\n')
poner('../sw.js',servicio.replace('@@ID@@',id).replace('"@@LISTA@@"',JSON.stringify(recursos)))
console.log(version,js,css,id)
