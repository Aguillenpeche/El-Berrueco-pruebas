"use strict";
// Almacenamiento y reglas de Mi casa. El token nunca forma parte del panel ni de sus copias.
const Hogar = (() => {
  const version = "1.0.0";
  const CLAVE = "casa.panel.1", COPIAS = "casa.copias.1";
  const tipos = [
    {id:"luz", titulo:"Iluminación", corto:"Luces", verbos:["Encender","Apagar"], estados:{on:"Encendida",off:"Apagada",mixed:"Algunas encendidas"}},
    {id:"clima", titulo:"Climatización", corto:"Clima", verbos:["Encender","Apagar"], estados:{on:"Encendida",off:"Apagada"}},
    {id:"persiana", titulo:"Persianas", corto:"Persianas", verbos:["Subir","Bajar"], estados:{on:"Subida",off:"Bajada"}},
    {id:"riego", titulo:"Riego", corto:"Riego", verbos:["Iniciar","Parar"], estados:{on:"En marcha",off:"Parado"}},
    {id:"seguridad", titulo:"Seguridad", corto:"Seguridad", verbos:["Activar","Desactivar"], estados:{on:"Activada",off:"Desactivada"}}
  ];
  const tipo = id => tipos.find(t => t.id === id);
  const nombreAccion = (d,a) => tipo(d.tipo).verbos[a === "on" ? 0 : 1];
  const leer = k => {try{return localStorage.getItem(k)}catch{return null}};
  const token = () => leer("luces.token") || "";
  const lecturas = () => leer("luces.lecturas") === "1";
  const tema = () => temasCasa.includes(leer("luces.tema")) ? leer("luces.tema") : "auto";
  const letra = () => [16,18,20,22].includes(+leer("casa.letra")) ? +leer("casa.letra") : 16;
  const crearId = () => "d" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
  const rutaOrden = d => "luces.ultima." + d.id;
  const dia = (ms=Date.now()) => new Date(ms).toLocaleDateString("es-ES");
  const hora = (ms) => new Date(ms).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"});
  const fecha = ms => (dia(ms) === dia() ? "Hoy" : dia(ms)) + " · " + hora(ms);
  const validId = v => typeof v==="string" && /^[a-z0-9_-]{1,56}$/i.test(v) && !(v in Object.prototype);
  const valido = v => typeof v==="string" && !/[,\s&?#/:]/.test(v) && v.length<=160;
  const variable = v => !v || /^[A-Za-z][A-Za-z0-9_]{0,62}$/.test(v);
  function inicial() {
    const equipos = Casa.modulos.luces.zonas.map(z => {
      const dato = a => leer("luces."+z.id+"."+a) ??
        (z.id==="exterior" && leer("luces.on")!==null ? leer("luces."+a)||"" : z[a]);
      return {id:z.id,nombre:z.nombre,tipo:"luz",foto:z.id,favorito:true,
        on:dato("on"),off:dato("off"),variable:z.variable};
    });
    const escenas = ["on","off"].map(a=>({
      id:"luces_"+a, nombre:a==="on"?"Encender luces":"Apagar luces",icono:a==="on"?"sol":"luna",
      favorito:true,pasos:equipos.map(d=>({id:d.id,accion:a}))
    }));
    return {equipos, escenas};
  }
  function comprobar(panel) {
    const exigir = ok => { if(!ok) throw Error("El formato del panel no es válido.") };
    exigir(panel && Array.isArray(panel.equipos) && Array.isArray(panel.escenas));
    const ids=new Set();
    function comun(d) {
      exigir(d && validId(d.id) && !ids.has(d.id) && typeof d.nombre==="string" &&
        d.nombre.trim() && d.nombre.length<=42 && typeof d.favorito==="boolean");
      ids.add(d.id);
      return {id:d.id,nombre:d.nombre.trim(),favorito:d.favorito};
    }
    const equipos=panel.equipos.map(d=>{
      const base=comun(d);
      exigir(tipo(d.tipo) && ["salon","exterior","icono"].includes(d.foto));
      exigir(typeof d.on==="string" && typeof d.off==="string" && typeof d.variable==="string");
      exigir(valido(d.on) && valido(d.off) && variable(d.variable));
      return {...base,tipo:d.tipo,foto:d.foto,on:d.on,off:d.off,variable:d.variable};
    });
    const escenas=panel.escenas.map(s=>{
      const base=comun(s);
      exigir(["sol","luna","casa","salir","escenas","hoja"].includes(s.icono) && Array.isArray(s.pasos) && s.pasos.length);
      const vistos=new Set();
      const pasos=s.pasos.map(p=>{
        exigir(p && equipos.some(d=>d.id===p.id) && !vistos.has(p.id) && ["on","off"].includes(p.accion));
        vistos.add(p.id);return {id:p.id,accion:p.accion};
      });
      return {...base,icono:s.icono,pasos};
    });
    return {equipos,escenas};
  }
  function cargar() {
    const s=leer(CLAVE);
    return s===null ? inicial() : comprobar(JSON.parse(s));
  }
  const clave = d => JSON.stringify([d.tipo,d.on,d.off,d.variable]);
  function guardar(panel) {
    const v=comprobar(panel);
    localStorage.setItem(CLAVE,JSON.stringify(v));
    return v;
  }
  function eliminar(panel,id) {
    // Si una escena queda incompleta, se retira entera para no cambiar su efecto sin avisar.
    return {equipos:panel.equipos.filter(d=>d.id!==id),
      escenas:panel.escenas.filter(s=>s.id!==id && !s.pasos.some(p=>p.id===id))};
  }
  function mover(filas,id,salto) {
    const i=filas.findIndex(d=>d.id===id);
    const j=i+salto;
    if(i<0||j<0||j>=filas.length) return filas;
    const r=filas.slice();
    [r[i],r[j]]=[r[j],r[i]];
    return r;
  }
  function leerOrden(d) {
    try {
      const o=JSON.parse(leer(rutaOrden(d)));
      if (o && ["on","off"].includes(o.accion) && Number.isSafeInteger(o.instante) &&
          o.instante>0 && o.instante<=Date.now()) return o;
    } catch {}
    return null;
  }
  function registrar(d,accion,instante) {
    const vieja=leerOrden(d);
    if (!vieja || vieja.instante<=instante)
      localStorage.setItem(rutaOrden(d),JSON.stringify({accion,instante}));
  }
  const olvidar = d => localStorage.removeItem(rutaOrden(d));
  function copias() {
    try {const v = JSON.parse(leer(COPIAS));return Array.isArray(v)?v:[];} catch{return [];}
  }
  function copia(panel,motivo) {
    const pasadas=copias();
    if(motivo==="Diaria" && pasadas.some(c=>dia(c.fecha)===dia()&&c.motivo===motivo))return pasadas;
    const ficha={formato:1,id:crearId(),fecha:Date.now(),motivo,tema:tema(),letra:letra(),panel:comprobar(panel)};
    const lista=[ficha,...pasadas].slice(0,30);
    localStorage.setItem(COPIAS,JSON.stringify(lista));
    return lista;
  }
  function verificarCopia(c) {
    if(!c||c.formato!==1 || !temasCasa.includes(c.tema)||![16,18,20,22].includes(c.letra) ||
        !Number.isSafeInteger(c.fecha)||c.fecha<1)throw Error("Copia no válida");
    return {formato:1,fecha:c.fecha,tema:c.tema,letra:c.letra,panel:comprobar(c.panel)};
  }
  function estado(d,valor,desde) {
    if (!navigator.onLine || !lecturas() || !token() || !d.variable) return null;
    const estados = d.id==="salon" && d.tipo==="luz" ?
      {on:"Encendidas",off:"Apagadas",mixed:"Algunas encendidas"} : tipo(d.tipo).estados;
    const medida=Casa.lectura({estados},valor,desde);
    return medida && {...medida,texto:estados[medida.potencia]};
  }
  function plan(panel,pasos) {
    const vistos=new Set(), lista=[];
    for (const p of pasos) {
      const d=panel.equipos.find(x=>x.id===p.id);
      if (!d || !["on","off"].includes(p.accion))throw Error("Revisa los dispositivos de la escena.");
      const code=d[p.accion];
      if (!code || !valido(code))throw Error("Falta configurar «"+nombreAccion(d,p.accion)+"» en "+d.nombre+".");
      if (vistos.has(code))throw Error("Hay una rutina repetida. Revisa las acciones.");
      vistos.add(code);
      lista.push({d,accion:p.accion,code});
    }
    if(!lista.length)throw Error("Elige al menos una acción.");
    return lista;
  }
  return {version,CLAVE,COPIAS,tipos,tipo,nombreAccion,leer,token,lecturas,tema,letra,crearId,
    dia,hora,fecha,valido,variable,clave,cargar,guardar,eliminar,mover,leerOrden,registrar,olvidar,
    copias,copia,verificarCopia,estado,plan};
})();
