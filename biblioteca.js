
/* =========================================
   OBSERVATORIO MUNICIPAL DE CAJICÁ
   MOTOR DE BIBLIOTECA DOCUMENTAL
   ========================================= */

(function () {

    "use strict";

    const CONFIG = {
        ruta: "data/documentos.json"
    };

    let documentos = [];
    let categoriaActiva = "Todos";

    /* NORMALIZACIÓN DE TEXTO */

    function normalizarTexto(texto) {

        return String(texto ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim();

    }

    /* INICIALIZACIÓN */

    async function iniciarBiblioteca() {

        const contenedor = document.getElementById("library-grid");
        const buscador = document.getElementById("library-search");
        const filtros = document.getElementById("library-filters");
        const contador = document.getElementById("library-count");

        if (!contenedor || !buscador || !filtros || !contador) {
            return;
        }

        try {

            const respuesta = await fetch(CONFIG.ruta, {
                cache: "no-store"
            });

            if (!respuesta.ok) {

                throw new Error(
                    "No fue posible cargar la base documental."
                );

            }

            const datos = await respuesta.json();

            if (!Array.isArray(datos)) {

                throw new Error(
                    "La estructura documental no es válida."
                );

            }

            const identificadores = new Set();

            documentos = datos.filter(documento => {

                if (
                    !documento ||
                    typeof documento.id !== "string" ||
                    typeof documento.titulo !== "string" ||
                    !documento.titulo.trim() ||
                    typeof documento.categoria !== "string" ||
                    typeof documento.url !== "string" ||
                    identificadores.has(documento.id)
                ) {
                    return false;
                }

                try {

                    const url = new URL(documento.url);

                    if (
                        url.protocol !== "https:" &&
                        url.protocol !== "http:"
                    ) {
                        return false;
                    }

                } catch {
                    return false;
                }

                identificadores.add(documento.id);

                return true;

            });

            documentos.sort((a, b) => {

                return (Number(b.anio) || 0) -
                       (Number(a.anio) || 0) ||
                       a.titulo.localeCompare(b.titulo, "es");

            });

            buscador.addEventListener("input", mostrarDocumentos);

            filtros.addEventListener("click", evento => {

                const boton = evento.target.closest(
                    ".library-filter"
                );

                if (!boton || !filtros.contains(boton)) {
                    return;
                }

                categoriaActiva = boton.dataset.category;

                filtros.querySelectorAll(".library-filter")
                    .forEach(elemento => {

                        const activo = elemento === boton;

                        elemento.classList.toggle("active", activo);

                        elemento.setAttribute(
                            "aria-pressed",
                            String(activo)
                        );

                    });

                mostrarDocumentos();

            });

            mostrarDocumentos();

        } catch (error) {

            console.error("Error en la biblioteca:", error);

            contador.textContent = "Biblioteca no disponible";

            mostrarMensaje(
                "No fue posible cargar los documentos. " +
                "Intente nuevamente más tarde."
            );

        }

    }

    /* FILTRADO DOCUMENTAL */

    function obtenerDocumentosFiltrados() {

        const buscador = document.getElementById("library-search");

        const busqueda = normalizarTexto(buscador.value);

        const palabras = busqueda.split(/\s+/).filter(Boolean);

        return documentos.filter(documento => {

            const coincideCategoria =
                categoriaActiva === "Todos" ||
                documento.categoria === categoriaActiva;

            const contenido = normalizarTexto([

                documento.titulo,
                documento.entidad,
                documento.categoria,
                documento.anio,
                documento.vigencia,
                documento.descripcion,
                documento.tipo

            ].join(" "));

            const coincideBusqueda = palabras.every(
                palabra => contenido.includes(palabra)
            );

            return coincideCategoria && coincideBusqueda;

        });

    }

    /* VISUALIZACIÓN DOCUMENTAL */

    function mostrarDocumentos() {

        const contenedor = document.getElementById("library-grid");
        const contador = document.getElementById("library-count");

        const resultados = obtenerDocumentosFiltrados();

        contenedor.replaceChildren();

        contador.textContent =
            resultados.length + " de " +
            documentos.length + " documentos disponibles";

        if (resultados.length === 0) {

            mostrarMensaje(
                "No se encontraron documentos " +
                "para los criterios seleccionados."
            );

            return;

        }

        const fragmento = document.createDocumentFragment();

        resultados.forEach(documento => {

            fragmento.appendChild(
                crearTarjeta(documento)
            );

        });

        contenedor.appendChild(fragmento);

    }

    /* CREACIÓN DE TARJETAS */

    function crearTarjeta(documento) {

        const tarjeta = document.createElement("article");

        tarjeta.className = "library-card";

        const icono = document.createElement("div");

        icono.className = "library-card-icon";
        icono.textContent = "▤";
        icono.setAttribute("aria-hidden", "true");

        const categoria = document.createElement("span");

        categoria.className = "library-category";
        categoria.textContent = documento.categoria;

        const titulo = document.createElement("h3");

        titulo.textContent = documento.titulo;

        const metadatos = document.createElement("p");

        metadatos.className = "library-meta";

        metadatos.textContent =
            (documento.entidad || "Entidad no especificada") +
            " · " +
            (documento.vigencia || documento.anio || "Sin fecha");

        const descripcion = document.createElement("p");

        descripcion.className = "library-card-description";

        descripcion.textContent =
            documento.descripcion || "Sin descripción disponible.";

        const tipo = document.createElement("span");

        tipo.className = "library-type";

        tipo.textContent =
            "Tipo de recurso: " +
            (documento.tipo || "Documento institucional");

        const enlace = document.createElement("a");

        enlace.className = "library-link";
        enlace.href = documento.url;
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";

        enlace.textContent =
            documento.tipo === "Portal documental"
                ? "Consultar portal oficial ↗"
                : "Consultar documento ↗";

        enlace.setAttribute(
            "aria-label",
            "Consultar " + documento.titulo +
            " en una nueva pestaña"
        );

        tarjeta.append(

            icono,
            categoria,
            titulo,
            metadatos,
            descripcion,
            tipo,
            enlace

        );

        return tarjeta;

    }

    /* MENSAJES DEL SISTEMA */

    function mostrarMensaje(texto) {

        const contenedor = document.getElementById("library-grid");

        const mensaje = document.createElement("div");

        mensaje.className = "library-empty";
        mensaje.textContent = texto;

        contenedor.replaceChildren(mensaje);

    }

    /* ACTIVACIÓN AUTOMÁTICA */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarBiblioteca
        );

    } else {

        iniciarBiblioteca();

    }

})();
