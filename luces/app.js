"use strict";
const API = "https://api-v3.voicemonkey.io/trigger";
const PREDETERMINADOS = { on: "luz-on-v5x3k", off: "luz-off-93ugt" };

const guardado = (k, v) => {
  try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch { return ""; }
};
const ajustes = () => ({
  token: guardado("luces.token"),
  on: guardado("luces.on") || PREDETERMINADOS.on,
  off: guardado("luces.off") || PREDETERMINADOS.off,
});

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

/* ---- Estado ---- */
const estado = document.getElementById("estado");
function mostrar(texto, tipo = "") { estado.textContent = texto; estado.className = tipo; }
function revisarToken() { document.getElementById("falta-token").hidden = !!ajustes().token; }

/* ---- Enviar orden a Voice Monkey ---- */
async function enviar(accion) {
  const a = ajustes();
  if (!a.token) { revisarToken(); abrirAjustes(); return; }
  const url = `${API}?token=${encodeURIComponent(a.token)}&device=${encodeURIComponent(a[accion])}`;
  const botones = document.querySelectorAll(".accion");
  botones.forEach(b => (b.disabled = true));
  mostrar(accion === "on" ? "Encendiendo…" : "Apagando…");
  try {
    let r;
    try {
      r = await fetch(url, { method: "GET", cache: "no-store" });
    } catch {
      // Si el servidor no permite leer la respuesta desde el navegador,
      // la orden se envía igualmente, pero no podemos confirmar el resultado.
      await fetch(url, { method: "GET", mode: "no-cors", cache: "no-store" });
      mostrar(accion === "on" ? "Orden de encender enviada" : "Orden de apagar enviada", "ok");
      return;
    }
    if (r.ok) {
      mostrar(accion === "on" ? "Luz encendida" : "Luz apagada", "ok");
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
document.querySelectorAll(".accion").forEach(b => b.addEventListener("click", () => enviar(b.dataset.accion)));

/* ---- Ajustes ---- */
const dlg = document.getElementById("ajustes");
function abrirAjustes() {
  const a = ajustes();
  document.getElementById("token").value = a.token;
  document.getElementById("id-on").value = a.on;
  document.getElementById("id-off").value = a.off;
  aplicarTema();
  dlg.showModal();
}
document.getElementById("abrir-ajustes").addEventListener("click", abrirAjustes);
document.getElementById("ir-ajustes").addEventListener("click", abrirAjustes);
dlg.addEventListener("close", () => {
  if (dlg.returnValue !== "guardar") return;
  guardado("luces.token", document.getElementById("token").value.trim());
  guardado("luces.on", document.getElementById("id-on").value.trim() || PREDETERMINADOS.on);
  guardado("luces.off", document.getElementById("id-off").value.trim() || PREDETERMINADOS.off);
  revisarToken();
  mostrar("Ajustes guardados", "ok");
});
revisarToken();

/* ---- Instalación como app ---- */
if ("serviceWorker" in navigator) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
