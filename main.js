/* Nocturnos — interacciones de la landing (sin dependencias) */
(function () {
  'use strict';

  // Navbar: estado al hacer scroll y menú móvil
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');
  var drawer = document.getElementById('nav-drawer');

  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  // Enlace activo según la sección visible
  var links = document.querySelectorAll('.nav__links a');
  var targets = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { if (t) spy.observe(t); });

    // Aparición discreta de bloques
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); reveal.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    document.querySelectorAll('.reveal').forEach(function (el) { reveal.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  // Los CTA de demo abren el formulario en una ventana emergente.
  // El formulario es el mismo nodo que el de la sección de contacto: se mueve al modal y vuelve al cerrar.
  var modal = document.getElementById('demo-modal');
  var modalBody = modal && modal.querySelector('.modal__body');
  var slot = document.getElementById('form-slot');
  var demoForm = document.getElementById('demo-form');
  var lastTrigger = null;

  function openModal(trigger) {
    if (!modal || typeof modal.showModal !== 'function') return false;
    lastTrigger = trigger;
    modalBody.appendChild(demoForm);
    document.body.classList.add('modal-open');
    modal.showModal();
    var first = document.getElementById('f-name');
    if (first) first.focus();
    return true;
  }
  if (modal) {
    modal.addEventListener('close', function () {
      slot.appendChild(demoForm);
      document.body.classList.remove('modal-open');
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    });
    modal.querySelector('.modal__close').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); }); // clic en el fondo
  }
  document.querySelectorAll('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (openModal(a)) { e.preventDefault(); setMenu(false); }
    });
  });

  // Enlaces aún sin destino real (redes y páginas legales): no saltar al inicio
  document.querySelectorAll('a[data-pending]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  // Cielo nocturno del hero (estrellas suaves sobre el fondo de Nocturnos)
  var sky = document.getElementById('night-sky');
  var skyCtx = sky && sky.getContext && sky.getContext('2d');
  if (skyCtx) {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    var stars = [], sw = 0, sh = 0, skyRaf = 0, skyOn = true;
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var sizeSky = function () {
      var box = sky.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      sw = box.width; sh = box.height;
      sky.width = Math.round(sw * dpr); sky.height = Math.round(sh * dpr);
      skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(170, Math.round(sw * sh / 12000));
      stars = [];
      for (var k = 0; k < n; k++) stars.push({ x: Math.random(), y: Math.random() * .8, r: rnd(.35, 1.2), a: rnd(.15, .65), p: rnd(0, 6.28), s: rnd(.3, .7), blue: Math.random() < .15 });
      drawSky(0);
    };
    var drawSky = function (t) {
      skyCtx.clearRect(0, 0, sw, sh);
      var time = t / 1000;
      for (var k = 0; k < stars.length; k++) {
        var st = stars[k], a = st.a * (still.matches ? .8 : .72 + .28 * Math.sin(time * st.s + st.p));
        skyCtx.beginPath(); skyCtx.arc(st.x * sw, st.y * sh, st.r, 0, 6.2832);
        skyCtx.fillStyle = st.blue ? 'rgba(117,181,255,' + a + ')' : 'rgba(235,242,255,' + a + ')';
        skyCtx.fill();
      }
    };
    var loopSky = function (t) { drawSky(t); if (skyOn && !still.matches) skyRaf = requestAnimationFrame(loopSky); };
    sizeSky();
    window.addEventListener('resize', sizeSky);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        skyOn = en[0].isIntersecting;
        cancelAnimationFrame(skyRaf);
        if (skyOn && !still.matches) skyRaf = requestAnimationFrame(loopSky);
      }).observe(sky);
    }
  }

  // Fotos (versión 2): si existe fotos/<nombre>, sustituye el marcador "Foto pendiente" por la imagen
  document.querySelectorAll('figure[data-photo]').forEach(function (fig) {
    var img = new Image();
    var desc = fig.querySelector('.photo__ph span');
    img.alt = fig.getAttribute('data-alt') || (desc ? desc.textContent : '');
    img.decoding = 'async';
    img.onload = function () { fig.classList.add('has-photo'); fig.insertBefore(img, fig.firstChild); };
    img.src = 'fotos/' + fig.getAttribute('data-photo');
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Formulario de demo: validación al salir del campo y al enviar
  var form = document.getElementById('demo-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE = /^[+()\d\s.-]{7,20}$/;

  var rules = {
    nombre: function (v) { return v.trim().length >= 2 ? '' : 'Escribe tu nombre.'; },
    negocio: function (v) { return v.trim().length >= 2 ? '' : 'Escribe el nombre de tu negocio.'; },
    email: function (v) {
      if (!v.trim()) return 'Escribe tu email para que podamos contactarte.';
      return EMAIL.test(v.trim()) ? '' : 'Revisa el email: parece incompleto (ejemplo: nombre@negocio.com).';
    },
    telefono: function (v) { return !v.trim() || PHONE.test(v.trim()) ? '' : 'Revisa el teléfono: usa solo números, espacios o +.'; },
    tipo: function (v) { return v ? '' : 'Elige el tipo de negocio.'; },
    consentimiento: function (_, el) { return el.checked ? '' : 'Necesitamos tu permiso para contactarte.'; }
  };

  function check(el) {
    var rule = rules[el.name];
    if (!rule) return true;
    var msg = rule(el.value, el);
    var box = document.getElementById(el.getAttribute('aria-describedby'));
    var field = el.closest('.field');
    if (box) box.textContent = msg;
    if (field) field.classList.toggle('has-error', !!msg);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  Array.prototype.forEach.call(form.elements, function (el) {
    if (!rules[el.name]) return;
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox' || el.getAttribute('aria-invalid')) check(el); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    el.addEventListener('change', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'form__status';
    status.textContent = '';
    var firstBad = null;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (rules[el.name] && !check(el) && !firstBad) firstBad = el;
    });
    if (firstBad) { firstBad.focus(); return; }

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    var btn = form.querySelector('button[type="submit"]');
    var endpoint = form.getAttribute('data-endpoint');

    function done() {
      form.reset();
      status.className = 'form__status is-ok';
      status.textContent = '¡Gracias, ' + data.nombre.trim().split(' ')[0] + '! Hemos recibido tu solicitud. Te contactaremos para organizar la demo.';
      status.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    if (!endpoint) { done(); return; } // Sin backend configurado: solo confirmación visual.

    btn.disabled = true;
    fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () {
        status.className = 'form__status is-err';
        status.textContent = 'No hemos podido enviar tu solicitud. Tus datos siguen en el formulario: inténtalo de nuevo en unos minutos.';
      })
      .then(function () { btn.disabled = false; });
  });
})();
