
/* =========================================
   OBSERVATORIO MUNICIPAL DE CAJICÁ
   MOTOR DE VISUALIZACIÓN ESTADÍSTICA
   VERSIÓN 1.0
   ========================================= */

(() => {

    "use strict";

    const colores = {
        azul: "#061D2C",
        dorado: "#D4AF37",
        celeste: "#62B5E5",
        marfil: "#F6F3EA",
        rojo: "#CE1126",
        gris: "#78909C"
    };

    const formato = new Intl.NumberFormat("es-CO", {
        maximumFractionDigits: 2
    });

    const graficas = [

        {
            titulo: "Distribución territorial de la población",
            subtitulo: "Habitantes · Proyección 2026",
            tipo: "doughnut",
            etiquetas: ["Urbana", "Rural"],
            series: [{
                ids: ["poblacion-urbana", "poblacion-rural"],
                color: [colores.azul, colores.dorado]
            }],
            fuente: "DANE · Ficha territorial, p. 2.",
            anio: 2026
        },

        {
            titulo: "Distribución de la población por sexo",
            subtitulo: "Habitantes · Proyección 2026",
            tipo: "doughnut",
            etiquetas: ["Mujeres", "Hombres"],
            series: [{
                ids: ["poblacion-mujeres", "poblacion-hombres"],
                color: [colores.dorado, colores.azul]
            }],
            fuente: "DANE · Ficha territorial, p. 2.",
            anio: 2026
        },

        {
            titulo: "Composición de la economía municipal",
            subtitulo: "Miles de millones de COP · 2023",
            tipo: "bar",
            etiquetas: ["Primario", "Secundario", "Terciario"],
            series: [{
                nombre: "Valor agregado",
                ids: [
                    "valor-primario",
                    "valor-secundario",
                    "valor-terciario"
                ],
                color: [
                    colores.celeste,
                    colores.azul,
                    colores.dorado
                ]
            }],
            fuente: "DANE · Ficha territorial, p. 10.",
            anio: 2023
        },

        {
            titulo: "Cobertura de servicios públicos",
            subtitulo: "Porcentaje de cobertura · 2024",
            tipo: "bar",
            etiquetas: ["Acueducto", "Alcantarillado"],
            series: [
                {
                    nombre: "Urbana",
                    ids: [
                        "acueducto-urbano",
                        "alcantarillado-urbano"
                    ],
                    color: colores.azul
                },
                {
                    nombre: "Rural",
                    ids: [
                        "acueducto-rural",
                        "alcantarillado-rural"
                    ],
                    color: colores.dorado
                }
            ],
            maximo: 100,
            sufijo: "%",
            fuente: "DNP y SSPD · Ficha territorial, p. 7.",
            anio: 2024
        },

        {
            titulo: "Cobertura neta en educación",
            subtitulo: "Porcentaje de cobertura · 2024",
            tipo: "bar",
            etiquetas: ["Básica", "Secundaria", "Media"],
            series: [{
                nombre: "Cajicá",
                ids: [
                    "cobertura-educacion-basica",
                    "cobertura-educacion-secundaria",
                    "cobertura-educacion-media"
                ],
                color: [
                    colores.azul,
                    colores.dorado,
                    colores.celeste
                ]
            }],
            maximo: 100,
            sufijo: "%",
            fuente: "Ministerio de Educación Nacional · Ficha territorial, p. 5.",
            anio: 2024
        },

        {
            titulo: "Distribución de predios",
            subtitulo: "Número de predios · 2024",
            tipo: "doughnut",
            etiquetas: ["Urbanos", "Rurales"],
            series: [{
                ids: ["predios-urbanos", "predios-rurales"],
                color: [colores.azul, colores.dorado]
            }],
            fuente: "IGAC · Ficha territorial, p. 15.",
            anio: 2024
        },

        {
            titulo: "Desempeño institucional",
            subtitulo: "Puntajes · 2024",
            tipo: "bar",
            etiquetas: [
                "Movilización de recursos",
                "Ejecución de recursos",
                "Recaudo territorial",
                "Gobierno abierto",
                "Acceso a servicios"
            ],
            series: [{
                nombre: "Puntaje",
                ids: [
                    "movilizacion-recursos",
                    "ejecucion-recursos",
                    "recaudo-ordenamiento",
                    "gobierno-abierto",
                    "acceso-servicios-mdm"
                ],
                color: colores.azul
            }],
            horizontal: true,
            maximo: 100,
            fuente: "DNP · Ficha territorial, pp. 13-14.",
            anio: 2024
        },

        {
            titulo: "Ciudades modernas e innovación",
            subtitulo: "Puntos sobre 100 · 2024",
            tipo: "bar",
            etiquetas: [
                "Ciudades modernas",
                "Ciencia y tecnología",
                "Competitividad",
                "Ciencia",
                "Adaptabilidad"
            ],
            series: [{
                nombre: "Puntaje",
                ids: [
                    "ciudades-modernas",
                    "ciencia-tecnologia-innovacion",
                    "competitividad",
                    "indice-ciencia",
                    "adaptabilidad-resiliencia"
                ],
                color: colores.dorado
            }],
            horizontal: true,
            maximo: 100,
            fuente: "Observatorio de Ciudades Modernas · Ficha territorial, p. 18.",
            anio: 2024
        }
,
{
    titulo: "Ejecución del sector transporte",
    subtitulo: "Porcentaje de ejecución · 2024",
    tipo: "bar",
    etiquetas: ["Ejecución física", "Ejecución presupuestal"],
    series: [{
        ids: [
            "ejecucion-fisica-transporte",
            "ejecucion-presupuestal-transporte"
        ],
        color: [colores.azul, colores.dorado]
    }],
    fuente: "Alcaldía de Cajicá · Informe de Gestión 2024, p. 103.",
    anio: 2024
},

{
    titulo: "Formación deportiva y detección de talentos",
    subtitulo: "Participantes reportados · 2024",
    tipo: "bar",
    etiquetas: [
        "Formación deportiva",
        "Detección de talentos"
    ],
    series: [{
        ids: [
            "formacion-deportiva-2024",
            "deteccion-talentos-2024"
        ],
        color: [colores.azul, colores.dorado]
    }],
    fuente: "Alcaldía de Cajicá · Informe de Gestión 2024. Los participantes pueden coincidir.",
    anio: 2024
},

{
    titulo: "Apoyo al deporte de alto rendimiento",
    subtitulo: "Registros por programa · No acumulables",
    tipo: "bar",
    etiquetas: [
        "Apoyos en competencias",
        "Participantes en altos logros",
        "Preparación integral",
        "Becas deportivas"
    ],
    series: [{
        ids: [
            "apoyos-competencias-2024",
            "participantes-altos-logros-2024",
            "preparacion-integral-2024",
            "becas-deportivas-2024"
        ],
        color: [
            colores.azul,
            colores.dorado,
            colores.azul,
            colores.dorado
        ]
    }],
    fuente: "Alcaldía de Cajicá · Informe de Gestión 2024.",
    anio: 2024
},

{
    titulo: "Cumplimiento de la política pública deportiva",
    subtitulo: "Porcentaje de cumplimiento · 2024",
    tipo: "bar",
    etiquetas: [
        "Metas de producto",
        "Metas de resultado"
    ],
    series: [{
        ids: [
            "politica-deporte-producto",
            "politica-deporte-resultado"
        ],
        color: [colores.azul, colores.dorado]
    }],
    fuente: "Alcaldía de Cajicá · Informe Ejecutivo de Políticas Públicas.",
    anio: 2024
}

    ];

    async function iniciarGraficas() {

        const contenedor = document.getElementById("charts-grid");

        if (!contenedor) return;

        try {

            if (typeof Chart === "undefined") {
                throw new Error("Chart.js no está disponible.");
            }

            const respuesta = await fetch("data/indicadores.json", {
                cache: "no-cache"
            });

            if (!respuesta.ok) {
                throw new Error("No se pudo cargar la base estadística.");
            }

            const datos = await respuesta.json();

            if (!Array.isArray(datos)) {
                throw new Error("Base estadística inválida.");
            }

            const registros = new Map(
                datos.map(dato => [dato.id, dato])
            );

            contenedor.replaceChildren();

            Chart.defaults.font.family = "Montserrat, Arial, sans-serif";
            Chart.defaults.color = colores.azul;


graficas.forEach(config => {

    crearGrafica(contenedor, config, registros);

});

/* AJUSTAR NAVEGACIÓN AL TERMINAR LA CARGA */

if (window.location.hash === "#biblioteca-documental") {

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            const biblioteca = document.getElementById(
                "biblioteca-documental"
            );

            if (biblioteca &&
                window.location.hash === "#biblioteca-documental") {

                biblioteca.scrollIntoView({
                    behavior: "instant",
                    block: "start"
                });

            }

        });

    });

}


        } catch (error) {

            console.error(error);

            contenedor.textContent =
                "No fue posible cargar las gráficas estadísticas.";

        }
    }

    function crearGrafica(contenedor, config, registros) {

        const tarjeta = document.createElement("article");
        tarjeta.className = "chart-card";

        const titulo = document.createElement("h3");
        titulo.textContent = config.titulo;

        const subtitulo = document.createElement("p");
        subtitulo.className = "chart-subtitle";
        subtitulo.textContent = config.subtitulo;

        tarjeta.append(titulo, subtitulo);

        const series = config.series.map(serie => ({

            label: serie.nombre || config.titulo,

            data: serie.ids.map(id => {

                const registro = registros.get(id);

                return registro &&
                    registro.anio === config.anio &&
                    Number.isFinite(registro.valor)
                    ? registro.valor
                    : null;

            }),

            backgroundColor: serie.color,
            borderRadius: config.tipo === "bar" ? 4 : 0,
            borderWidth: config.tipo === "doughnut" ? 3 : 0,
            borderColor: colores.marfil,
            hoverOffset: 8

        }));

        if (series.some(serie => serie.data.includes(null))) {

            const aviso = document.createElement("p");

            aviso.textContent =
                "Gráfica pendiente de datos completos para el año indicado.";

            tarjeta.appendChild(aviso);
            contenedor.appendChild(tarjeta);

            return;
        }

        const marco = document.createElement("div");
        marco.className = "chart-canvas";

        const canvas = document.createElement("canvas");

        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", config.titulo);

        marco.appendChild(canvas);
        tarjeta.appendChild(marco);

        const fuente = document.createElement("p");
        fuente.className = "chart-source";
        fuente.textContent = "Fuente: " + config.fuente;

        const enlace = document.createElement("a");

        enlace.href = "https://terridata.dnp.gov.co/";
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";
        enlace.textContent = "Consultar portal de referencia";

        tarjeta.append(fuente, enlace);

        const detalle = document.createElement("details");
        const resumen = document.createElement("summary");

        resumen.textContent = "Consultar valores";

        detalle.appendChild(resumen);

        config.etiquetas.forEach((etiqueta, i) => {

            const fila = document.createElement("p");

            fila.textContent = etiqueta + ": " +
                series.map(serie =>
                    (series.length > 1 ? serie.label + " " : "") +
                    formato.format(serie.data[i]) +
                    (config.sufijo || "")
                ).join(" · ");

            detalle.appendChild(fila);

        });

        tarjeta.appendChild(detalle);
        contenedor.appendChild(tarjeta);

        const circular = config.tipo === "doughnut";

        const ejeNumerico = {
            beginAtZero: true,
            ticks: {
                callback: valor =>
                    formato.format(valor) + (config.sufijo || "")
            }
        };

        if (config.maximo !== undefined) {
            ejeNumerico.max = config.maximo;
        }

        new Chart(canvas, {

            type: config.tipo,

            data: {
                labels: config.etiquetas,
                datasets: series
            },

            options: {

                responsive: true,
                maintainAspectRatio: false,

                animation: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? false : { duration: 600 },

                indexAxis: config.horizontal ? "y" : "x",

                plugins: {

                    legend: {
                        display: circular || series.length > 1,
                        position: "bottom",
                        labels: {
                            usePointStyle: true,
                            padding: 18
                        }
                    },

                    tooltip: {
                        callbacks: {
                            label: contexto => {

                                const valor = contexto.raw;

                                let texto = formato.format(valor) +
                                    (config.sufijo || "");

                                if (circular) {

                                    const total = contexto.dataset.data
                                        .reduce((a, b) => a + b, 0);

                                    if (total > 0) {
                                        texto += " (" +
                                            formato.format(valor / total * 100) +
                                            "%)";
                                    }
                                }

                                return texto;
                            }
                        }
                    }
                },

                ...(circular ? {
                    cutout: "65%"
                } : {
                    scales: config.horizontal
                        ? { x: ejeNumerico }
                        : { y: ejeNumerico }
                })
            }
        });
    }

    document.addEventListener(
        "DOMContentLoaded",
        iniciarGraficas
    );

})();
