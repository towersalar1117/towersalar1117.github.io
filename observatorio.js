
/* =========================================
   OBSERVATORIO MUNICIPAL DE CAJICÁ
   MOTOR ESTADÍSTICO - VERSIÓN 1.0
   ========================================= */

"use strict";

const CONFIG = {
    dataUrl: "data/indicadores.json",
    locale: "es-CO",
    documentTitle: "Ficha estadística municipal de Cajicá 2026",
    documentDate: "7 de julio de 2026"
};

/* DIMENSIONES DEL OBSERVATORIO */

const DIMENSIONES = [
    { id: "demografia", nombre: "Demografía y población" },
    { id: "finanzas", nombre: "Finanzas públicas" },
    { id: "gestion", nombre: "Gestión pública" },
    { id: "movilidad", nombre: "Movilidad e infraestructura" },
    { id: "economia", nombre: "Economía y gastronomía" },
    { id: "deporte", nombre: "Deporte y alto rendimiento" },
    { id: "servicios", nombre: "Vivienda y servicios públicos" },
    { id: "educacion", nombre: "Educación y juventud" },
    { id: "seguridad", nombre: "Seguridad y convivencia" },
    { id: "salud", nombre: "Salud pública" },
    { id: "territorio", nombre: "Ordenamiento territorial" },
    { id: "innovacion", nombre: "Ciencia e innovación" },
    { id: "paz", nombre: "Paz y víctimas" }
];

/* ESTADO DEL OBSERVATORIO */

let indicadores = [];

const estado = {
    anio: "all",
    busqueda: ""
};

const elementos = {};

/* INICIALIZACIÓN */

document.addEventListener("DOMContentLoaded", iniciarObservatorio);

async function iniciarObservatorio() {

    elementos.paneles = document.getElementById("indicator-panels");
    elementos.filtroAnio = document.getElementById("filter-year");
    elementos.buscador = document.getElementById("filter-search");

    if (!elementos.paneles ||
        !elementos.filtroAnio ||
        !elementos.buscador) {
        console.error("No se encontraron los elementos del observatorio.");
        return;
    }

    mostrarMensaje("Cargando información estadística...");

    try {

        await cargarIndicadores();

        configurarFiltroAnio();
        configurarEventos();
        configurarNavegacion();
       configurarDescargas();

        renderizarIndicadores();

        elementos.filtroAnio.disabled = false;
        elementos.buscador.disabled = false;

        const destino = document.getElementById(
            window.location.hash.slice(1)
        );

        if (destino) {
            destino.scrollIntoView();
        }

        console.info(
            "Observatorio iniciado:",
            indicadores.length,
            "indicadores disponibles."
        );

    } catch (error) {

        console.error("Error al iniciar el observatorio:", error);

        mostrarMensaje(
            "No fue posible cargar la información estadística. " +
            "Por favor, recargue la página.",
            true
        );
    }
}

/* CARGA DE DATOS */

async function cargarIndicadores() {

    const respuesta = await fetch(CONFIG.dataUrl, {
        cache: "no-cache"
    });

    if (!respuesta.ok) {
        throw new Error("Error HTTP: " + respuesta.status);
    }

    const datos = await respuesta.json();

    if (!Array.isArray(datos)) {
        throw new Error("Formato JSON incorrecto.");
    }

    const ids = new Set();

    indicadores = datos.filter(indicador => {

        const valido =
            indicador &&
            typeof indicador.id === "string" &&
            typeof indicador.nombre === "string" &&
(
    (
        typeof indicador.valor === "number" &&
        Number.isFinite(indicador.valor)
    ) ||
    (
        typeof indicador.valor === "string" &&
        indicador.valor.trim().length > 0
    )
) &&
            Number.isInteger(indicador.anio) &&
            DIMENSIONES.some(d => d.id === indicador.dimension) &&
            !ids.has(indicador.id);

        if (valido) {
            ids.add(indicador.id);
        }

        return valido;
    });

    if (indicadores.length !== datos.length) {
        console.warn("Se omitieron registros inválidos o duplicados.");
    }

    if (indicadores.length === 0) {
        throw new Error("No hay indicadores válidos.");
    }
}

