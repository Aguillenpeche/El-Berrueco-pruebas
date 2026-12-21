"use strict";

const API = "https://api-v3.voicemonkey.io/trigger";
const LUCES = [
  { id: "exterior", nombre: "Exterior", objeto: "la luz exterior", on: "luz-on-v5x3k", off: "luz-off-93ugt" },
  { id: "salon", nombre: "Salón", objeto: "las luces del salón", on: "salon-cd3nk", off: "" },
];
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
    delete tarjeta.dataset.efecto;
    if (texto) tiempos.set(tarjeta, setTimeout(() => mostrar(tarjeta, ""), tipo === "error" ? 7400 : 3600));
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
  botones.forEach(b => { b.disabled = true; });
  tarjeta.setAttribute("aria-busy", "true");
  tarjeta.dataset.efecto = accion;
  mostrar(tarjeta, encender ? "Enviando encendido…" : "Enviando apagado…", "espera");
  const url = new URL(API);
  url.searchParams.set("token", acceso);
  url.searchParams.set("device", dispositivo);
  const controlador = new AbortController();
  const limite = setTimeout(() => controlador.abort(), 12000);
  try {
    // Voice Monkey recibe una única orden. Una respuesta HTTP no mide el estado de la bombilla.
    const r = await fetch(url, {
      method: "GET", cache: "no-store", credentials: "omit",
      referrerPolicy: "no-referrer", signal: controlador.signal
    });
    if (r.ok) {
      mostrar(tarjeta, encender ? "Orden de encendido enviada" : "Orden de apagado enviada", "ok");
      navigator.vibrate?.(25);
    } else if (r.status === 401 || r.status === 403) {
      mostrar(tarjeta, "Revisa el token en Ajustes.", "error");
    } else {
      mostrar(tarjeta, "Voice Monkey devolvió un error (" + r.status + ").", "error");
    }
  } catch {
    // Si el navegador no puede leer la respuesta, repetir la petición podría ejecutar la rutina dos veces.
    mostrar(tarjeta, navigator.onLine ? "No se ha podido confirmar la orden." : "Sin conexión a internet.", "error");
  } finally {
    clearTimeout(limite);
    tarjeta.removeAttribute("aria-busy");
    botones.forEach(b => { b.disabled = false; });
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
    localStorage.setItem("luces.token", token.value.trim());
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
  clearTimeout(avisoTemporal);
  porId("aviso").textContent = "Ajustes guardados";
  avisoTemporal = setTimeout(() => { porId("aviso").textContent = ""; }, 2400);
});
window.addEventListener("storage", () => {
  if (ajustes.hidden) { aplicarTema(temaGuardado()); revisarConexion(); }
});
revisarConexion();
if (location.hash === "#ajustes") verAjustes();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {}));
}
