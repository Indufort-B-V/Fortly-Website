/* Fortly design system — shared behaviour.
   Load right before </body> on every page.
   Every lookup is guarded, so a page without a mobile menu or #year still works. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var btn = document.getElementById('menuBtn');
  var menu = document.getElementById('mobileMenu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var closed = menu.classList.toggle('hidden-menu');
      btn.setAttribute('aria-expanded', String(!closed));
    });
    function sluit() { menu.classList.add('hidden-menu'); btn.setAttribute('aria-expanded', 'false'); }
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', sluit); });
    // Escape en tikken buiten het menu sluiten het ook
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.classList.contains('hidden-menu')) { sluit(); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('hidden-menu') && !menu.contains(e.target) && !btn.contains(e.target)) sluit();
    });
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Subtle fade-in on scroll (opacity only)
  // Meld aan de failsafe in de head dat wij de reveal overnemen.
  window.__fortlyFade = true;
  var fades = document.querySelectorAll('.fade');
  if (!fades.length) return;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    fades.forEach(function (el) { io.observe(el); });
  } else {
    fades.forEach(function (el) { el.classList.add('in'); });
  }
})();

/* Mobiele knoppenbalk onderin beeld + meten van CTA-klikken.
   De balk staat alleen op pagina's zonder eigen formulier als hoofddoel, verschijnt na de
   hero en verdwijnt zodra pakketten, een formulier, de contactsectie of de footer in beeld zijn. */
(function () {
  var path = location.pathname.replace(/\/index\.html$/, '/');

  // Klikken op aanmeld- en kennismakingsknoppen meten (plek = id van de sectie)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="aanmelden"],a[href*="kennismaking"],a[href^="tel:"]');
    if (!a || typeof gtag !== 'function') return;
    var sec = a.closest('[id]');
    var doel = a.getAttribute('href').indexOf('tel:') === 0 ? 'bellen' : (a.href.indexOf('kennismaking') > -1 ? 'kennismaking' : 'aanmelden');
    gtag('event', 'cta_click', { doel: doel, plek: a.dataset.plek || (sec ? sec.id : 'onbekend'), pagina: path });
  });

  var uitgesloten = ['/aanmelden.html', '/kennismaking.html', '/bedankt.html', '/aangemeld.html', '/financiering-aanvragen.html',
                     '/boekhoudkantoor-verkopen.html', '/jaarcijfers-hypotheek-zzp.html'];
  if (uitgesloten.indexOf(path) > -1 || !('IntersectionObserver' in window)) return;

  var prijzen = path === '/' ? '#pakketten' : '/#pakketten';
  var bar = document.createElement('div');
  bar.className = 'sticky-cta';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Snel contact');
  bar.innerHTML = '<a class="sticky-cta__secondary" data-plek="sticky" href="' + prijzen + '">Bekijk prijzen</a>' +
                  '<a class="sticky-cta__primary" data-plek="sticky" href="/kennismaking.html">Gratis kennismaking</a>';
  document.body.appendChild(bar);

  var doelen = Array.prototype.slice.call(document.querySelectorAll('#pakketten, #contact, form, footer'));
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { en.target.__inView = en.isIntersecting; });
    update();
  }, { threshold: 0 });
  doelen.forEach(function (el) { io.observe(el); });

  function update() {
    var inBeeld = doelen.some(function (el) { return el.__inView; });
    var tonen = window.scrollY > 520 && !inBeeld;
    bar.classList.toggle('is-visible', tonen);
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
