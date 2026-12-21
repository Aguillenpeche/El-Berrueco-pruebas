"use strict";

const modulo = Casa.modulos.luces;
const LUCES = modulo.zonas;
const ACCIONES = ["on", "off"];
const porId = id => document.getElementById(id);
const inicio = porId("inicio");
const ajustes = porId("ajustes");
const conectar = porId("ir-ajustes");
const token = porId("token");
const oscuro = matchMedia("(prefers-color-scheme: dark)");
const temas = [...document.querySelectorAll("#temas button")];
const clave = (luz, accion) => "luces." + luz.id + "." + accion;
const campo = (luz, accion) => luz.id + "-" + accion;

function leer(k) {
  try { return localStorage.getItem(k); } catch { return null; }
}

// Mantener también las preferencias de la primera versión, con una única luz.
function monkey(luz, accion) {
  const configurado = leer(clave(luz, accion));
  if (configurado !== null) return configurado;
  if (luz.id === "exterior" && leer("luces.on") !== null) {
    return leer("luces." + accion) || "";
  }
  return luz[accion];
}

function temaGuardado() {
  const t = leer("luces.tema");
  return temas.some(b => b.dataset.tema === t) ? t : "auto";
}
let tema = temaGuardado();
function aplicarTema(t) {
  tema = t;
  const real = t === "auto" ? (oscuro.matches ? "noche" : "claro") : t;
  document.documentElement.dataset.tema = real;
  const color = getComputedStyle(document.documentElement).getPropertyValue("--fondo").trim();
  if (color) document.querySelector('meta[name="theme-color"]').content = color;
  temas.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tema === t)));
}
oscuro.addEventListener("change", () => aplicarTema(tema));
temas.forEach(b => b.addEventListener("click", () => aplicarTema(b.dataset.tema)));
aplicarTema(tema);

function pendiente() {
  if (!leer("luces.token")) return "token";
  for (const luz of LUCES) {
    for (const a of ACCIONES) if (!monkey(luz, a)) return campo(luz, a);
  }
  return null;
}
function revisarConexion() {
  actualizarPanel();
  const falta = pendiente();
  conectar.hidden = !falta;
  if (!falta) return;
  if (falta === "token") {
    porId("asunto").textContent = "Conectar con Voice Monkey";
    porId("ayuda").textContent = "Añade tu token para controlar las luces.";
  } else {
    const [zona, accion] = falta.split("-");
    const luz = LUCES.find(l => l.id === zona);
    porId("asunto").textContent = "Completar ajustes";
    porId("ayuda").textContent = "Falta el Monkey para " + (accion === "on" ? "encender " : "apagar ") + luz.objeto + ".";
  }
}

const tiempos = new WeakMap();
function mostrar(tarjeta, texto, tipo = "") {
  clearTimeout(tiempos.get(tarjeta));
  const estado = tarjeta.querySelector(".estado");
  estado.dataset.tipo = tipo;
  estado.textContent = texto;
  if (tipo !== "espera") {
    if (texto) tiempos.set(tarjeta, setTimeout(() => mostrar(tarjeta, ""), tipo === "error" ? 7400 : 3600));
  }
}

const tarjetas = new Map();
const dialogo = porId("detalle-estado");
const consultar = porId("consultar");
const lecturasActivas = () => leer("luces.lecturas") === "1";
const claveOrden = luz => "luces.ultima." + luz.id;
const horaLocal = new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit" });
const fechaLocal = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
const intentos = new Map();
let datos = {}, abierta, caducidad, consulta, falloLectura = false;
porId("titulo-modulo").textContent = modulo.titulo;

function ultimaOrden(luz) {
  try {
    const orden = JSON.parse(leer(claveOrden(luz)));
    if (ACCIONES.includes(orden?.accion) && Number.isSafeInteger(orden.instante) &&
        orden.instante > 0 && orden.instante <= Date.now()) return orden;
  } catch {}
  return null;
}
function cuando(instante) {
  const fecha = fechaLocal.format(instante);
  return (fecha === fechaLocal.format(Date.now()) ? "" : fecha + " · ") + horaLocal.format(instante);
}
function guardarOrden(luz, accion, instante) {
  try {
    if ((ultimaOrden(luz)?.instante || 0) <= instante) {
      localStorage.setItem(claveOrden(luz), JSON.stringify({ accion, instante }));
    }
    return true;
  } catch { return false; }
}

