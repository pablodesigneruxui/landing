/* Nocturnos · versión 3: comportamiento adaptable (se carga después de main.js) */
(function () {
  var body = document.body;
  var nav = document.querySelector('.nav');

  // Menú móvil: bloquea el scroll de la página mientras está abierto y lo cierra si se pasa a escritorio
  if (nav) {
    new MutationObserver(function () { body.classList.toggle('menu-open', nav.classList.contains('is-open')); })
      .observe(nav, { attributes: true, attributeFilter: ['class'] });
    var wide = window.matchMedia('(min-width: 1081px)');
    var closeIfWide = function () { if (wide.matches && nav.classList.contains('is-open')) { var t = nav.querySelector('.nav__toggle'); if (t) t.click(); } };
    if (wide.addEventListener) wide.addEventListener('change', closeIfWide);
  }

  // Barra de acción fija en móvil: visible tras la cabecera, oculta junto al formulario y con el menú abierto
  var bar = document.getElementById('mbar');
  var hero = document.querySelector('.hero');
  var contact = document.getElementById('contacto');
  if (bar && hero && contact && 'IntersectionObserver' in window) {
    var pastHero = false, nearForm = false;
    var links = bar.querySelectorAll('a');
    var update = function () {
      var on = pastHero && !nearForm && !body.classList.contains('menu-open') && !body.classList.contains('modal-open');
      bar.classList.toggle('is-on', on);
      bar.setAttribute('aria-hidden', on ? 'false' : 'true');
      links.forEach(function (a) { a.tabIndex = on ? 0 : -1; });
    };
    new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting; update(); }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);
    new IntersectionObserver(function (e) { nearForm = e[0].isIntersecting; update(); }).observe(contact);
    new MutationObserver(update).observe(body, { attributes: true, attributeFilter: ['class'] });
  }

  // Carriles deslizables: puntos de posición accesibles y desplazamiento con teclado
  var small = window.matchMedia('(max-width: 760px)');
  document.querySelectorAll('[data-rail]').forEach(function (rail) {
    var items = Array.prototype.slice.call(rail.children);
    var dots = document.createElement('div');
    dots.className = 'rail-dots';
    dots.setAttribute('role', 'group');
    dots.setAttribute('aria-label', (rail.getAttribute('aria-label') || 'Tarjetas') + ': ir a la tarjeta');
    items.forEach(function (item, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Tarjeta ' + (i + 1) + ' de ' + items.length);
      b.addEventListener('click', function () { rail.scrollTo({ left: item.offsetLeft - rail.offsetLeft - 20, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
      dots.appendChild(b);
    });
    rail.after(dots);
    var mark = function () {
      var x = rail.scrollLeft, best = 0, bestD = Infinity;
      items.forEach(function (it, i) { var d = Math.abs(it.offsetLeft - rail.offsetLeft - 20 - x); if (d < bestD) { bestD = d; best = i; } });
      Array.prototype.forEach.call(dots.children, function (b, i) { b.setAttribute('aria-current', i === best ? 'true' : 'false'); });
    };
    var t; rail.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(mark, 60); }, { passive: true });
    var setMode = function () { if (small.matches) { rail.tabIndex = 0; rail.setAttribute('role', 'region'); } else { rail.removeAttribute('tabindex'); rail.removeAttribute('role'); } mark(); };
    if (small.addEventListener) small.addEventListener('change', setMode);
    setMode();
  });
})();

/* Prototipo: las píldoras del hero llevan a su área y la resaltan */
(function () {
  var mods = document.querySelectorAll('.modules .module');
  document.querySelectorAll('.hero-mods a[data-mod]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var m = mods[+a.dataset.mod]; if (!m) return;
      e.preventDefault();
      m.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center', inline: 'center' });
      m.classList.add('is-flash'); setTimeout(function () { m.classList.remove('is-flash'); }, 1800);
    });
  });
})();
