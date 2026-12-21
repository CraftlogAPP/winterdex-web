/* Unterseiten: Lesefortschritt und Inhaltsleiste (unterseiten.js). Ohne dieses Skript fehlt nur die Leiste. Speichert nichts. */
(function () {
  'use strict';
  var me = document.currentScript, w = document.documentElement;
  var lesen = document.querySelector('.dxu-lesen'), wartet = false;
  var hs = [].slice.call(document.querySelectorAll('article h2, main h2, .wrap h2, .dxu-text h2')).filter(function (h) { return !h.closest('.cta, footer, form, details, [hidden], .report, .blattvorschau') && h.offsetParent; });
  var leiste, links = [], breit = window.matchMedia('(min-width: 1300px)');
  if (hs.length > 3 && !w.classList.contains('dxu-uebersicht') && !w.classList.contains('app-ios')) {
    leiste = document.createElement('nav'); leiste.className = 'dxu-inhalt'; leiste.setAttribute('aria-label', me.dataset.inhalt);
    var t = document.createElement('b'); t.textContent = me.dataset.inhalt; leiste.appendChild(t);
    hs.forEach(function (h, i) {
      if (!h.id) h.id = 'abschnitt-' + (i + 1);
      var a = document.createElement('a'); a.href = '#' + h.id; var k = h.cloneNode(true), raus = [].filter.call(h.children, function (c) { return c.tagName !== 'BR' && getComputedStyle(c).display !== 'inline' && c.textContent.trim() !== h.textContent.trim(); }); [].slice.call(k.children).forEach(function (c, n) { if (c.tagName === 'BR') c.replaceWith(' '); else if (raus.indexOf(h.children[n]) >= 0) c.remove(); }); a.textContent = k.textContent.replace(/\s+/g, ' ').trim(); leiste.appendChild(a); links.push(a);
    });
    document.body.appendChild(leiste); w.classList.add('dxu-mitleiste');
  }
  function lauf() {
    wartet = false;
    var weg = w.scrollHeight - innerHeight, y = window.scrollY;
    if (lesen) lesen.style.setProperty('--gelesen', weg > 0 ? Math.min(1, y / weg).toFixed(4) : 0);
    if (!leiste || !breit.matches) return;
    var hier = 0; hs.forEach(function (h, i) { if (h.getBoundingClientRect().top < 160) hier = i; });
    links.forEach(function (a, i) { a.classList.toggle('hier', i === hier); });
    var fuss = document.querySelector('footer'), unten = leiste.offsetTop + leiste.offsetHeight;
    leiste.classList.toggle('da', !fuss || fuss.getBoundingClientRect().top > unten + 20);
  }
  function an() { if (!wartet) { wartet = true; requestAnimationFrame(lauf); } }
  addEventListener('scroll', an, { passive: true }); addEventListener('resize', an); lauf();
})();