function actualizarPanel() {
  clearTimeout(caducidad);
  let vence = Infinity;
  const activa = lecturasActivas() && !!leer("luces.token");
  for (const luz of LUCES) {
    const tarjeta = tarjetas.get(luz.id);
    const enviando = tarjeta.getAttribute("aria-busy") === "true";
    const orden = ultimaOrden(luz);
    const desde = Math.max(orden?.instante || 0, intentos.get(luz.id) || 0);
    const medida = activa && navigator.onLine && !enviando &&
      Casa.lectura(luz, datos[luz.variable], desde);
    let etiqueta = "Estado sin confirmar";
    let detalle = "Voice Monkey confirma el envío de la orden. La rutina de Alexa no indica cómo ha quedado la luz.";
    const ultima = orden && (orden.accion === "on" ? "Encender" : "Apagar") + " · " + cuando(orden.instante);
    if (medida) {
      tarjeta.dataset.potencia = medida.potencia;
      vence = Math.min(vence, medida.caduca);
      etiqueta = luz.estados[medida.potencia] + " · " + cuando(medida.instante);
      detalle = "Última lectura de la zona a través de Voice Monkey.";
    } else {
      delete tarjeta.dataset.potencia;
      if (!navigator.onLine) detalle = "Sin conexión a internet. No se pueden consultar las luces.";
      else if (enviando) detalle = "Enviando la orden…";
      else if (activa) detalle = consulta ? "Consultando…" : falloLectura ?
        "No se ha podido consultar el estado." : "No se ha recibido ninguna lectura reciente de esta zona.";
    }
    const texto = !medida && ultima ? "Última orden · " + ultima : etiqueta;
    tarjeta.querySelector(".dato").textContent = texto;
    tarjeta.querySelector(".lectura").setAttribute("aria-label", luz.nombre + ". " + texto + ". Ver detalles");
    if (abierta === luz) {
      porId("nombre-zona").textContent = luz.nombre;
      porId("valor-estado").textContent = etiqueta;
      porId("origen-estado").textContent = detalle;
      porId("ultima-orden").textContent = ultima ? "Última orden desde este dispositivo · " + ultima :
        "No hay órdenes guardadas en este dispositivo.";
      porId("como-consultar").textContent = "Para comprobarlo en Alexa, abre Dispositivos y selecciona " + luz.objeto + ".";
      consultar.hidden = !activa;
      consultar.disabled = !!consulta || enviando || !navigator.onLine;
      consultar.textContent = consulta ? "Consultando…" : "Actualizar lectura";
    }
  }
  if (Number.isFinite(vence)) caducidad = setTimeout(actualizarPanel, Math.max(1, vence - Date.now()));
}

function abrirEstado(luz) {
  abierta = luz;
  actualizarPanel();
  dialogo.showModal();
}
porId("cerrar-estado").addEventListener("click", () => dialogo.close());
dialogo.addEventListener("close", () => { abierta = null; });
consultar.addEventListener("click", consultarPanel);

function limpiarLecturas() {
  datos = {};
  consulta = null;
  falloLectura = false;
  actualizarPanel();
}
async function consultarPanel() {
  const acceso = leer("luces.token");
  if (!acceso || !lecturasActivas() || !navigator.onLine || consulta) return;
  const peticion = consulta = Casa.consultar(acceso, LUCES);
  falloLectura = false;
  actualizarPanel();
  try {
    const respuesta = await peticion;
    if (peticion === consulta && leer("luces.token") === acceso) datos = respuesta;
  } catch {
    if (peticion === consulta) {
      datos = {};
      falloLectura = true;
    }
  } finally {
    if (peticion === consulta) {
      consulta = null;
      actualizarPanel();
    }
  }
}

