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
    var a = e.target.closest && e.target.closest('a[href*="aanmelden"],a[href*="kennismaking"],a[href^="tel:"],a[href*="wa.me/"]');
    if (!a || typeof gtag !== 'function') return;
    var sec = a.closest('[id]');
    var doel = a.getAttribute('href').indexOf('tel:') === 0 ? 'bellen' : a.href.indexOf('wa.me/') > -1 ? 'whatsapp' : (a.href.indexOf('kennismaking') > -1 ? 'kennismaking' : 'aanmelden');
    gtag('event', 'cta_click', { doel: doel, plek: a.dataset.plek || (sec ? sec.id : 'onbekend'), pagina: path });
    // Zelfde namen als op de landingspagina's (assets/landing.js), zodat Analytics ze samen telt
    if (doel === 'bellen' || doel === 'whatsapp') gtag('event', doel === 'bellen' ? 'phone_click' : 'whatsapp_click', { plek: a.dataset.plek || (sec ? sec.id : 'onbekend') });
  });

  // WhatsApp-knop: los rechtsonder vanaf tablet, op mobiel als icoon in de knoppenbalk
  var waUrl = 'https://wa.me/31202611285?text=Hoi%20Fortly%2C%20ik%20heb%20een%20vraag.';
  var waIcoon = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
  var wa = document.createElement('a');
  wa.className = 'wa-float'; wa.href = waUrl; wa.target = '_blank'; wa.rel = 'noopener';
  wa.dataset.plek = 'zwevend'; wa.setAttribute('aria-label', 'Stuur Fortly een WhatsApp-bericht');
  wa.innerHTML = waIcoon;
  document.body.appendChild(wa);

  var uitgesloten = ['/aanmelden.html', '/privacy.html', '/kennismaking.html', '/bedankt.html', '/aangemeld.html', '/financiering-aanvragen.html',
                     '/boekhoudkantoor-verkopen.html', '/jaarcijfers-hypotheek-zzp.html'];
  if (uitgesloten.indexOf(path) > -1 || !('IntersectionObserver' in window)) return;

  var prijzen = path === '/' ? '#pakketten' : '/#pakketten';
  var bar = document.createElement('div');
  bar.className = 'sticky-cta';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Snel contact');
  bar.innerHTML = '<a class="sticky-cta__secondary" data-plek="sticky" href="' + prijzen + '">Prijzen</a>' +
                  '<a class="sticky-cta__primary" data-plek="sticky" href="/kennismaking.html">Gratis kennismaking</a>' +
                  '<a class="sticky-cta__wa" data-plek="sticky" target="_blank" rel="noopener" aria-label="Stuur Fortly een WhatsApp-bericht" href="' + waUrl + '">' + waIcoon + '</a>';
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
