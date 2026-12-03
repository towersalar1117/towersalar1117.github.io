
// =========================================
// TOMÁS TORRES ALARCÓN
// FUNCIONES INTERACTIVAS
// =========================================

document.addEventListener("DOMContentLoaded", () => {

    // MENÚ DE NAVEGACIÓN

    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    const links = document.querySelectorAll(".nav-links a");

    function closeMenu() {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú");
        menuToggle.textContent = "☰";
    }

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", () => {

            const isOpen = navLinks.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", String(isOpen));

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Cerrar menú" : "Abrir menú"
            );

            menuToggle.textContent = isOpen ? "✕" : "☰";

        });

        // CERRAR MENÚ AL SELECCIONAR UNA SECCIÓN

        links.forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        // CERRAR MENÚ CON LA TECLA ESCAPE

        document.addEventListener("keydown", event => {

            if (event.key === "Escape" &&
                navLinks.classList.contains("active")) {

                closeMenu();
                menuToggle.focus();

            }

        });

        // CERRAR MENÚ AL HACER CLIC FUERA

        document.addEventListener("click", event => {

            if (!navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)) {

                closeMenu();

            }

        });

        // RESTABLECER MENÚ EN COMPUTADORES

        window.addEventListener("resize", () => {

            if (window.innerWidth > 768) {
                closeMenu();
            }

        });

    }

    // AÑO AUTOMÁTICO DEL COPYRIGHT

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    // IDENTIFICAR LA SECCIÓN ACTUAL

    const sections = document.querySelectorAll("main section[id]");

    function updateActiveSection() {

        let currentSection = "";

        sections.forEach(section => {

            const sectionTop = section.offsetTop - 150;

            if (window.scrollY >= sectionTop) {
                currentSection = section.id;
            }

        });

        links.forEach(link => {

            const isActive =
                link.getAttribute("href") === "#" + currentSection;

            link.style.color = isActive ? "#D4AF37" : "";

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    }

    window.addEventListener(
        "scroll",
        updateActiveSection,
        { passive: true }
    );

    updateActiveSection();

    // CONFIRMACIÓN DE INICIO

    console.log("Página web inicializada correctamente.");

});



/* =========================================
   OBSERVATORIO MUNICIPAL DE CAJICÁ
   CONTADORES DE LA PÁGINA PRINCIPAL
   ========================================= */

(function () {

    "use strict";

    async function cargarJSON(ruta) {

        const respuesta = await fetch(ruta, {
            cache: "no-cache"
        });

        if (!respuesta.ok) {
            throw new Error("Error al cargar " + ruta);
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
            throw new Error("Formato de datos inválido.");
        }

        return datos;

    }

    function actualizarContador(id, valor) {

        const elemento = document.getElementById(id);

        if (!elemento) return;

        elemento.textContent = new Intl.NumberFormat(
            "es-CO"
        ).format(valor);

    }

    async function cargarIndicadores() {

        try {

            const indicadores = await cargarJSON(
                "data/indicadores.json"
            );

            const registros = new Map();

            indicadores.forEach(indicador => {

                if (
                    indicador &&
                    typeof indicador.id === "string" &&
                    typeof indicador.dimension === "string" &&
                    (
                        (
                            typeof indicador.valor === "number" &&
                            Number.isFinite(indicador.valor)
                        ) ||
                        (
                            typeof indicador.valor === "string" &&
                            indicador.valor.trim()
                        )
                    )
                ) {

                    if (!registros.has(indicador.id)) {
                        registros.set(indicador.id, indicador);
                    }

                }

            });

            const dimensiones = new Set(
                Array.from(registros.values())
                    .map(indicador => indicador.dimension)
            );

            actualizarContador(
                "home-indicators-count",
                registros.size
            );

            actualizarContador(
                "home-dimensions-count",
                dimensiones.size
            );

        } catch (error) {

            console.warn(
                "No se pudieron cargar los indicadores:",
                error
            );

        }

    }

    async function cargarDocumentos() {

        try {

            const documentos = await cargarJSON(
                "data/documentos.json"
            );

            const identificadores = new Set();

            documentos.forEach(documento => {

                if (
                    !documento ||
                    typeof documento.id !== "string" ||
                    typeof documento.titulo !== "string" ||
                    !documento.titulo.trim() ||
                    typeof documento.categoria !== "string" ||
                    typeof documento.url !== "string"
                ) return;

                try {

                    const url = new URL(documento.url);

                    if (
                        url.protocol === "https:" ||
                        url.protocol === "http:"
                    ) {
                        identificadores.add(documento.id);
                    }

                } catch {
                    return;
                }

            });

            actualizarContador(
                "home-documents-count",
                identificadores.size
            );

        } catch (error) {

            console.warn(
                "No se pudieron cargar los documentos:",
                error
            );

        }

    }

    async function cargarGraficas() {

        try {

            const respuesta = await fetch("graficas.js", {
                cache: "no-cache"
            });

            if (!respuesta.ok) {
                throw new Error("Archivo no disponible.");
            }

            const codigo = await respuesta.text();

            const configuracion = codigo.match(
                /const\s+graficas\s*=\s*\[([\s\S]*?)^\s*\];/m
            );

            if (!configuracion) {
                throw new Error(
                    "No se encontró el arreglo de gráficas."
                );
            }

            const titulos = configuracion[1].match(
                /^\s*titulo\s*:/gm
            );

            actualizarContador(
                "home-charts-count",
                titulos ? titulos.length : 0
            );

        } catch (error) {

            console.warn(
                "No se pudieron contar las gráficas:",
                error
            );

        }

    }

    async function iniciarContadoresObservatorio() {

        if (!document.getElementById(
            "home-indicators-count"
        )) return;

        await Promise.allSettled([

            cargarIndicadores(),
            cargarDocumentos(),
            cargarGraficas()

        ]);

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarContadoresObservatorio
        );

    } else {

        iniciarContadoresObservatorio();

    }

})();

/* FIN CONTADORES DEL OBSERVATORIO */
