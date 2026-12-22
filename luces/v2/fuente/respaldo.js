import { validar, leer, copia } from './datos.js'
import { diaLocal } from './historial.js'

const tipos = { Diaria:'automatica', Manual:'manual', 'Antes de cambiar':'anterior', 'Antes de restaurar':'seguridad' }
const app = 'el-berrueco.luces.v2'
function preparar({ fecha, config }) {
  if (!Number.isSafeInteger(fecha) || fecha <= 0 || !Number.isFinite(new Date(fecha).getTime())) throw Error()
  const limpia = validar(config)
  const n = limpia.zonas.length
  return { fecha, config:limpia, detalle:(n===1?'1 zona':n+' zonas')+' y ajustes' }
}
export function respaldos(actual, anotar, guardar) {
  return {
    listar() {
      const filas = []
      let aviso = ''
      const historial = leer('copias', [])
      for (const c of historial) {
        try {
          const tipo = tipos[c.motivo]
          if (!Object.hasOwn(tipos, c.motivo)) throw Error()
          filas.push({...preparar(c), tipo, id:historial.length-filas.length})
        } catch { aviso = 'Hay alguna copia que no se ha podido leer.' }
      }
      return {filas,aviso}
    },
    crear() { anotar(copia(actual(), 'Manual')) },
    preparar,
    descargar() {
      const fecha = Date.now()
      const datos = { app, version:1, fecha, config:validar(actual()) }
      return {nombre:'luces-'+diaLocal(fecha)+'.json',datos}
    },
    async archivo(file) {
      if (!file || file.size > 7000000) throw Error()
      const datos = JSON.parse(await file.text())
      if (![app,'el-berrueco.luces.esencial'].includes(datos?.app) || datos.version !== 1) throw Error()
      return preparar(datos)
    },
    restaurar(seleccion) {
      const {config} = preparar(seleccion)
      if (!guardar(config)) throw Error()
    }
  }
}
