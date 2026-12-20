/* Prüfseite (pruefen/index.html): Englisch unverändert, alle weiteren Sprachen vollständig.
 *
 *   node tools/pruefseite-sprachen.js [git-ref]      (Standard: 4d9cdd8 = letzter Stand mit nur Deutsch/Englisch)
 *
 * 1. Englisch: Momentaufnahme der alten Fassung (git-ref). Dieselben Prüf-Antworten laufen mit dem Skript der alten
 *    und der neuen Fassung in einer kleinen Nachbildung des Browsers (Browser englisch oder ohne eigene Sprachfassung,
 *    Land außerhalb DE/AT/CH/LI, ?l=en, sprache=en, Klick auf den Umschalter). Verglichen werden Ergebnis-HTML,
 *    Knopf, Titel, Sprache der Seite, Seitentexte, Links, Platzhalter und Umschalter (bei Browsern mit eigener
 *    Sprachfassung, im Test fr/nb, ohne den Umschalter: der bietet dort absichtlich deren Sprache an).
 *    Jede Abweichung = Fehler.
 * 2. Jede weitere Sprache aus T (ohne de/en): alle Test-Antworten über ?l=<code>, über das Feld sprache und über die
 *    Browser-Sprache. Geprüft: kein undefined/NaN, keine deutschen Reste (Wörter der deutschen Texte, außer solchen,
 *    die auch englisch sind oder in der Sprache genauso heißen: WIE_DEUTSCH), html lang,
 *    Titel/Seitentexte/Platzhalter/Knopf der Sprache, 24 h, Umschalter „Deutsch“, Gebietsschema nach Land des
 *    Betriebs (z. B. fr-CH, nl-BE, sv-FI), auf der deutschen Seite Umschalter zur Browser-Sprache samt Klick,
 *    Mehrzahl-Funktionen mit vielen Zahlen.
 * Exit-Code 0 = alles gleich bzw. vollständig, 1 = Fehler.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const REF = process.argv[2] || '4d9cdd8';
const ALT = execFileSync('git', ['show', REF + ':pruefen/index.html'], { cwd: ROOT, encoding: 'utf8' }).replace(/\r\n/g, '\n');
const NEU = fs.readFileSync(path.join(ROOT, 'pruefen/index.html'), 'utf8').replace(/\r\n/g, '\n');

let fehler = 0;
const fehlerListe = [];
function melde(text) { fehler++; if (fehlerListe.length < 40) fehlerListe.push(text); }
function gleich(name, a, b) {
  if (a === b) return;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  melde('ABWEICHUNG ' + name + ' ab Zeichen ' + i + ':\n  alt: ' + JSON.stringify(String(a).slice(Math.max(0, i - 60), i + 80)) +
    '\n  neu: ' + JSON.stringify(String(b).slice(Math.max(0, i - 60), i + 80)));
}
function pruefe(name, ok, info) { if (!ok) melde('FEHLER ' + name + (info ? ': ' + String(info).slice(0, 300) : '')); }

// ---------------------------------------------------------------- Texttabelle T der neuen Fassung (für Soll-Werte)
function objektLiteral(src, start) {
  let tiefe = 0, inStr = null;
  for (let i = src.indexOf('{', start); i < src.length; i++) {
    const c = src[i];
    if (inStr) { if (c === '\\') i++; else if (c === inStr) inStr = null; continue; }
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); continue; }
    if (c === "'" || c === '"') inStr = c;
    else if (c === '{') tiefe++;
    else if (c === '}' && --tiefe === 0) return src.slice(src.indexOf('{', start), i + 1);
  }
  throw new Error('Tabelle T nicht gefunden');
}
const T = vm.runInNewContext('(' + objektLiteral(NEU, NEU.indexOf('var T = {')) + ')');
const SPRACHEN = Object.keys(T).filter((k) => k !== 'de' && k !== 'en');

// ---------------------------------------------------------------- Browser-Nachbildung
function skript(html) { const m = /<script>([\s\S]*?)<\/script>\s*<\/body>/.exec(html); if (!m) throw new Error('Skript fehlt'); return m[1]; }
const SKRIPT_ALT = skript(ALT), SKRIPT_NEU = skript(NEU);

// Elemente mit data-t / data-t-href aus dem HTML der neuen Fassung (in Reihenfolge; ein Element kann beides haben)
const MARKIERT = [];
{
  const body = NEU.slice(NEU.indexOf('<body>'), NEU.indexOf('<script>'));
  const re = /<([a-z0-9]+)\s([^>]*)>/gi;
  let m;
  while ((m = re.exec(body))) {
    const attrs = {};
    m[2].replace(/([a-z-]+)="([^"]*)"/gi, (_g, k, v) => { attrs[k] = v; return ''; });
    if ('data-t' in attrs || 'data-t-href' in attrs) MARKIERT.push(attrs);
  }
}

function element(id, extra) {
  return Object.assign({
    id, innerHTML: '', textContent: '', value: '', disabled: false, hidden: false, className: '', attrs: {}, on: {},
    addEventListener(t, f) { this.on[t] = f; },
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    focus() {}, querySelector() { return null; }, getBoundingClientRect() { return { top: 0 }; }, scrollIntoView() {}
  }, extra || {});
}
const warten = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); };

async function lauf(code, { sprachen, suche, antwort, eingabe, klick }) {
  const els = {
    form: element('form'), code: element('code', { attrs: { placeholder: 'z. B. 3f9a1c0b72de' } }),
    knopf: element('knopf'), ergebnis: element('ergebnis'),
    sprache: element('sprache', { hidden: true, attrs: { href: '?l=en' } })
  };
  // Knopf: innerHTML und textContent sind wie im Browser derselbe Text
  let knopfText = 'Prüfen';
  Object.defineProperty(els.knopf, 'innerHTML', { get: () => knopfText, set: (v) => { knopfText = String(v); } });
  Object.defineProperty(els.knopf, 'textContent', { get: () => knopfText, set: (v) => { knopfText = String(v); } });
  const markiert = MARKIERT.map((a, i) => {
    const el = a['data-t'] === 'knopf' ? els.knopf : element('');
    el.attrs = Object.assign({}, a, a.href != null ? { href: 'ORIGINAL-HREF-' + i } : {});
    if ('data-t' in a) el.innerHTML = a['data-t'] === 'knopf' ? 'Prüfen' : 'ORIGINAL:' + a['data-t'];
    return el;
  });
  const docEl = { lang: 'de' };
  const document = {
    title: 'Nachweis prüfen | WinterDex', documentElement: docEl,
    getElementById: (id) => (id === 'foto-datei' || id === 'foto-erg') ? null : (els[id] || null),
    querySelectorAll: (sel) => sel === '[data-t]' ? markiert.filter((e) => 'data-t' in e.attrs)
      : sel === '[data-t-href]' ? markiert.filter((e) => 'data-t-href' in e.attrs) : []
  };
  const location = { hash: '', search: suche || '' };
  const timer = [];
  const sandbox = {
    document, location, navigator: { languages: sprachen, language: sprachen[0] },
    fetch: () => antwort === 'netzfehler' ? Promise.resolve({ ok: false, status: 503 })
      : Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(JSON.stringify(antwort))) }),
    setTimeout: (f, ms) => { const t = setTimeout(f, ms); timer.push(t); return t; }, clearTimeout,
    AbortController, crypto: globalThis.crypto, history: { replaceState() {} }, innerHeight: 800,
    addEventListener() {}, Intl, Date, Promise, decodeURIComponent
  };
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox);
  const vorher = { lang: docEl.lang, wechsel: els.sprache.hidden + '|' + els.sprache.textContent };
  if (eingabe != null) { els.code.value = eingabe; els.form.on.submit({ preventDefault() {} }); }
  else { location.hash = '#a1b2c3d4e5f6a7b8'; els.code.value = location.hash.slice(1); els.form.on.submit({ preventDefault() {} }); }
  await warten();
  if (klick) { els.sprache.on.click({ preventDefault() {} }); await warten(); }
  timer.forEach(clearTimeout);
  return {
    ergebnis: els.ergebnis.innerHTML, knopf: els.knopf.textContent + '|' + els.knopf.disabled, titel: document.title, lang: docEl.lang,
    felder: markiert.filter((e) => 'data-t' in e.attrs).map((e) => e.attrs['data-t'] + '=' + e.innerHTML).join('§'),
    links: markiert.filter((e) => 'data-t-href' in e.attrs).map((e) => e.getAttribute('href')).join('§'),
    ph: els.code.getAttribute('placeholder'),
    wechsel: els.sprache.hidden + '|' + els.sprache.textContent + '|' + els.sprache.getAttribute('href') + '|' + els.sprache.getAttribute('lang'),
    vorher: vorher.lang + '|' + vorher.wechsel
  };
}

// ---------------------------------------------------------------- Prüf-Antworten (wie von nachweis_pruefen)
const H = ['9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'];
function faelle(land, zone, extra) {
  const g = Object.assign({ status: 'gefunden' }, land ? { land } : {}, zone ? { zone } : {}, extra || {});
  return {
    einsatz: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-16T05:42:10Z', ende: '2026-12-16T06:05:00Z', massnahme: 'cleared_gritted', zustand: 'glaette', ort: '7082 Donnerskirchen', gps: 'vor_ort', fotos: 2, foto_pruefsummen: H, eingang: '2026-12-16T06:05:30Z', code: 'a1b2c3d4e5f6a7b8c9d0' }),
    einsatzEinFoto: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-16T13:15:00Z', massnahme: 'gritted', zustand: 'schnee', gps: 'gps', fotos: 1, foto_pruefsummen: [H[0]], eingang: '2026-12-16T13:20:00Z', code: 'a2' }),
    einsatzMehrtaegig: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-31T22:50:00Z', ende: '2027-01-01T00:20:00Z', massnahme: 'gritted', ort: '8010 Graz', gps: 'gps', fotos: 1, foto_pruefsummen: [null], eingang: '2027-01-01T00:40:00Z', storniert: true, storniert_am: '2027-01-02T08:00:00Z', nachgetragen: true, code: 'b1' }),
    einsatzStornoOhneDatum: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-03-29T00:30:00Z', massnahme: 'checked_no_action', zustand: 'trocken', gps: 'ohne', fotos: 0, eingang: '2026-03-29T01:30:00Z', storniert: true, code: 'b2' }),
    einsatzUnbekannt: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-16T05:42:10Z', massnahme: 'neu_x', zustand: 'neu_y', gps: 'neu_z', eingang: null, code: 'b3' }),
    einsatzNass: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-16T05:42:10Z', massnahme: 'cleared', zustand: 'nass', gps: 'vor_ort', fotos: 5, eingang: '2026-12-16T06:00:00Z', code: 'b4' }),
    einsatzVeraendert: Object.assign({}, g, { art: 'einsatz', unveraendert: false, code: 'c1<script>' }),
    fahrt: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', ende: '2026-12-16T04:48:00Z', massnahme: 'cleared', laenge_m: 12345, abdeckung: 83.4, ort: '7000 Eisenstadt', fotos: 0, eingang: '2026-12-16T04:50:00Z', code: 'd1' }),
    fahrtOhneLaenge: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', laenge_m: null, abdeckung: null, eingang: '2026-12-16T04:50:00Z', code: 'd2' }),
    tour: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', ende: '2026-12-16T05:10:00Z', laenge_m: 800, abdeckung: 90.6, strassen: { gesamt: 12, gefahren: 10, zusatz: 2 }, fotos: 3, eingang: '2026-12-16T05:11:00Z', code: 'd3' }),
    tourEine: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', laenge_m: 120, abdeckung: 100, strassen: { gesamt: 1, gefahren: 1, zusatz: 1 }, fotos: 22, eingang: '2026-12-16T05:11:00Z', code: 'd5' }),
    tourOhneZusatz: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', laenge_m: 800, abdeckung: 100, strassen: { gesamt: 5, gefahren: 5, zusatz: 0 }, eingang: '2026-12-16T05:11:00Z', code: 'd4' }),
    wetter: Object.assign({}, g, { art: 'wetter', unveraendert: true, kurz: 'Leichter Schneefall bei −2 °C', von: '2026-12-16T02:00:00Z', bis: '2026-12-16T07:00:00Z', erstellt: '2026-12-16T07:05:00Z', zu: { art: 'fahrt', beginn: '2026-12-16T05:00:00Z', ort: '7082 Donnerskirchen', code: 'e1e1e1e1e1e1' }, neuere_fassung: true, code: 'e2' }),
    wetterEinsatz: Object.assign({}, g, { art: 'wetter', unveraendert: true, kurz: '', von: '2026-12-16T02:00:00Z', bis: '2026-12-16T07:00:00Z', erstellt: '2026-12-16T07:05:00Z', zu: { art: 'einsatz', beginn: '2026-12-16T05:00:00Z' }, code: 'e3' }),
    wetterVeraendert: Object.assign({}, g, { art: 'wetter', unveraendert: false, code: 'e4' }),
    bericht: Object.assign({}, g, { art: 'bericht', alle_unveraendert: true, anzahl: 5, unveraendert_n: 3, storniert_n: 1, offen_n: 1, veraendert_n: 0, fehlt_n: 0, bezeichnung: 'Dezember 2026', ort: '7082 Donnerskirchen', von: '2026-12-01T06:00:00Z', bis: '2026-12-16T06:00:00Z', erstellt: '2026-12-16T09:00:00Z', code: 'f1', gekuerzt: true,
      eintraege: [{ nr: 1, beginn: '2026-12-01T06:00:00Z', massnahme: 'cleared', zustand: 'schnee', code: 'aa', status: 'unveraendert' }, { nr: 2, beginn: '2026-12-02T06:00:00Z', massnahme: 'gritted', code: 'bb', status: 'storniert' },
        { nr: 3, beginn: null, art: 'fahrt', code: 'cc', status: 'nicht_uebertragen' }, { nr: 4, beginn: '2026-12-04T06:00:00Z', art: 'einsatz', status: 'spaeter_uebertragen' }, { nr: 5, beginn: '2026-12-05T06:00:00Z', massnahme: 'x', status: 'ohne_pruefcode' }, { nr: 6, status: 'unbekannt_neu' }] }),
    berichtEins: Object.assign({}, g, { art: 'bericht', alle_unveraendert: true, anzahl: 1, unveraendert_n: 1, bezeichnung: 'Dezember 2026', erstellt: '2026-12-16T09:00:00Z', code: 'f4',
      eintraege: [{ nr: 1, beginn: '2026-12-01T06:00:00Z', massnahme: 'checked_no_action', zustand: 'trocken', code: 'aa', status: 'unveraendert' }] }),
    berichtSauber: Object.assign({}, g, { art: 'bericht', alle_unveraendert: true, anzahl: 14, unveraendert_n: 14, bezeichnung: 'Saison 2026/27', von: '2026-11-01T06:00:00Z', bis: '2026-12-16T06:00:00Z', erstellt: '2026-12-16T09:00:00Z', code: 'f2',
      eintraege: Array.from({ length: 14 }, (_, i) => ({ nr: i + 1, beginn: '2026-12-0' + ((i % 9) + 1) + 'T06:00:00Z', massnahme: 'cleared', code: 'k' + i, status: 'unveraendert' })) }),
    berichtSchlecht: Object.assign({}, g, { art: 'bericht', alle_unveraendert: false, anzahl: 3, unveraendert_n: 1, veraendert_n: 1, fehlt_n: 1, bezeichnung: 'November 2026', erstellt: '2026-12-01T09:00:00Z', code: 'f3',
      eintraege: [{ nr: 1, beginn: '2026-11-01T06:00:00Z', massnahme: 'cleared', code: 'aa', status: 'veraendert' }, { nr: 2, status: 'fehlt' }, { nr: 3, status: 'unveraendert', massnahme: 'gritted', zustand: 'eisregen' }] })
  };
}
const OHNE_LAND = {
  nichtGefunden: { status: 'nicht_gefunden' }, mehrdeutig: { status: 'mehrdeutig' }, ungueltigServer: { status: 'ungueltig' },
  gedrosselt: { status: 'gedrosselt', warten_s: 61 }, gedrosselt1: { status: 'gedrosselt', warten_s: 30 }, gedrosseltOhne: { status: 'gedrosselt' },
  unerwartet: { status: 'irgendwas' }, leer: [], netzfehler: 'netzfehler'
};
const EINGABEN = ['xyz', '12345', 'a'.repeat(65)];
// Werte aus den Antworten (vom Server, nicht übersetzt) – beim Suchen nach deutschen Resten ausgenommen
const DATEN = ['Leichter Schneefall bei −2 °C', '7082 Donnerskirchen', '8010 Graz', '7000 Eisenstadt', 'Dezember 2026', 'Saison 2026/27', 'November 2026', 'unbekannt_neu', 'neu_x', 'neu_y', 'neu_z'];

// Land → Zeitzone; Sprache → Land, in dem sie Landessprache ist
const ZONE = { AT: 'Europe/Vienna', DE: 'Europe/Berlin', CH: 'Europe/Zurich', LI: 'Europe/Vaduz', US: 'America/New_York', CA: 'America/Toronto', GB: 'Europe/London',
  FR: 'Europe/Paris', BE: 'Europe/Brussels', IT: 'Europe/Rome', NL: 'Europe/Amsterdam', FI: 'Europe/Helsinki', SE: 'Europe/Stockholm', NO: 'Europe/Oslo',
  DK: 'Europe/Copenhagen', PL: 'Europe/Warsaw', HU: 'Europe/Budapest', CZ: 'Europe/Prague', RO: 'Europe/Bucharest', MD: 'Europe/Chisinau', BG: 'Europe/Sofia' };
const HEIMLAND = { fr: 'FR', it: 'IT', nl: 'NL', fi: 'FI', sv: 'SE', nb: 'NO', da: 'DK', pl: 'PL', hu: 'HU', cs: 'CZ', ro: 'RO', bg: 'BG' };
// Erwartetes Gebietsschema je Sprache und Land des Betriebs
const GEBIET_SOLL = [
  ['fr', 'FR', 'fr-FR'], ['fr', 'CH', 'fr-CH'], ['fr', 'BE', 'fr-BE'], ['fr', 'AT', 'fr-FR'], ['fr', undefined, 'fr-FR'],
  ['it', 'IT', 'it-IT'], ['it', 'CH', 'it-CH'], ['nl', 'NL', 'nl-NL'], ['nl', 'BE', 'nl-BE'], ['fi', 'FI', 'fi-FI'],
  ['sv', 'SE', 'sv-SE'], ['sv', 'FI', 'sv-FI'], ['nb', 'NO', 'nb-NO'], ['da', 'DK', 'da-DK'], ['pl', 'PL', 'pl-PL'],
  ['hu', 'HU', 'hu-HU'], ['cs', 'CZ', 'cs-CZ'], ['ro', 'RO', 'ro-RO'], ['ro', 'MD', 'ro-MD'], ['bg', 'BG', 'bg-BG'], ['bg', 'DE', 'bg-BG']
];

// ---------------------------------------------------------------- deutsche Wörter (aus T.de und dem deutschen Seitentext)
function sichtbar(html) {
  return String(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}
function woerter(text) { return (String(text).toLowerCase().match(/\p{L}{3,}/gu) || []); }
// Alle Texte einer Sprache: Zeichenketten und die Ausgaben der Funktionen mit passenden Beispielwerten
const BEISPIELE = {
  satz: [['einsatz', '', '', '', ''], ['fahrt', '', '', '', ''], ['tour', '', '', '', '']],
  zu: [[true, '', ''], [false, '', 'Ort']], abdeckung: [[83, true], [83, false]],
  fotos: [[1, true], [2, false], [5, true]], storno: [[''], ['01.01.2027']], wo: [['']],
  strassen: [[1, 4, 1], [2, 5, 0], [5, 8, 2], [22, 25, 22]]
};
function texteVon(obj) {
  const aus = [];
  (function sammeln(v, k) {
    if (typeof v === 'string') aus.push(v);
    else if (typeof v === 'function') {
      for (const a of BEISPIELE[k] || [[0], [1], [2], [5], [22]]) { try { aus.push(String(v.apply(null, a))); } catch (e) { /* egal */ } }
    } else if (v && typeof v === 'object') Object.keys(v).forEach((x) => sammeln(v[x], x));
  })(obj, '');
  return aus.join(' ');
}
const DEUTSCH = new Set(woerter(sichtbar(texteVon(T.de) + ' ' +
  NEU.slice(NEU.indexOf('<body>'), NEU.indexOf('<script>')).replace(/<[^>]+>/g, ' '))));
