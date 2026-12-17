/* Nocturnos · landing v4: pestañas del producto, pasos de «Cómo funciona», filtros de áreas y franja de sectores */
(function () {
  'use strict';

  // Pestañas accesibles (patrón WAI-ARIA): clic, flechas, Inicio y Fin
  function tabs(list) {
    var btns = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(b, focus) {
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) b.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = btns[(i + 1) % btns.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = btns[(i - 1 + btns.length) % btns.length];
        if (k === 'Home') n = btns[0];
        if (k === 'End') n = btns[btns.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }
  document.querySelectorAll('.show4__tabs, .how4__steps').forEach(tabs);

  // Filtros de la galería de áreas
  var filters = document.querySelectorAll('.filter');
  var status = document.getElementById('filters-status');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.getAttribute('data-filter'), shown = 0;
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
      document.querySelectorAll('.mods4__grid .module').forEach(function (m) {
        var on = cat === 'all' || m.getAttribute('data-cat') === cat;
        m.hidden = !on; if (on) { shown++; m.classList.add('is-in'); }
      });
      if (status) status.textContent = shown + (shown === 1 ? ' área visible' : ' áreas visibles');
    });
  });

  // Franja continua de sectores: se duplica la lista (copia oculta a lectores de pantalla)
  document.querySelectorAll('.marquee__track').forEach(function (t) {
    var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('marquee__track--clone');
    t.parentNode.appendChild(c);
  });
})();