async function enviar(luz, accion, tarjeta) {
  if (tarjeta.getAttribute("aria-busy") === "true") return;
  const acceso = leer("luces.token");
  const dispositivo = monkey(luz, accion);
  if (!acceso || !dispositivo) {
    abrirAjustes(!acceso ? "token" : campo(luz, accion));
    return;
  }
  if (!navigator.onLine) { mostrar(tarjeta, "Sin conexión a internet.", "error"); return; }
  const encender = accion === "on";
  const botones = tarjeta.querySelectorAll(".accion");
  botones.forEach(b => {
    b.disabled = true;
    if (b.dataset.accion === accion) b.setAttribute("data-espera", "");
  });
  const configuracion = ACCIONES.map(a => monkey(luz, a));
  const sinCambios = () => acceso === leer("luces.token") && ACCIONES.every((a, i) => configuracion[i] === monkey(luz, a));
  tarjeta.setAttribute("aria-busy", "true");
  const instante = Date.now();
  intentos.set(luz.id, instante);
  delete datos[luz.variable];
  actualizarPanel();
  mostrar(tarjeta, encender ? "Enviando encendido…" : "Enviando apagado…", "espera");
  try {
    const r = await Casa.activar(acceso, dispositivo);
    if (!sinCambios()) { mostrar(tarjeta, ""); return; }
    if (r.ok) {
      const guardada = guardarOrden(luz, accion, instante);
      const texto = encender ? "Orden de encendido enviada" : "Orden de apagado enviada";
      mostrar(tarjeta, guardada ? texto : "Orden enviada. No se pudo guardar.", "ok");
      navigator.vibrate?.(25);
    } else if (r.status === 401 || r.status === 403) {
      mostrar(tarjeta, "Revisa el token en Ajustes.", "error");
    } else {
      mostrar(tarjeta, "Voice Monkey devolvió un error (" + r.status + ").", "error");
    }
  } catch {
    // No reintentar automáticamente. La orden podría haberse recibido.
    mostrar(tarjeta, navigator.onLine ? "No se ha podido confirmar la orden." : "Sin conexión a internet.", "error");
  } finally {
    tarjeta.removeAttribute("aria-busy");
    botones.forEach(b => { b.disabled = false; b.removeAttribute("data-espera"); });
    actualizarPanel();
  }
}

for (const luz of LUCES) {
  const tarjeta = porId("zona").content.firstElementChild.cloneNode(true);
  tarjeta.dataset.zona = luz.id;
  const titulo = tarjeta.querySelector("h2");
  titulo.id = "zona-" + luz.id;
  titulo.textContent = luz.nombre;
  tarjeta.setAttribute("aria-labelledby", titulo.id);
  tarjeta.querySelectorAll(".accion").forEach(b => {
    b.setAttribute("aria-label", b.textContent + " " + luz.objeto);
    b.addEventListener("click", () => enviar(luz, b.dataset.accion, tarjeta));
  });
  tarjetas.set(luz.id, tarjeta);
  tarjeta.querySelector(".lectura").addEventListener("click", () => abrirEstado(luz));
  porId("lista").append(tarjeta);

  const grupo = porId("configuracion").content.firstElementChild.cloneNode(true);
  grupo.querySelector("h2 use").setAttribute("href", "#" + luz.id);
  grupo.querySelector("h2 span").textContent = luz.nombre;
  grupo.querySelectorAll("input").forEach((input, i) => {
    input.id = campo(luz, ACCIONES[i]);
    input.setAttribute("aria-label", luz.nombre + ", " + input.parentElement.textContent.trim());
  });
  porId("ids").append(grupo);
}

