/**
 * Entradas sincronizadas para las secciones editoriales, catálogo,
 * reservas y pie de página. El umbral de entrada se calcula bajo el header.
 */
export const initSectionAnimations = () => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const targets = [
    ...document.querySelectorAll(
      ".collection-header, .wine-card, .sanctuarium-header, " +
      ".sanctuarium-experiences__intro, .experience-card, .concierge-card, " +
      ".privilege-item, .footer-crest-banner, .footer-brand, .footer-column, .footer-bottom"
    )
  ];
  if (!targets.length) return;

  const header = document.querySelector("[data-header]");
  const headerHeight = () => header?.getBoundingClientRect().height || 0;
  const revealLine = (ratio) => {
    const top = headerHeight();
    return `${Math.round(top + (window.innerHeight - top) * ratio)}px`;
  };

  targets.forEach((target) => {
    gsap.from(target, {
      y: 28,
      opacity: 0,
      duration: 0.3,
      ease: "power2.out",
      scrollTrigger: {
        trigger: target,
        start: () => `top ${revealLine(0.72)}`,
        end: () => `top ${revealLine(0.46)}`,
        toggleActions: "play none none reverse",
        invalidateOnRefresh: true
      }
    });
  });
};
