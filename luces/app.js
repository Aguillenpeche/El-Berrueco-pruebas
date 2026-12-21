"use strict";
const API = "https://api-v3.voicemonkey.io/trigger";

/* Luces de la casa. Los Monkeys se pueden cambiar en Ajustes. */
const LUCES = [
  { id: "exterior", nombre: "Luz exterior", on: "luz-on-v5x3k", off: "luz-off-93ugt" },
  { id: "salon", nombre: "Luces del salón", on: "salon-cd3nk", off: "" },
];

const guardado = (k, v) => {
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; }
};

// Paso de la versión anterior (una sola luz) a la nueva
if (guardado("luces.on") !== null && guardado("luces.exterior.on") === null) {
  guardado("luces.exterior.on", guardado("luces.on"));
  guardado("luces.exterior.off", guardado("luces.off") || "");
}

const token = () => guardado("luces.token") || "";
const monkey = (luz, accion) => {
  const v = guardado(`luces.${luz.id}.${accion}`);
  return v === null ? luz[accion] : v;
};

/* ---- Aspecto: Auto, Blanco, Claro, Noche ---- */
const oscuro = matchMedia("(prefers-color-scheme: dark)");
function aplicarTema() {
  const t = guardado("luces.tema") || "auto";
  const real = t === "auto" ? (oscuro.matches ? "noche" : "claro") : t;
  document.documentElement.dataset.tema = real;
  document.querySelector('meta[name="theme-color"]').content = real === "noche" ? "#15120F" : real === "blanco" ? "#FFFFFF" : "#FBF7F0";
  document.querySelectorAll("#temas button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tema === t));
}
oscuro.addEventListener("change", aplicarTema);
document.querySelectorAll("#temas button").forEach(b => b.addEventListener("click", () => { guardado("luces.tema", b.dataset.tema); aplicarTema(); }));
aplicarTema();

/* ---- Tarjetas ---- */
const ICONO_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/></svg>';
const ICONO_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M15 16.8v.2H9v-.2c0-.8-.4-1.6-1-2.1A7 7 0 0 1 6.3 6M9.3 2.6A7 7 0 0 1 18.7 13M2 2l20 20"/></svg>';
const lista = document.getElementById("lista");
for (const luz of LUCES) {
  const s = document.createElement("section");
  s.className = "tarjeta";
  s.innerHTML = `<h2></h2><p class="sub">Se enciende y apaga a través de Alexa.</p>
    <div class="botones">
      <button class="accion on" data-accion="on">${ICONO_ON}Encender</button>
      <button class="accion off" data-accion="off">${ICONO_OFF}Apagar</button>
    </div>
    <p class="estado" role="status" aria-live="polite"></p>`;
  s.querySelector("h2").textContent = luz.nombre;
  s.querySelectorAll(".accion").forEach(b => b.addEventListener("click", () => enviar(luz, b.dataset.accion, s)));
  lista.append(s);
}

function revisarToken() { document.getElementById("falta-token").hidden = !!token(); }

/* ---- Enviar orden a Voice Monkey ---- */
async function enviar(luz, accion, tarjeta) {
  const estado = tarjeta.querySelector(".estado");
  const mostrar = (texto, tipo = "") => { estado.textContent = texto; estado.className = "estado " + tipo; };
  if (!token()) { revisarToken(); abrirAjustes(); return; }
  const id = monkey(luz, accion);
  if (!id) { mostrar(`Falta el Monkey para ${accion === "on" ? "encender" : "apagar"}. Añádelo en Ajustes.`, "error"); return; }

  const url = `${API}?token=${encodeURIComponent(token())}&device=${encodeURIComponent(id)}`;
  const botones = tarjeta.querySelectorAll(".accion");
  botones.forEach(b => (b.disabled = true));
  mostrar(accion === "on" ? "Encendiendo…" : "Apagando…");
  try {
    let r;
    try {
      r = await fetch(url, { method: "GET", cache: "no-store" });
    } catch {
      // Si el servidor no deja leer la respuesta desde el navegador,
      // la orden se envía igualmente, pero no se puede confirmar.
      await fetch(url, { method: "GET", mode: "no-cors", cache: "no-store" });
      mostrar(accion === "on" ? "Orden de encender enviada" : "Orden de apagar enviada", "ok");
      return;
    }
    if (r.ok) {
      mostrar(accion === "on" ? "Encendida" : "Apagada", "ok");
      navigator.vibrate?.(30);
    } else if (r.status === 401 || r.status === 403) {
      mostrar("El token no es válido. Revísalo en Ajustes.", "error");
    } else {
      mostrar(`Voice Monkey respondió con un error (${r.status}).`, "error");
    }
  } catch {
    mostrar(navigator.onLine ? "No se pudo enviar la orden. Inténtalo de nuevo." : "Sin conexión a internet.", "error");
  } finally {
    botones.forEach(b => (b.disabled = false));
  }
}

/* ---- Ajustes ---- */
const dlg = document.getElementById("ajustes");
const ids = document.getElementById("ids");
for (const luz of LUCES) {
  const g = document.createElement("div");
  g.innerHTML = `<h4></h4>
    <label for="${luz.id}-on">Monkey para encender</label>
    <input id="${luz.id}-on" autocapitalize="off" spellcheck="false">
    <label for="${luz.id}-off">Monkey para apagar</label>
    <input id="${luz.id}-off" autocapitalize="off" spellcheck="false" placeholder="Sin crear todavía">`;
  g.querySelector("h4").textContent = luz.nombre;
  ids.append(g);
}
function abrirAjustes() {
  document.getElementById("token").value = token();
  for (const luz of LUCES) for (const a of ["on", "off"]) document.getElementById(`${luz.id}-${a}`).value = monkey(luz, a);
  aplicarTema();
  dlg.showModal();
}
document.getElementById("abrir-ajustes").addEventListener("click", abrirAjustes);
document.getElementById("ir-ajustes").addEventListener("click", abrirAjustes);
dlg.addEventListener("close", () => {
  if (dlg.returnValue !== "guardar") return;
  guardado("luces.token", document.getElementById("token").value.trim());
  for (const luz of LUCES) for (const a of ["on", "off"]) guardado(`luces.${luz.id}.${a}`, document.getElementById(`${luz.id}-${a}`).value.trim());
  revisarToken();
});
revisarToken();

/* ---- Instalación como app ---- */
if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
