/**
 * MESORA — Script principal
 * Controla configuración comercial centralizada, navegación, secuencia animada del hero,
 * flujo interactivo de estaciones, parallax 3D con GSAP/ScrollTrigger e inicialización de la demo.
 */
(function () {
  'use strict';

  /**
   * CONFIGURACIÓN CENTRALIZADA DE CONTACTO Y DOMINIO
   * Deja commercialUrl vacío ("") mientras no exista un canal comercial activo;
   * el CTA "Solicitar una demostración" permanecerá oculto automáticamente.
   * Ejemplo al activar: commercialUrl: "https://wa.me/51999999999?text=Hola%2C%20quiero%20una%20demo%20de%20MESORA"
   */
  var MESORA_CONFIG = {
    commercialUrl: '',
    commercialLabel: 'Solicitar una demostración',
    siteDomain: 'https://mesora.example/'
  };

  window.MESORA_CONFIG = MESORA_CONFIG;

  var prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     1. Canal comercial centralizado
     -------------------------------------------------------------------------- */
  function setupCommercialCta() {
    var url = (MESORA_CONFIG.commercialUrl || '').trim();
    var slots = document.querySelectorAll('[data-commercial-slot]');
    slots.forEach(function (slot) {
      if (!url) {
        slot.setAttribute('hidden', '');
        slot.innerHTML = '';
        return;
      }
      var link = document.createElement('a');
      link.className = slot.getAttribute('data-commercial-slot') || 'btn btn-outline-light';
      link.setAttribute('href', url);
      link.setAttribute('data-commercial-cta', '');
      link.textContent = MESORA_CONFIG.commercialLabel || 'Solicitar una demostración';
      if (/^https?:\/\//i.test(url)) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
      slot.replaceWith(link);
    });
  }

  /* --------------------------------------------------------------------------
     2. Menú móvil accesible
     -------------------------------------------------------------------------- */
  function setupMobileNav() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
      if (open) {
        drawer.removeAttribute('hidden');
      } else {
        drawer.setAttribute('hidden', '');
      }
    }

    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach(function (anchor) {
      anchor.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Secuencia animada en vivo en el Hero (reemplazo dinámico de video demo)
     -------------------------------------------------------------------------- */
  function setupHeroReel() {
    var reel = document.querySelector('[data-hero-reel]');
    if (!reel) return;

    var cards = Array.prototype.slice.call(reel.querySelectorAll('[data-reel-step]'));
    var progressBar = reel.querySelector('[data-reel-progress]');
    var toggleBtn = reel.querySelector('[data-reel-toggle]');
    var badge0 = reel.querySelector('[data-reel-badge="0"]');
    var badge1 = reel.querySelector('[data-reel-badge="1"]');
    var badge2 = reel.querySelector('[data-reel-badge="2"]');
    var dishA = reel.querySelector('[data-reel-dish="a"]');
    var dishB = reel.querySelector('[data-reel-dish="b"]');
    var dishC = reel.querySelector('[data-reel-dish="c"]');

    var activeStep = 0;
    var timerId = null;
    var paused = prefersReducedMotion;

    function applyStep(stepIndex) {
      activeStep = stepIndex % cards.length;
      cards.forEach(function (card, idx) {
        card.classList.toggle('is-active', idx === activeStep);
      });

      if (progressBar) {
        var scaleX = (activeStep + 1) / cards.length;
        progressBar.style.transform = 'scaleX(' + scaleX.toFixed(3) + ')';
        progressBar.style.width = '100%';
      }

      if (badge0) badge0.textContent = activeStep === 0 ? 'Tomando pedido' : 'Comanda enviada';
      if (badge1) {
        if (activeStep === 0) badge1.textContent = 'En espera';
        else if (activeStep === 1) badge1.textContent = 'En preparación';
        else badge1.textContent = 'Todo listo';
      }
      if (badge2) badge2.textContent = activeStep === 2 ? 'Ticket emitido' : 'Cuenta abierta';

      if (dishA && dishB && dishC) {
        var done = activeStep >= 2;
        var cooking = activeStep === 1;
        dishA.textContent = done ? 'Listo' : cooking ? 'Saliendo' : 'Pendiente';
        dishA.classList.toggle('is-done', done);
        dishB.textContent = done ? 'Listo' : cooking ? 'En wok' : 'Pendiente';
        dishB.classList.toggle('is-done', done);
        dishC.textContent = 'Listo';
        dishC.classList.add('is-done');
      }
    }

    function updateToggleButton() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      toggleBtn.textContent = paused ? 'Reanudar' : 'Pausar';
      toggleBtn.setAttribute(
        'aria-label',
        paused ? 'Reanudar animación del flujo' : 'Pausar animación del flujo'
      );
    }

    function startLoop() {
      clearInterval(timerId);
      if (paused) return;
      timerId = setInterval(function () {
        applyStep(activeStep + 1);
      }, 2600);
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        paused = !paused;
        updateToggleButton();
        if (paused) {
          clearInterval(timerId);
        } else {
          applyStep(activeStep + 1);
          startLoop();
        }
      });
    }

    cards.forEach(function (card, idx) {
      card.addEventListener('click', function () {
        applyStep(idx);
        if (!paused) startLoop();
      });
    });

    applyStep(prefersReducedMotion ? 2 : 0);
    updateToggleButton();
    if (!paused) startLoop();
  }

  /* --------------------------------------------------------------------------
     4. Flujo de servicio interactivo (#flujo)
     -------------------------------------------------------------------------- */
  function setupServiceFlow() {
    var stepsWrap = document.querySelector('[data-flow-steps]');
    var monitor = document.querySelector('[data-flow-monitor]');
    if (!stepsWrap || !monitor) return;

    var items = Array.prototype.slice.call(stepsWrap.querySelectorAll('[data-flow-index]'));
    var tagEl = monitor.querySelector('[data-monitor-tag]');
    var headingEl = monitor.querySelector('[data-monitor-heading]');
    var bodyEl = monitor.querySelector('[data-monitor-body]');
    var snapshotEl = monitor.querySelector('[data-monitor-snapshot]');

    var STAGES = [
      {
        tag: 'Estación 01 · Salón',
        heading: 'Selección de mesa y apertura rápida',
        body: 'El equipo visualiza de un vistazo qué mesas están libres, cuáles esperan platos en cocina y qué cuentas están listas para cerrar.',
        rows: [
          { left: 'Mesa 1', pill: 'En borrador', tone: 'is-amber', right: 'S/ 60.00' },
          { left: 'Mesa 2', pill: 'Lista para cobrar', tone: 'is-emerald', right: 'S/ 102.00' },
          { left: 'Mesa 4', pill: 'En cocina', tone: 'is-navy', right: 'S/ 148.00' },
          { left: 'Para llevar', pill: 'Disponible', tone: '', right: 'Mostrador' }
        ]
      },
      {
        tag: 'Estación 02 · Comanda',
        heading: 'Pedido desde la carta con notas a cocina',
        body: 'Atención selecciona entradas, fondos o bebidas disponibles en soles, añade observaciones y envía la comanda al instante.',
        rows: [
          { left: '1× Ceviche clásico', pill: 'Ají aparte', tone: 'is-amber', right: 'S/ 42.00' },
          { left: '1× Lomo saltado al wok', pill: 'Término medio', tone: 'is-navy', right: 'S/ 48.00' },
          { left: '1× Jarra de chicha morada', pill: 'Sin hielo', tone: '', right: 'S/ 18.00' },
          { left: 'Comanda #105', pill: 'Lista para enviar', tone: 'is-emerald', right: 'S/ 108.00' }
        ]
      },
      {
        tag: 'Estación 03 · Cocina',
        heading: 'Control de preparación y disponibilidad',
        body: 'Cocina consulta qué falta preparar, marca los platos listos conforme salen al pase y desactiva al momento un plato agotado.',
        rows: [
          { left: 'Tequeños de queso', pill: 'Listo', tone: 'is-emerald', right: 'Comanda #104' },
          { left: '2× Arroz con pato', pill: 'En preparación', tone: 'is-amber', right: 'Sin culantro' },
          { left: 'Suspiro a la limeña', pill: 'Agotado en turno', tone: 'is-navy', right: 'Pausado' }
        ]
      },
      {
        tag: 'Estación 04 · Caja',
        heading: 'Cobro combinado y ticket interno',
        body: 'Caja registra pagos con uno o varios métodos, emite o reimprime el ticket interno por navegador o RawBT y revisa el movimiento del turno.',
        rows: [
          { left: 'Yape / Plin', pill: 'Registrado', tone: 'is-emerald', right: 'S/ 50.00' },
          { left: 'Efectivo', pill: 'Registrado', tone: 'is-emerald', right: 'S/ 52.00' },
          { left: 'Ticket interno', pill: 'T-00103', tone: 'is-amber', right: 'Reimprimible' }
        ]
      }
    ];

    function setStage(idx) {
      var data = STAGES[idx];
      if (!data) return;
      items.forEach(function (li, i) {
        var active = i === idx;
        li.classList.toggle('is-active', active);
        var btn = li.querySelector('button');
        if (btn) btn.setAttribute('aria-expanded', active ? 'true' : 'false');
      });

      if (tagEl) tagEl.textContent = data.tag;
      if (headingEl) headingEl.textContent = data.heading;
      if (bodyEl) bodyEl.textContent = data.body;
      if (snapshotEl) {
        snapshotEl.innerHTML = data.rows
          .map(function (row) {
            return (
              '<div class="snapshot-row">' +
              '<span>' +
              row.left +
              '</span>' +
              '<span class="snapshot-pill ' +
              row.tone +
              '">' +
              row.pill +
              '</span>' +
              '<span class="mono">' +
              row.right +
              '</span>' +
              '</div>'
            );
          })
          .join('');
      }
    }

    items.forEach(function (li, idx) {
      var btn = li.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', function () {
        setStage(idx);
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. Animaciones GSAP + ScrollTrigger (Parallax 3D y micro-coreografía)
     -------------------------------------------------------------------------- */
  function setupGsapAnimations() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      return;
    }

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    var mm = gsap.matchMedia();

    // Entrada sutil desde estado visible (sin ocultar el titular ni la CTA en el primer fotograma)
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      gsap.from('.hero-reel', {
        y: 14,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform'
      });
    });

    // Parallax 3D de 3 planos solo en escritorio (>= 1024px) y sin movimiento reducido:
    // Recorrido de 600 px con scrub, escala 0.7 -> 1.2, opacidad 0 -> 1 (power2.out)
    // y traslación vertical lineal separada que compensa 120 px en sentido contrario (+120 px).
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', function () {
      var planes = gsap.utils.toArray('[data-parallax-plane]');
      planes.forEach(function (plane) {
        var translateEl = plane.querySelector('[data-parallax-translate]');
        var scaleEl = plane.querySelector('[data-parallax-scale]');
        if (!translateEl || !scaleEl) return;

        gsap.fromTo(
          translateEl,
          { y: 0 },
          {
            y: 120,
            ease: 'none',
            scrollTrigger: {
              trigger: plane,
              start: 'top 90%',
              end: '+=600',
              scrub: true,
              invalidateOnRefresh: true
            }
          }
        );

        gsap.fromTo(
          scaleEl,
          { scale: 0.7, opacity: 0 },
          {
            scale: 1.2,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: plane,
              start: 'top 90%',
              end: '+=600',
              scrub: true,
              invalidateOnRefresh: true
            }
          }
        );
      });
    });

    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
    });
  }

  /* --------------------------------------------------------------------------
     Inicialización
     -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    setupCommercialCta();
    setupMobileNav();
    setupHeroReel();
    setupServiceFlow();

    var demoRoot = document.querySelector('[data-demo-root]');
    if (demoRoot && window.MesoraDemo) {
      window.mesoraDemoInstance = window.MesoraDemo.init(demoRoot);
    }

    setupGsapAnimations();
  });
})();
