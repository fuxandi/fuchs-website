(function () {
  var body = document.body;
  // Sprache: gespeicherte Wahl, sonst Browsersprache
  function setLang(l) {
    body.setAttribute('data-lang', l);
    document.documentElement.lang = l;
    try { localStorage.setItem('lang', l); } catch (e) {}
  }
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var param = new URLSearchParams(location.search).get('lang');
  setLang(param === 'en' || param === 'de' ? param : (saved || ((navigator.language || 'de').slice(0, 2) === 'de' ? 'de' : 'en')));
  document.querySelectorAll('[data-lang-set]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang-set')); });
  });

  // Mobile-Menü
  var t = document.querySelector('.nav-toggle'), m = document.getElementById('mobile-menu');
  if (t && m) t.addEventListener('click', function () {
    var open = t.getAttribute('aria-expanded') === 'true';
    t.setAttribute('aria-expanded', String(!open));
    m.hidden = open;
  });
  if (m) m.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { m.hidden = true; t.setAttribute('aria-expanded', 'false'); });
  });

  // Calendly erst nach Klick laden (Datenschutz)
  var loadBtn = document.getElementById('booking-load');
  if (loadBtn) loadBtn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://calendly.com/prof_fuchs/sprechstunde?embed_type=Inline&embed_domain=' + encodeURIComponent(location.hostname || 'professor.futureofmarketing.de');
    f.title = 'Terminbuchung Calendly';
    f.loading = 'lazy';
    var e = document.getElementById('booking-embed');
    e.appendChild(f); e.hidden = false;
    document.getElementById('booking-consent').hidden = true;
    document.getElementById('booking-card').classList.add('is-embedded');
  });

  // Semester-Tabs
  document.querySelectorAll('.term-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var term = tab.getAttribute('data-term');
      document.querySelectorAll('.term-tab').forEach(function (x) {
        var on = x === tab; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', String(on));
      });
      document.querySelectorAll('[data-term-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-term-panel') !== term; });
    });
  });
})();

// Lehre: Karte anklicken öffnet Beschreibung
(function () {
  var dlg = document.getElementById('course-dialog');
  if (!dlg) return;
  var cover = dlg.querySelector('.course-dialog__cover'), body = dlg.querySelector('.course-dialog__body');
  function open(card) {
    cover.innerHTML = card.querySelector('.ccard__cover').innerHTML;
    body.innerHTML = card.querySelector('.ccard__detail').innerHTML;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    history.replaceState(null, '', '#' + card.id);
  }
  document.querySelectorAll('.ccard').forEach(function (c) { c.addEventListener('click', function () { open(c); }); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c); } }); });
  dlg.querySelector('.course-dialog__close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { history.replaceState(null, '', location.pathname); });
  var h = location.hash.slice(1), c = h && document.getElementById(h);
  if (c && c.classList.contains('ccard')) open(c);
})();

// eLearning-Zugang: Formular öffnet fertige E-Mail
document.addEventListener('submit', function (e) {
  var f = e.target;
  if (!f.classList || !f.classList.contains('access-form')) return;
  e.preventDefault();
  var v = function (n) { return (f.elements[n].value || '').trim(); };
  var hint = f.querySelector('.form-hint');
  if (!v('kurs') || !v('name') || !v('matrikel')) { if (hint) hint.hidden = false; return; }
  if (hint) hint.hidden = true;
  var body = 'Hallo Herr Fuchs,\n\nbitte schalten Sie mich für den eLearning-Kurs frei.\n\nKurs: ' + v('kurs') + '\nName: ' + v('name') + '\nMatrikelnummer: ' + v('matrikel') + (v('mail') ? '\nTHWS-E-Mail: ' + v('mail') : '') + '\n\nVielen Dank!';
  location.href = 'mailto:andreas.fuchs@thws.de?subject=' + encodeURIComponent('Zugang eLearning: ' + v('kurs')) + '&body=' + encodeURIComponent(body);
});

// Tabs (z. B. Abschlussarbeiten: Anmeldung / Betreuung), per #hash ansteuerbar
(function () {
  var tabs = document.querySelectorAll('[data-tab]');
  if (!tabs.length) return;
  function show(name, scroll) {
    var ok = false;
    document.querySelectorAll('[data-panel]').forEach(function (p) { var on = p.getAttribute('data-panel') === name; p.hidden = !on; ok = ok || on; });
    if (!ok) return;
    tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === name; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); });
    if (scroll) { var h = document.querySelector('.tabs'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    loadCal();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-tab], [data-tab-link]');
    if (!a) return;
    e.preventDefault();
    var name = a.getAttribute('data-tab') || a.getAttribute('data-tab-link');
    history.replaceState(null, '', '#' + name);
    show(name, !!a.getAttribute('data-tab-link'));
  });
  show(location.hash.slice(1) || tabs[0].getAttribute('data-tab'), false);
})();

// Calendly direkt einbetten, sobald der jeweilige Tab sichtbar ist
function loadCal() {
  document.querySelectorAll('.cal-embed[data-cal]').forEach(function (box) {
    if (box.dataset.loaded || box.closest('[hidden]')) return;
    box.dataset.loaded = '1';
    // In der Claude-Vorschau sind fremde Frames gesperrt: dort nur den Button zeigen
    if (/claude|frame\.localhost/.test(location.hostname)) { box.classList.add('cal-embed--preview'); return; }
    var f = document.createElement('iframe');
    f.src = box.getAttribute('data-cal') + '?embed_type=Inline&hide_gdpr_banner=1&primary_color=1d4e9c&background_color=f6f7f9&embed_domain=' + encodeURIComponent(location.hostname || 'professor.futureofmarketing.de');
    f.title = 'Terminbuchung (Calendly)';
    box.appendChild(f);
  });
}
loadCal();

// Newsletter: Premium-Zugang anfragen, Formular öffnet fertige E-Mail
document.addEventListener('submit', function (e) {
  var f = e.target;
  if (!f.classList || !f.classList.contains('nl-form')) return;
  e.preventDefault();
  var name = (f.elements.name.value || '').trim(), mail = (f.elements.mail.value || '').trim();
  var hint = f.querySelector('.form-hint');
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { if (hint) hint.hidden = false; return; }
  if (hint) hint.hidden = true;
  var body = 'Hallo Herr Fuchs,\n\nich studiere bei Ihnen und möchte gern die Premium-Inhalte von Future of Marketing lesen.\n\nName: ' + name + '\nE-Mail für den Newsletter: ' + mail + '\n\nVielen Dank!';
  location.href = 'mailto:andreas.fuchs@thws.de?subject=' + encodeURIComponent('Premium-Zugang Newsletter: ' + name) + '&body=' + encodeURIComponent(body);
});
