/* Opción D · movimiento. Sin librerías. Si el usuario pide menos movimiento, este archivo no anima nada. */
(function () {
  var doc = document.documentElement;
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Cabecera: cambia al bajar */
  var cab = document.querySelector('.cabecera');
  function alBajar() { if (cab) cab.classList.toggle('baja', window.scrollY > 24); }
  alBajar();
  window.addEventListener('scroll', alBajar, { passive: true });

  /* Menú móvil: se cierra al elegir o al tocar fuera */
  var menu = document.querySelector('.menu');
  if (menu) document.addEventListener('click', function (e) {
    if (menu.open && (!menu.contains(e.target) || e.target.closest('.menu__hoja a'))) menu.open = false;
  });

  /* Servicios: la foto sigue al servicio que se señala */
  $('.servicios').forEach(function (lista) {
    var items = $('.servicio', lista);
    items.forEach(function (it) {
      var activar = function () { items.forEach(function (o) { o.classList.toggle('activo', o === it); }); };
      it.addEventListener('mouseenter', activar);
      it.addEventListener('focus', activar);
    });
  });

  /* Carril de proyectos: flechas */
  $('[data-carril]').forEach(function (zona) {
    var carril = zona.querySelector('.carril');
    var ant = zona.querySelector('[data-ant]'), sig = zona.querySelector('[data-sig]');
    if (!carril || !ant || !sig) return;
    var paso = function () { var t = carril.querySelector('.proyecto'); return t ? t.getBoundingClientRect().width + 20 : 400; };
    var estado = function () {
      ant.disabled = carril.scrollLeft < 8;
      sig.disabled = carril.scrollLeft > carril.scrollWidth - carril.clientWidth - 8;
    };
    ant.addEventListener('click', function () { carril.scrollBy({ left: -paso(), behavior: quieto ? 'auto' : 'smooth' }); });
    sig.addEventListener('click', function () { carril.scrollBy({ left: paso(), behavior: quieto ? 'auto' : 'smooth' }); });
    carril.addEventListener('scroll', estado, { passive: true });
    estado();
  });

  if (quieto || !('IntersectionObserver' in window)) { doc.classList.remove('js'); return; }

  /* Entradas y revelados al entrar en pantalla */
  var visto = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('visto');
      visto.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $('[data-ent],[data-rev]').forEach(function (el) { visto.observe(el); });
  /* Red de seguridad: si algo no llegara a observarse, se muestra igualmente */
  window.addEventListener('load', function () {
    setTimeout(function () {
      $('[data-ent]:not(.visto),[data-rev]:not(.visto)').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('visto');
      });
    }, 1200);
  });

  /* Cifras que cuentan */
  function contar(el) {
    var fin = parseFloat(el.getAttribute('data-cuenta')), t0 = null, dur = 1700;
    var final = el.textContent, agrupa = final.indexOf(".") > -1;
    var fmt = function (n) { return agrupa && n >= 1000 ? Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' }) : String(Math.round(n)); };
    function paso(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = k < 1 ? fmt(fin * e) : final;
      if (k === 1) el.style.minWidth = '';
      if (k < 1) requestAnimationFrame(paso);
    }
    el.style.display = 'inline-block';
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    el.textContent = '0';
    requestAnimationFrame(paso);
  }
  var cuenta = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cuenta.unobserve(e.target);
      contar(e.target);
    });
  }, { threshold: 0.6 });
  $('[data-cuenta]').forEach(function (el) { cuenta.observe(el); });

  /* La K grande del pie se vuelve a trazar al llegar */
  var traza = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('traza', e.isIntersecting); });
  }, { threshold: 0.35 });
  $('.pie__k').forEach(function (el) { traza.observe(el); });

  /* Parallax suave y avance del hilo del proceso: un solo bucle, solo cuando hay scroll */
  var par = $('[data-par],[data-flota]'), hilo = document.querySelector('.proceso'), pasos = $('.paso');
  var pendiente = false;
  function pintar() {
    pendiente = false;
    var vh = window.innerHeight;
    par.forEach(function (el) {
      var caja = el.hasAttribute('data-par') ? el.parentNode : el;
      var r = caja.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(4));
    });
    if (hilo) {
      var h = hilo.getBoundingClientRect();
      var av = Math.max(0, Math.min(1, (vh * 0.62 - h.top) / h.height));
      hilo.style.setProperty('--avance', av.toFixed(4));
      pasos.forEach(function (p) { p.classList.toggle('hecho', p.getBoundingClientRect().top < vh * 0.62); });
    }
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  pintar();
})();
