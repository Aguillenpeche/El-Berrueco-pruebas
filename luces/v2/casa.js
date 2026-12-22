"use strict";

// Los módulos de la casa comparten el transporte. Las órdenes y las lecturas
// se procesan por separado incluso cuando proceden del mismo servicio.
const Casa = (() => {
  const modulos = {
    luces: {
      titulo: "Luces",
      zonas: [
        { id: "exterior", nombre: "Exterior", objeto: "la luz exterior", on: "luz-on-v5x3k",
          off: "luz-off-93ugt", variable: "EB_EXTERIOR", estados: { on: "Encendida", off: "Apagada" } },
        { id: "salon", nombre: "Salón", objeto: "las luces del salón", on: "salon-cd3nk",
          off: "", variable: "EB_SALON", estados: { on: "Encendidas", off: "Apagadas", mixed: "Algunas encendidas" } }
      ]
    }
  };

  async function solicitar(ruta, acceso, parametros) {
    const url = new URL(ruta, "https://api-v3.voicemonkey.io/");
    url.searchParams.set("token", acceso);
    for (const [k, v] of Object.entries(parametros)) url.searchParams.set(k, v);
    const controlador = new AbortController();
    const limite = setTimeout(() => controlador.abort(), 12000);
    try {
      const r = await fetch(url, {
        method: "GET", cache: "no-store", credentials: "omit", redirect: "error",
        referrerPolicy: "no-referrer", signal: controlador.signal
      });
      return { status: r.status, ok: r.ok, datos: r.ok ? await r.json() : null };
    } finally {
      clearTimeout(limite);
    }
  }

  async function activar(acceso, dispositivo) {
    const r = await solicitar("trigger", acceso, { device: dispositivo });
    if (r.ok && !(r.datos?.success === true && r.datos.data === "OK")) {
      throw new Error("Orden sin confirmar");
    }
    return r;
  }

  // Solo lectura. La automatización de origen debe informar del estado observado
  // por el dispositivo, incluso cuando se actúa desde fuera de esta aplicación.
  // Ejemplo de valor enviado por el origen: on|{VM.TIME.TIMESTAMP}
  async function consultar(acceso, zonas) {
    const variables = zonas.map(z => z.variable).join(",");
    if (!variables) return {};
    const r = await solicitar("variables", acceso, { variables });
    if (!r.ok || !r.datos || typeof r.datos !== "object") throw new Error("Lectura fallida");
    return r.datos;
  }

  const vigencia = 60000;
  function lectura(zona, valor, posteriorA, ahora = Date.now()) {
    if (typeof valor !== "string") return null;
    const partes = /^(on|off|mixed)\|([0-9]{10})$/.exec(valor);
    if (!partes || !zona.estados[partes[1]]) return null;
    const instante = Number(partes[2]) * 1000;
    if (instante <= posteriorA || instante > ahora || ahora - instante >= vigencia) return null;
    return { potencia: partes[1], instante, caduca: instante + vigencia };
  }
  return { modulos, activar, consultar, lectura };
})();
