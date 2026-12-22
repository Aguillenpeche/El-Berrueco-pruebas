import {test,beforeEach} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {cargar,guardar,clave,token,plan,medir,copia,validar} from './datos.js'

const casa=runInNewContext(readFileSync(new URL('../casa.js',import.meta.url),'utf8')+'\nCasa',{})
const base=JSON.parse(JSON.stringify(casa.modulos.luces.zonas))
const memoria=new Map()
globalThis.localStorage={getItem:k=>memoria.get(k)??null,setItem:(k,v)=>memoria.set(k,v)}
beforeEach(()=>memoria.clear())
test('Solo se importan luces y se conserva la configuración anterior',()=>{
 const equipos=[{...base[1],tipo:'luz',off:'salon-test'},{tipo:'riego'}]
 const panel=JSON.stringify({equipos,escenas:[]})
 memoria.set('casa.panel.1',panel)
 const cfg=cargar(base)
 assert.equal(cfg.zonas.length,1)
 assert.equal(cfg.zonas[0].off,'salon-test')
 guardar('config',cfg)
 assert.equal(memoria.get('casa.panel.1'),panel)
})
test('Si falta una rutina se detiene el grupo antes de la primera orden',()=>{
 assert.throws(()=>plan(cargar(base).zonas,'off'),/Salón/)
 assert.equal(plan(cargar(base).zonas,'on').length,2)
})
test('No se duplica una rutina ni se admite una acción desconocida',()=>{
 const [z]=cargar(base).zonas
 assert.throws(()=>plan([z,z],'on'))
 assert.throws(()=>plan([z],'subir'))
})
test('Se conservan las rutinas guardadas en el formato inicial',()=>{
 memoria.set('luces.salon.off','otra-rutina')
 assert.equal(plan(cargar(base).zonas,'off')[1].codigo,'otra-rutina')
})
test('Las lecturas caducadas, futuras y anteriores a una orden nunca se confirman',()=>{
 const z=base[0],ahora=1800000000000
 const ver=(texto,desde=0)=>medir(casa,z,{[z.variable]:texto},desde,ahora)
 for(const valor of ['on','off|1799999940','on|1800000001',null,'ok|1799999999'])assert.equal(ver(valor),null)
 assert.equal(ver('on|1799999999',ahora-1000),null)
 assert.equal(ver('on|1799999999').texto,'Encendidas')
 assert.equal(ver('mixed|1799999999').texto,'Algunas encendidas')
 assert.equal(ver('off|1799999999').texto,'Apagadas')
})
test('Las copias omiten el acceso y no se duplican al abrir el mismo día',()=>{
 memoria.set('luces.token','ACCESO_DE_PRUEBA')
 const cfg=cargar(base)
 copia({...cfg,token:token()},'Diaria')
 assert.equal(copia(cfg,'Diaria').length,1)
 assert.equal(copia(cfg,'Manual').length,2)
 assert.equal(memoria.get(clave+'copias').includes(token()),false)
})
test('Desconectar Luces 2 mantiene la conexión habitual',()=>{
 memoria.set('luces.token','anterior')
 memoria.set(clave+'acceso','')
 assert.equal(token(),'')
 assert.equal(memoria.get('luces.token'),'anterior')
})
test('Se rechazan identificadores repetidos y rutinas ambiguas',()=>{
 const cfg=cargar(base)
 assert.throws(()=>validar({...cfg,zonas:[base[0],base[0]]}))
 assert.throws(()=>validar({...cfg,zonas:[{...base[0],off:base[0].on}]}))
})
import {respaldos} from './respaldo.js'
import {agruparPorFecha} from './historial.js'
test('Descarga e importación requieren confirmación y conservan la conexión privada',async()=>{
 const cfg=cargar(base)
 memoria.set(clave+'acceso','ACCESO_DE_PRUEBA')
 const servicio=respaldos(()=>({...cfg,token:token()}),()=>{},d=>{
  copia(cfg,'Antes de restaurar')
  guardar('config',d)
  return true
 })
 servicio.crear()
 const {nombre,datos}=servicio.descargar()
 assert.ok(nombre.endsWith('.json'))
 assert.ok(!JSON.stringify(datos).includes(token()))
 datos.config.zonas[0].nombre='Terraza'
 const seleccion=await servicio.archivo(new Blob([JSON.stringify(datos)]))
 assert.equal(memoria.has(clave+'config'),false)
 servicio.restaurar(seleccion)
 assert.equal(cargar(base).zonas[0].nombre,'Terraza')
 assert.equal(token(),'ACCESO_DE_PRUEBA')
 const filas=servicio.listar().filas
 assert.deepEqual(filas.map(c=>c.tipo),['seguridad','manual'])
 assert.deepEqual(filas[0].config,cfg)
 assert.equal(agruparPorFecha(filas).size,1)
})
test('Los archivos incorrectos no modifican zonas ni ajustes',async()=>{
 const cfg=cargar(base)
 const servicio=respaldos(()=>cfg,()=>{},()=>{throw Error()})
 const {datos}=servicio.descargar()
 for (const cambios of [{app:'otra'},{version:2},{fecha:0},{config:null},{config:{...cfg,zonas:[{}]}}])
   await assert.rejects(servicio.archivo(new Blob([JSON.stringify({...datos,...cambios})])))
 await assert.rejects(servicio.archivo({size:7000001}))
 assert.equal(memoria.size,0)
})
test('Se conservan 30 copias y el calendario reconoce el historial anterior',()=>{
 const cfg=cargar(base)
 for(let i=0;i<32;i++) copia(cfg,'Manual')
 copia(cfg,'Antes de cambiar')
 const filas=respaldos(()=>cfg).listar().filas
 assert.equal(filas.length,30)
 assert.equal(filas[0].tipo,'anterior')
 assert.equal(new Set(filas.map(f=>f.id)).size,30)
})
test('La lista conserva el gesto nativo sin indicador lateral',()=>{
 const leer=n=>readFileSync(new URL('./'+n,import.meta.url),'utf8')
 assert.doesNotMatch(leer('main.jsx'),/IndicadorLista/)
 assert.match(leer('lista.css'),/scrollbar-width:\s*none/)
 assert.match(leer('lista.css'),/::-webkit-scrollbar\s*\{\s*display:\s*none/)
})
test('El borde del reloj deja libre el logotipo y la cabecera comparte el degradado fijo',()=>{
 const leer=n=>readFileSync(new URL('./'+n,import.meta.url),'utf8')
 assert.match(leer('borde-ios.css'),/@media \(display-mode: standalone\)[^]*height: 12px;[^}]*background-clip: text;/)
 assert.match(leer('fondo-fijo.css'),/body::before,\s*#root > header,[^}]*var\(--em-degradado\)/)
 assert.match(leer('plantilla.html'),/meta name="color-scheme"/)
})
test('El título Luces usa el centro de la fila completa',()=>{
 const css=readFileSync(new URL('./estilo.css',import.meta.url),'utf8')
 assert.match(css,/header \.marca>span\s*\{[^}]*left:50%;[^}]*translate\(-50%,-50%\)/)
})
