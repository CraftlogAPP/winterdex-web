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

/* Zahl und Einheit bleiben zusammen (feste-stuecke.js): „30 Tage“, „§ 14“, „149 € im Jahr“ brechen am Handy nicht um. */
(function () {
  'use strict';
  try {
    var regeln = [["(\\d)[ \\t\\r\\n]+(?=(?:€|EUR|CHF|Fr\\.|£|kr\\.?|zł|Kč|Ft|lei|RON|лв\\.?|%|‰|°C|°|km/h|km|cm|mm|m²|m³|m|kg|mg/l|mg|g|ml|l|dB|MB|GB|kB|V|mA|MΩ|Ω|kN|kW|Std\\.|Min\\.|Sek\\.|h|min|Uhr|uur|óra|Apps|mg/kg|км|м|кг|г\\.|ч\\.|Tage?n?|Wochen?|Monate?n?|Jahre?n?|Kalenderjahre?n?|Stunden?|Minuten?|Sekunden?|days?|weeks?|months?|years?|hours?|minutes?|seconds?|jours?|semaines?|mois|ans?|heures?|secondes?|giorn[io]|settiman[ae]|mes[ei]|ann[io]|or[ae]|minut[io]|second[io]|dag(?:en)?|we(?:ek|ken)|maand(?:en)?|jaar|uren|minuten|seconden|dag(?:e|ar|er)|ug(?:er|e)|veck(?:or|a)|uk(?:er|e)|måned(?:er)?|månad(?:er)?|år|tim(?:er|mar|e)|minutter|sekunder|dni|dzień|tygodni[ea]?|miesi(?:ąc|ące|ęcy)|lata?|godzin[ya]?|minut[ay]?|sekund[ay]?|dn[íůy]|den|týdn[ůy]|měsíc[eůi]?|let|rok[yu]?|hodin[ay]?|nap(?:on|ig|os)?|hét|hónap(?:ig|os|ot)?|év(?:ig|es)?|perc(?:ig|es)?|órá(?:n|ig)|másodperc|zile|săptămâni|lun[iă]|an[i]?|minute|secunde|дни|дена|седмици|месец[аи]?|годин[аи]|час[аа]?|минути|секунди|päiv(?:ää|än)|viikko?[an]|viikkoa|kuukau(?:tta|den)|vuo(?:tta|den)|tun(?:tia|nin)|minuut(?:tia|in)|sekuntia)(?![\\p{L}\\d]))","gu","$1$N"],["(\\d\\.)[ \\t\\r\\n]+(?=(?:Jänner|Januar|januari|Februar|februari|März|marts|mars|maart|April|Mai|mei|maj|Juni|Juli|August|augusti|September|Oktober|November|Dezember|desember|december)(?![\\p{L}\\d]))","giu","$1$N"],["(\\d{1,2}\\.)[ \\t\\r\\n]+(?=\\d{1,2}\\.(?:[ \\t\\r\\n]+|\\u00a0)?\\d{4}(?!\\d))","gu","$1$N"],["(\\d\\.\\u00a0?\\d{1,2}\\.)[ \\t\\r\\n]+(?=\\d{4}(?!\\d))","gu","$1$N"],["(^|[^\\p{L}\\d])(€|£|CHF|EUR)[ \\t\\r\\n]+(?=\\d)","gu","$1$2$N"],["(^|[^\\p{L}])(€|EUR|£|CHF|zł|Kč|Ft|lei|kr\\.?|лв\\.?)([ \\t\\r\\n]+|\\u00a0)(im|pro|je|per|/)[ \\t\\r\\n]+(?=\\p{L})","gu","$1$2$N$4$N"],["(^|[^\\p{L}\\d])(DIN|§§?|Art\\.|Abs\\.|Nr\\.|Ziff\\.|Z|Satz|EN|ISO|VDE|IEC|A)[ \\t\\r\\n]+(?=\\d)","gu","$1$2$N"],["(^|[^\\p{L}\\d])DIN[ \\t\\r\\n]+(?=(?:EN|VDE|ISO|SPEC)(?![\\p{L}\\d]))","gu","$1DIN$N"]].map(function (r) { return [new RegExp(r[0], r[1]), r[2].replace(/\$N/g, '\u00a0')]; });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      if (!/\d/.test(n.data) || /^(SCRIPT|STYLE|TEXTAREA|PRE|OPTION|NOSCRIPT)$/.test(n.parentNode.tagName)) continue;
      var t = n.data; for (var i = 0; i < regeln.length; i++) t = t.replace(regeln[i][0], regeln[i][1]);
      if (t !== n.data) n.data = t;
    }
  } catch (e) { /* sehr alter Browser: normaler Umbruch */ }
})();

(function () { if (!/dxu-(rat|uebersicht|vorbild)/.test(document.documentElement.className)) return; var s = document.createElement('style'), j = document.createElement('script'); s.textContent = '.wl-luft{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;opacity:0;transition:opacity 1.4s ease;-webkit-mask:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5));mask:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5))}@media(min-width:1000px){.wl-luft{-webkit-mask:linear-gradient(90deg,#000 6%,rgba(0,0,0,.36) 26%,rgba(0,0,0,.36) 80%,#000 94%);mask:linear-gradient(90deg,#000 6%,rgba(0,0,0,.36) 26%,rgba(0,0,0,.36) 80%,#000 94%)}}'; j.src = '/assets/welt.js'; j.dataset.art = 'schnee'; j.dataset.farben = '#ffffff,#CFE6F7,#E8F4FD'; document.head.appendChild(s); document.head.appendChild(j); })();
