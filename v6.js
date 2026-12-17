/* V6 · Prototipo navegable: panel por áreas (datos de ejemplo) y formulario de inversores sin envío real. */
(function () {
  'use strict';

  var app = document.querySelector('[data-app6]');
  if (app) {
    var main = app.querySelector('.app__main');
    var navs = app.querySelectorAll('[data-view]');
    var panelHTML = main.innerHTML;

    function ic(name) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
    function kpis(list) {
      return '<div class="kpis">' + list.map(function (k) {
        return '<div class="kpi"><span>' + k[0] + '</span><strong>' + k[1] + '</strong><em>' + k[2] + '</em></div>';
      }).join('') + '</div>';
    }
    function rows(title, chip, list) {
      return '<div class="pane"><div class="pane__head">' + title + (chip ? ' <span class="chip">' + chip + '</span>' : '') + '</div><div class="rows tbl">' +
        list.map(function (r) {
          return '<div class="row"><span class="dot">' + ic(r[0]) + '</span><div class="grow"><b>' + r[1] + '</b><small>' + r[2] + '</small></div>' +
            (r[3] ? '<span class="val">' + r[3] + '</span>' : '') + '</div>';
        }).join('') + '</div></div>';
    }
    function bars(title, chip, values, labels) {
      var max = Math.max.apply(null, values);
      return '<div class="pane"><div class="pane__head">' + title + ' <span class="chip">' + chip + '</span></div><div class="bars">' +
        values.map(function (v) { return '<i style="height:' + Math.round(v / max * 100) + '%"></i>'; }).join('') +
        '</div><div class="axis">' + labels.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div></div>';
    }
    function view(title, sub, chip, k, left, right) {
      return '<div class="app__top"><div><h4>' + title + '</h4><p>' + sub + ' · Local de ejemplo</p></div><span class="chip chip--purple">' + chip + '</span></div>' +
        kpis(k) + '<div class="panes">' + left + right + '</div>';
    }

    // Todo son datos de ejemplo para el prototipo: no son clientes ni cifras reales.
    var views = {
      admin: view('Administración', 'Negocios, locales y permisos', '3 locales',
        [['Establecimientos', '3', 'Activos'], ['Usuarios', '24', 'Con acceso'], ['Roles', '5', 'Configurados'], ['Invitaciones', '2', 'Pendientes']],
        rows('Locales', 'Grupo de ejemplo', [['buildings', 'Local Centro', 'Bar de copas · 10 personas', 'Activo'], ['music-notes', 'Sala Norte', 'Discoteca · 9 personas', 'Activo'], ['fork-knife', 'Terraza Sur', 'Restaurante · 5 personas', 'Activo']]),
        rows('Roles', '', [['lock-key', 'Gerencia', 'Acceso completo', '2'], ['users-three', 'Encargados', 'Su local', '4'], ['martini', 'Sala y barra', 'Su turno', '18']])),
      equipo: view('Equipo y turnos', 'Personal, horarios y fichajes', 'Semana 51',
        [['Personal en turno', '14 / 16', '2 por fichar'], ['Horas esta semana', '412 h', 'Planificadas'], ['Turnos publicados', '38', 'Para el equipo'], ['Pagos al personal', '1', 'Por confirmar']],
        rows('Turno de esta noche', '22:00 – 06:00', [['martini', 'Ana · Barra', '22:00 – 04:00', 'Fichado'], ['users-three', 'Marcos · Sala', '23:00 – 06:00', 'Fichado'], ['clock', 'Lucía · Puerta', '23:30 – 06:00', 'Pendiente']]),
        rows('Avisos', '', [['fingerprint', 'Fichaje pendiente', '2 personas del turno'], ['arrows-clockwise', 'Cambio de turno', 'Sábado, sala'], ['coins', 'Reparto de propinas', 'Al cerrar caja']])),
      inventario: view('Inventario y compras', 'Stock, productos y proveedores', '4 alertas',
        [['Productos', '186', 'En catálogo'], ['Stock bajo', '4', 'Revisar'], ['Pedidos abiertos', '2', 'En camino'], ['Proveedores', '9', 'Activos']],
        rows('Stock bajo', 'Hoy', [['package', 'Ginebra', 'Quedan 3 botellas', 'Pedir'], ['package', 'Tónica', 'Quedan 2 cajas', 'Pedir'], ['package', 'Hielo', 'Quedan 4 sacos', 'Pedir']]),
        rows('Pedidos', '', [['truck', 'Distribuidora de ejemplo', 'Llega mañana', '640 €'], ['truck', 'Bebidas de ejemplo', 'Llega el jueves', '1.120 €']])),
      operaciones: view('Operaciones y ventas', 'Ventas, propinas y cierres', '● Turno en curso',
        [['Ventas de la noche', '8.420 €', 'Cierre pendiente'], ['Tickets', '312', 'Desde las 22:00'], ['Propinas', '612 €', 'Por repartir'], ['Ticket medio', '27 €', 'Esta noche']],
        bars('Ventas por hora', 'Hoy', [3, 5, 8, 12, 15, 13, 9, 5], ['22h', '23h', '0h', '1h', '2h', '3h', '4h', '5h']),
        rows('Cierres de caja', '', [['cash-register', 'Caja barra', 'Abierta', '5.180 €'], ['cash-register', 'Caja sala', 'Abierta', '3.240 €'], ['receipt', 'Último cierre', 'Ayer, 06:10', 'Cuadrado']])),
      finanzas: view('Finanzas', 'Gastos, pagos y saldos', 'Diciembre',
        [['Gastos del mes', '12.380 €', 'Registrados'], ['Pagos pendientes', '3', 'Proveedores'], ['Saldo pendiente', '2.140 €', 'Por pagar'], ['Facturas', '27', 'Este mes']],
        rows('Pagos pendientes', '3', [['wallet', 'Distribuidora de ejemplo', 'Vence el 20', '640 €'], ['wallet', 'Bebidas de ejemplo', 'Vence el 22', '1.120 €'], ['wallet', 'Mantenimiento', 'Vence el 28', '380 €']]),
        rows('Gastos por tipo', '', [['users-three', 'Personal', 'Nóminas y extras', '58 %'], ['package', 'Compras', 'Bebida y producto', '31 %'], ['buildings', 'Local', 'Alquiler y suministros', '11 %']])),
      informes: view('Informes y alertas', 'Datos y avisos al momento', '2 nuevas',
        [['Ventas semana', '41.300 €', 'Lunes a domingo'], ['Noches abiertas', '5', 'Esta semana'], ['Coste de personal', '29 %', 'Sobre ventas'], ['Alertas', '2', 'Nuevas']],
        bars('Ventas por noche', 'Semana', [4, 6, 5, 9, 14, 16, 7], ['L', 'M', 'X', 'J', 'V', 'S', 'D']),
        rows('Alertas', '2 nuevas', [['package', 'Stock bajo', 'Revisar pedido a proveedor'], ['clock', 'Fichaje pendiente', '2 personas del turno'], ['bell', 'Cierre de caja', 'Al terminar el turno']]))
    };

    function show(key) {
      if (key !== 'panel' && !views[key]) return;
      main.innerHTML = key === 'panel' ? panelHTML : views[key];
      main.style.animation = 'none'; void main.offsetWidth; main.style.animation = '';
      navs.forEach(function (n) {
        var on = n.getAttribute('data-view') === key;
        n.classList.toggle('is-on', on);
        if (on) { n.setAttribute('aria-current', 'page'); if (n.parentNode.scrollWidth > n.parentNode.clientWidth) n.parentNode.scrollTo({ left: n.offsetLeft - 10, behavior: 'smooth' }); } else { n.removeAttribute('aria-current'); }
      });
    }
    navs.forEach(function (n) { n.addEventListener('click', function () { show(n.getAttribute('data-view')); }); });

    // Las tarjetas de «Seis áreas» abren esa área en el panel
    document.querySelectorAll('[data-open-view]').forEach(function (a) {
      a.addEventListener('click', function () { show(a.getAttribute('data-open-view')); });
    });
  }

  // Formulario de inversores: valida y confirma. Sin backend todavía: no se envía nada.
  var form = document.getElementById('inv-form');
  if (!form) return;
  var status = document.getElementById('inv-status');
  var msgs = { nombre: 'Escribe tu nombre.', organizacion: 'Indica tu fondo o empresa.', email: 'Escribe un email válido, por ejemplo nombre@empresa.com.', interes: 'Elige qué te interesa.' };

  function check(el) {
    var wrap = el.type === 'checkbox' ? el.closest('.consent') : el.closest('.field');
    if (!wrap) return true;
    var ok = el.checkValidity();
    wrap.classList.toggle('is-invalid', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    var err = wrap.querySelector('.field__err');
    if (!ok && msgs[el.name]) {
      if (!err) { err = document.createElement('span'); err.className = 'field__err'; err.id = el.id + '-err'; wrap.appendChild(err); el.setAttribute('aria-describedby', err.id); }
      err.textContent = msgs[el.name];
    } else if (err) { err.textContent = ''; }
    return ok;
  }
  Array.prototype.forEach.call(form.elements, function (el) {
    if (!el.name) return;
    el.addEventListener('blur', function () { if (el.value || el.type === 'checkbox') check(el); });
    el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    el.addEventListener('change', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    Array.prototype.forEach.call(form.elements, function (el) { if (el.name && !check(el) && !first) first = el; });
    if (first) {
      status.className = 'form__status is-err';
      status.textContent = 'Revisa los campos marcados para reservar la reunión.';
      first.focus();
      return;
    }
    var name = (form.elements.nombre.value || '').trim().split(' ')[0];
    form.reset();
    status.className = 'form__status is-ok';
    status.textContent = 'Gracias, ' + name + '. Te escribiremos para organizar la reunión. (Prototipo: estos datos no se envían.)';
  });
})();
