export const clave='el-berrueco.luces.v2:'
export const llave=clave+'acceso'
export const lectura=k=>{try{return localStorage.getItem(k)}catch{return null}}
export const leer=(k,f)=>{try{return JSON.parse(lectura(clave+k))??f}catch{return f}}
export const guardar=(k,v)=>localStorage.setItem(clave+k,JSON.stringify(v))
export const token=()=>lectura(llave)??lectura('luces.token')??''
export const fecha=ms=>new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(ms)
export const accion=a=>a==='on'?'Encender':'Apagar'
export const correcta=v=>typeof v==='string' && !/[,\s&?#/:]/.test(v) && v.length<=160
export const variable=v=>typeof v==='string' && (!v||/^[A-Za-z][A-Za-z0-9_]{0,62}$/.test(v))
export const inicial={tamano:20,justificado:true,linea:1.62,fondo:'auto',lecturas:false,ultima:true}
export function zona(d) {
  if(!d||typeof d.id!=='string'||!/^[a-z0-9_-]{1,56}$/i.test(d.id)||d.id in Object.prototype||
    typeof d.nombre!=='string'||!d.nombre.trim()||d.nombre.length>42||!correcta(d.on)||!correcta(d.off)||
    !variable(d.variable)|| (d.on&&d.on===d.off))throw Error('Revisa el nombre y los identificadores de las rutinas. Usa uno distinto para cada acción.')
  return {id:d.id,nombre:d.nombre.trim(),foto:['exterior','salon'].includes(d.foto)?d.foto:'icono',on:d.on,off:d.off,variable:d.variable}
}
export function validar(config) {
  if(!Array.isArray(config?.zonas))throw Error('Revisa la configuración.')
  const zonas=config.zonas.map(zona),p=config.prefs
  if(!p||!Number.isInteger(p.tamano)||p.tamano<18||p.tamano>31||
    !['auto','noche','blanco','claro'].includes(p.fondo)||![1.45,1.62,1.85].includes(p.linea)||
    ['lecturas','ultima','justificado'].some(k=>typeof p[k]!=='boolean')||
    new Set(zonas.map(d=>d.id)).size!==zonas.length)throw Error('Revisa la configuración.')
  return {zonas,prefs:Object.fromEntries(Object.keys(inicial).map(k=>[k,p[k]]))}
}
// Solo se consulta la configuración anterior. La versión 2 nunca modifica el panel anterior.
export function cargar(base) {
  const local=leer('config',null)
  if(local)return validar(local)
  const panel=JSON.parse(lectura('casa.panel.1')||'null')
  const zonas=panel?panel.equipos.filter(d=>d.tipo==='luz'):base.map(d=>{
    const rutina=a=>lectura('luces.'+d.id+'.'+a)??(d.id==='exterior'&&lectura('luces.on')!==null?lectura('luces.'+a)||'':d[a])
    return {...d,foto:d.id,on:rutina('on'),off:rutina('off')}
  })
  const tema=lectura('luces.tema')
  return validar({zonas,prefs:{...inicial,lecturas:lectura('luces.lecturas')==='1',
    fondo:['auto','blanco','claro','noche'].includes(tema)?tema:'auto'}})
}
export function plan(zonas,a) {
  if(!zonas.length||!['on','off'].includes(a))throw Error('Selecciona una luz y una acción.')
  const vistas=new Set()
  for (const z of zonas){
    if (!z[a]||!correcta(z[a]))throw Error('Configura «'+accion(a)+'» en '+z.nombre+'.')
    if(vistas.has(z[a]))throw Error('Hay una rutina repetida. Revisa las luces en Ajustes.')
    vistas.add(z[a])
  }
  return zonas.map(d=>({d,codigo:d[a]}))
}
export function medir(casa,d,datos,desde,ahora) {
  if(!d.variable||!datos)return null
  const estados={on:'Encendidas',off:'Apagadas',mixed:'Algunas encendidas'}
  const ver=casa.lectura({estados},datos[d.variable],desde,ahora)
  return ver?{...ver,texto:estados[ver.potencia]}:null
}
export function copia(config,motivo) {
  const lista=leer('copias',[]),fecha=Date.now()
  if(motivo==='Diaria'&&lista.some(c=>c.motivo===motivo&&new Date(c.fecha).toDateString()===new Date(fecha).toDateString()))return lista
  const nuevas=[{fecha,motivo,config:validar(config)},...lista].slice(0,30)
  guardar('copias',nuevas)
  return nuevas
}