/* FORMATO NUMÉRICO */

function formatearNumero(valor) {

    return new Intl.NumberFormat(CONFIG.locale, {
        maximumFractionDigits: 4
    }).format(valor);
}

/* NORMALIZACIÓN DEL BUSCADOR */

function normalizarTexto(texto) {

    return String(texto ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

/* FILTRO POR AÑO */

function configurarFiltroAnio() {

    const anios = [...new Set(
        indicadores.map(indicador => indicador.anio)
    )].sort((a, b) => b - a);

    elementos.filtroAnio.replaceChildren();

    const opcionGeneral = document.createElement("option");

    opcionGeneral.value = "all";
    opcionGeneral.textContent = "Todos los años";

    elementos.filtroAnio.appendChild(opcionGeneral);

    anios.forEach(anio => {

        const opcion = document.createElement("option");

        opcion.value = String(anio);
        opcion.textContent = String(anio);

        elementos.filtroAnio.appendChild(opcion);
    });
}

/* EVENTOS */

function configurarEventos() {

    elementos.filtroAnio.addEventListener("change", evento => {

        estado.anio = evento.target.value;

        renderizarIndicadores();
    });

    elementos.buscador.addEventListener("input", evento => {

        estado.busqueda = normalizarTexto(evento.target.value);

        renderizarIndicadores();
    });
}

/* NAVEGACIÓN ENTRE DIMENSIONES */

function configurarNavegacion() {

    document.querySelectorAll(".dimension-card").forEach(tarjeta => {

        tarjeta.addEventListener("click", evento => {

            const destino = tarjeta.getAttribute("href");

            if (!destino || !destino.startsWith("#")) {
                return;
            }

            evento.preventDefault();

            estado.anio = "all";
            estado.busqueda = "";

            elementos.filtroAnio.value = "all";
            elementos.buscador.value = "";

            renderizarIndicadores();

            const panel = document.getElementById(
                destino.substring(1)
            );

            if (panel) {

                history.replaceState(null, "", destino);

                panel.scrollIntoView({
                    behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "auto" : "smooth",
                    block: "start"
                });
            }
        });
    });
}

/* FILTRAR INDICADORES */

function obtenerIndicadoresFiltrados() {

    return indicadores.filter(indicador => {

        const coincideAnio =
            estado.anio === "all" ||
            String(indicador.anio) === estado.anio;

        const dimension = DIMENSIONES.find(
            d => d.id === indicador.dimension
        );

const texto = normalizarTexto([
    indicador.nombre,
    indicador.valor,
    indicador.fuente,
    indicador.documento || CONFIG.documentTitle,
    indicador.fecha_publicacion,
    indicador.naturaleza,
    indicador.unidad,
    indicador.nota,
    indicador.tipo,
    indicador.anio,
    dimension?.nombre
].join(" "));

        const coincideBusqueda =
            estado.busqueda === "" ||
            estado.busqueda.split(/\s+/).every(
                palabra => texto.includes(palabra)
            );

        return coincideAnio && coincideBusqueda;
    });
}

/* RENDERIZAR TABLEROS */

function renderizarIndicadores() {

    const filtrados = obtenerIndicadoresFiltrados();

    elementos.paneles.replaceChildren();

    const resumen = document.createElement("p");

    resumen.className = "obs-message";

    resumen.textContent =
        "Mostrando " + filtrados.length +
        " de " + indicadores.length +
        " indicadores disponibles.";

    elementos.paneles.appendChild(resumen);

    const filtrosActivos =
        estado.anio !== "all" ||
        estado.busqueda !== "";

    if (filtrados.length === 0 && filtrosActivos) {

        const mensaje = document.createElement("p");

        mensaje.className = "obs-message";

        mensaje.textContent =
            "No se encontraron indicadores que coincidan " +
            "con los filtros seleccionados.";

        elementos.paneles.appendChild(mensaje);

        return;
    }

    DIMENSIONES.forEach(dimension => {

        const datosDimension = filtrados.filter(
            indicador => indicador.dimension === dimension.id
        );

        if (filtrosActivos && datosDimension.length === 0) {
            return;
        }

        const panel = crearPanel(dimension, datosDimension);

        elementos.paneles.appendChild(panel);
    });
}

/* CREAR PANEL ESTADÍSTICO */

function crearPanel(dimension, datos) {

    const panel = document.createElement("section");

    panel.className = "indicator-panel";
    panel.id = dimension.id;

    const titulo = document.createElement("h3");

    titulo.textContent = dimension.nombre;

    panel.appendChild(titulo);

    if (datos.length === 0) {

        const mensaje = document.createElement("p");

        mensaje.className = "obs-message";

        mensaje.textContent =
            "Información pendiente de recopilación y validación. " +
            "Los indicadores serán incorporados cuando se " +
            "disponga de fuentes verificables.";

        panel.appendChild(mensaje);

        return panel;
    }

    const cuadricula = document.createElement("div");

    cuadricula.className = "indicator-grid";

    datos.forEach(indicador => {

        cuadricula.appendChild(
            crearTarjetaIndicador(indicador)
        );
    });

    panel.appendChild(cuadricula);

    return panel;
}

/* CREAR TARJETA DE INDICADOR */

function crearTarjetaIndicador(indicador) {

    const tarjeta = document.createElement("article");

    tarjeta.className = "indicator-card";

    const titulo = document.createElement("h4");

    titulo.textContent = indicador.nombre;

    const valor = document.createElement("strong");

    valor.className = "indicator-value";

if (typeof indicador.valor === "number") {

    valor.textContent = formatearNumero(indicador.valor);

} else {

    valor.textContent = indicador.valor;
    valor.classList.add("indicator-qualitative");

}

    const unidad = document.createElement("p");

    unidad.className = "indicator-unit";

    unidad.textContent = indicador.unidad || "";

    const anio = document.createElement("span");

    anio.className = "indicator-year";

    anio.textContent = "Dato " + indicador.anio;

    const tipo = document.createElement("p");

    tipo.className = "indicator-unit";

    tipo.textContent = indicador.tipo || "";

    tarjeta.append(titulo, valor, unidad, anio, tipo);

    if (indicador.nota) {

        const nota = document.createElement("p");

        nota.className = "indicator-unit";

        nota.style.marginTop = "10px";

        nota.textContent = indicador.nota;

        tarjeta.appendChild(nota);
    }

    tarjeta.appendChild(crearFuente(indicador));

    return tarjeta;
}


/* CITACIÓN MULTIDOCUMENTAL */

function crearFuente(indicador) {

    const fuente = document.createElement("small");

    fuente.className = "indicator-source";

    const documento =
        indicador.documento || CONFIG.documentTitle;

    const referencia = document.createElement("p");

    referencia.textContent =
        "Fuente: " +
        (indicador.fuente || "Sin especificar") +
        ". " + documento +
        (indicador.pagina
            ? ", p. " + indicador.pagina
            : "") + ".";

    fuente.appendChild(referencia);

    if (indicador.fecha_publicacion) {

        const fecha = document.createElement("p");

        fecha.textContent =
            "Fecha de publicación: " +
            indicador.fecha_publicacion;

        fuente.appendChild(fecha);
    }

    if (indicador.naturaleza) {

        const naturaleza = document.createElement("span");

        naturaleza.className =
            "indicator-nature";

        naturaleza.textContent =
            indicador.naturaleza;

        fuente.appendChild(naturaleza);
    }

    if (indicador.url) {

        try {

            const url = new URL(indicador.url);

            if (
                url.protocol === "https:" ||
                url.protocol === "http:"
            ) {

                const enlace = document.createElement("a");

                enlace.href = url.href;
                enlace.target = "_blank";
                enlace.rel = "noopener noreferrer";

                enlace.textContent =
                    "Consultar fuente de referencia";

                fuente.appendChild(enlace);
            }

        } catch (error) {

            console.warn(
                "Enlace de fuente inválido:",
                indicador.id
            );
        }
    }

    return fuente;
}

/* MENSAJES DEL SISTEMA */

function mostrarMensaje(texto, error = false) {

    const mensaje = document.createElement("p");

    mensaje.className = error
        ? "obs-message obs-error"
        : "obs-message";

    mensaje.textContent = texto;

    elementos.paneles.replaceChildren(mensaje);
}

/* =========================================
   SISTEMA DE DESCARGA DE DATOS ABIERTOS
   ========================================= */

function configurarDescargas() {

    const botonTodos =
        document.getElementById("download-all");

    const botonFiltrados =
        document.getElementById("download-filtered");

    if (!botonTodos || !botonFiltrados) return;

    botonTodos.disabled = false;
    botonFiltrados.disabled = false;

    botonTodos.addEventListener("click", () => {

        descargarCSV(
            indicadores,
            "cajica_indicadores_completos"
        );

    });

    botonFiltrados.addEventListener("click", () => {

        descargarCSV(
            obtenerIndicadoresFiltrados(),
            "cajica_indicadores_filtrados"
        );

    });
}

function descargarCSV(datos, nombreArchivo) {

    const estadoDescarga =
        document.getElementById("download-status");

    if (!datos.length) {

        if (estadoDescarga) {
            estadoDescarga.textContent =
                "No hay indicadores para descargar.";
        }

        return;
    }

const encabezados = [
    "ID",
    "Dimension",
    "Indicador",
    "Valor",
    "Unidad",
    "Anio",
    "Fuente",
    "Documento",
    "Fecha_publicacion",
    "Naturaleza",
    "Pagina",
    "URL",
    "Tipo",
    "Nota"
];

    function escaparCSV(valor) {

        let texto = String(valor ?? "");

        if (
            typeof valor === "string" &&
            /^[\s]*[=+\-@\t\r]/.test(texto)
        ) {
            texto = "'" + texto;
        }

        return '"' + texto.replace(/"/g, '""') + '"';
    }

    const filas = datos.map(indicador => {

        const dimension = DIMENSIONES.find(
            d => d.id === indicador.dimension
        );

return [
    indicador.id,
    dimension?.nombre || indicador.dimension,
    indicador.nombre,
    typeof indicador.valor === "number"
        ? String(indicador.valor).replace(".", ",")
        : indicador.valor,
    indicador.unidad,
    indicador.anio,
    indicador.fuente,
    indicador.documento || CONFIG.documentTitle,
    indicador.fecha_publicacion,
    indicador.naturaleza,
    indicador.pagina,
    indicador.url,
    indicador.tipo,
    indicador.nota
].map(escaparCSV).join(";");

    });

    const contenido = "\uFEFF" + [
        encabezados.map(escaparCSV).join(";"),
        ...filas
    ].join("\r\n");

    const archivo = new Blob(
        [contenido],
        { type: "text/csv;charset=utf-8;" }
    );

    const fecha = new Date()
        .toISOString()
        .slice(0, 10);

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download =
        nombreArchivo + "_" + fecha + ".csv";

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    if (estadoDescarga) {
        estadoDescarga.textContent =
            "Archivo generado con " +
            datos.length + " indicadores.";
    }
}



/* =========================================
   CORRECCIÓN DE NAVEGACIÓN POR ANCLAS
   ========================================= */

(function () {

    const destino = window.location.hash;

    if (!destino) return;

    let usuarioInteractuo = false;

    function registrarInteraccion() {
        usuarioInteractuo = true;
    }

    window.addEventListener("wheel", registrarInteraccion, {
        passive: true,
        once: true
    });

    window.addEventListener("touchstart", registrarInteraccion, {
        passive: true,
        once: true
    });

    window.addEventListener("keydown", registrarInteraccion, {
        once: true
    });

    function ajustarNavegacion() {

        if (usuarioInteractuo) return;

        if (window.location.hash !== destino) return;

        const seccion = document.getElementById(
            destino.substring(1)
        );

        if (!seccion) return;

        seccion.scrollIntoView({
            behavior: "instant",
            block: "start"
        });

    }

    function iniciarAjuste() {

        setTimeout(ajustarNavegacion, 500);
        setTimeout(ajustarNavegacion, 1500);
        setTimeout(ajustarNavegacion, 2500);

    }

    if (document.readyState === "complete") {

        iniciarAjuste();

    } else {

        window.addEventListener("load", iniciarAjuste, {
            once: true
        });

    }

})();

/* FIN CORRECCIÓN DE NAVEGACIÓN */
