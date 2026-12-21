// Mi casa. React 18.3.1 y JSX clásico. Regenerar app.js al cambiar este archivo.
// npx esbuild app.jsx --jsx=transform --target=es2020 --outfile=app.js
(function () {
  "use strict";

  const { useState: state, useEffect: effect, useLayoutEffect: layout, useRef: ref } = React;
  const H = Hogar,
        acciones = ["on", "off"];
  const glifos = {
    casa: "M2 10.5 12 2.8l10 7.7M4.6 9v11a1 1 0 0 0 1 1H10v-7h4v7h4.4a1 1 0 0 0 1-1V9",
    dispositivos: "M4 3h4.8a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm11.2 0H20a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-4.8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4 14h4.8a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Zm11.2 0H20a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-4.8a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z",
    escenas: "m13.5 2-2 6.5a3 3 0 0 1-2 2L3 12.6l6.5 2.1a3 3 0 0 1 2 2l2 5.3 2-5.3a3 3 0 0 1 2-2l5-2.1-5-2.1a3 3 0 0 1-2-2ZM5 2v5M2.5 4.5h5M4 18v4m-2-2h4",
    ajustes: "M9.8 3.2 10.4 2h3.2l.6 1.2.5 1.6 2 1.2 2.7-.5 1.8 3-1.9 2.2v2.6l1.9 2.2-1.8 3-2.7-.5-2 1.2-.5 1.6-.6 1.2h-3.2l-.6-1.2-.5-1.6-2-1.2-2.7.5-1.8-3 1.9-2.2v-2.6L3 8.5l1.8-3 2.7.5 2-1.2ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
    luz: "M9 18c0-3.3-4-4.3-4-9a7 7 0 1 1 14 0c0 4.7-4 5.7-4 9ZM10 21h4m-2-3v-6l-2-2m2 2 2-2",
    clima: "M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3.5 10.5 7.3 9.3 6.4 5.5M20.5 13.5l-3.8 1.2.9 3.8m-14.1-5 3.8 1.2-.9 3.8M20.5 10.5l-3.8-1.2.9-3.8",
    persiana: "M2 3h20v3H2zM4 6v10h14V6M4 9.4h14M4 12.7h14M11 16v4m-2 0h4M21 6v14",
    riego: "M12 2c-2.4 4.4-7.5 8.6-7.5 13a7.5 7.5 0 0 0 15 0c0-4.4-5.1-8.6-7.5-13ZM8 14.8a4.2 4.2 0 0 0 3 3.8",
    seguridad: "M12 2 3.5 5.3V11C3.5 17 9 20.6 12 22c3-1.4 8.5-5 8.5-11V5.3Zm-3.5 10 2.5 2.5 4.8-5.2",
    sol: "M16.5 12A4.5 4.5 0 1 1 7.5 12a4.5 4.5 0 1 1 9 0ZM12 1.6v2.3m0 16.2v2.3M1.6 12h2.3m16.2 0h2.3M4.7 4.7l1.7 1.7m11.2 11.2 1.7 1.7M4.7 19.3l1.7-1.7M17.6 6.4l1.7-1.7",
    luna: "M20.8 14a9.3 9.3 0 0 1-11-11 9.4 9.4 0 1 0 11 11Z",
    apagar: "M12 2.5V12M6.5 5.3a8.7 8.7 0 1 0 11 0",
    hoja: "M20.8 3c-3 2.3-12-.7-15.5 5.5a7.7 7.7 0 0 0 10 11C21 17 21.3 9 20.8 3ZM3 21l12-12",
    salir: "M10 3H4v18h6M9 12h12m-5-5 5 5-5 5",
    estrella: "m12 2.4 2.95 6 6.65 1-4.8 4.7 1.1 6.6-5.9-3.1-5.9 3.1 1.1-6.6-4.8-4.7 6.65-1Z",
    informacion: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.15",
    mas: "M12 5v14M5 12h14", menos: "M5 12h14", cerrar: "m6 6 12 12M6 18 18 6",
    atras: "m15.5 5-7 7 7 7", ir: "m9 5 7 7-7 7", subir: "m5 14 7-7 7 7", bajar: "m5 10 7 7 7-7",
    listo: "m4 12 5 5L20 6", play: "M7 4.6 20 12 7 19.4Z",
    editar: "m14 5 5 5M3 21l5-1 13-13a1.6 1.6 0 0 0 0-2l-2-2a1.6 1.6 0 0 0-2 0L4 16Z",
    copia: "M4 5v13a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1M8 3h10l3 3v9H8zM15 6v5m-2-2 2 2 2-2",
    conexion: "M9.5 14.5 14.5 9.5M8 10l-3.5 3.5a4.25 4.25 0 0 0 6 6L14 16m-4-8 3.5-3.5a4.25 4.25 0 1 1 6 6L16 14",
    actualizar: "M21 5v6h-6M3 19v-6h6M4.4 8A8 8 0 0 1 19 7l2 4M3 13l2 4a8 8 0 0 0 14.6-1",
    ojo: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    borrar: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
    guardar: "M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6",
    buscar: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Zm-1.5 5L21 21"
  };
  function I({ n, relleno = false }) {
    return React.createElement(
      "svg",
      { viewBox: "0 0 24 24", fill: relleno ? "currentColor" : "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" },
      React.createElement("path", { d: glifos[n] })
    );
  }
  function Boton({ n, label, on, disabled = false, cls = "", activo }) {
    return React.createElement(
      "button",
      { type: "button", className: "icono " + cls, onClick: on, "aria-label": label, title: label, disabled: disabled, "aria-pressed": activo },
      React.createElement(I, { n: n, relleno: n === "estrella" && activo })
    );
  }
  function Fila({ icono, titulo, nota, on, fin = "ir", cls = "" }) {
    return React.createElement(
      "button",
      { type: "button", className: "fila " + cls, onClick: on },
      React.createElement(
        "span",
        { className: "sello" },
        React.createElement(I, { n: icono })
      ),
      React.createElement(
        "span",
        { className: "detalle" },
        titulo,
        nota && React.createElement(
          "small",
          null,
          nota
        )
      ),
      React.createElement(I, { n: fin })
    );
  }
  function Grupo({ titulo, accion, on }) {
    return React.createElement(
      "div",
      { className: "subtitulo" },
      React.createElement(
        "h2",
        null,
        titulo
      ),
      accion && React.createElement(
        "button",
        { className: "texto", type: "button", onClick: on },
        accion,
        React.createElement(I, { n: "ir" })
      )
    );
  }
  function Vacio({ icono, titulo, ayuda, accion, on }) {
    return React.createElement(
      "div",
      { className: "vacio caja" },
      React.createElement(
        "span",
        { className: "sello" },
        React.createElement(I, { n: icono })
      ),
      React.createElement(
        "h2",
        null,
        titulo
      ),
      React.createElement(
        "p",
        null,
        ayuda
      ),
      accion && React.createElement(
        "button",
        { className: "principal", onClick: on },
        accion
      )
    );
  }
  function Ventana({ titulo, cerrar, children }) {
    const ventana = ref(null);
    layout(() => {
      const d = ventana.current;
      d.showModal();
      return () => {
        if (d.open) d.close();
      };
    }, []);
    return React.createElement(
      "dialog",
      { ref: ventana, "aria-labelledby": "modal-titulo", onCancel: e => {
          e.preventDefault();cerrar();
        }, onClick: e => {
          if (e.target === ventana.current) cerrar();
        } },
      React.createElement(
        "div",
        { className: "interior" },
        React.createElement(
          "div",
          { className: "subtitulo" },
          React.createElement(
            "h2",
            { id: "modal-titulo" },
            titulo
          ),
          React.createElement(Boton, { n: "cerrar", label: "Cerrar", on: cerrar })
        ),
        children
      )
    );
  }
  function Aspecto({ cambio }) {
    const f = H.letra();
    return React.createElement(
      "div",
      { className: "aspecto" },
      React.createElement(
        "div",
        { className: "tam" },
        React.createElement(Boton, { n: "menos", label: "Reducir letra", disabled: f <= 16, on: () => cambio(H.tema(), f - 2) }),
        React.createElement(
          "b",
          null,
          "Tama\xF1o de letra"
        ),
        React.createElement(Boton, { n: "mas", label: "Aumentar letra", disabled: f >= 22, on: () => cambio(H.tema(), f + 2) })
      ),
      React.createElement(
        "div",
        { className: "temas" },
        temasCasa.map((x, i) => React.createElement(
          "button",
          { key: x, className: x, "aria-pressed": x === H.tema(), onClick: () => cambio(x, f) },
          React.createElement("span", null),
          ["Auto", "Blanco", "Claro", "Noche"][i]
        ))
      )
    );
  }
  function Categorias({ elegir, activa }) {
    return React.createElement(
      "div",
      { className: "categorias", role: "group", "aria-label": "Categor\xEDas" },
      H.tipos.map(t => React.createElement(
        "button",
        { key: t.id, type: "button", className: t.id, onClick: () => elegir(t.id), "aria-pressed": activa === t.id },
        React.createElement(
          "span",
          { className: "sello" },
          React.createElement(I, { n: t.id })
        ),
        React.createElement(
          "span",
          null,
          t.corto
        )
      ))
    );
  }
  function Ordenador({ elementos, cambiar, editar, titulo, vacio }) {
    return React.createElement(
      "section",
      null,
      React.createElement(Grupo, { titulo: titulo }),
      !elementos.length ? React.createElement(
        "p",
        null,
        vacio
      ) : React.createElement(
        "div",
        { className: "caja" },
        elementos.map((d, i) => React.createElement(
          "div",
          { className: "organizar", key: d.id },
          React.createElement(Boton, { n: "estrella", label: "Favorito · " + d.nombre, activo: d.favorito, on: () => cambiar(elementos.map(x => x.id === d.id ? Object.assign({}, x, { favorito: !x.favorito }) : x)) }),
          React.createElement(
            "button",
            { type: "button", className: "nombre-fila", onClick: () => editar(d) },
            d.nombre,
            React.createElement(
              "small",
              null,
              "Editar"
            )
          ),
          React.createElement(Boton, { n: "subir", label: "Mover arriba · " + d.nombre, disabled: i === 0, on: () => cambiar(H.mover(elementos, d.id, -1)) }),
          React.createElement(Boton, { n: "bajar", label: "Mover abajo · " + d.nombre, disabled: i === elementos.length - 1, on: () => cambiar(H.mover(elementos, d.id, 1)) })
        ))
      )
    );
  }
  const recuento = (n, s, p) => n + " " + (n === 1 ? s : p);
  function AccesoEscena({ s, abrir, editar, incompleta }) {
    return React.createElement(
      "div",
      { className: "atajo " + s.icono },
      React.createElement(
        "button",
        { type: "button", className: "ejecutar", onClick: () => abrir(s) },
        React.createElement(
          "span",
          { className: "sello" },
          React.createElement(I, { n: s.icono })
        ),
        React.createElement(
          "span",
          { className: "detalle" },
          s.nombre,
          React.createElement(
            "small",
            null,
            incompleta ? "Falta configurar" : recuento(s.pasos.length, "acción", "acciones")
          )
        ),
        React.createElement(
          "span",
          { className: "play" },
          React.createElement(I, { n: "play", relleno: true })
        )
      ),
      editar && React.createElement(Boton, { n: "editar", label: "Editar " + s.nombre, on: () => editar(s) })
    );
  }
  function Tarjeta({ d, estado, enviar, detalle, ocupado, activo, fav, editar }) {
    const conFoto = d.foto !== "icono",
          sub = estado.medida ? estado.medida.texto + " · " + H.hora(estado.medida.instante) : estado.orden ? "Última orden · " + H.nombreAccion(d, estado.orden.accion) + " · " + (H.dia(estado.orden.instante) === H.dia() ? H.hora(estado.orden.instante) : H.dia(estado.orden.instante)) : "Estado sin confirmar";
    return React.createElement(
      "article",
      { className: "tarjeta " + d.tipo + " " + d.foto, "data-potencia": estado.medida ? estado.medida.potencia : undefined, "aria-label": d.nombre },
      React.createElement(
        "div",
        { className: "fondo" },
        !conFoto && React.createElement(I, { n: d.tipo })
      ),
      React.createElement(
        "div",
        { className: "arriba" },
        React.createElement(
          "button",
          { className: "identidad", type: "button", onClick: () => detalle(d), "aria-label": d.nombre + ". " + sub + ". Ver detalles" },
          React.createElement(
            "span",
            { className: "zona" },
            d.nombre
          ),
          React.createElement(
            "span",
            { className: "dato" },
            activo ? "Enviando…" : sub,
            React.createElement(I, { n: "informacion" })
          )
        ),
        editar ? React.createElement(Boton, { n: "editar", cls: "cristal", label: "Editar " + d.nombre, on: () => editar(d) }) : React.createElement(Boton, { n: "estrella", cls: "cristal", label: "Favorito · " + d.nombre, activo: d.favorito, on: () => fav(d) })
      ),
      React.createElement(
        "div",
        { className: "mandos" },
        acciones.map(a => React.createElement(
          "button",
          { type: "button", className: "accion " + a + (activo === a ? " espera" : ""), key: a, onClick: () => enviar(d, a), disabled: ocupado, "aria-label": H.nombreAccion(d, a) + " · " + d.nombre },
          React.createElement(
            "span",
            { className: "signo" },
            React.createElement(I, { n: d.tipo === "persiana" ? a === "on" ? "subir" : "bajar" : a === "on" ? d.tipo === "luz" ? "sol" : d.tipo : "apagar" })
          ),
          H.nombreAccion(d, a)
        ))
      )
    );
  }
  const nombresIconos = { sol: "Sol", luna: "Luna", casa: "Casa", salir: "Salir", escenas: "Destellos", hoja: "Hoja" };
  const tituloPag = { casa: "Mi casa", dispositivos: "Dispositivos", escenas: "Escenas", ajustes: "Ajustes", orden: "Organizar", conexion: "Conexión", copias: "Copias de seguridad", detalle: "Estado", revisar: "Revisar escena" };
  const principal = ["casa", "dispositivos", "escenas", "ajustes"];
  const hoy = () => Date.now();
  function EditorEquipo({ entrada, equipo, guardar, borrar, cambio }) {
    const [d, set] = state(equipo || { nombre: "", tipo: entrada.tipo || "luz", id: H.crearId(), foto: "icono", on: "", off: "", favorito: true, variable: "" });
    const [error, fallo] = state("");
    function editar(k, v) {
      cambio();fallo("");set(Object.assign({}, d, { [k]: v }));
    }
    function enviar(e) {
      e.preventDefault();
      const limpio = Object.assign({}, d, { nombre: d.nombre.trim(), on: d.on.trim(), off: d.off.trim(), variable: d.variable.trim() });
      if (!limpio.nombre) return fallo("Escribe un nombre.");
      if (!H.valido(limpio.on) || !H.valido(limpio.off)) return fallo("Usa solo el identificador de cada rutina. No pegues la dirección completa.");
      if (limpio.on && limpio.on === limpio.off) return fallo("Cada acción necesita un identificador distinto.");
      if (!H.variable(limpio.variable)) return fallo("La variable debe empezar por una letra. Usa letras, números y guiones bajos.");
      guardar(limpio);
    }
    return React.createElement(
      "form",
      { id: "editor", onSubmit: enviar, autoComplete: "off" },
      React.createElement(
        "div",
        { className: "bloque caja" },
        React.createElement(
          "label",
          null,
          "Nombre del dispositivo",
          React.createElement("input", { required: true, maxLength: 42, value: d.nombre, placeholder: "Por ejemplo, Terraza", onChange: e => editar("nombre", e.target.value) })
        ),
        React.createElement(
          "fieldset",
          null,
          React.createElement(
            "legend",
            null,
            "Categor\xEDa"
          ),
          React.createElement(Categorias, { activa: d.tipo, elegir: v => editar("tipo", v) })
        ),
        React.createElement(
          "fieldset",
          null,
          React.createElement(
            "legend",
            null,
            "Imagen"
          ),
          React.createElement(
            "div",
            { className: "fotos" },
            ["icono", "exterior", "salon"].map((x, i) => React.createElement(
              "button",
              { type: "button", key: x, className: x + " " + d.tipo, "aria-pressed": x === d.foto, onClick: () => editar("foto", x) },
              React.createElement(
                "span",
                { className: "mini" },
                i === 0 && React.createElement(I, { n: d.tipo })
              ),
              ["Icono", "Exterior", "Salón"][i]
            ))
          )
        ),
        React.createElement(
          "label",
          { className: "check" },
          React.createElement("input", { type: "checkbox", checked: d.favorito, onChange: e => editar("favorito", e.target.checked) }),
          "Mostrar en Favoritos"
        )
      ),
      React.createElement(
        "div",
        { className: "bloque caja" },
        React.createElement(
          "h2",
          null,
          "Rutinas de Voice Monkey"
        ),
        React.createElement(
          "p",
          { className: "nota" },
          "Introduce el identificador que activa cada rutina de Alexa. Puedes completarlo m\xE1s adelante."
        ),
        acciones.map(a => React.createElement(
          "label",
          { key: a },
          H.nombreAccion(d, a),
          React.createElement("input", { value: d[a], maxLength: 160, autoCapitalize: "off", autoCorrect: "off", spellCheck: false, placeholder: "Identificador de la rutina", onChange: e => editar(a, e.target.value) })
        )),
        React.createElement(
          "details",
          { open: !!error && error.includes("variable") || undefined },
          React.createElement(
            "summary",
            null,
            "Lectura del estado"
          ),
          React.createElement(
            "p",
            { className: "nota" },
            "Solo si el dispositivo ya comunica su estado a Voice Monkey. Para persianas, los valores deben indicar la posici\xF3n final."
          ),
          React.createElement(
            "label",
            null,
            "Variable opcional",
            React.createElement("input", { value: d.variable, maxLength: 63, onChange: e => editar("variable", e.target.value), placeholder: "Nombre de la variable", autoCapitalize: "off", spellCheck: false })
          )
        )
      ),
      error && React.createElement(
        "p",
        { role: "alert", className: "error" },
        error
      ),
      equipo && React.createElement(
        "button",
        { type: "button", className: "peligro", onClick: () => borrar(equipo) },
        React.createElement(I, { n: "borrar" }),
        "Eliminar dispositivo"
      )
    );
  }
  function EditorEscena({ escena, equipos, guardar, borrar, cambio }) {
    const [s, set] = state(escena || { id: H.crearId(), nombre: "", pasos: [], icono: "escenas", favorito: true });
    const [error, fallo] = state("");
    function editar(k, v) {
      cambio();fallo("");set(Object.assign({}, s, { [k]: v }));
    }
    function elegir(id, accion) {
      const p = s.pasos.filter(x => x.id !== id);
      if (accion) p.push({ id, accion });
      editar("pasos", p);
    }
    function enviar(e) {
      e.preventDefault();
      if (!s.nombre.trim()) return fallo("Escribe un nombre.");
      if (!s.pasos.length) return fallo("Elige como mínimo una acción.");
      guardar(Object.assign({}, s, { nombre: s.nombre.trim() }));
    }
    return React.createElement(
      "form",
      { id: "editor", onSubmit: enviar },
      React.createElement(
        "div",
        { className: "bloque caja" },
        React.createElement(
          "label",
          null,
          "Nombre de la escena",
          React.createElement("input", { maxLength: 42, required: true, value: s.nombre, placeholder: "Por ejemplo, Buenas noches", onChange: e => editar("nombre", e.target.value) })
        ),
        React.createElement(
          "fieldset",
          null,
          React.createElement(
            "legend",
            null,
            "Icono"
          ),
          React.createElement(
            "div",
            { className: "iconos" },
            Object.keys(nombresIconos).map(k => React.createElement(Boton, { key: k, label: nombresIconos[k], n: k, activo: s.icono === k, on: () => editar("icono", k) }))
          )
        ),
        React.createElement(
          "label",
          { className: "check" },
          React.createElement("input", { type: "checkbox", checked: s.favorito, onChange: e => editar("favorito", e.target.checked) }),
          "Mostrar en Inicio"
        )
      ),
      React.createElement(
        "div",
        { className: "bloque caja" },
        React.createElement(
          "h2",
          null,
          "Acciones"
        ),
        React.createElement(
          "p",
          { className: "nota" },
          "Se ejecutar\xE1n en el orden en que las elijas. Antes de empezar podr\xE1s revisarlas."
        ),
        equipos.map(d => {
          const i = s.pasos.findIndex(p => p.id === d.id);
          const valor = i < 0 ? "" : s.pasos[i].accion;
          return React.createElement(
            "fieldset",
            { key: d.id },
            React.createElement(
              "legend",
              null,
              i < 0 ? "" : i + 1 + ". ",
              d.nombre
            ),
            React.createElement(
              "div",
              { className: "opciones" },
              ["", "on", "off"].map(a => React.createElement(
                "button",
                { type: "button", key: a, "aria-pressed": a === valor, onClick: () => elegir(d.id, a) },
                a ? H.nombreAccion(d, a) : "Omitir"
              ))
            ),
            valor && !d[valor] && React.createElement(
              "p",
              { className: "nota" },
              "Falta vincular la rutina de esta acci\xF3n."
            )
          );
        })
      ),
      error && React.createElement(
        "p",
        { role: "alert", className: "error" },
        error
      ),
      escena && React.createElement(
        "button",
        { type: "button", className: "peligro", onClick: () => borrar(escena) },
        React.createElement(I, { n: "borrar" }),
        "Eliminar escena"
      )
    );
  }
  function Conexion({ guardar, cambio }) {
    const [clave, set] = state(H.token()),
          [ver, mostrar] = state(false),
          [leer, consultar] = state(H.lecturas());
    return React.createElement(
      "form",
      { id: "editor", onSubmit: e => {
          e.preventDefault();guardar(clave.trim(), leer);
        }, autoComplete: "off" },
      React.createElement(
        "div",
        { className: "bloque caja" },
        React.createElement(
          "h2",
          null,
          "Voice Monkey"
        ),
        React.createElement(
          "p",
          { className: "nota" },
          "Usa la conexi\xF3n que ya tienes con Alexa. Cada dispositivo se vincula a sus propias rutinas."
        ),
        React.createElement(
          "label",
          { htmlFor: "acceso" },
          "Token de acceso"
        ),
        React.createElement(
          "div",
          { className: "secreto" },
          React.createElement("input", { id: "acceso", type: ver ? "text" : "password", autoComplete: "off", autoCapitalize: "off", autoCorrect: "off", spellCheck: false, placeholder: "Pega aqu\xED el token", value: clave, onChange: e => {
              cambio();set(e.target.value);
            } }),
          React.createElement(Boton, { n: "ojo", label: ver ? "Ocultar token" : "Mostrar token", activo: ver, on: () => mostrar(!ver) })
        ),
        React.createElement(
          "p",
          { className: "nota" },
          "Se guarda en este dispositivo y queda fuera de las copias de seguridad."
        )
      ),
      React.createElement(
        "div",
        { className: "bloque caja" },
        React.createElement(
          "h2",
          null,
          "Lectura del estado"
        ),
        React.createElement(
          "p",
          { className: "nota" },
          "Act\xEDvala solo si ya recibes datos de los dispositivos. Una orden de Alexa por s\xED sola no confirma su estado."
        ),
        React.createElement(
          "label",
          { className: "check" },
          React.createElement("input", { type: "checkbox", checked: leer, onChange: e => {
              cambio();consultar(e.target.checked);
            } }),
          "Consultar al abrir Mi casa"
        ),
        React.createElement(
          "details",
          null,
          React.createElement(
            "summary",
            null,
            "Configuraci\xF3n avanzada"
          ),
          React.createElement(
            "p",
            { className: "nota" },
            "Introduce el nombre de la variable en cada dispositivo. La automatizaci\xF3n debe informar de la lectura real y de la hora, por ejemplo ",
            React.createElement(
              "code",
              null,
              "on|{VM.TIME.TIMESTAMP}"
            ),
            " u ",
            React.createElement(
              "code",
              null,
              "off|{VM.TIME.TIMESTAMP}"
            ),
            ". Las luces agrupadas tambi\xE9n admiten ",
            React.createElement(
              "code",
              null,
              "mixed"
            ),
            " con la hora. Las lecturas caducan al minuto."
          )
        )
      )
    );
  }
  function Copias({ lista, crear, restaurar, avisar }) {
    function descargar(c) {
      const b = new Blob([JSON.stringify(H.verificarCopia(c), null, 2)], { type: "application/json" });
      const enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(b);
      enlace.download = "Mi-casa-" + c.fecha + ".json";
      document.body.appendChild(enlace);enlace.click();enlace.remove();
      setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
    }
    async function importar(e) {
      const file = e.target.files[0];e.target.value = "";
      if (!file) return;
      try {
        if (file.size > 3000000) throw Error();
        restaurar(H.verificarCopia(JSON.parse((await file.text()))), true);
      } catch (error) {
        avisar("El archivo no contiene una copia válida de Mi casa.", true);
      }
    }
    return React.createElement(
      "div",
      null,
      React.createElement(
        "div",
        { className: "bloque caja" },
        React.createElement(
          "h2",
          null,
          "Guardar mi configuraci\xF3n"
        ),
        React.createElement(
          "p",
          { className: "nota" },
          "Se guardan en este dispositivo las \xFAltimas 30 copias de dispositivos, escenas y aspecto. Hay una copia diaria al abrir la app. El token y el historial de \xF3rdenes quedan fuera."
        ),
        React.createElement(
          "button",
          { className: "principal", onClick: crear },
          "Crear copia ahora"
        ),
        React.createElement(
          "label",
          { className: "archivo" },
          "Importar una copia",
          React.createElement("input", { type: "file", accept: ".json,application/json", onChange: importar })
        )
      ),
      React.createElement(Grupo, { titulo: "Historial" }),
      React.createElement(
        "div",
        { className: "caja" },
        lista.map(c => React.createElement(
          "div",
          { key: c.id, className: "organizar" },
          React.createElement(
            "button",
            { className: "nombre-fila", onClick: () => restaurar(H.verificarCopia(c), false) },
            H.fecha(c.fecha),
            React.createElement(
              "small",
              null,
              c.motivo,
              " \xB7 Restaurar"
            )
          ),
          React.createElement(Boton, { n: "guardar", label: "Descargar copia de " + H.fecha(c.fecha), on: () => descargar(c) })
        )),
        !lista.length && React.createElement(
          "p",
          { className: "bloque" },
          "Sin copias guardadas."
        )
      )
    );
  }
  const rutaInicial = () => ({ pag: location.hash === "#ajustes" ? "ajustes" : "casa", nivel: 0 });
  let registro;
  if ("serviceWorker" in navigator) {
    registro = navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => null);
  }
  function Panel() {
    const [panel, setPanel] = state(H.cargar),
          [ruta, rutaA] = state(rutaInicial),
          [modal, abrir] = state(null);
    const [mensaje, anunciar] = state(null),
          [ocupado, enCurso] = state(null),
          [red, conectado] = state(navigator.onLine);
    const [datos, medidas] = state({}),
          [consultando, buscar] = state(false),
          [errorConsulta, errLectura] = state(false);
    const [filtro, filtrar] = state(""),
          [nueva, actualizable] = state(false),
          [revision, repintar] = state(0);
    const [buscando, comprobando] = state(false),
          [externo, conflicto] = state(false);
    const bloqueo = ref(false),
          cambios = ref(false),
          intento = ref(new Map()),
          consulta = ref(0),
          alVolver = ref(0);
    const espera = ref(),
          ultimaConsulta = ref(0),
          modo = ref(ruta),
          vivo = ref(panel),
          historial = ref({}),
          leido = ref(H.leer(H.CLAVE));
    const { equipos, escenas } = panel,
          { pag, id } = ruta,
          compacto = !["casa", "dispositivos", "escenas"].includes(pag);
    const equipo = equipos.find(x => x.id === id),
          escena = escenas.find(x => x.id === id);
    const editando = ["equipo", "escena", "conexion"].includes(pag);
    const titulo = pag === "equipo" ? equipo ? "Editar dispositivo" : "Nuevo dispositivo" : pag === "escena" ? escena ? "Editar escena" : "Nueva escena" : pag === "detalle" && equipo ? equipo.nombre : tituloPag[pag];
    function avisar(texto, error = false) {
      clearTimeout(espera.current);
      anunciar({ texto, error });
      espera.current = setTimeout(() => anunciar(null), error ? 6800 : 3400);
    }
    function forzar() {
      repintar(v => v + 1);
    }
    function cambio() {
      cambios.current = true;
    }
    function cerrar() {
      abrir(null);
    }
    function dialogo(titulo, contenido) {
      abrir({ titulo, contenido });
    }
    function confirmar(titulo, texto, bien, fn, grave = false) {
      dialogo(titulo, React.createElement(
        "div",
        { className: "confirmar" },
        React.createElement(
          "p",
          null,
          texto
        ),
        React.createElement(
          "button",
          { className: grave ? "principal rojo" : "principal", onClick: () => {
              cerrar();fn();
            } },
          bien
        ),
        React.createElement(
          "button",
          { className: "texto", onClick: cerrar },
          "Cancelar"
        )
      ));
    }
    function ir(pag, extras = {}) {
      cerrar();
      const anterior = modo.current;
      historial.current[anterior.nivel] = window.scrollY;
      const r = Object.assign({ pag, nivel: anterior.nivel + 1 }, extras);
      history.pushState({ miCasa: r }, "", "#" + pag);
      cambios.current = false;modo.current = r;filtrar("");rutaA(r);
    }
    function volver() {
      cerrar();
      if (modo.current.nivel > 0) history.back();else {
        const r = { pag: "casa", nivel: 0 };
        history.replaceState({ miCasa: r }, "", location.pathname);modo.current = r;rutaA(r);
      }
    }
    function cancelar() {
      if (cambios.current) confirmar("Descartar cambios", "Los cambios de esta pantalla se perderán.", "Descartar", () => {
        cambios.current = false;volver();
      }, true);else volver();
    }
    function invalidar() {
      consulta.current++;medidas({});buscar(false);errLectura(false);ultimaConsulta.current = 0;
    }
    async function lecturas(p = vivo.current, manual = false) {
      const t = H.token(),
            candidatos = p.equipos.filter(d => d.variable);
      if (!H.lecturas() || !t || !navigator.onLine || !candidatos.length || bloqueo.current) return;
      if (!manual && hoy() - ultimaConsulta.current < 60000) return;
      const numero = ++consulta.current;
      ultimaConsulta.current = hoy();buscar(true);errLectura(false);
      try {
        const data = await Casa.consultar(t, candidatos);
        if (numero === consulta.current && H.token() === t) medidas(data);
      } catch (error) {
        if (numero === consulta.current) {
          medidas({});errLectura(true);
        }
      } finally {
        if (numero === consulta.current) buscar(false);
      }
    }
    function situacion(d) {
      const orden = H.leerOrden(d);
      const despues = Math.max(orden && orden.instante || 0, intento.current.get(d.id) || 0);
      const medida = red && (!ocupado || ocupado.id !== d.id) && H.estado(d, datos[d.variable], despues);
      return { orden, medida };
    }
    effect(() => {
      let limite = Infinity;
      for (const d of equipos) {
        const m = situacion(d).medida;
        if (m) limite = Math.min(limite, m.caduca);
      }
      const reloj = Number.isFinite(limite) ? setTimeout(forzar, Math.max(1, limite - hoy())) : null;
      return () => clearTimeout(reloj);
    }, [datos, revision, red, ocupado, panel]);
    function diario() {
      try {
        H.copia(vivo.current, "Diaria");
      } catch (error) {
        avisar("No se pudo guardar la copia diaria en este dispositivo.", true);
      }
    }
    async function comprobarVersion(manual) {
      if (!navigator.onLine) {
        if (manual) avisar("Comprueba tu conexión a internet.", true);return;
      }
      if (manual) comprobando(true);
      const c = new AbortController(),
            lim = setTimeout(() => c.abort(), 8000);
      try {
        const r = await fetch("./version.json?t=" + hoy(), { cache: "no-store", signal: c.signal });
        if (!r.ok) throw Error();
        const v = await r.json();
        if (v.revision > 8) {
          actualizable(v.version);
          const sw = await registro;
          if (sw) await sw.update();
        } else if (manual) avisar("Tienes la última versión de Mi casa.");
      } catch (error) {
        if (manual) avisar("No se ha podido comprobar la versión.", true);
      } finally {
        clearTimeout(lim);comprobando(false);
      }
    }
    async function instalar() {
      if (bloqueo.current || cambios.current || editando || !navigator.onLine) return;
      try {
        const sw = await registro;
        if (!sw) {
          location.reload();return;
        }
        if (!sw.waiting) await sw.update();
        if (!sw.waiting) {
          avisar("La actualización se está preparando. Inténtalo en unos segundos.");return;
        }
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (!cambios.current && !bloqueo.current && !["equipo", "escena", "conexion"].includes(modo.current.pag)) location.reload();
        }, { once: true });
        sw.waiting.postMessage("instalar");
      } catch (error) {
        avisar("No se pudo completar la actualización.", true);
      }
    }
    function leerCambios(e) {
      if (e && e.key && !/^(luces\.|casa\.)/.test(e.key)) return;
      if (!e || !e.key || e.key === H.CLAVE || e.key === "luces.token" || e.key === "luces.lecturas") {
        invalidar();
        if (cambios.current || bloqueo.current) {
          conflicto(true);return;
        }
        try {
          const p = H.cargar();
          leido.current = H.leer(H.CLAVE);vivo.current = p;setPanel(p);conflicto(false);
        } catch (error) {
          avisar("No se ha podido leer la configuración.", true);
        }
      }
      temaActual();forzar();
    }
    effect(() => {
      history.replaceState({ miCasa: ruta }, "", location.pathname + location.search + (pag === "ajustes" ? "#ajustes" : ""));
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      function cambioRuta(e) {
        if (cambios.current && !window.confirm("¿Descartar los cambios sin guardar?")) {
          history.pushState({ miCasa: modo.current }, "", "#" + modo.current.pag);
          return;
        }
        const r = e.state && e.state.miCasa || rutaInicial();
        cambios.current = false;
        alVolver.current = historial.current[r.nivel] || 0;
        modo.current = r;cerrar();filtrar("");rutaA(r);
      }
      function sinRed() {
        conectado(false);invalidar();
      }
      function conRed() {
        conectado(true);lecturas();
      }
      function despertar() {
        if (document.hidden) return;
        conectado(navigator.onLine);forzar();
        if (!cambios.current && !bloqueo.current) {
          diario();lecturas();comprobarVersion(false);
        }
      }
      const eventos = [[window, "popstate", cambioRuta], [window, "storage", leerCambios], [window, "offline", sinRed], [window, "online", conRed], [document, "visibilitychange", despertar]];
      eventos.forEach(([o, n, f]) => o.addEventListener(n, f));
      diario();lecturas();comprobarVersion(false);arranque();
      return () => eventos.forEach(([o, n, f]) => o.removeEventListener(n, f));
    }, []);
    layout(() => {
      document.title = pag === "casa" ? "Mi casa · El Berrueco" : titulo + " · Mi casa";
      window.scrollTo(0, alVolver.current);alVolver.current = 0;
      if (externo && !cambios.current && !bloqueo.current) leerCambios();
    }, [ruta]);
    function copia(motivo) {
      try {
        H.copia(vivo.current, motivo);forzar();return true;
      } catch (error) {
        avisar("No hay espacio para guardar la copia. Revisa el almacenamiento.", true);return false;
      }
    }
    function guardar(p, seguro = false) {
      if (bloqueo.current) {
        avisar("Espera a que termine el envío.", true);return false;
      }
      if (externo || H.leer(H.CLAVE) !== leido.current) {
        conflicto(true);avisar("Otra ventana ha modificado el panel. Vuelve y revisa sus cambios.", true);return false;
      }
      if (seguro && !copia("Antes del cambio")) return false;
      try {
        const v = H.guardar(p);
        const anterior = vivo.current;
        vivo.current = v;leido.current = H.leer(H.CLAVE);setPanel(v);
        let limpiar = false;
        for (const d of anterior.equipos) {
          const reemplazo = v.equipos.find(o => o.id === d.id);
          if (!reemplazo || H.clave(reemplazo) !== H.clave(d)) {
            H.olvidar(d);limpiar = true;
          }
        }
        if (limpiar) invalidar();
        return true;
      } catch (error) {
        avisar("No se ha podido guardar el panel. Revisa los datos y el espacio disponible.", true);return false;
      }
    }
    function presentar(tema, letra) {
      try {
        localStorage.setItem("luces.tema", tema);localStorage.setItem("casa.letra", String(letra));aspecto(tema, letra);forzar();
      } catch (error) {
        avisar("No se pudo guardar el aspecto.", true);
      }
    }
    function restaurar(c, externa) {
      const resumen = recuento(c.panel.equipos.length, "dispositivo", "dispositivos") + " y " + recuento(c.panel.escenas.length, "escena", "escenas");
      confirmar("Restaurar copia", "Se recuperarán " + resumen + " de la copia del " + H.fecha(c.fecha) + ". Se guardará una copia del panel actual." + (externa ? " Revisa las rutinas antes de volver a conectarte." : ""), "Restaurar", () => {
        if (guardar(c.panel, true)) {
          invalidar();
          c.panel.equipos.forEach(H.olvidar);
          if (externa) {
            localStorage.removeItem("luces.token");localStorage.setItem("luces.lecturas", "0");
          }
          presentar(c.tema, c.letra);
          avisar("Copia restaurada.");
        }
      });
    }
    function conectar(t, leer) {
      if (bloqueo.current || externo) {
        avisar("Vuelve a abrir la conexión antes de guardar.", true);return;
      }
      try {
        if (t !== H.token()) equipos.forEach(H.olvidar);
        localStorage.setItem("luces.token", t);localStorage.setItem("luces.lecturas", t && leer ? "1" : "0");
        invalidar();cambios.current = false;volver();avisar("Conexión guardada.");lecturas();
      } catch (error) {
        avisar("No se pudo guardar la conexión en este dispositivo.", true);
      }
    }
    function cambiarLista(k, filas) {
      return guardar(Object.assign({}, panel, { [k]: filas }));
    }
    function ficha(k, item) {
      const filas = panel[k];
      if (k === "equipos" && item.variable && filas.some(x => x.id !== item.id && x.variable === item.variable)) {
        avisar("Esa variable ya pertenece a otro dispositivo.", true);return;
      }
      const anterior = filas.find(x => x.id === item.id);
      function aplicar() {
        const nuevos = anterior ? filas.map(x => x.id === item.id ? item : x) : filas.concat(item);
        if (cambiarLista(k, nuevos)) {
          cambios.current = false;volver();avisar(k === "equipos" ? "Dispositivo guardado." : "Escena guardada.");
        }
      }
      if (k === "equipos" && anterior && H.clave(item) !== H.clave(anterior) && escenas.some(s => s.pasos.some(p => p.id === item.id))) confirmar("Cambiar rutinas", "El cambio también se aplicará a las escenas que incluyan este dispositivo.", "Guardar", aplicar);else aplicar();
    }
    function borrar(x) {
      const n = escenas.filter(s => s.pasos.some(p => p.id === x.id)).length;
      confirmar("Eliminar «" + x.nombre + "»", "Se quitará de este panel. " + (n ? "También se eliminarán las escenas que lo usan (" + n + "). " : "") + "Se conservará una copia. Las rutinas de Alexa seguirán intactas.", "Eliminar", () => {
        if (guardar(H.eliminar(panel, x.id), true)) {
          cambios.current = false;volver();avisar("Eliminado del panel.");
        }
      }, true);
    }
    function alternar(d) {
      if (cambiarLista("equipos", equipos.map(x => x.id === d.id ? Object.assign({}, x, { favorito: !x.favorito }) : x))) avisar(d.favorito ? "Quitado de Favoritos. Sigue en Dispositivos." : "Añadido a Favoritos.");
    }
    async function ejecutar(pasos) {
      if (bloqueo.current || hoy() < (bloqueo.hasta || 0)) return;
      const t = H.token();
      if (!t) {
        ir("conexion");return;
      }
      if (!navigator.onLine) {
        avisar("Sin conexión. No se envió ninguna orden.", true);return;
      }
      let plan;
      try {
        plan = H.plan(panel, pasos);
      } catch (error) {
        avisar(error.message, true);return;
      }
      const base = leido.current;
      bloqueo.current = true;consulta.current++;buscar(false);
      let hechas = 0,
          guardadas = true,
          motivo = "No se ha podido confirmar la orden.";
      try {
        for (const tarea of plan) {
          const { d, accion, code } = tarea;
          if (t !== H.token() || base !== H.leer(H.CLAVE) || !navigator.onLine) {
            motivo = "Ha cambiado la conexión o la configuración.";throw Error();
          }
          enCurso({ id: d.id, accion, indice: hechas + 1, total: plan.length });
          const inicio = hoy();intento.current.set(d.id, inicio);
          medidas(prev => {
            const nuevo = Object.assign({}, prev);delete nuevo[d.variable];return nuevo;
          });
          const r = await Casa.activar(t, code);
          if (!r.ok) {
            motivo = [401, 403].includes(r.status) ? "Revisa el token en Ajustes." : "Voice Monkey no ha aceptado la orden.";
            throw Error();
          }
          hechas++;
          if (t === H.token() && base === H.leer(H.CLAVE)) {
            try {
              H.registrar(d, accion, inicio);
            } catch (error) {
              guardadas = false;
            }
          }
        }
        if (navigator.vibrate) navigator.vibrate(22);
        avisar((hechas === 1 ? "Orden enviada." : hechas + " órdenes enviadas.") + (guardadas ? "" : " No se pudo guardar el historial."));
        if (modo.current.pag === "revisar") volver();
      } catch (error) {
        avisar((plan.length > 1 ? "Envíos confirmados " + hechas + " de " + plan.length + ". " : "") + motivo, true);
      } finally {
        enCurso(null);bloqueo.current = false;bloqueo.hasta = hoy() + 650;ultimaConsulta.current = 0;
        if (H.leer(H.CLAVE) !== base || t !== H.token()) leerCambios();
      }
    }
    function enviar(d, a) {
      if (!d[a]) {
        ir("equipo", { id: d.id });avisar("Completa la rutina para " + H.nombreAccion(d, a).toLowerCase() + ".");return;
      }
      if (!H.token()) {
        ir("conexion");return;
      }
      const fn = () => ejecutar([{ id: d.id, accion: a }]);
      if (d.tipo === "seguridad") confirmar(H.nombreAccion(d, a) + " · " + d.nombre, "Se enviará la orden a tu rutina de seguridad.", "Enviar orden", fn);else fn();
    }
    function nuevaEscena() {
      if (!equipos.length) {
        cerrar();ir("equipo");avisar("Añade primero un dispositivo.");return;
      }
      ir("escena");
    }
    function mas() {
      dialogo("Añadir", React.createElement(
        "div",
        { className: "lista-menu" },
        React.createElement(Fila, { icono: "dispositivos", titulo: "Dispositivo", nota: "Vincular rutinas de Alexa", on: () => ir("equipo", { tipo: ruta.tipo }) }),
        React.createElement(Fila, { icono: "escenas", titulo: "Escena", nota: "Agrupar varias acciones", on: nuevaEscena })
      ));
    }
    const editarD = d => ir("equipo", { id: d.id });
    const editarS = s => ir("escena", { id: s.id });
    const organizar = () => ir("orden");
    function listaDispositivos(lista, editar) {
      return React.createElement(
        "div",
        { className: "tarjetas" },
        lista.map(d => React.createElement(Tarjeta, { key: d.id, d: d, editar: editar ? editarD : null, estado: situacion(d), enviar: enviar, detalle: d => ir("detalle", { id: d.id }), ocupado: !!ocupado, activo: ocupado && ocupado.id === d.id && ocupado.accion, fav: alternar }))
      );
    }
    function listaEscenas(lista, editar) {
      return React.createElement(
        "div",
        { className: "escenas" },
        lista.map(s => React.createElement(AccesoEscena, { key: s.id, s: s, incompleta: s.pasos.some(p => !equipos.find(d => d.id === p.id)[p.accion]), abrir: () => ir("revisar", { id: s.id }), editar: editar ? editarS : null }))
      );
    }
    function verInicio() {
      const favoritos = equipos.filter(d => d.favorito),
            atajos = escenas.filter(s => s.favorito);
      return React.createElement(
        "div",
        null,
        React.createElement(Categorias, { elegir: tipo => ir("dispositivos", { tipo }) }),
        React.createElement(
          "section",
          null,
          React.createElement(Grupo, { titulo: "Favoritos", accion: "Organizar", on: organizar }),
          favoritos.length ? listaDispositivos(favoritos, false) : React.createElement(Vacio, { icono: "estrella", titulo: "Elige tus favoritos", ayuda: "Deja tus dispositivos m\xE1s usados a un toque.", accion: equipos.length ? "Organizar" : "Añadir dispositivo", on: equipos.length ? organizar : () => ir("equipo") })
        ),
        React.createElement(
          "section",
          null,
          React.createElement(Grupo, { titulo: "Escenas", accion: "Ver todas", on: () => ir("escenas") }),
          atajos.length ? listaEscenas(atajos, false) : React.createElement(
            "div",
            { className: "caja" },
            React.createElement(Fila, { icono: "escenas", titulo: escenas.length ? "Elegir escenas" : "Crear escena", on: escenas.length ? organizar : nuevaEscena })
          )
        ),
        !H.token() && React.createElement(
          "div",
          { className: "conexion caja" },
          React.createElement(Fila, { icono: "conexion", titulo: "Conectar con Voice Monkey", nota: "A\xF1ade tu token para usar los mandos.", on: () => ir("conexion") })
        )
      );
    }
    function verEquipos() {
      const seleccion = H.tipo(ruta.tipo);
      const normal = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const visibles = equipos.filter(d => (!seleccion || d.tipo === seleccion.id) && normal(d.nombre).includes(normal(filtro.trim())));
      const elegir = tipo => {
        const r = Object.assign({}, ruta, { tipo: ruta.tipo === tipo ? null : tipo });
        history.replaceState({ miCasa: r }, "", "#dispositivos");modo.current = r;rutaA(r);filtrar("");
      };
      return React.createElement(
        "div",
        null,
        React.createElement(Categorias, { activa: ruta.tipo, elegir: elegir }),
        React.createElement(Grupo, { titulo: seleccion ? seleccion.titulo : "Todos los dispositivos", accion: seleccion ? "Ver todos" : "Organizar", on: seleccion ? () => elegir(null) : organizar }),
        equipos.length > 4 && React.createElement(
          "label",
          { className: "buscador" },
          React.createElement(I, { n: "buscar" }),
          React.createElement("input", { type: "search", "aria-label": "Buscar dispositivo", placeholder: "Buscar dispositivo", value: filtro, onChange: e => filtrar(e.target.value) })
        ),
        visibles.length ? listaDispositivos(visibles, true) : React.createElement(Vacio, { titulo: filtro ? "Sin resultados" : "Sin dispositivos", ayuda: filtro ? "Prueba con otro nombre." : "Vincula el primer dispositivo de esta categoría a tus rutinas de Alexa.", icono: seleccion ? seleccion.id : "dispositivos", accion: filtro ? "Borrar búsqueda" : "Añadir dispositivo", on: filtro ? () => filtrar("") : () => ir("equipo", { tipo: ruta.tipo }) }),
        visibles.length > 0 && React.createElement(
          "button",
          { className: "anadir", onClick: () => ir("equipo", { tipo: ruta.tipo }) },
          React.createElement(I, { n: "mas" }),
          "A\xF1adir dispositivo"
        )
      );
    }
    function detalle(d) {
      const { orden, medida } = situacion(d);
      const puede = !!d.variable && !!H.token() && H.lecturas();
      const ayuda = !red ? "Sin conexión a internet." : consultando ? "Consultando…" : puede ? errorConsulta ? "No se ha podido obtener el estado." : "Sin lecturas recientes de este dispositivo." : "Voice Monkey confirma el envío de la orden. Puedes consultar el estado en la sección Dispositivos de Alexa si tu equipo lo permite.";
      return React.createElement(
        "div",
        null,
        React.createElement(
          "div",
          { className: "caja bloque" },
          React.createElement(
            "span",
            { className: "sello " + d.tipo },
            React.createElement(I, { n: d.tipo })
          ),
          React.createElement(
            "h2",
            null,
            medida ? medida.texto : "Estado sin confirmar"
          ),
          React.createElement(
            "p",
            { className: "nota" },
            medida ? "Lectura recibida · " + H.fecha(medida.instante) : ayuda
          ),
          puede && React.createElement(
            "button",
            { className: "principal", disabled: !red || !!ocupado || consultando, onClick: () => lecturas(panel, true) },
            "Actualizar lectura"
          )
        ),
        React.createElement(
          "div",
          { className: "caja bloque" },
          React.createElement(
            "h2",
            null,
            "\xDAltima orden"
          ),
          React.createElement(
            "p",
            null,
            orden ? H.nombreAccion(d, orden.accion) + " · " + H.fecha(orden.instante) : "Sin órdenes guardadas en este dispositivo."
          )
        ),
        React.createElement(
          "div",
          { className: "caja" },
          React.createElement(Fila, { titulo: "Editar dispositivo", icono: "editar", on: () => editarD(d) })
        )
      );
    }
    function revisar(s) {
      let aviso = "";
      try {
        H.plan(panel, s.pasos);
      } catch (error) {
        aviso = error.message;
      }
      return React.createElement(
        "div",
        null,
        React.createElement(
          "div",
          { className: "caja bloque resumen " + s.icono },
          React.createElement(
            "span",
            { className: "sello" },
            React.createElement(I, { n: s.icono })
          ),
          React.createElement(
            "h2",
            null,
            s.nombre
          ),
          React.createElement(
            "p",
            { className: "nota" },
            "Estas son las \xF3rdenes que se enviar\xE1n a Alexa, una a una. Si una falla, se detendr\xE1 la escena."
          ),
          s.pasos.map((p, i) => {
            const d = equipos.find(x => x.id === p.id);
            return React.createElement(
              "div",
              { key: p.id, className: "paso" },
              React.createElement(
                "span",
                null,
                i + 1,
                ". ",
                d.nombre
              ),
              d[p.accion] ? React.createElement(
                "strong",
                null,
                H.nombreAccion(d, p.accion)
              ) : React.createElement(
                "button",
                { className: "texto", onClick: () => editarD(d) },
                "Configurar"
              )
            );
          }),
          aviso && React.createElement(
            "p",
            { className: "error" },
            aviso
          ),
          !H.token() ? React.createElement(
            "button",
            { className: "principal", onClick: () => ir("conexion") },
            "Conectar con Voice Monkey"
          ) : React.createElement(
            "button",
            { className: "principal", disabled: !!ocupado || !!aviso || !red, onClick: () => ejecutar(s.pasos) },
            ocupado ? "Enviando…" : "Ejecutar escena"
          ),
          React.createElement(
            "button",
            { type: "button", className: "texto", onClick: () => editarS(s), disabled: !!ocupado },
            "Editar escena"
          )
        )
      );
    }
    const aa = () => abrir({ titulo: "Aspecto", aa: true });
    function ajustes() {
      return React.createElement(
        "div",
        null,
        React.createElement(
          "section",
          null,
          React.createElement(Grupo, { titulo: "Mi casa" }),
          React.createElement(
            "div",
            { className: "caja" },
            React.createElement(Fila, { titulo: "Dispositivos y escenas", nota: "Editar, ordenar y elegir favoritos", icono: "estrella", on: organizar }),
            React.createElement(Fila, { titulo: "Conexi\xF3n con Voice Monkey", nota: H.token() ? "Token guardado en este dispositivo" : "Pendiente de configurar", icono: "conexion", on: () => ir("conexion") }),
            React.createElement(Fila, { titulo: "Aspecto", nota: "Letra " + H.letra() + " · " + ["Auto", "Blanco", "Claro", "Noche"][temasCasa.indexOf(H.tema())], icono: "sol", on: aa })
          )
        ),
        React.createElement(
          "section",
          null,
          React.createElement(Grupo, { titulo: "Datos y actualizaciones" }),
          React.createElement(
            "div",
            { className: "caja" },
            React.createElement(Fila, { titulo: "Copias de seguridad", nota: "Historial, descarga y restauraci\xF3n", icono: "copia", on: () => ir("copias") }),
            React.createElement(Fila, { titulo: nueva ? "Instalar versión " + nueva : buscando ? "Buscando…" : "Buscar actualizaciones", nota: "Versión instalada " + H.version, icono: "actualizar", on: () => nueva ? instalar() : !buscando && comprobarVersion(true) })
          )
        )
      );
    }
    function pagina() {
      switch (pag) {
        case "casa":
          return verInicio();
        case "dispositivos":
          return verEquipos();
        case "escenas":
          return React.createElement(
            "section",
            null,
            React.createElement(Grupo, { titulo: "Mis escenas", accion: "Organizar", on: organizar }),
            escenas.length ? listaEscenas(escenas, true) : React.createElement(Vacio, { titulo: "Crea tu primera escena", ayuda: "Agrupa las acciones que repites a diario.", icono: "escenas" }),
            React.createElement(
              "button",
              { className: "anadir", onClick: nuevaEscena },
              React.createElement(I, { n: "mas" }),
              "Nueva escena"
            )
          );
        case "ajustes":
          return ajustes();
        case "detalle":
          return equipo ? detalle(equipo) : React.createElement(Vacio, { icono: "dispositivos", titulo: "Dispositivo eliminado", accion: "Volver", on: volver });
        case "revisar":
          return escena ? revisar(escena) : React.createElement(Vacio, { icono: "escenas", titulo: "Escena eliminada", accion: "Volver", on: volver });
        case "orden":
          return React.createElement(
            "div",
            null,
            React.createElement(
              "p",
              { className: "nota" },
              "Marca con una estrella lo que quieres ver en Inicio. Usa las flechas para cambiar el orden."
            ),
            React.createElement(Ordenador, { elementos: equipos, editar: editarD, cambiar: l => cambiarLista("equipos", l), titulo: "Dispositivos", vacio: "A\xFAn no tienes dispositivos." }),
            React.createElement(
              "button",
              { className: "anadir", onClick: () => ir("equipo") },
              React.createElement(I, { n: "mas" }),
              "A\xF1adir dispositivo"
            ),
            React.createElement(Ordenador, { elementos: escenas, editar: editarS, cambiar: l => cambiarLista("escenas", l), titulo: "Escenas", vacio: "A\xFAn no tienes escenas." }),
            React.createElement(
              "button",
              { className: "anadir", onClick: nuevaEscena },
              React.createElement(I, { n: "mas" }),
              "Nueva escena"
            )
          );
        case "equipo":
          return React.createElement(EditorEquipo, { entrada: ruta, equipo: equipo, guardar: d => ficha("equipos", d), borrar: borrar, cambio: cambio });
        case "escena":
          return React.createElement(EditorEscena, { escena: escena, equipos: equipos, guardar: s => ficha("escenas", s), borrar: borrar, cambio: cambio });
        case "conexion":
          return React.createElement(Conexion, { guardar: conectar, cambio: cambio });
        case "copias":
          return React.createElement(Copias, { lista: H.copias(), crear: () => {
              if (copia("Manual")) avisar("Copia guardada.");
            }, restaurar: restaurar, avisar: avisar });
      }
    }
    const portada = principal.includes(pag);
    return React.createElement(
      React.Fragment,
      null,
      React.createElement(
        "header",
        { className: "barra" },
        React.createElement(
          "div",
          { className: "cabecera " + (compacto ? "estrecha " : "") + (editando ? "edicion" : "") },
          portada ? React.createElement("img", { className: "logotipo", src: "./simbolo.svg?v=6", alt: "El Berrueco" }) : editando ? React.createElement(
            "button",
            { type: "button", className: "cancelar", onClick: cancelar },
            "Cancelar"
          ) : React.createElement(Boton, { n: "atras", label: "Volver", on: volver }),
          React.createElement(
            "h1",
            { className: "nombre", title: titulo },
            titulo
          ),
          editando ? React.createElement(
            "button",
            { className: "guardar", type: "submit", form: "editor", disabled: !!ocupado },
            "Guardar"
          ) : React.createElement(
            "div",
            { className: "herramientas" },
            React.createElement(
              "button",
              { className: "icono aa", "aria-label": "Tama\xF1o de letra y fondo", onClick: aa },
              "Aa"
            ),
            portada && pag !== "ajustes" && React.createElement(Boton, { n: "mas", cls: "nuevo", label: "A\xF1adir", on: pag === "escenas" ? nuevaEscena : mas })
          )
        )
      ),
      React.createElement(
        "main",
        { className: (compacto ? "estrecha " : "") + (portada ? "con-nav" : "") },
        !red && React.createElement(
          "div",
          { className: "aviso", role: "status" },
          "Sin conexi\xF3n. Los mandos necesitan internet."
        ),
        nueva && red && pag === "casa" && !ocupado && !modal && React.createElement(
          "div",
          { className: "aviso actualizar" },
          React.createElement(
            "span",
            null,
            "Nueva versi\xF3n ",
            nueva
          ),
          React.createElement(
            "button",
            { className: "texto", onClick: instalar },
            "Actualizar"
          ),
          React.createElement(Boton, { n: "cerrar", label: "M\xE1s tarde", on: () => actualizable(false) })
        ),
        React.createElement(
          "div",
          { className: "pagina", key: pag + (id || "") },
          pagina()
        )
      ),
      portada && React.createElement(
        "nav",
        { "aria-label": "Principal" },
        React.createElement(
          "div",
          { className: "navegacion" },
          principal.map((k, i) => React.createElement(
            "button",
            { key: k, "aria-current": pag === k ? "page" : undefined, onClick: () => {
                if (pag === k) window.scrollTo(0, 0);else ir(k);
              } },
            React.createElement(
              "span",
              null,
              React.createElement(I, { n: k })
            ),
            i ? tituloPag[k] : "Inicio"
          ))
        )
      ),
      modal && React.createElement(
        Ventana,
        { titulo: modal.titulo, cerrar: cerrar },
        modal.aa ? React.createElement(Aspecto, { cambio: presentar }) : modal.contenido
      ),
      React.createElement(
        "div",
        { role: "status", "aria-live": "polite", className: "mensaje " + (mensaje && mensaje.error ? "mal" : "") },
        ocupado ? "Enviando" + (ocupado.total > 1 ? " " + ocupado.indice + " de " + ocupado.total : "") + "…" : mensaje ? mensaje.texto : ""
      )
    );
  }
  class Limite extends React.Component {
    constructor(props) {
      super(props);this.state = { fallo: false };
    }
    static getDerivedStateFromError() {
      return { fallo: true };
    }
    componentDidCatch() {
      arranque();
    }
    render() {
      return this.state.fallo ? React.createElement(
        "main",
        null,
        React.createElement(Vacio, { icono: "casa", titulo: "No se pudo abrir el panel", ayuda: "Tus datos se conservan en este dispositivo.", accion: "Reintentar", on: () => location.reload() })
      ) : this.props.children;
    }
  }
  for (const nombre of ["gesturestart", "gesturechange"]) document.addEventListener(nombre, e => e.preventDefault(), { passive: false });
  document.addEventListener("touchmove", e => {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  document.addEventListener("dblclick", e => {
    if (!e.target.closest("input,textarea")) e.preventDefault();
  });
  ReactDOM.createRoot(document.getElementById("app")).render(React.createElement(
    Limite,
    null,
    React.createElement(Panel, null)
  ));
})();
