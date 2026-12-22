import { diaLocal } from './historial.js';
export const now = () => diaLocal(Date.now());
export function adjacent(d: string, n: number) {
  const dia = new Date(d + 'T12:00');
  dia.setDate(dia.getDate() + n);
  return diaLocal(dia);
}
export const formatDate = (d: string, year: boolean) =>
  new Date(d + 'T12:00').toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: year ? 'numeric' : undefined,
  });
