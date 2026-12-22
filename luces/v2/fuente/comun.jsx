import { Icono } from './menus/Menus'
const simbolos = {'chevron-left':'der','chevron-right':'der','refresh-cw':'actualizar','calendar-days':'calendario',visto:'visto'}
export function Icon({name}) {
  return <Icono nombre={simbolos[name]} clase={name==='chevron-left'?'ico izquierda':'ico'}/>
}
export function Ico({n}) {return <Icon name={n}/>}