let origen, desplazamiento = 0, avisoTemporal;
function mostrarToken(visible) {
  token.type = visible ? "text" : "password";
  porId("ver").setAttribute("aria-pressed", String(visible));
  porId("ver").setAttribute("aria-label", visible ? "Ocultar token" : "Mostrar token");
}
function verAjustes(destino) {
  origen = document.activeElement;
  desplazamiento = window.scrollY;
  mostrarToken(false);
  token.value = leer("luces.token") || "";
  porId("usar-lecturas").checked = lecturasActivas();
  porId("opciones-lectura").open = false;
  for (const luz of LUCES) for (const a of ACCIONES) porId(campo(luz, a)).value = monkey(luz, a);
  porId("error-guardado").textContent = "";
  porId("aviso").textContent = "";
  aplicarTema(temaGuardado());
  inicio.hidden = true;
  ajustes.hidden = false;
  window.scrollTo(0, 0);
  const objetivo = destino && porId(destino);
  if (objetivo) {
    objetivo.focus({ preventScroll: true });
    objetivo.scrollIntoView({ block: "center" });
  } else {
    ajustes.querySelector("h1").focus({ preventScroll: true });
  }
}
function abrirAjustes(destino) {
  if (!ajustes.hidden) return;
  history.pushState({ luces: "ajustes" }, "", "#ajustes");
  verAjustes(destino);
}
function verInicio() {
  ajustes.hidden = true;
  inicio.hidden = false;
  mostrarToken(false);
  token.value = "";
  aplicarTema(temaGuardado());
  revisarConexion();
  window.scrollTo(0, desplazamiento);
  const volver = origen instanceof HTMLButtonElement && origen.offsetWidth ? origen : porId("abrir-ajustes");
  volver.focus({ preventScroll: true });
}
function cerrarAjustes() {
  if (history.state?.luces === "ajustes") history.back();
  else {
    history.replaceState(null, "", location.pathname + location.search);
    verInicio();
  }
}
window.addEventListener("popstate", () => {
  if (location.hash === "#ajustes") verAjustes();
  else verInicio();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !ajustes.hidden) cerrarAjustes();
});
porId("abrir-ajustes").addEventListener("click", () => abrirAjustes());
conectar.addEventListener("click", () => abrirAjustes(pendiente()));
porId("ver").addEventListener("click", () => mostrarToken(token.type === "password"));
porId("cancelar").addEventListener("click", cerrarAjustes);
porId("form-ajustes").addEventListener("submit", e => {
  e.preventDefault();
  try {
    const nuevoToken = token.value.trim();
    const cambioCuenta = nuevoToken !== (leer("luces.token") || "");
    for (const luz of LUCES) {
      if (cambioCuenta || ACCIONES.some(a => monkey(luz, a) !== porId(campo(luz, a)).value.trim())) {
        localStorage.removeItem(claveOrden(luz));
        mostrar(tarjetas.get(luz.id), "");
      }
    }
    limpiarLecturas();
    localStorage.setItem("luces.token", nuevoToken);
    localStorage.setItem("luces.lecturas", nuevoToken && porId("usar-lecturas").checked ? "1" : "0");
    for (const luz of LUCES) for (const a of ACCIONES) {
      localStorage.setItem(clave(luz, a), porId(campo(luz, a)).value.trim());
    }
    localStorage.setItem("luces.tema", tema);
  } catch {
    const error = porId("error-guardado");
    error.textContent = "No se pudieron guardar los ajustes en este dispositivo.";
    error.scrollIntoView({ block: "center" });
    return;
  }
  cerrarAjustes();
  consultarPanel();
  clearTimeout(avisoTemporal);
  porId("aviso").textContent = "Ajustes guardados";
  avisoTemporal = setTimeout(() => { porId("aviso").textContent = ""; }, 2400);
});
window.addEventListener("storage", e => {
  if (e.key && !e.key.startsWith("luces.")) return;
  if (!e.key || e.key === "luces.token" || e.key === "luces.lecturas") limpiarLecturas();
  if (ajustes.hidden) { aplicarTema(temaGuardado()); revisarConexion(); }
});
window.addEventListener("offline", limpiarLecturas);
window.addEventListener("online", actualizarPanel);
window.addEventListener("pageshow", actualizarPanel);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) actualizarPanel();
});
revisarConexion();
if (location.hash === "#ajustes") verAjustes();
else consultarPanel();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {}));
}
