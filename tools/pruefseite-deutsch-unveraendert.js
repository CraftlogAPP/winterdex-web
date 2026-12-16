/* Prüfseite (pruefen/index.html): Beweis, dass Deutsch Zeichen für Zeichen gleich bleibt.
 *
 *   node tools/pruefseite-deutsch-unveraendert.js [git-ref]      (Standard: origin/main)
 *
 * 1. Sichtbarer Text der Seite (ohne <script>/<style>, Tags entfernt) alt == neu, ebenso <title> und Beschreibung.
 * 2. Das Skript beider Fassungen läuft in einer kleinen Nachbildung des Browsers (deutscher Browser, Antworten mit
 *    Land DE/AT/CH/LI bzw. ohne Land) gegen dieselben Prüf-Antworten; verglichen werden das erzeugte Ergebnis-HTML,
 *    der Knopf-Text, Titel/Sprache der Seite und die Seitentexte. Jede Abweichung = Fehler (Exit-Code 1).
 * 3. Zur Sichtkontrolle zeigt das Skript am Ende einige englische Antworten (Browser englisch, Land FI/US).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const REF = process.argv[2] || 'origin/main';
const ALT = execFileSync('git', ['show', REF + ':pruefen/index.html'], { cwd: ROOT, encoding: 'utf8' }).replace(/\r\n/g, '\n');
const NEU = fs.readFileSync(path.join(ROOT, 'pruefen/index.html'), 'utf8').replace(/\r\n/g, '\n');

let fehler = 0;
function gleich(name, a, b) {
  if (a === b) return;
  fehler++;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  console.log('ABWEICHUNG ' + name + ' ab Zeichen ' + i + ':\n  alt: ' + JSON.stringify(a.slice(Math.max(0, i - 60), i + 80)) +
    '\n  neu: ' + JSON.stringify(b.slice(Math.max(0, i - 60), i + 80)));
}

// ---------------------------------------------------------------- 1. statischer Text
function sichtbarerText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<head>[\s\S]*?<\/head>/, '')
    .replace(/<[^>]+>/g, '');
}
function kopf(html, re) { const m = re.exec(html); return m ? m[1] : null; }
gleich('Seitentext', sichtbarerText(ALT), sichtbarerText(NEU));
gleich('<title>', kopf(ALT, /<title>([^<]*)<\/title>/), kopf(NEU, /<title>([^<]*)<\/title>/));
gleich('description', kopf(ALT, /name="description" content="([^"]*)"/), kopf(NEU, /name="description" content="([^"]*)"/));
gleich('placeholder', kopf(ALT, /placeholder="([^"]*)"/), kopf(NEU, /placeholder="([^"]*)"/));
gleich('<html lang>', kopf(ALT, /<html lang="([^"]*)"/), kopf(NEU, /<html lang="([^"]*)"/));
const statischFehler = fehler;
const statisch = fehler === 0;

// ---------------------------------------------------------------- 2. Skript in einer Browser-Nachbildung
function skript(html) { const m = /<script>([\s\S]*?)<\/script>\s*<\/body>/.exec(html); if (!m) throw new Error('Skript fehlt'); return m[1]; }
const SKRIPT_ALT = skript(ALT), SKRIPT_NEU = skript(NEU);

function element(id, extra) {
  const e = Object.assign({
    id, innerHTML: '', textContent: '', value: '', disabled: false, hidden: false, className: '', attrs: {}, on: {},
    addEventListener(t, f) { this.on[t] = f; },
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    focus() {}, querySelector() { return null; }, getBoundingClientRect() { return { top: 0 }; }, scrollIntoView() {}
  }, extra || {});
  return e;
}

async function lauf(code, { sprachen, suche, antwort, eingabe }) {
  const els = {
    form: element('form'), code: element('code', { attrs: { placeholder: 'z. B. 3f9a1c0b72de' } }),
    knopf: element('knopf', { textContent: 'Prüfen' }), ergebnis: element('ergebnis'), sprache: element('sprache', { hidden: true, attrs: { href: '?l=en' } })
  };
  // Seitentexte mit data-t / data-t-href (Inhalt markiert, damit jede Änderung auffällt)
  const tFelder = ['navStart', 'navDatenschutz', 'badge', 'h1', 'lead', 'label', 'knopf', 'hilfe', 'info', 'navStart', 'navImpressum', 'navDatenschutz']
    .map((k) => k === 'knopf' ? Object.assign(els.knopf, { attrs: { 'data-t': 'knopf' }, innerHTML: 'Prüfen' }) : element('', { innerHTML: 'ORIGINAL:' + k, attrs: { 'data-t': k } }));
  const hrefFelder = ['/en/', '/en/', '/en/privacy.html', '/en/', '/en/imprint.html', '/en/privacy.html']
    .map((h, i) => element('', { attrs: { href: 'ORIGINAL-HREF-' + i, 'data-t-href': h } }));
  const docEl = { lang: 'de' };
  const document = {
    title: 'Nachweis prüfen | WinterDex', documentElement: docEl,
    getElementById: (id) => (id === 'foto-datei' || id === 'foto-erg') ? null : (els[id] || null),
    querySelectorAll: (sel) => sel === '[data-t]' ? tFelder : sel === '[data-t-href]' ? hrefFelder : []
  };
  const location = { hash: '', search: suche || '' };
  const timer = [];
  const sandbox = {
    document, location, navigator: { languages: sprachen, language: sprachen[0] },
    fetch: () => antwort === 'netzfehler' ? Promise.resolve({ ok: false, status: 503 })
      : Promise.resolve({ ok: true, json: () => Promise.resolve(antwort) }),
    setTimeout: (f, ms) => { const t = setTimeout(f, ms); timer.push(t); return t; }, clearTimeout,
    AbortController, crypto: globalThis.crypto, history: { replaceState() {} }, innerHeight: 800,
    addEventListener() {}, Intl, Date, Promise, decodeURIComponent
  };
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox);
  if (eingabe != null) { els.code.value = eingabe; els.form.on.submit({ preventDefault() {} }); }
  else { location.hash = '#a1b2c3d4e5f6a7b8'; els.code.value = location.hash.slice(1); els.form.on.submit({ preventDefault() {} }); }
  for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r));
  timer.forEach(clearTimeout);
  return {
    ergebnis: els.ergebnis.innerHTML, knopf: els.knopf.textContent + '|' + els.knopf.disabled, titel: document.title, lang: docEl.lang,
    felder: tFelder.map((f) => f.innerHTML).join('§') + '§' + hrefFelder.map((f) => f.getAttribute('href')).join('§') + '§' + els.code.getAttribute('placeholder'),
    wechsel: els.sprache.hidden + '|' + els.sprache.textContent
  };
}

// Prüf-Antworten (wie von nachweis_pruefen), Zonen wie heute: AT → Wien, DE → Berlin, CH → Zürich, LI → Vaduz
const H = ['9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'];
function faelle(land, zone) {
  const g = { status: 'gefunden', land, zone };
  return {
    einsatz: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-16T05:42:10Z', ende: '2026-12-16T06:05:00Z', massnahme: 'cleared_gritted', zustand: 'glaette', ort: '7082 Donnerskirchen', gps: 'vor_ort', fotos: 2, foto_pruefsummen: H, eingang: '2026-12-16T06:05:30Z', code: 'a1b2c3d4e5f6a7b8c9d0' }),
    einsatzMehrtaegig: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-31T22:50:00Z', ende: '2027-01-01T00:20:00Z', massnahme: 'gritted', ort: '8010 Graz', gps: 'gps', fotos: 1, foto_pruefsummen: [null], eingang: '2027-01-01T00:40:00Z', storniert: true, storniert_am: '2027-01-02T08:00:00Z', nachgetragen: true, code: 'b1' }),
    einsatzStornoOhneDatum: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-03-29T00:30:00Z', massnahme: 'checked_no_action', gps: 'ohne', fotos: 0, eingang: '2026-03-29T01:30:00Z', storniert: true, code: 'b2' }),
    einsatzUnbekannt: Object.assign({}, g, { art: 'einsatz', unveraendert: true, beginn: '2026-12-16T05:42:10Z', massnahme: 'neu_x', zustand: 'neu_y', gps: 'neu_z', eingang: null, code: 'b3' }),
    einsatzVeraendert: Object.assign({}, g, { art: 'einsatz', unveraendert: false, code: 'c1<script>' }),
    fahrt: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', ende: '2026-12-16T04:48:00Z', massnahme: 'cleared', laenge_m: 12345, abdeckung: 83.4, ort: '7000 Eisenstadt', fotos: 0, eingang: '2026-12-16T04:50:00Z', code: 'd1' }),
    fahrtOhneLaenge: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', laenge_m: null, abdeckung: null, eingang: '2026-12-16T04:50:00Z', code: 'd2' }),
    tour: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', ende: '2026-12-16T05:10:00Z', laenge_m: 800, abdeckung: 90.6, strassen: { gesamt: 12, gefahren: 10, zusatz: 2 }, fotos: 3, eingang: '2026-12-16T05:11:00Z', code: 'd3' }),
    tourOhneZusatz: Object.assign({}, g, { art: 'fahrt', unveraendert: true, beginn: '2026-12-16T04:01:00Z', laenge_m: 800, abdeckung: 100, strassen: { gesamt: 5, gefahren: 5, zusatz: 0 }, eingang: '2026-12-16T05:11:00Z', code: 'd4' }),
    wetter: Object.assign({}, g, { art: 'wetter', unveraendert: true, kurz: 'Leichter Schneefall bei −2 °C', von: '2026-12-16T02:00:00Z', bis: '2026-12-16T07:00:00Z', erstellt: '2026-12-16T07:05:00Z', zu: { art: 'fahrt', beginn: '2026-12-16T05:00:00Z', ort: '7082 Donnerskirchen', code: 'e1e1e1e1e1e1' }, neuere_fassung: true, code: 'e2' }),
    wetterEinsatz: Object.assign({}, g, { art: 'wetter', unveraendert: true, kurz: '', von: '2026-12-16T02:00:00Z', bis: '2026-12-16T07:00:00Z', erstellt: '2026-12-16T07:05:00Z', zu: { art: 'einsatz', beginn: '2026-12-16T05:00:00Z' }, code: 'e3' }),
    wetterVeraendert: Object.assign({}, g, { art: 'wetter', unveraendert: false, code: 'e4' }),
    bericht: Object.assign({}, g, { art: 'bericht', alle_unveraendert: true, anzahl: 5, unveraendert_n: 3, storniert_n: 1, offen_n: 1, veraendert_n: 0, fehlt_n: 0, bezeichnung: 'Dezember 2026', ort: '7082 Donnerskirchen', von: '2026-12-01T06:00:00Z', bis: '2026-12-16T06:00:00Z', erstellt: '2026-12-16T09:00:00Z', code: 'f1', gekuerzt: true,
      eintraege: [{ nr: 1, beginn: '2026-12-01T06:00:00Z', massnahme: 'cleared', zustand: 'schnee', code: 'aa', status: 'unveraendert' }, { nr: 2, beginn: '2026-12-02T06:00:00Z', massnahme: 'gritted', code: 'bb', status: 'storniert' },
        { nr: 3, beginn: null, art: 'fahrt', code: 'cc', status: 'nicht_uebertragen' }, { nr: 4, beginn: '2026-12-04T06:00:00Z', art: 'einsatz', status: 'spaeter_uebertragen' }, { nr: 5, beginn: '2026-12-05T06:00:00Z', massnahme: 'x', status: 'ohne_pruefcode' }, { nr: 6, status: 'unbekannt_neu' }] }),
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

(async () => {
  const browser = [['de-AT', 'de'], ['de-DE'], ['de-CH', 'en'], ['en-US', 'de'], ['DE']];
  const laender = [['AT', 'Europe/Vienna'], ['DE', 'Europe/Berlin'], ['CH', 'Europe/Zurich'], ['LI', 'Europe/Vaduz'], [undefined, 'Europe/Vienna'], [undefined, undefined]];
  let n = 0;
  for (const sprachen of browser) {
    for (const [land, zone] of laender) {
      const f = faelle(land, zone);
      if (zone === undefined) Object.values(f).forEach((x) => { delete x.zone; delete x.land; });
      for (const [name, antwort] of Object.entries(f)) {
        const a = await lauf(SKRIPT_ALT, { sprachen, antwort }), b = await lauf(SKRIPT_NEU, { sprachen, antwort });
        for (const k of Object.keys(a)) gleich(sprachen.join(',') + ' ' + land + ' ' + name + ' ' + k, a[k], b[k]);
        n++;
      }
    }
    for (const [name, antwort] of Object.entries(OHNE_LAND)) {
      const a = await lauf(SKRIPT_ALT, { sprachen, antwort }), b = await lauf(SKRIPT_NEU, { sprachen, antwort });
      for (const k of Object.keys(a)) gleich(sprachen.join(',') + ' ' + name + ' ' + k, a[k], b[k]); n++;
    }
    for (const eingabe of ['xyz', '12345', 'a'.repeat(65)]) {
      const a = await lauf(SKRIPT_ALT, { sprachen, eingabe }), b = await lauf(SKRIPT_NEU, { sprachen, eingabe });
      for (const k of Object.keys(a)) gleich(sprachen.join(',') + ' Eingabe ' + eingabe.slice(0, 8) + ' ' + k, a[k], b[k]); n++;
    }
    // Antwort mit sprache 'de' (kommt mit SQL Stufe 2) und erzwungenes ?l=de: ebenfalls deutsch und gleich
    const de = Object.assign(faelle('AT', 'Europe/Vienna').einsatz, { sprache: 'de' });
    gleich('sprache=de', (await lauf(SKRIPT_ALT, { sprachen, antwort: de })).ergebnis, (await lauf(SKRIPT_NEU, { sprachen, antwort: de })).ergebnis); n++;
    gleich('?l=de', (await lauf(SKRIPT_ALT, { sprachen, antwort: faelle('DE', 'Europe/Berlin').bericht })).ergebnis,
      (await lauf(SKRIPT_NEU, { sprachen, suche: '?l=de', antwort: faelle('DE', 'Europe/Berlin').bericht })).ergebnis); n++;
  }
  // Englischer Browser, deutsches Land: Ergebnis deutsch wie bisher
  for (const [land, zone] of [['AT', 'Europe/Vienna'], ['DE', 'Europe/Berlin'], ['CH', 'Europe/Zurich']]) {
    for (const [name, antwort] of Object.entries(faelle(land, zone))) {
      gleich('en-Browser ' + land + ' ' + name, (await lauf(SKRIPT_ALT, { sprachen: ['en-GB'], antwort })).ergebnis, (await lauf(SKRIPT_NEU, { sprachen: ['en-GB'], antwort })).ergebnis); n++;
    }
  }

  console.log((statisch ? 'OK  ' : 'FEHLER  ') + 'statischer Seitentext, Titel, Beschreibung, Platzhalter, Sprache');
  console.log((fehler === (statisch ? 0 : statischFehler) ? 'OK  ' : 'FEHLER  ') + n + ' Prüf-Antworten auf Deutsch verglichen (alt ' + REF + ' gegen neu)');

  // ---------------------------------------------------------------- 3. Englisch zur Sichtkontrolle
  const en = async (titel, opt) => { const r = await lauf(SKRIPT_NEU, opt); console.log('\n— ' + titel + ' [' + r.lang + ', ' + r.titel + ', Umschalter ' + r.wechsel + ']\n' + r.ergebnis.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()); };
  const fi = faelle('FI', 'Europe/Helsinki'), us = faelle('US', 'America/New_York');
  await en('FI Einsatz, Browser de (Land FI → en)', { sprachen: ['de-AT'], antwort: fi.einsatz });
  await en('US Fahrt (Tour), Browser en-US', { sprachen: ['en-US'], antwort: us.tour });
  await en('US Einsatz mehrtägig + Storno', { sprachen: ['en-US'], antwort: us.einsatzMehrtaegig });
  await en('FI Bericht', { sprachen: ['en'], antwort: fi.bericht });
  await en('AT Wetter, ?l=en', { sprachen: ['de-AT'], suche: '?l=en', antwort: faelle('AT', 'Europe/Vienna').wetter });
  await en('nicht gefunden, Browser en', { sprachen: ['en-GB'], antwort: OHNE_LAND.nichtGefunden });
  await en('gedrosselt, Browser en', { sprachen: ['en-GB'], antwort: OHNE_LAND.gedrosselt });
  await en('AT Einsatz, Browser en (→ deutsch, Umschalter „English“)', { sprachen: ['en-GB'], antwort: faelle('AT', 'Europe/Vienna').einsatz });
  await en('sprache=en (SQL Stufe 2), Land AT', { sprachen: ['de-AT'], antwort: Object.assign(faelle('AT', 'Europe/Vienna').einsatz, { sprache: 'en' }) });
  process.exit(fehler ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
