export function diaLocal(fecha) {
  const d = new Date(fecha);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');
}
// Usa el mismo día local que muestra la hora de la copia, también al cambiar de zona horaria.
export function agruparPorFecha(filas) {
  const grupos = new Map();
  for (const fila of [...filas].sort((a, b) => b.fecha - a.fecha || b.id - a.id)) {
    const dia = diaLocal(fila.fecha);
    if (!grupos.has(dia)) grupos.set(dia, []);
    grupos.get(dia).push(fila);
  }
  return grupos;
}
