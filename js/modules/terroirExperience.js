/**
 * ==========================================================================
 * MÓDULO: EXPERIENCIA CINEMATOGRÁFICA — EL TERROIR & FINCA
 * ==========================================================================
 * Dos experiencias según el ancho de pantalla (gsap.matchMedia):
 *
 * DESKTOP (> 900px): Scroll HORIZONTAL pinneado
 *   - La sección se fija (pin) mientras GSAP traduce el scroll en un tween X.
 *   - 500vw de ancho total → 5 paneles de 100vw se recorren horizontalmente.
 *   - Parallax inverso en la imagen (xPercent) para profundidad tridimensional.
 *   - containerAnimation enlaza animaciones internas al tween horizontal.
 *   - HUD horizontal inferior: barra de avance + contador 01/05 + puntos.
 *
 * MÓVIL (≤ 900px): Scroll VERTICAL pinneado
 *   - La sección se fija (pin) durante los 5 paneles apilados en Z.
 *   - Cada panel entra desde Y: 100% → Y: 0 con ease elástico suave.
 *   - Parallax vertical en la imagen (yPercent) para profundidad.
 *   - HUD lateral derecho: barra vertical + contador + puntos en columna.
 * ==========================================================================
 */

export const initTerroirExperience = () => {
  // Verificación de disponibilidad de GSAP y ScrollTrigger en window
  if (!window.gsap || !window.ScrollTrigger) {
    return;
  }

  // Registro oficial del plugin ScrollTrigger en GSAP
  window.gsap.registerPlugin(window.ScrollTrigger);

  // ------------------------------------------------------------------------
  // SELECCIÓN DE ELEMENTOS DEL DOM (comunes a ambos modos)
  // ------------------------------------------------------------------------
  const wrapper          = document.querySelector("[data-terroir-pin]");
  const track            = document.querySelector("[data-terroir-track]");
  const panels           = document.querySelectorAll("[data-panel]");
  const counterCurrent   = document.querySelector("[data-counter-current]");
  const progressBar      = document.querySelector("[data-progress-bar]");
  const dots             = document.querySelectorAll("[data-dot]");

  if (!wrapper || !track || panels.length === 0) {
    return;
  }

  // Función auxiliar: actualiza el punto activo del HUD según el panel actual
  const updateDots = (activeIndex) => {
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === activeIndex);
    });
  };

  // Función auxiliar: actualiza el texto del contador (ej. "03")
  const updateCounter = (num) => {
    if (counterCurrent) {
      counterCurrent.textContent = `0${num}`;
    }
  };

  // ========================================================================
  // gsap.matchMedia() — separa la lógica por breakpoint sin conflictos
  // ========================================================================
  const mm = window.gsap.matchMedia();

  // =========================================================================
  // DESKTOP (> 900px): RECORRIDO HORIZONTAL PINNEADO
  // =========================================================================
  mm.add("(min-width: 901px)", () => {

    // Distancia total de desplazamiento: ancho total del track − 1 viewport
    const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth);

    // Un viewport de scroll vertical por cada viewport que recorre el riel.
    // Así cada imagen y su parallax permanecen visibles durante la transición.
    const getScrollDistance = () => getScrollAmount();

    // --------------------------------------------------------------------
    // TWEEN PRINCIPAL HORIZONTAL (track se mueve de X: 0 → X: -scrollAmount)
    // --------------------------------------------------------------------
    const desktopTimeline = window.gsap.timeline({
      scrollTrigger: {
        trigger: wrapper,
        pin: true,
        start: "top top",
        end: () => `+=${getScrollDistance()}`,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (progressBar) {
            progressBar.style.width = `${Math.min(100, Math.max(20, self.progress * 100))}%`;
          }
          const panelIdx = Math.min(panels.length - 1, Math.floor(self.progress * panels.length));
          updateCounter(panelIdx + 1);
          updateDots(panelIdx);
        }
      }
    });

    const lastPanelPosition = panels.length - 1;
    desktopTimeline.to(track, {
      x: () => -getScrollAmount(),
      duration: lastPanelPosition,
      ease: "none"
    }, 0);

    panels.forEach((panel, index) => {
      const bgImage = panel.querySelector("[data-panel-bg]");
      if (bgImage) {
        desktopTimeline.fromTo(bgImage,
          { xPercent: 0, scale: 1.06 },
          { xPercent: 14, scale: 1, duration: 1, ease: "none" },
          Math.max(0, index - 1)
        );
      }

      const textItems = panel.querySelectorAll("[data-panel-text]");
      if (textItems.length && index > 0) {
        window.gsap.set(textItems, { opacity: 0, y: 28 });
        desktopTimeline.to(textItems, {
          opacity: 1,
          y: 0,
          duration: 0.24,
          ease: "power2.out"
        }, index - 0.8);
      }
    });

    // Función de cleanup que GSAP ejecuta al salir del breakpoint
    return () => {
      desktopTimeline.scrollTrigger?.kill();
      desktopTimeline.kill();
      window.gsap.set(track, { clearProps: "transform" });
      panels.forEach((panel) => {
        window.gsap.set(panel.querySelectorAll("[data-panel-text]"), { clearProps: "opacity,transform" });
        window.gsap.set(panel.querySelector("[data-panel-bg]"), { clearProps: "transform" });
      });
    };
  });

  // =========================================================================
  // MÓVIL (≤ 900px): RECORRIDO VERTICAL PINNEADO CON PANELES APILADOS
  // =========================================================================
  mm.add("(max-width: 900px)", () => {
    const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const timeline = window.gsap.timeline({
      scrollTrigger: {
        trigger: wrapper,
        pin: true,
        start: "top top",
        end: () => `+=${getScrollAmount()}`,
        scrub: 0.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (progressBar) {
            progressBar.style.width = `${Math.min(100, Math.max(20, self.progress * 100))}%`;
          }
          const panelIdx = Math.min(panels.length - 1, Math.floor(self.progress * panels.length));
          updateCounter(panelIdx + 1);
          updateDots(panelIdx);
        }
      }
    });

    timeline.to(track, { x: () => -getScrollAmount(), duration: panels.length - 1, ease: "none" }, 0);
    panels.forEach((panel, index) => {
      const bgImage = panel.querySelector("[data-panel-bg]");
      if (bgImage) {
        timeline.fromTo(bgImage,
          { xPercent: 0, scale: 1.08 },
          { xPercent: 12, scale: 1, duration: 1, ease: "none" },
          Math.max(0, index - 1)
        );
      }
      const textItems = panel.querySelectorAll("[data-panel-text]");
      if (textItems.length && index > 0) {
        window.gsap.set(textItems, { opacity: 0, y: 22 });
        timeline.to(textItems, {
          y: 0,
          opacity: 1,
          opacity: 0,
          duration: 0.24,
          ease: "power2.out"
        }, index - 0.8);
      }
    });

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      window.gsap.set(track, { clearProps: "transform" });
      panels.forEach((panel) => {
        window.gsap.set(panel.querySelectorAll("[data-panel-text]"), { clearProps: "opacity,transform" });
        window.gsap.set(panel.querySelector("[data-panel-bg]"), { clearProps: "transform" });
      });
    };
  });
};
