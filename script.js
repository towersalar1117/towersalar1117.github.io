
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
