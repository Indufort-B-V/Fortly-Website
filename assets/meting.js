/* Meten met toestemming: Google Analytics, Google Ads en de OpenAI-pixel.
   Er wordt NIETS van Google of OpenAI geladen voordat de bezoeker ja zegt.
   De keuze staat in localStorage ('fortly_toestemming') en geldt 6 maanden.
   Formulieren roepen gtag/oaiq alleen aan als die bestaan, dus zonder toestemming gebeurt er niets. */
(function () {
  var SLEUTEL = 'fortly_toestemming', GELDIG = 182 * 864e5;
  var GA = 'G-1XT407991C', ADS = 'AW-18076485002', OPENAI = '6wNcPufGENYU5KTTvp78cP';
  var geladen = false;

  function lees() {
    try {
      var k = JSON.parse(localStorage.getItem(SLEUTEL));
      return k && Date.now() - k.op < GELDIG ? k : null;
    } catch (e) { return null; }
  }
  function script(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  function start(k) {
    if (geladen || !(k.statistiek || k.advertenties)) return;
    geladen = true;
    var ad = k.advertenties ? 'granted' : 'denied';
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      // Zonder toestemming voor advertenties gaat er geen Ads-conversie weg
      if (!k.advertenties && arguments[0] === 'event' && arguments[1] === 'conversion') {
        var cb = arguments[2] && arguments[2].event_callback; if (cb) cb(); return;
      }
      window.dataLayer.push(arguments);
    };
    gtag('consent', 'default', { analytics_storage: k.statistiek ? 'granted' : 'denied', ad_storage: ad, ad_user_data: ad, ad_personalization: ad });
    gtag('js', new Date());
    if (k.statistiek) gtag('config', GA, k.advertenties ? {} : { allow_google_signals: false, allow_ad_personalization_signals: false });
    if (k.advertenties) gtag('config', ADS);
    script('https://www.googletagmanager.com/gtag/js?id=' + (k.statistiek ? GA : ADS));
    if (k.advertenties) {
      if (!window.oaiq) { var q = function () { q.q.push(arguments); }; q.q = []; window.oaiq = q; script('https://bzrcdn.openai.com/sdk/oaiq.min.js'); }
      oaiq('init', { pixelId: OPENAI });
      oaiq('measure', 'page_viewed', { type: 'contents' });
    }
  }

  function wis() {
    document.cookie.split('; ').forEach(function (c) {
      var n = c.split('=')[0];
      if (!/^(_ga|_gcl|_gid|_gac|__obref|__opp|__oaiq)/.test(n)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + d;
      });
    });
    [localStorage, sessionStorage].forEach(function (o) {
      Object.keys(o).forEach(function (n) { if (/^(_gcl|oaiq)/.test(n)) o.removeItem(n); });
    });
  }

  function bewaar(statistiek, advertenties) {
    var k = { statistiek: statistiek, advertenties: advertenties, op: Date.now() }, oud = lees();
    var ingetrokken = !(statistiek && advertenties);
    if (ingetrokken) { try { if (window.oaiq && !advertenties) oaiq('consent', false); } catch (e) {} wis(); }
    try { localStorage.setItem(SLEUTEL, JSON.stringify(k)); } catch (e) {}
    sluit();
    if (geladen && oud && (oud.statistiek !== statistiek || oud.advertenties !== advertenties)) location.reload(); // lopende scripts stoppen
    else start(k);
  }

  var melding, vorige;
  function sluit() { if (melding) { melding.remove(); melding = null; if (vorige && vorige.focus) vorige.focus(); } }
  function toon(instellingen) {
    if (melding) melding.remove();
    vorige = instellingen ? document.activeElement : null;
    var k = lees() || {};
    melding = document.createElement('section');
    melding.className = 'cookies'; melding.setAttribute('aria-label', 'Cookies'); melding.tabIndex = -1;
    melding.innerHTML =
      '<p class="cookies__kop">Mogen we cookies plaatsen?</p>' +
      '<p class="cookies__tekst">Zo zien we hoe de site gebruikt wordt en welke advertenties werken. We gebruiken Google en OpenAI. Zonder toestemming werkt de site ook gewoon. <a href="/privacy.html#cookies">Lees meer</a></p>' +
      '<div class="cookies__keuzes" hidden>' +
      '<label><input type="checkbox" checked disabled> <span><b>Noodzakelijk</b> Onthoudt je keuze</span></label>' +
      '<label><input type="checkbox" data-k="statistiek"> <span><b>Statistieken</b> Google Analytics</span></label>' +
      '<label><input type="checkbox" data-k="advertenties"> <span><b>Advertenties</b> Google Ads en OpenAI</span></label></div>' +
      '<div class="cookies__knoppen"><button type="button" data-a="nee">Weigeren</button><button type="button" data-a="ja">Accepteren</button></div>' +
      '<button type="button" class="cookies__zelf" data-a="zelf" aria-expanded="false">Zelf kiezen</button>';
    document.body.appendChild(melding);
    var keuzes = melding.querySelector('.cookies__keuzes'), zelf = melding.querySelector('[data-a=zelf]');
    var s = melding.querySelector('[data-k=statistiek]'), a = melding.querySelector('[data-k=advertenties]');
    s.checked = !!k.statistiek; a.checked = !!k.advertenties;
    function open() { keuzes.hidden = false; zelf.textContent = 'Mijn keuze opslaan'; zelf.setAttribute('aria-expanded', 'true'); }
    melding.addEventListener('click', function (e) {
      var w = e.target.getAttribute && e.target.getAttribute('data-a');
      if (w === 'ja') bewaar(true, true);
      else if (w === 'nee') bewaar(false, false);
      else if (w === 'zelf') { if (keuzes.hidden) open(); else bewaar(s.checked, a.checked); }
    });
    if (instellingen) { open(); melding.focus(); }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-cookie-instellingen]')) toon(true);
  });
  var keuze = lees();
  if (keuze) start(keuze); else toon(false);
})();