// Wörter, die auch im Englischen stehen (GPS, PDF, online, Browser, Status …), gelten nicht als deutsch;
// dazu je Sprache die geprüften Wörter, die dort genauso heißen wie im Deutschen
const ENGLISCH = new Set(woerter(sichtbar(texteVon(T.en))));
// Seitenfelder (data-t), die es in der Englisch-Momentaufnahme REF noch nicht gab
const NEUE_FELDER = ['auftraggeber'];
const WIE_DEUTSCH = {
  fr: 'des adresse', it: 'foto alle', nl: 'stempel foto als minuten alle waren hier andere kopie beginnen technisch beide datum namen winterdienst',
  sv: 'den foto originalfoto konto datum ort', nb: 'stempel den alle konto adresse', da: 'stempel fotos den foto alle originalfoto konto adresse',
  pl: 'kopie konto', cs: 'kopie storno datum'
};
function deutscheReste(code, text) {
  const erlaubt = new Set((WIE_DEUTSCH[code] || '').split(' '));
  let t = text;
  DATEN.forEach((d) => { t = t.split(d).join(' '); });
  return [...new Set(woerter(t).filter((w) => DEUTSCH.has(w) && !ENGLISCH.has(w) && !erlaubt.has(w)))];
}

// ---------------------------------------------------------------- Prüfung einer Sprache an einem Lauf
function pruefeSprache(code, name, r, opt) {
  const s = T[code].seite;
  pruefe(name + ': html lang', r.lang === code, r.lang);
  pruefe(name + ': Titel', r.titel === s.titel, r.titel);
  pruefe(name + ': Platzhalter', r.ph === s.placeholder, r.ph);
  pruefe(name + ': Knopf', r.knopf === T[code].knopf + '|false', r.knopf);
  const felder = r.felder.split('§').map((f) => f.split('='));
  felder.forEach(([k, ...v]) => {
    const soll = k === 'knopf' ? T[code].knopf : s[k];
    pruefe(name + ': Seitentext ' + k, typeof soll === 'string' && v.join('=') === soll, v.join('=').slice(0, 80));
  });
  // seit 18.12.2026: jede Sprache auf ihre eigene Fassung (/en/… → /<code>/…), Startseite, Datenschutz und Impressum gibt es in allen 13
  pruefe(name + ': Links', r.links.split('§').every((h, i) => h === MARKIERT.filter((a) => 'data-t-href' in a)[i]['data-t-href'].replace(/^\/en\//, '/' + code + '/')), r.links);
  pruefe(name + ': Umschalter „Deutsch“', /^false\|Deutsch\|\?l=de(#|\||$)/.test(r.wechsel) && /\|de$/.test(r.wechsel), r.wechsel);
  const alles = r.ergebnis + ' ' + r.felder + ' ' + r.titel + ' ' + r.knopf + ' ' + r.ph + ' ' + r.wechsel;
  pruefe(name + ': kein undefined/NaN/null', !/undefined|NaN|\[object|\bnull\b/.test(alles), (alles.match(/.{0,60}(undefined|NaN|\[object|\bnull\b).{0,30}/) || [''])[0]);
  pruefe(name + ': Ergebnis leer', r.ergebnis.length > 20, r.ergebnis);
  const reste = deutscheReste(code, sichtbar(r.ergebnis + ' ' + r.felder.replace(/(^|§)[a-zA-Z]+=/g, ' ') + ' ' + r.titel));
  pruefe(name + ': deutsche Reste', !reste.length, reste.join(', '));
  pruefe(name + ': 24 h (kein AM/PM)', !/\b(AM|PM)\b|[ap]\.\s?m\./i.test(sichtbar(r.ergebnis)), sichtbar(r.ergebnis).slice(0, 200));
  if (opt && opt.zeit) pruefe(name + ': Uhrzeit ' + opt.zeit.join(' oder '), opt.zeit.some((z) => r.ergebnis.includes(z)), sichtbar(r.ergebnis).slice(0, 200));
  if (opt && opt.datum) pruefe(name + ': Datum ' + opt.datum, r.ergebnis.includes(opt.datum), sichtbar(r.ergebnis).slice(0, 200));
}

(async () => {
  // ============================================================== 1. Englisch: alt (REF) gegen neu
  let nEn = 0;
  // ohne: Felder, die sich absichtlich ändern dürfen (bei Browsern mit eigener Sprachfassung zeigt der Umschalter
  // auf der deutschen Seite deren Sprache, und die Seite wechselt erst mit der Antwort von dieser Sprache auf Englisch)
  const vergleiche = async (name, opt, ohne) => {
    const a = await lauf(SKRIPT_ALT, opt), b = await lauf(SKRIPT_NEU, opt);
    // Seitenfelder, die nach REF neu dazukamen (20.12.2026: auftraggeber), fehlen in der alten Fassung: dort aus dem
    // Vergleich nehmen und stattdessen prüfen, dass die neue Fassung auf einer englischen Seite den englischen Text zeigt.
    const ohneNeue = (x) => Object.assign({}, x, { felder: x.felder.split('§').filter((p) => !NEUE_FELDER.includes(p.split('=')[0])).join('§') });
    const a2 = ohneNeue(a), b2 = ohneNeue(b);
    for (const k of Object.keys(a2)) if (k !== 'vorher' && !(ohne || []).includes(k)) gleich(name + ' ' + k, a2[k], b2[k]);
    if (b.lang === 'en') for (const k of NEUE_FELDER) {
      const ist = (b.felder.split('§').find((p) => p.split('=')[0] === k) || '').slice(k.length + 1);
      gleich(name + ' neues Feld ' + k, T.en.seite[k], ist);
    }
    nEn++;
    return b;
  };
  const enLaender = ['US', 'CA', 'GB', 'FI', 'SE', 'PL', 'FR', undefined];
  const enBrowser = [['en-US'], ['en-GB', 'en'], ['es-ES', 'es'], ['zh-CN'], ['de-AT', 'de'], ['fr-FR', 'fr'], ['nb-NO', 'en']];
  let enGesehen = 0;
  for (const sprachen of enBrowser) {
    const englischerBrowser = !['de', 'fr', 'nb'].includes(sprachen[0].slice(0, 2));
    // fr/nb: Browser mit eigener Sprachfassung – Englisch gleich, Umschalter absichtlich anders (kein Klick-Vergleich)
    const eigene = ['fr', 'nb'].includes(sprachen[0].slice(0, 2));
    const ohne = eigene ? ['wechsel'] : [];
    for (const suche of ['', '?l=en']) {
      for (const land of enLaender) {
        // ohne Land (und ohne ?l=en) entscheidet der Browser: das ist nur bei englischen Browsern in alt und neu Englisch
        if (land === undefined && !suche && !englischerBrowser) continue;
        for (const [name, antwort] of Object.entries(faelle(land, land && ZONE[land]))) {
          const b = await vergleiche(sprachen + suche + ' ' + land + ' ' + name, { sprachen, suche, antwort }, ohne);
          if (b.lang === 'en') enGesehen++;
          if (!eigene && (name === 'einsatz' || name === 'bericht')) await vergleiche(sprachen + suche + ' ' + land + ' ' + name + ' Klick', { sprachen, suche, antwort, klick: true });
        }
      }
      if (englischerBrowser || suche) {
        for (const [name, antwort] of Object.entries(OHNE_LAND)) await vergleiche(sprachen + suche + ' ' + name, { sprachen, suche, antwort }, ohne);
        for (const eingabe of EINGABEN) await vergleiche(sprachen + suche + ' Eingabe ' + eingabe.slice(0, 6), { sprachen, suche, eingabe }, ohne);
      }
      // deutsches Land: Seite deutsch, Umschalter „English“ (englische Browser) – auch nach Klick gleich
      if (englischerBrowser || suche) {
        for (const land of ['AT', 'DE', 'CH', 'LI']) {
          for (const [name, antwort] of Object.entries(faelle(land, ZONE[land]))) {
            await vergleiche(sprachen + suche + ' ' + land + ' ' + name, { sprachen, suche, antwort }, ohne);
            if (!eigene && name === 'einsatz') await vergleiche(sprachen + suche + ' ' + land + ' ' + name + ' Klick', { sprachen, suche, antwort, klick: true });
          }
        }
      }
    }
    // sprache=en vom Server (auch bei deutschem Land) und eine unbekannte Sprache (→ Englisch)
    for (const sp of ['en', 'en-GB', 'xx']) {
      for (const [name, antwort] of Object.entries(faelle('AT', 'Europe/Vienna', { sprache: sp }))) {
        await vergleiche(sprachen + ' sprache=' + sp + ' AT ' + name, { sprachen, antwort }, ohne);
      }
    }
  }
  pruefe('Englisch wurde tatsächlich gerendert', enGesehen > 500, enGesehen);
  const enFehler = fehler;
  console.log((enFehler ? 'FEHLER  ' : 'OK  ') + nEn + ' Prüf-Antworten auf Englisch verglichen (alt ' + REF + ' gegen neu)' + (enFehler ? ' – ' + enFehler + ' Abweichungen' : ''));

  // ============================================================== 2. weitere Sprachen
  let nX = 0;
  const zeilen = [];
  for (const code of SPRACHEN) {
    const vor = fehler;
    const heim = HEIMLAND[code];
    pruefe(code + ': Heimatland für den Test bekannt', !!heim, code);
    const browserX = [code + '-' + heim, code, 'en'];
    // a) ?l=<code> bei deutschem Browser, alle Länder und alle Antworten
    for (const land of ['AT', 'DE', 'CH', heim, 'US', undefined]) {
      for (const [name, antwort] of Object.entries(faelle(land, land && ZONE[land]))) {
        const r = await lauf(SKRIPT_NEU, { sprachen: ['de-AT', 'de'], suche: '?l=' + code, antwort });
        const opt = name === 'einsatz' && (land === 'AT' || land === 'DE' || land === 'CH' || land === undefined) ? { zeit: ['06:42', '06.42'] } : null;
        pruefeSprache(code, code + ' ?l=' + code + ' ' + land + ' ' + name, r, opt); nX++;
      }
    }
    for (const [name, antwort] of Object.entries(OHNE_LAND)) { pruefeSprache(code, code + ' ?l ' + name, await lauf(SKRIPT_NEU, { sprachen: ['de-AT', 'de'], suche: '?l=' + code.toUpperCase(), antwort }), null); nX++; }
    for (const eingabe of EINGABEN) { pruefeSprache(code, code + ' ?l Eingabe ' + eingabe.slice(0, 6), await lauf(SKRIPT_NEU, { sprachen: ['de-AT', 'de'], suche: '?x=1&l=' + code, eingabe }), null); nX++; }
    // b) Feld sprache der Antwort (Berichtssprache des Betriebs), deutscher und englischer Browser
    for (const sp of [code, code + '-' + heim]) {
      for (const sprachen of [['de-AT', 'de'], ['en-US']]) {
        for (const [name, antwort] of Object.entries(faelle(heim, ZONE[heim], { sprache: sp }))) {
          pruefeSprache(code, code + ' sprache=' + sp + ' ' + sprachen[0] + ' ' + name, await lauf(SKRIPT_NEU, { sprachen, antwort }), null); nX++;
        }
      }
    }
    // c) Browser-Sprache: vor jeder Antwort und bei Antworten ohne Land
    {
      const r0 = await lauf(SKRIPT_NEU, { sprachen: browserX, eingabe: 'xyz' });
      pruefe(code + ' Browser: Seite vor der Antwort', r0.vorher.startsWith(code + '|false|Deutsch'), r0.vorher);
      for (const [name, antwort] of Object.entries(OHNE_LAND)) { pruefeSprache(code, code + ' Browser ' + name, await lauf(SKRIPT_NEU, { sprachen: browserX, antwort }), null); nX++; }
      for (const eingabe of EINGABEN) { pruefeSprache(code, code + ' Browser Eingabe ' + eingabe.slice(0, 6), await lauf(SKRIPT_NEU, { sprachen: browserX, eingabe }), null); nX++; }
      // Browser mit Deutsch an zweiter Stelle: die erste Sprache gewinnt
      pruefeSprache(code, code + ' Browser vor Deutsch', await lauf(SKRIPT_NEU, { sprachen: [code, 'de-DE', 'en'], antwort: OHNE_LAND.nichtGefunden }), null); nX++;
    }
    // d) Betrieb in AT (deutsch): Seite deutsch, Umschalter zur Browser-Sprache; Klick → Sprache
    for (const [name, antwort] of Object.entries(faelle('AT', 'Europe/Vienna'))) {
      const de = await lauf(SKRIPT_NEU, { sprachen: browserX, antwort });
      pruefe(code + ' AT ' + name + ': Seite deutsch', de.lang === 'de' && de.titel === 'Nachweis prüfen | WinterDex', de.lang);
      pruefe(code + ' AT ' + name + ': Umschalter zur Browser-Sprache', de.wechsel === 'false|' + T[code].wechsel + '|?l=' + code + '#a1b2c3d4e5f6a7b8|' + code, de.wechsel);
      const x = await lauf(SKRIPT_NEU, { sprachen: browserX, antwort, klick: true });
      pruefeSprache(code, code + ' AT ' + name + ' nach Klick', x, name === 'einsatz' ? { zeit: ['06:42', '06.42'] } : null); nX++;
    }
    // e) Mehrzahl-Funktionen mit vielen Zahlen (bei 1 darf die Zahl fehlen, z. B. „L’entrée de ce rapport …“)
    for (const n of [0, 1, 2, 3, 4, 5, 11, 12, 14, 21, 22, 25, 101, 111, 1000]) {
      const t = T[code];
      const proben = [t.strassen(n, n + 1, n), t.strassen(n, n, 0), t.abdeckung(n, true), t.fotos(n, true), t.fotos(n, false), t.berichtAlle(n), t.einzeln(n), t.gedrosseltText(n), t.fotoTreffer(n)];
      proben.forEach((p, i) => pruefe(code + ' Mehrzahl ' + n + '/' + i, typeof p === 'string' && (n === 1 || p.includes(String(n))) && !/undefined|NaN/.test(p), p));
    }
    // f) die ganze Texttabelle der Sprache (auch Texte, die kein Testfall zeigt) ohne deutsche Wörter
    { const reste = deutscheReste(code, sichtbar(texteVon(T[code]))); pruefe(code + ': Texttabelle ohne deutsche Wörter', !reste.length, reste.join(', ')); }
    zeilen.push((fehler === vor ? 'OK  ' : 'FEHLER  ') + code + '  ' + T[code].wechsel);
  }
  // g) Gebietsschema nach Land des Betriebs (Datum und Uhrzeit wie Intl sie für dieses Gebiet schreibt)
  for (const [code, land, soll] of GEBIET_SOLL) {
    const z = land ? ZONE[land] : 'Europe/Vienna';
    const f = faelle(land, land && ZONE[land], { sprache: code }).einsatz;
    const r = await lauf(SKRIPT_NEU, { sprachen: ['de-AT'], antwort: f });
    const datum = new Date(f.beginn).toLocaleString(soll, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: z });
    const zeit = new Date(f.beginn).toLocaleTimeString(soll, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: z });
    pruefeSprache(code, code + ' Gebiet ' + land + ' → ' + soll, r, { datum, zeit: [zeit] }); nX++;
  }
  {
    // fr-CH und fr-FR schreiben das Datum verschieden – sonst sagt der Gebiets-Test nichts
    const ch = new Date('2026-12-16T05:42:10Z').toLocaleDateString('fr-CH', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const fr = new Date('2026-12-16T05:42:10Z').toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    pruefe('Gebietsschema fr-CH ≠ fr-FR in dieser Node-Fassung', ch !== fr, ch + ' / ' + fr);
  }
  // h) Norwegisch: no/nn → nb (Browser, ?l=, sprache); unbekannte ?l= wird übergangen
  pruefeSprache('nb', 'Browser no-NO', await lauf(SKRIPT_NEU, { sprachen: ['no-NO', 'en'], antwort: OHNE_LAND.nichtGefunden }), null);
  pruefeSprache('nb', '?l=no', await lauf(SKRIPT_NEU, { sprachen: ['de-AT'], suche: '?l=no', antwort: faelle('AT', 'Europe/Vienna').einsatz }), null);
  pruefeSprache('nb', 'sprache=nn', await lauf(SKRIPT_NEU, { sprachen: ['de-AT'], antwort: faelle('NO', 'Europe/Oslo', { sprache: 'nn' }).fahrt }), null);
  pruefeSprache('fr', '?l=xx + Browser fr', await lauf(SKRIPT_NEU, { sprachen: ['fr-BE'], suche: '?l=xx', antwort: OHNE_LAND.gedrosselt }), null);
  nX += 4;

  zeilen.forEach((z) => console.log(z));
  console.log((fehler === enFehler ? 'OK  ' : 'FEHLER  ') + nX + ' Prüf-Läufe in ' + SPRACHEN.length + ' weiteren Sprachen (' + SPRACHEN.join(' ') + ')' + (fehler > enFehler ? ' – ' + (fehler - enFehler) + ' Fehler' : ''));
  if (fehlerListe.length) console.log('\n' + fehlerListe.join('\n') + (fehler > fehlerListe.length ? '\n… und ' + (fehler - fehlerListe.length) + ' weitere' : ''));

  // ---------------------------------------------------------------- Sichtkontrolle: je Sprache ein Einsatz im Heimatland
  console.log('\nSichtkontrolle (Einsatz im Land der Sprache, Feld sprache):');
  for (const code of SPRACHEN) {
    const r = await lauf(SKRIPT_NEU, { sprachen: ['de-AT'], antwort: faelle(HEIMLAND[code], ZONE[HEIMLAND[code]], { sprache: code }).einsatzMehrtaegig });
    console.log('— ' + code + ': ' + sichtbar(r.ergebnis).replace(/\s+/g, ' ').trim().slice(0, 230));
  }
  process.exit(fehler ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
