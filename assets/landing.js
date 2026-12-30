/* Landingspagina's voor advertenties: formulier, herkomst en meten.
   Zelfde Formspree-formulier en afhandeling als /kennismaking.html, met drie velden.
   gtag en oaiq bestaan alleen na toestemming (assets/meting.js); zonder toestemming wordt er niets gemeten. */
(function () {
  var ADS = 'AW-18076485002';
  // Conversielabels uit Google Ads. Leeg = alleen meten in Analytics. Vul in zodra de conversies bestaan.
  var LABELS = { formulier: 'hUd8CJefsJkcEIqLxatD', bellen: '', whatsapp: '' };
  var pagina = document.body.dataset.landingspagina;

  function meet(event, velden, label) {
    if (typeof gtag !== 'function') return;
    velden.landingspagina = pagina;
    gtag('event', event, velden);
    if (label) gtag('event', 'conversion', { send_to: ADS + '/' + label });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    if (a.protocol === 'tel:') meet('phone_click', { plek: a.dataset.plek }, LABELS.bellen);
    else if (a.hostname === 'wa.me') meet('whatsapp_click', { plek: a.dataset.plek }, LABELS.whatsapp);
    else if (a.getAttribute('href') === '#formulier') {
      e.preventDefault();
      document.getElementById('formulier').scrollIntoView();
      var veld = document.getElementById('naam');
      if (veld.offsetParent) veld.focus({ preventScroll: true });
    }
  });

  var form = document.getElementById('landing-form');
  var params = new URLSearchParams(location.search);
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid'].forEach(function (k) {
    form.elements[k].value = params.get(k) || '';
  });
  form.elements.bron.value = params.get('utm_source') || document.referrer || 'direct';

  var btn = form.querySelector('button[type="submit"]'), btnTekst = btn.textContent;
  var fout = document.getElementById('formError');
  function toonFout(tekst) { fout.textContent = tekst; fout.classList.remove('hidden'); }
  function mislukt() {
    btn.textContent = btnTekst; btn.disabled = false;
    toonFout('Er is iets misgegaan. Probeer het opnieuw of bel ons op 020 261 1285.');
  }
  function eersteFout() {
    var eerste = null;
    ['naam', 'telefoon', 'email'].forEach(function (id) {
      var el = form.elements[id], v = el.value.trim();
      var slecht = !v || (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) ||
        (id === 'telefoon' && v.replace(/[^0-9]/g, '').length < 9);
      el.classList.toggle('border-red-400', slecht);
      el.setAttribute('aria-invalid', String(slecht));
      if (slecht && !eerste) eerste = el;
    });
    return eerste;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    fout.classList.add('hidden');
    var eerste = eersteFout();
    if (eerste) { toonFout('Vul je naam, een geldig telefoonnummer en e-mailadres in.'); eerste.focus(); return; }
    btn.textContent = 'Bezig\u2026'; btn.disabled = true;
    try {
      var res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) return mislukt();
    } catch (e2) { return mislukt(); }
    form.classList.add('hidden');
    var ok = document.getElementById('succes'); ok.classList.remove('hidden'); ok.focus();
    if (typeof oaiq === 'function') oaiq('measure', 'appointment_scheduled', { type: 'customer_action' });
    meet('generate_lead', { form: 'landing-' + pagina }, LABELS.formulier);
  });
})();
