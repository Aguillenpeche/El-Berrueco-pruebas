import './borde-ios.js'
import {adaptarTeclado} from './Teclado.js'
import {configurarGestos} from './movil.js'
import './lista.css'
import {Copias} from './Copias.jsx'
import {respaldos} from './respaldo.js'
import {useVersion} from './version'
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BotonAa,PanelAa,AjustesLectura,Grupo,Fila,Interruptor,Hoja,Interlineado} from './menus/Menus'
import {Indicador,usePaso} from './menus/Transiciones'
import {cargar,leer,lectura,llave,clave,guardar,fecha,accion,plan,medir,copia,token,validar,zona,inicial} from './datos'
import './borde-ios.css'
import './calendario.css'
import './copias.css'
import './estilo.css'
import './fondo-fijo.css'

configurarGestos(document)
adaptarTeclado()

const rutas=[['luces','Luces'],['actividad','Actividad'],['ajustes','Ajustes']]
const titulos={conexion:'Conexión',equipo:'Editar luz',copias:'Copias de seguridad'}
const trazos={
 luces:'M9 18c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9H9Zm1 3h4',
 actividad:'M3 11a9 9 0 1 1 2.4 7.1M3 5v6h6m3-4v5l3 2',
 ajustes:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 refrescar:'M20 10a8 8 0 0 0-14-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 14 4l3-3m0 5v-5h-5',
 volver:'M15 5l-7 7 7 7', ir:'M9 5l7 7-7 7',abajo:'M6 9l6 6 6-6',
 on:'M12 3v9m-5-7a8.6 8.6 0 1 0 10 0',
 off:'M20.5 14.5A9 9 0 0 1 9.5 3.4a8.9 8.9 0 1 0 11 11.1Z',
 listo:'M4 13l5 5L20 6',error:'M12 3 2 20h20L12 3Zm0 6v4m0 3v.2',
 enlace:'M9 15l6-6m-5 7-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 0 2-2a4 4 0 1 1 6 6l-4 4a4 4 0 0 1-6 0',
}
function I({n}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round"><path d={trazos[n]}/></svg>}
function Editor({luz,aplicar,borrar}){
 const [d,set]=useState(luz)
 const [error,fallo]=useState('')
 function campo(k,titulo,vacio){
  return <label>{titulo}<input required={k==='nombre'} placeholder={vacio} maxLength={k==='nombre'?42:160} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck="false" value={d[k]} onChange={e=>set({...d,[k]:e.target.value})}/></label>
 }
 return <form onSubmit={e=>{e.preventDefault();try{aplicar(zona({...d,on:d.on.trim(),off:d.off.trim(),variable:d.variable.trim()}))}catch(e){fallo(e.message)}}}>
   {campo('nombre','Nombre de la zona','Nombre')}
   <h2>Rutinas de Alexa</h2>
   <p className="nota">Usa el identificador de Voice Monkey que activa cada rutina. Deja en blanco las que falten.</p>
   {campo('on','Encender','Sin configurar')}{campo('off','Apagar','Sin configurar')}
   {campo('variable','Variable de estado','Opcional')}
   <p className="nota">El estado solo se confirma con una lectura reciente de la luz.</p>
   {error&&<p role="alert">{error}</p>}
   <button className="primario">Guardar</button>
   {borrar&&<button type="button" className="borrar" onClick={borrar}>Quitar luz</button>}
 </form>
}
function Conexion({prefs,guardarConexion}){
 const [valor,set]=useState(''),[ver,mostrar]=useState(false),[datos,consultar]=useState(prefs.lecturas)
 const existe=!!token()
 return <form autoComplete="off" onSubmit={e=>{e.preventDefault();guardarConexion(valor.trim()||token(),datos)}}>
  <h2>Voice Monkey</h2>
  <p className="nota">{existe?(lectura(llave)===null?'Se usa la conexión de Mi casa en este dispositivo.':'Ya tienes una clave guardada en este dispositivo.'):'Introduce tu token para enviar las órdenes a Alexa. Solo se guarda en este dispositivo y queda fuera de las copias.'}</p>
  <label>{existe?'Cambiar token':'Token de acceso'}<input type={ver?'text':'password'} placeholder={existe?'Dejar en blanco para conservarlo':'Token de Voice Monkey'} autoCapitalize="none" required={!existe} pattern=".*\S.*" autoComplete="off" spellCheck="false" value={valor} onChange={e=>set(e.target.value)}/></label>
  {valor&&<button type="button" className="simple" onClick={()=>mostrar(!ver)}>{ver?'Ocultar':'Mostrar'} token</button>}
  <Grupo titulo="Estado de las luces"><Interruptor activo={datos} cambiar={consultar} texto="Consultar al abrir" detalle="Requiere que las luces comuniquen su estado a Voice Monkey."/></Grupo>
  <p className="nota">Alexa puede aceptar la orden sin que la luz cambie. Solo se muestran como confirmadas las lecturas del último minuto posteriores a la orden.</p>
  <button className="primario">Guardar</button>
  {existe&&<button className="borrar" type="button" onClick={()=>guardarConexion('',false)}>Desconectar Alexa</button>}
 </form>
}
function Tarjeta({d,medida,ultimo,enviar,editar,pendiente,bloqueo,sinRed}){
 return <article className={'zona '+d.foto}>
  <div className="paisaje" aria-hidden="true"/>
  <button type="button" className="datos" onClick={editar} aria-label={'Editar '+d.nombre}>
   <span><strong>{d.nombre}</strong>
    <span className="estado" data-estado={medida?.potencia}>
     {sinRed?'Sin conexión':pendiente?'Enviando…':medida?.texto||'Estado sin confirmar'}
    </span>
    {ultimo&&!medida&&<small>Última orden · {accion(ultimo.accion).toLowerCase()} · {fecha(ultimo.instante)}</small>}
   </span><i><I n="ir"/></i>
  </button>
  <div className="mandos">
   {['on','off'].map(a=><button type="button" disabled={bloqueo} key={a} aria-label={(d[a]?accion(a):'Configurar '+(a==='on'?'encendido':'apagado'))+' · '+d.nombre}
     onClick={()=>d[a]?enviar([d],a):editar()} className={a}>
     <I n={d[a]?a:'ajustes'}/><span>{d[a]?accion(a):'Configurar'}</span>
   </button>)}
  </div>
 </article>
}
function cargarInicio(){
 try{return cargar(Casa.modulos.luces.zonas)}
 catch{return null}
}
function App(){
 const [config,actualizar]=useState(cargarInicio)
 const {zonas,prefs}=config||{zonas:[],prefs:inicial}
 const [ruta,cambiar]=useState({id:'luces',seccion:'luces',paso:'tab'})
 const [panel,abrir]=useState(null), [aviso,avisar]=useState(null),[red,conectar]=useState(navigator.onLine)
 const [registro,anotar]=useState(()=>leer('actividad',[])),[lista,listar]=useState(()=>leer('copias',[]))
 const [datos,medidas]=useState({}),[pendiente,ocupar]=useState(''),[buscando,consultar]=useState(false)
 const [conectada,estadoConexion]=useState(!!token())
 const [listaParaUsar,presentar]=useState(false)
 const versiones=useVersion()
 const [ahora,hora]=useState(Date.now)
 const ocupado=useRef(false),proceso=useRef(0),reloj=useRef(0),contenido=useRef(null),actual=useRef(config)
 const luz=zonas.find(z=>z.id===ruta.zona)
 const cerrar=()=>abrir(null)
 function decir(texto){clearTimeout(reloj.current);avisar(texto);reloj.current=setTimeout(()=>avisar(null),3600)}
 function guardarConfig(prox,seguro=false,motivo='Antes de cambiar'){
  try{
   const limpia=validar(prox)
   if(seguro&&actual.current)listar(copia(actual.current,motivo))
   guardar('config',limpia);actual.current=limpia;actualizar(limpia)
   if(seguro){proceso.current++;medidas({});consultar(false)}
   return true
  }catch(e){decir(e.name==='Error'?e.message:'No se pudo guardar en el dispositivo.');return false}
 }
 const servicio=respaldos(()=>actual.current,listar,limpia=>{
   if(ocupado.current)throw {aviso:'Espera a que termine el envío.'}
   return guardarConfig(limpia,true,'Antes de restaurar')
 })
 function preferir(v){return guardarConfig({...config,prefs:{...prefs,...v}})}
 function ir(id,zona){
   const tab=rutas.some(([k])=>k===id)
   if(ruta.id===id&&!zona){scrollTo(0,0);return}
   const siguiente={id,zona,seccion:tab?id:ruta.seccion}
   if(tab&&ruta.id===ruta.seccion)history.replaceState(siguiente,'')
   else history.pushState(siguiente,'')
   cerrar();cambiar({...siguiente,paso:tab?'tab':'forward'})
 }
 function volver(){if(history.state?.id===ruta.id&&ruta.id!==ruta.seccion)history.back();else ir(ruta.seccion)}
 function confirmar(titulo,texto,bien,hacer){abrir({titulo,texto,bien,hacer})}
 function invalidar(){proceso.current++;medidas({});consultar(false);estadoConexion(!!token())}
 async function refrescar(manual=false){
  const t=token(),lista=actual.current?.zonas.filter(z=>z.variable)||[]
  if(!navigator.onLine){if(manual)decir('Sin conexión a internet.');return}
  if(!t||!actual.current?.prefs.lecturas||!lista.length){
    if(manual)confirmar('Estado de las luces',!t?'Conecta Voice Monkey para consultar tus luces.':!lista.length?'Añade una variable de estado en cada zona.':'Activa la consulta si recibes lecturas reales de tus luces en Voice Monkey.','Abrir ajustes',()=>ir(!lista.length?'ajustes':'conexion'))
    return
  }
  if(ocupado.current)return
  const n=++proceso.current
  consultar(true)
  try {
   const r=await Casa.consultar(t,lista)
   if(n!==proceso.current||t!==token())return
   medidas(r);hora(Date.now())
   if(manual&&!lista.some(z=>medir(Casa,z,r,leer('desde',{})[z.id]||0,Date.now())))decir('Sin lecturas recientes.')
  }catch{if(n===proceso.current){medidas({});if(manual)decir('No se pudo consultar el estado.')}}
  finally{if(n===proceso.current)consultar(false)}
 }
 async function enviar(elegidas,a){
   if(ocupado.current)return
   if(!navigator.onLine){decir('Sin conexión. No se ha enviado ninguna orden.');return}
   if(!token()){ir('conexion');return}
   let pasos
   try{pasos=plan(elegidas,a)}catch(e){decir(e.message);return}
   const t=token(),origen=lectura(clave+'config'),desde=leer('desde',{})
   ocupado.current=true;proceso.current++;consultar(false)
   let n=0,fallo='',guardado=true
   try {
    for(const {d,codigo} of pasos){
     if(t!==token()||origen!==lectura(clave+'config')||!navigator.onLine){fallo='La configuración o la conexión ha cambiado.';break}
     ocupar(d.id)
     const instante=Date.now();desde[d.id]=instante
     try{guardar('desde',desde)}catch{guardado=false}
     medidas(dato=>({...dato,[d.variable]:undefined}))
     let ok=false
     try{
      const r=await Casa.activar(t,codigo)
      ok=r.ok
      if(!ok)fallo=[401,403].includes(r.status)?'Revisa el token en Ajustes.':'Voice Monkey rechazó la orden.'
     }catch{fallo='No se pudo confirmar el envío.'}
     const items=[{id:d.id,nombre:d.nombre,accion:a,instante,ok},...leer('actividad',[])].slice(0,60)
     anotar(items)
     try{guardar('actividad',items)}catch{guardado=false}
     if(!ok)break
     n++
    }
    decir((fallo?(n?'Enviadas '+n+' de '+pasos.length+'. ':'')+fallo:n===1?'Orden enviada.':'Órdenes enviadas.')+(!guardado?' No se guardó la actividad.':''))
   }finally{
     setTimeout(()=>{ocupado.current=false;ocupar('');hora(Date.now())},450)
   }
 }
 useLayoutEffect(()=>{
   const root=document.documentElement,m=matchMedia('(prefers-color-scheme: dark)')
   function color(){
    root.className=root.dataset.tema=prefs.fondo==='auto'?(m.matches?'noche':'blanco'):prefs.fondo
    root.style.setProperty('--fs',String(prefs.tamano/20));root.style.setProperty('--lineas',String(prefs.linea))
    root.style.setProperty('--alinear',prefs.justificado?'justify':'left')
    document.querySelector('meta[name="color-scheme"]').content=root.dataset.tema==='noche'?'dark':'light'
    document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--cielo').trim()
   }
   color();m.addEventListener('change',color)
   return ()=>m.removeEventListener('change',color)
 },[prefs])
 useLayoutEffect(()=>{
   window.scrollTo(0,0)
 },[ruta])
 usePaso(contenido,ruta,(_,r)=>r.paso)
 useEffect(()=>{
   window.presentarLuces(()=>presentar(true))
   if(config)try{listar(copia(config,'Diaria'))}catch{decir('No se pudo guardar la copia diaria.')}
   history.replaceState({id:'luces',seccion:'luces'},'')
   const atras=e=>{cerrar();cambiar({...e.state||{id:'luces',seccion:'luces'},paso:'back'})}
   const mostrar=()=>{if(!document.hidden){hora(Date.now());refrescar()}}
   const red=()=>{conectar(navigator.onLine);invalidar();if(navigator.onLine)refrescar()}
   const otros=e=>{if(e.key===llave||e.key==='luces.token'||e.key===clave+'config'){
     invalidar();const cfg=cargarInicio();actual.current=cfg;actualizar(cfg)
   }else if(e.key===clave+'actividad')anotar(leer('actividad',[]))}
   addEventListener('popstate',atras);addEventListener('online',red);addEventListener('offline',red);addEventListener('storage',otros)
   document.addEventListener('visibilitychange',mostrar)
   refrescar()
   return ()=>{removeEventListener('popstate',atras);removeEventListener('online',red);removeEventListener('offline',red);removeEventListener('storage',otros);document.removeEventListener('visibilitychange',mostrar)}
 },[])
 const despues=leer('desde',{})
 const estados=zonas.map(d=>red&&conectada&&prefs.lecturas?medir(Casa,d,datos,despues[d.id]||0,ahora):null)
 const caduca=Math.min(...estados.filter(Boolean).map(x=>x.caduca))
 useEffect(()=>{if(!isFinite(caduca))return
   const temporizador=setTimeout(()=>hora(Date.now()),Math.max(1,caduca-Date.now()))
   return ()=>clearTimeout(temporizador)
 },[caduca])
 const nuevaLuz={id:'l'+Date.now(),nombre:'',on:'',off:'',variable:'',foto:'icono'}
 function restaurar(c){
  confirmar('Restaurar copia','Se recuperarán las luces y preferencias del '+fecha(c.fecha)+'. Guardaremos antes la configuración actual.','Restaurar',()=>{
   if(guardarConfig(c.config,true,'Antes de restaurar')){decir('Copia restaurada.');volver()}
  })
 }
 function ajustar(t,consultar){
  try{
   if(ocupado.current)return decir('Espera a que termine el envío.')
   localStorage.setItem(llave,t);invalidar()
   if(preferir({lecturas:consultar})){volver();decir(t?'Conexión guardada.':'Conexión desactivada.');if(consultar)refrescar()}
  }catch{decir('No se pudo guardar la conexión.')}
 }
 const vista=ruta.id
 const principal=vista===ruta.seccion
 const leyenda=Object.fromEntries(rutas)[vista]||titulos[vista]
 const abrirAa=()=>abrir('aa'),mas=()=>abrir('opciones')
 return <>
 <header><div>
  {principal?<div className="marca"><img alt="El Berrueco" src="./simbolo.svg?v=6"/><span>Luces</span></div>:<><button className="icono atras" aria-label="Volver" onClick={volver}><I n="volver"/></button><strong>{vista==='equipo'&&!luz?'Nueva luz':leyenda}</strong></>}
  <div className="acciones">
    {vista==='luces'&&<button className="icono" aria-label="Actualizar estados" disabled={buscando||!!pendiente} onClick={()=>refrescar(true)}><I n="refrescar"/></button>}
    <BotonAa abierto={panel==='aa'} abrir={abrirAa}/>
  </div>
 </div></header>
 <main key={vista+(ruta.zona||'')} ref={contenido}>
  {!config?<><h1>Luces</h1><p>No se pudo leer la configuración. Puedes restaurar una copia de seguridad.</p>
   {lista.map(c=><button key={c.fecha} className="primario" onClick={()=>restaurar(c)}>{fecha(c.fecha)}</button>)}
   <button className="simple" onClick={()=>guardarConfig({prefs:inicial,zonas:Casa.modulos.luces.zonas.map(d=>({...d,foto:d.id}))})}>Usar las zonas iniciales</button></>:<>
   {vista==='luces'&&<>
    <div className="portada"><h1>Zonas</h1>{zonas.length>1&&<button className="todas" onClick={()=>abrir('todas')} disabled={!!pendiente} aria-haspopup="dialog">Todas<I n="abajo"/></button>}</div>
    <div className="tarjetas">
     {zonas.map((d,i)=><Tarjeta key={d.id} d={d} medida={estados[i]} pendiente={pendiente===d.id} bloqueo={!!pendiente}
        ultimo={prefs.ultima&&registro.find(r=>r.id===d.id&&r.ok)} enviar={enviar} editar={()=>ir('equipo',d.id)} sinRed={!red}/>)}
    </div>
    {!zonas.length&&<button className="primario" onClick={()=>ir('equipo')}>Añadir luz</button>}
    {!conectada&&<button className="conectar" onClick={()=>ir('conexion')}><I n="enlace"/>Conectar con Voice Monkey<I n="ir"/></button>}
   </>}
   {vista==='actividad'&&<>
    <div className="portada"><h1>Actividad</h1>{registro.length>0&&<button className="simple" onClick={()=>confirmar('Borrar actividad','Se borrará el registro de órdenes de este dispositivo.','Borrar',()=>{guardar('actividad',[]);anotar([])})}>Borrar</button>}</div>
    <p className="nota">{registro.length?'Las órdenes enviadas a Alexa no confirman el estado de cada luz.':'Aquí verás las órdenes que envíes desde la app y la hora de cada envío.'}</p>
    {registro.map((r,i)=><div className="evento" key={r.instante+'-'+i}><I n={r.ok?r.accion:'error'}/><div><b>{r.nombre} · {accion(r.accion)}</b><small>{r.ok?'Orden enviada':'Envío sin confirmar'} · {fecha(r.instante)}</small></div></div>)}
   </>}
   {vista==='ajustes'&&<>
    <h1>Ajustes</h1>
    <AjustesLectura letra={abrirAa} voz={mas} tituloVoz="Interlineado y actividad" copias={()=>ir('copias')} actualizar={versiones.abrir} version={VERSION}>
    <Grupo titulo="Luces">
     <Fila icono="ondas" texto="Conexión con Voice Monkey" detalle={conectada?'Token guardado':'Sin configurar'} abrir={()=>ir('conexion')}/>
     {zonas.map(d=><Fila icono="ajustes" key={d.id} texto={d.nombre} detalle={!d.on||!d.off?'Falta configurar una rutina':undefined} abrir={()=>ir('equipo',d.id)}/>)}
     <Fila icono="nota" texto="Añadir luz" abrir={()=>ir('equipo')}/>
    </Grupo>
    </AjustesLectura>
   </>}
   {vista==='conexion'&&<Conexion prefs={prefs} guardarConexion={ajustar}/>}
   {vista==='equipo'&&<Editor luz={luz||nuevaLuz} aplicar={d=>{
     const siguiente=luz?zonas.map(z=>z.id===d.id?d:z):[...zonas,d]
     if(guardarConfig({...config,zonas:siguiente},true)){volver();decir('Luz guardada.')}
   }} borrar={luz&&(()=>confirmar('Quitar luz','Se quitará '+luz.nombre+' solo de esta app.','Quitar',()=>{
     if(guardarConfig({...config,zonas:zonas.filter(z=>z.id!==luz.id)},true))volver()
   }))}/>}
   {vista==='copias'&&<section data-dialogo="copias" aria-label="Copias de seguridad">
     <Copias servicio={servicio} contenido="Se guardan tus zonas, sus rutinas y tus ajustes. La clave y la actividad quedan fuera de las copias."/>
   </section>}
  </>}
 </main>
 {principal&&<nav aria-label="Secciones">
   <Indicador desplazamiento={rutas.findIndex(([id])=>id===ruta.seccion)*100+'%'}/>
   {rutas.map(([id,texto])=><button key={id} onClick={()=>ir(id)} aria-current={id===vista?'page':undefined}><I n={id}/>{texto}</button>)}
 </nav>}
 {panel==='aa'&&<PanelAa {...prefs} cerrar={cerrar} mas={mas} tituloVoz="Interlineado y actividad" aplicar={preferir}/>}
 {panel==='opciones'&&<Hoja titulo="Interlineado y actividad" cerrar={cerrar}>
  <Interlineado valor={prefs.linea} cambiar={linea=>preferir({linea})}/>
  <Grupo titulo="Luces"><Interruptor activo={prefs.ultima} cambiar={ultima=>preferir({ultima})} texto="Mostrar última orden" detalle="Debajo del nombre de cada zona."/></Grupo>
 </Hoja>}
 {panel==='todas'&&<Hoja titulo="Todas las luces" cerrar={cerrar}>
  <p className="em-nota">{zonas.map(z=>z.nombre).join(' · ')}</p>
  {['on','off'].map(a=>{
    const falta=zonas.find(d=>!d[a])
    return <button key={a} className="em-principal" onClick={()=>{cerrar();if(falta)ir('equipo',falta.id);else enviar(zonas,a)}}><I n={falta?'ajustes':a}/>{falta?'Configurar '+(a==='on'?'encendido':'apagado')+' · '+falta.nombre:accion(a)+' todas'}</button>
  })}
 </Hoja>}
 {panel?.titulo&&<Hoja titulo={panel.titulo} cerrar={cerrar}><p className="em-nota">{panel.texto}</p><button className="em-principal" onClick={()=>{cerrar();panel.hacer()}}>{panel.bien}</button></Hoja>}
 {aviso&&<div className="aviso" role="status">{aviso}</div>}
 {listaParaUsar&&!panel&&!pendiente&&(versiones.visible||(versiones.pendiente&&vista==='luces'&&!aviso&&!!config))&&versiones.ventana}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
