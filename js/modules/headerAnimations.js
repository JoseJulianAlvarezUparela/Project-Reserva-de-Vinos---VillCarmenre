/**
 * ==========================================================================
 * MÓDULO: ANIMACIONES DEL HEADER E INTRODUCCIÓN DEL LOGO
 * ==========================================================================
 * Este módulo gestiona:
 * 1. La transición cinemática del logotipo central grande hacia el header al hacer scroll.
 * 2. El cambio de aspecto del header (desenfoque y sombra) tras superar los 80px de scroll.
 * 3. La interactividad y accesibilidad del menú hamburguesa en dispositivos móviles.
 */

export const initHeaderAnimations = () => {
  // Selección de nodos del DOM mediante selectores de datos y clases
  const header = document.querySelector("[data-header]");
  const logo = document.querySelector("[data-logo]");
  const brandCopy = document.querySelector(".brand-copy");
  const introScreen = document.querySelector("[data-intro-screen]");
  const introLogoLayer = document.querySelector("[data-intro-logo-layer]");
  const introLogo = document.querySelector("[data-intro-logo]");
  const nav = document.querySelector("[data-nav]");
  const navToggle = document.querySelector("[data-nav-toggle]");

  // Si no existe el elemento del header, finaliza la ejecución de forma segura
  if (!header) {
    return;
  }

  /**
   * Alterna la clase CSS 'is-scrolled' en el header para activar el fondo
   * y efectos visuales de desenfoque cuando el usuario se desplaza.
   */
  const setScrolledState = (isScrolled) => {
    header.classList.toggle("is-scrolled", isScrolled);
  };

  // Verificación de disponibilidad de GSAP y ScrollTrigger
  if (window.gsap && window.ScrollTrigger) {
    // Registro oficial del plugin ScrollTrigger en GSAP
    window.gsap.registerPlugin(window.ScrollTrigger);

    /**
     * Trigger 1: Detector de scroll para el fondo del header.
     * Se activa cuando la parte superior de la ventana baja 80px respecto al inicio.
     */
    window.ScrollTrigger.create({
      start: "80px top",
      end: 99999,
      onEnter: () => setScrolledState(true),
      onLeaveBack: () => setScrolledState(false)
    });

    /**
     * Animación de Introducción (Intro Logo -> Header Logo):
     * Convierte el gran logotipo centrado en el isotipo pequeño del header a través
     * del desplazamiento del scroll del usuario (efecto "scrub").
     */
    if (introScreen && introLogoLayer && introLogo && logo) {
      document.body.classList.add("is-entering");

      // Estados iniciales antes de animar (ocultos o desplazados)
      window.gsap.set(logo, { opacity: 0 });
      window.gsap.set(brandCopy, { opacity: 0, x: -12 });
      window.gsap.set(nav, { opacity: 0, x: 42 });
      const isCompactHeader = window.matchMedia("(max-width: 900px)").matches;
      window.gsap.set(navToggle, isCompactHeader ? { opacity: 1, x: 0 } : { opacity: 0, x: 18 });
      const navigationElements = [nav, ...(isCompactHeader ? [] : [navToggle])].filter(Boolean);

      /**
       * Construcción de la línea de tiempo GSAP sincronizada con el scroll
       */
      const buildIntroTimeline = () => {
        // Limpia transformaciones previas y asegura el origen de la escala
        window.gsap.set(introLogo, {
          clearProps: "transform",
          transformOrigin: "center center"
        });
        window.gsap.set(introLogoLayer, { opacity: 1 });

        // Creación del timeline atado al scroll de la sección 'introScreen'
        return window.gsap.timeline({
          scrollTrigger: {
            trigger: introScreen,
            start: "top top",
            end: "bottom top",
            scrub: 1.15, // Suavizado del scroll para un movimiento fluido
            invalidateOnRefresh: true, // Recalcula posiciones al redimensionar ventana
            onUpdate: (self) => {
              // Cuando se supera el 92% del scroll, el logo ya está en el header
              const isSettled = self.progress > 0.92;
              header.classList.toggle("is-intro", !isSettled);
              document.body.classList.toggle("is-entering", !isSettled);
            },
            onLeave: () => {
              header.classList.remove("is-intro");
              document.body.classList.remove("is-entering");
            },
            onEnterBack: () => {
              header.classList.add("is-intro");
              document.body.classList.add("is-entering");
            }
          }
        })
          // 1. Mueve y escala el logo inicial hacia la posición del logo del header
          .to(introLogo, {
            x: () => logo.getBoundingClientRect().left + logo.getBoundingClientRect().width / 2 - window.innerWidth / 2,
            y: () => logo.getBoundingClientRect().top + logo.getBoundingClientRect().height / 2 - window.innerHeight / 2,
            scale: () => logo.getBoundingClientRect().width / introLogo.offsetWidth,
            duration: 0.78,
            ease: "none"
          }, 0)
          // 2. Hace aparecer los elementos del menú de navegación
          .to(navigationElements, { opacity: 1, x: 0, duration: 0.24, ease: "power2.out" }, 0.48)
          // 3. Revela el texto del nombre de la viña en el header
          .to(brandCopy, { opacity: 1, x: 0, duration: 0.22, ease: "power2.out" }, 0.58)
          // 4. Muestra el logo definitivo del header
          .to(logo, { opacity: 1, duration: 0.08, ease: "none" }, 0.88)
          // 5. Desvanece la capa flotante temporal del logo
          .to(introLogoLayer, { opacity: 0, duration: 0.1, ease: "none" }, 0.9);
      };

      buildIntroTimeline();
    }
  } else {
    /**
     * Alternativa de respaldo (Fallback) en caso de que GSAP no esté disponible:
     * Utiliza listeners nativos de scroll para cambiar el estado del header y
     * oculta de inmediato las capas de animación introductoria.
     */
    const updateHeader = () => setScrolledState(window.scrollY > 80);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    header.classList.remove("is-intro");
    document.body.classList.remove("is-entering");

    if (introLogoLayer) {
      introLogoLayer.style.display = "none";
    }

    if (introScreen) {
      introScreen.style.display = "none";
    }
  }

  // Si no existen los elementos del menú de navegación móvil, terminamos aquí
  if (!nav || !navToggle) {
    return;
  }

  /**
   * Cierra el menú móvil y restablece los atributos de accesibilidad
   */
  const closeNav = () => {
    if (!nav.classList.contains("is-open")) return;
    const links = nav.querySelectorAll("a");
    nav.classList.remove("is-open");
    navToggle.classList.remove("is-active");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("menu-open");
    if (window.gsap) {
      window.gsap.to(links, { autoAlpha: 0, y: 14, duration: 0.16, stagger: 0.025, ease: "power2.in" });
      window.gsap.to(nav, { autoAlpha: 0, y: 12, duration: 0.22, ease: "power2.in", onComplete: () => {
        nav.style.visibility = "hidden";
      }});
    }
  };

  /**
   * Listener para abrir o cerrar el menú al presionar el botón hamburguesa
   */
  navToggle.addEventListener("click", () => {
    const isOpen = !nav.classList.contains("is-open");
    if (window.gsap) {
      const links = nav.querySelectorAll("a");
      if (isOpen) {
        nav.classList.add("is-open");
        navToggle.classList.add("is-active");
        navToggle.setAttribute("aria-expanded", "true");
        navToggle.setAttribute("aria-label", "Cerrar menú");
        document.body.classList.add("menu-open");
        window.gsap.set(nav, { autoAlpha: 0, y: 12, visibility: "visible" });
        window.gsap.set(links, { autoAlpha: 0, y: 22 });
        window.gsap.timeline()
          .to(nav, { autoAlpha: 1, y: 0, duration: 0.32, ease: "power3.out" })
          .to(links, { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.075, ease: "power3.out" }, "-=0.12");
      } else {
        closeNav();
      }
    } else {
      nav.classList.toggle("is-open", isOpen);
      navToggle.classList.toggle("is-active", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
      document.body.classList.toggle("menu-open", isOpen);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeNav();
      navToggle.focus();
    }
  });

  const compactHeader = window.matchMedia("(max-width: 900px)");
  compactHeader.addEventListener?.("change", closeNav);

  /**
   * Cierra automáticamente el menú móvil cuando el usuario hace clic en un enlace de navegación
   */
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });
};
