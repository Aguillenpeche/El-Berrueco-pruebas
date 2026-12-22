// Antes de React. El alto inicial no cambia cuando Safari recoge sus barras.
(() => {
  const portada = document.getElementById('apertura')
  const raiz = document.getElementById('root')
  const error = document.getElementById('fallo')
  const reducir = matchMedia('(prefers-reduced-motion: reduce)')
  let inicio, lista, espera, seguridad, saliendo = false
  requestAnimationFrame(() => {
    inicio = performance.now()
    portada.style.setProperty('--alto-inicial', portada.offsetHeight + 'px')
    if (lista) programar()
  })
  const fallo = setTimeout(() => {
    if (lista) return
    portada.remove()
    error.hidden = false
  }, 8000)
  function retirar() {
    if (!lista) return
    clearTimeout(seguridad)
    clearTimeout(espera)
    portada.remove()
    raiz.inert = false
    const avisar = lista
    lista = null
    avisar()
  }
  function salir() {
    if (!lista || saliendo) return
    saliendo = true
    document.removeEventListener('keydown', adelantar, true)
    portada.removeEventListener('click', adelantar)
    if (reducir.matches || document.hidden || !portada.isConnected) return retirar()
    portada.addEventListener('transitionend', evento => {
      if (evento.target === portada && evento.propertyName === 'opacity') retirar()
    })
    seguridad = setTimeout(retirar, 390)
    portada.classList.add('salida')
  }
  function adelantar(e) {
    if (e.type === 'keydown' && (e.altKey || e.ctrlKey || e.metaKey || e.repeat)) return
    e.preventDefault()
    salir()
  }
  function programar() {
    espera = setTimeout(salir, Math.max(0, 800 - (performance.now() - inicio)))
  }
  window.presentarLuces = avisar => {
    clearTimeout(fallo)
    error.hidden = true
    lista = avisar
    if (!portada.isConnected || reducir.matches || document.hidden) return salir()
    document.addEventListener('keydown', adelantar, true)
    portada.addEventListener('click', adelantar)
    if (inicio !== undefined) programar()
  }
})()
