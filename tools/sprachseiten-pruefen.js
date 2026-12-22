/* Prüfung der Startseiten je Sprache (en/ von Hand, fr/ … da/ aus tools/sprachseiten.js) und der hreflang-Gruppe.
 *
 *   node tools/sprachseiten-pruefen.js               prüft den Stand im Arbeitsverzeichnis
 *   node tools/sprachseiten-pruefen.js --gegenprobe  baut absichtlich Fehler ein und erwartet, dass jeder erkannt wird
 *   node tools/sprachseiten-pruefen.js --app-texte <mobile/src/i18n der App>
 *                                                    zusätzlich: tools/sprachseiten-app-texte.json = Stand der App
 *
 * Geprüft wird (Exit-Code 1 bei jedem Fehler):
 *  - keine Wetter-Funktionen außerhalb eines gekennzeichneten Abschnitts <section … data-nur-dach> (nur auf en/ erlaubt,
 *    höchstens einer, Überschrift nennt Deutschland/Österreich/Schweiz); auch nicht in title, meta, og, alt, JSON-LD
 *  - keine Preise/Währungen, keine Rechtsbehauptungen (Gericht, rechtssicher, Pflicht, Garantie, Beweis …) je Sprache,
 *    keine KI-Hinweise, keine deutschen Reste auf fremdsprachigen Seiten, kein undefined/NaN/{{
 *  - Längen: <title> ≤ 70, meta description 50–160 Zeichen, genau ein <h1>
 *  - html lang, canonical, og:url/og:locale/og:image, hreflang-Gruppe vollständig und auf allen Seiten gleich
 *    (de, en, 12 Sprachen, x-default)
 *  - Links: jedes interne Ziel gibt es im Zweig (Datei und #Anker), Google Play mit hl der Sprache, Mail nur
 *    support@dexware.app und info@dexware.app (Kontakt wie im Impressum, samt Telefon), fremde Adressen nur aus einer Liste; Rechtstexte in der Sprache der Seite (/<code>/…, Liste
 *    RECHT_EIGEN; die Dateien müssen im Zweig liegen), sonst /en/…; nie die deutschen Seiten und auf Seiten mit eigenen
 *    Rechtstexten nie die englischen; Hinweis „privates Produkt, keine Rechtsberatung“ vorhanden
 *  - PDFs: jede Seite (en + 12) verlinkt genau einmal /assets/einfuehrung-<code>.pdf und /assets/fahrer-<code>.pdf, die Datei
 *    gibt es im Zweig, sie beginnt mit %PDF- und ist ≤ 3 MB; Linktext = Beschriftung + Unterzeile der App
 *    (tools/sprachseiten-app-texte.json); kein PDF einer anderen Sprache und keins der deutschen (en: dazu nur das
 *    Beispiel-Nachweis-PDF); Rechtstext-Links (12 Sprachen) beschriftet wie in der App, „(EN)“ nur bei /en/…
 *  - „Verträge hier kündigen“ / „Vertrag widerrufen“ je Seite genau einmal auf dexware.app/<code>/… ?app=winterdex,
 *    Wortlaut aus tools/vertrag-links.json; nie die deutsche Seite dexware.app/kuendigen.html bzw. widerrufen.html
 *  - index.html (Deutsch): bis auf die hreflang-Zeilen und den Fußzeilen-Link „English“ Zeichen für Zeichen wie die
 *    Startseite des zuletzt übernommenen main-Stands (DE_REF; nach jedem Übernehmen von main nachziehen); der Link
 *    „English“ steht genau einmal darin
 *  - sitemap.xml: jede Startseite mit allen Alternativen; llms.txt nennt alle Sprachseiten
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { PDF_SCHLUESSEL, RECHT_SCHLUESSEL, SCHLUESSEL, appTexteLesen } = require('./app-texte');

const ROOT = path.join(__dirname, '..');
const BASIS = 'https://winterdex.dexware.app';
const DE_REF = '8c07f12'; // 22.12.2026: Abschnitt „In Bildern“, Wetter-Abschnitt mit aktuellen Bildschirmen
const CODES = ['de', 'en', 'fr', 'it', 'nl', 'pl', 'cs', 'hu', 'ro', 'bg', 'fi', 'sv', 'nb', 'da'];
const SEITEN = CODES.filter((c) => c !== 'de');
const HL = { en: 'en', fr: 'fr', it: 'it', nl: 'nl', pl: 'pl', cs: 'cs', hu: 'hu', ro: 'ro', bg: 'bg', fi: 'fi', sv: 'sv', nb: 'no', da: 'da' };
const pfad = (c) => (c === 'de' ? '/' : `/${c}/`);
const X_DEFAULT = '/en/';
const RECHT_DATEIEN = ['imprint', 'privacy', 'terms', 'dpa', 'delete-account'];
/** Sprachen mit eigenen Rechtstexten unter /<code>/ (Reihenfolge der Links wie RECHT_SCHLUESSEL in tools/app-texte.js) */
const RECHT_EIGEN = new Set(['fr', 'it', 'nl', 'pl', 'cs', 'hu', 'ro', 'bg', 'fi', 'sv', 'nb', 'da']);
/** Soll-Ziele der Rechtstext-Links einer Seite (en und Sprachen ohne eigene Rechtstexte: /en/…) */
const rechtSoll = (c) => RECHT_DATEIEN.map((d) => `/${RECHT_EIGEN.has(c) ? c : 'en'}/${d}.html`);
const RECHT_EN_SEITE = /^\/en\/(imprint|privacy|terms|dpa|delete-account)\.html(?:[?#]|$)/u;
const VERTRAG = JSON.parse(fs.readFileSync(path.join(__dirname, 'vertrag-links.json'), 'utf8'));
const RECHT_DE = /(?:^|\/)(impressum|datenschutz|agb|avv|konto-loeschung)\.html/;
const PDF_MAX = 3 * 1024 * 1024;
/** en verlinkt zusätzlich das (deutsche) Beispiel-Nachweis-PDF, so beschriftet */
const PDF_EN_EXTRA = ['/assets/beispiel-nachweis.pdf'];

// ------------------------------------------------------------------------------------------------ Wortlisten
/** Wetter-Funktionen, die es nur für Betriebe in DE/AT/CH gibt (Frühwarnung, Wecker, Wetter-Guide, amtliche Warnungen …) */
const WETTER_ALLE = /GeoSphere|\bDWD\b|Deutscher Wetterdienst|MeteoSwiss|MeteoSchweiz|ICON-D2|Open-Meteo|Heute Nacht|Glätte|Schnee-Wecker|Frühwarnung|Wetter-Guide/iu;
const WETTER = {
  en: /ice warning|early warning|snow alarm|black ice|frost warning|forecast|weather (?:alert|notice|warning|guide)|official warning|tonight|alarm(?! clock at the job time)|\bwake/iu,
  fr: /préalerte|alerte|guide météo|avertissement|réveil|prévision/iu,
  it: /preallerta|allerta|guida meteo|avvisi ufficiali|sveglia|previsio/iu,
  nl: /waarschuwing|weergids|wekker|voorspelling/iu,
  pl: /ostrzeż|przewodnik pogod|budzik|prognoz/iu,
  cs: /varování|výstrah|průvodce počasím|budík|předpověď/iu,
  hu: /figyelmeztetés|riasztás|időjárás-kalauz|ébreszt|előrejelzés/iu,
  ro: /avertizare|alertă|ghid meteo|deșteptător|alarmă|prognoz/iu,
  bg: /предупреждени|будилник|метеопътевод|прогноз/iu,
  fi: /varoitus|sääopas|herätys|ennuste/iu,
  sv: /varning|väderguide|väckning|väckarklock|prognos/iu,
  nb: /varsel|værguide|vekking|vekkerklokk|prognose/iu,
  da: /varsel|vejrguide|vækning|vækkeur|prognose/iu,
};
/** Rechtsbehauptungen (gelten auf der ganzen Seite, auch im DACH-Abschnitt) */
const RECHT_ALLE = /gerichtsfest|rechtssicher|vorgeschrieben|gesetzeskonform/iu;
const RECHT = {
  en: /\bcourt|legally|compliant|mandatory|required by law|guarantee|evidence|liabilit|\bliable/iu,
  fr: /tribunal|juridiquement|conforme|obligatoire|exigé|garanti|preuve/iu,
  it: /tribunal|giuridicamente|a norma|obbligatori|garanti|prova legale/iu,
  nl: /rechtbank|rechter|juridisch sluitend|rechtsgeldig|verplicht|gegarandeerd|bewijs/iu,
  pl: /(?<!\p{L})sąd|(?<!\p{L})prawnie|obowiązkow|wymagan\p{L}* prawem|gwarant|dowód/iu,
  cs: /(?<!\p{L})soud|(?<!\p{L})právně|povinn|zaručen|garant|důkaz/iu,
  hu: /bíróság|jogilag|kötelező|garantál|bizonyíték/iu,
  ro: /instanț|obligatori|garantat|probă/iu,
  bg: /(?<!\p{L})съд(?!\p{L})|съдебн|задължителн|гаранти|доказателств/iu,
  fi: /tuomioistuin|oikeudess|juridisesti|pakollinen|taata|taattu|todiste/iu,
  sv: /domstol|rättssäker|juridiskt hållbar|obligatorisk|garanter|bevis/iu,
  nb: /domstol|(?<!\p{L})retten(?!\p{L})|rettssikker|juridisk holdbar|obligatorisk|garanter|bevis/iu,
  da: /domstol|(?<!\p{L})retten(?!\p{L})|retssikker|juridisk holdbar|obligatorisk|garanter|bevis/iu,
};
const PREIS = /[€$£¥]|\b(?:EUR|USD|GBP|CHF|PLN|CZK|HUF|RON|BGN|SEK|NOK|DKK)\b|\d+[.,]\d{2}(?!\d)|\d\s?(?:zł|Kč|Ft|lei|лв|kr)\b/u;
const KI = /\b(?:KI|AI|IA|ИИ)\b|künstliche Intelligenz|artificial intelligence|intelligence artificielle|intelligenza artificiale|kunstmatige intelligentie|tekoäly/u;
/** deutsche Wörter, die auf fremdsprachigen Seiten nichts verloren haben („Winterdienst“ ist auch Niederländisch) */
const DEUTSCH = /Glätte|Frühwarnung|Einsatz|Nachweis|Objekte\b|Streu|Räum|Gemeinde|Mitarbeiter|Hausverwaltung|Datenschutz|Impressum(?!sz)|\bAGB\b|\bAVV\b/u;
const KAPUTT = /undefined|NaN|\{\{|\}\}|TODO|XXX/;
/** fremde Adressen (Host) — die Wetterdienste nur im DACH-Abschnitt */
const FREMD_OK = new Set(['dexware.app', 'dashboard.dexware.app', 'play.google.com']);
const FREMD_DACH = new Set(['data.hub.geosphere.at', 'opendata.dwd.de', 'opendatadocs.meteoswiss.ch', 'open-meteo.com', 'creativecommons.org', 'aviationweather.gov']);
/** Hinweis „privates Produkt, keine Rechtsberatung“ (en: von Hand, sonst der Store-Satz der Sprache, siehe unten) */
const HINWEIS_EN = [/private product of Dexware/u, /not legal advice/iu];

// ------------------------------------------------------------------------------------------------ Hilfen
const lesen = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const entity = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/giu, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e] ?? m));
const DACH_RE = /<section\b[^>]*\bdata-nur-dach\b[^>]*>[\s\S]*?<\/section>/gu;

/** sichtbarer Text + Texte aus title/meta/og/alt/aria-label/JSON-LD */
function texte(html) {
  const teile = [];
  for (const m of html.matchAll(/<title>([\s\S]*?)<\/title>/gu)) teile.push(m[1]);
  for (const m of html.matchAll(/<meta\s+(?:name|property)="(?:description|og:title|og:description|twitter:[a-z]+)"\s+content="([^"]*)"/gu)) teile.push(m[1]);
  for (const m of html.matchAll(/\s(?:alt|aria-label|title)="([^"]*)"/gu)) teile.push(m[1]);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gu)) {
    const sammeln = (o) => { if (typeof o === 'string') { if (!/^https?:/.test(o)) teile.push(o); } else if (o && typeof o === 'object') Object.values(o).forEach(sammeln); };
    sammeln(JSON.parse(m[1]));
  }
  const body = html.replace(/<head>[\s\S]*?<\/head>/u, ' ').replace(/<script[\s\S]*?<\/script>/gu, ' ').replace(/<style[\s\S]*?<\/style>/gu, ' ')
    .replace(/<!--[\s\S]*?-->/gu, ' ').replace(/<[^>]+>/gu, ' ');
  teile.push(body);
  return entity(teile.join('\n')).replace(/[ \t  ]+/gu, ' ');
}

/** href/src/content-URLs mit Position */
function links(html) {
  const l = [];
  for (const m of html.matchAll(/\s(href|src)="([^"]*)"/gu)) l.push(entity(m[2]));
  for (const m of html.matchAll(/<meta\s+(?:name|property)="(?:og:url|og:image|twitter:image)"\s+content="([^"]*)"/gu)) l.push(entity(m[1]));
  return l;
}

/** URL (absolut auf BASIS oder ab /) → Datei im Zweig + Anker */
function ziel(url, vonDatei) {
  let u = url.startsWith(BASIS) ? url.slice(BASIS.length) || '/' : url;
  let anker = '';
  const h = u.indexOf('#');
  if (h >= 0) { anker = u.slice(h + 1); u = u.slice(0, h); }
  u = u.split('?')[0];
  if (u === '') return { datei: vonDatei, anker };
  if (!u.startsWith('/')) u = path.posix.join(path.posix.dirname('/' + vonDatei.replace(/\\/g, '/')), u);
  const datei = (u.endsWith('/') ? u + 'index.html' : u).slice(1);
  return { datei, anker };
}

// ------------------------------------------------------------------------------------------------ Prüfung
/** sichtbarer Text eines HTML-Stücks, Leerraum zusammengefasst */
const klartext = (html) => entity(html.replace(/<[^>]+>/gu, ' ')).replace(/[\s\u00a0\u202f]+/gu, ' ').trim();

/** dateien: Name → Inhalt, null = Datei fehlt (für die Gegenprobe veränderbar); hinweise: Code → Store-Hinweissatz;
 *  app: Code → Beschriftungen aus der App (tools/sprachseiten-app-texte.json) */
function pruefen(dateien, hinweise, app) {
  const fehler = [];
  const f = (wo, was) => fehler.push(`${wo}: ${was}`);
  const gibt = (datei) => (datei in dateien ? dateien[datei] !== null : fs.existsSync(path.join(ROOT, datei)));
  const inhalt = (datei) => (datei in dateien ? dateien[datei] : lesen(path.join(ROOT, datei)));
  /** PDF-Kopf und Größe (Gegenprobe: Inhalt als Zeichenkette) */
  const pdfFehler = (datei) => {
    if (datei in dateien) return String(dateien[datei]).startsWith('%PDF-') ? null : 'kein PDF (Kopf ≠ %PDF-)';
    const voll = path.join(ROOT, datei);
    const fd = fs.openSync(voll, 'r');
    const kopf = Buffer.alloc(5);
    fs.readSync(fd, kopf, 0, 5, 0);
    fs.closeSync(fd);
    if (kopf.toString('latin1') !== '%PDF-') return 'kein PDF (Kopf ≠ %PDF-)';
    const groesse = fs.statSync(voll).size;
    return groesse > PDF_MAX ? `${(groesse / 1048576).toFixed(2)} MB (> 3 MB)` : null;
  };
  for (const c of SEITEN) {
    if (!app[c]) { f('tools/sprachseiten-app-texte.json', `Sprache ${c} fehlt`); continue; }
    for (const k of SCHLUESSEL) if (typeof app[c][k] !== 'string' || !app[c][k].trim()) f('tools/sprachseiten-app-texte.json', `${c}: ${k} fehlt`);
  }
  const SOLL_GRUPPE = [...CODES.map((c) => `${c}=${BASIS}${pfad(c)}`), `x-default=${BASIS}${X_DEFAULT}`].join(' ');
  const gruppe = (html) => [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)" \/>/gu)].map((m) => `${m[1]}=${m[2]}`).join(' ');

  for (const c of SEITEN) {
    const datei = `${c}/index.html`;
    if (!gibt(datei)) { f(datei, 'fehlt'); continue; }
    const html = inhalt(datei);
    // --- Kopf
    if (!html.startsWith('<!DOCTYPE html>')) f(datei, 'kein <!DOCTYPE html> am Anfang');
    if (!new RegExp(`<html lang="${c}"[ >]`).test(html)) f(datei, `html lang ist nicht „${c}“`);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/u)?.[1];
    if (canonical !== `${BASIS}/${c}/`) f(datei, `canonical „${canonical}“`);
    if (html.match(/<meta property="og:url" content="([^"]+)"/u)?.[1] !== canonical) f(datei, 'og:url ≠ canonical');
    if (!/<meta property="og:locale" content="[a-z]{2}_[A-Z]{2}"/u.test(html)) f(datei, 'og:locale fehlt');
    if (gruppe(html) !== SOLL_GRUPPE) f(datei, `hreflang-Gruppe „${gruppe(html)}“`);
    const titel = entity(html.match(/<title>([\s\S]*?)<\/title>/u)?.[1] ?? '');
    if (titel.length < 10 || titel.length > 70) f(datei, `<title> ${titel.length} Zeichen („${titel}“)`);
    const beschr = entity(html.match(/<meta name="description" content="([^"]*)"/u)?.[1] ?? '');
    if (beschr.length < 50 || beschr.length > 160) f(datei, `meta description ${beschr.length} Zeichen`);
    if ((html.match(/<h1[\s>]/gu) ?? []).length !== 1) f(datei, 'nicht genau ein <h1>');
    // --- DACH-Abschnitt
    const dach = html.match(DACH_RE) ?? [];
    if (dach.length > (c === 'en' ? 1 : 0)) f(datei, `${dach.length} DACH-Abschnitte (erlaubt: ${c === 'en' ? 1 : 0})`);
    for (const d of dach) if (!/Germany, Austria and Switzerland/u.test(texte(d).split('.')[0] + texte(d))) f(datei, 'DACH-Abschnitt nennt Deutschland, Österreich und Schweiz nicht');
    // 19.12.2026 Wetter im Ausland: Karte „Tonight“ überall, Frühwarnung/Wecker/amtlich nur DE/AT/CH — die Überschrift nennt die drei Länder
    for (const d of dach) if (!/<h2>[^<]*only in Germany, Austria and Switzerland/iu.test(d)) f(datei, 'DACH-Abschnitt: Überschrift ohne „… only in Germany, Austria and Switzerland“');
    const ohneDach = html.replace(DACH_RE, ' ');
    const text = texte(ohneDach);
    // 22.12.2026: Die Karte „Heute Nacht“ gibt es überall. Nur ihr Bild im Abschnitt #bilder (Bild 2 je Sprache, Wortlaut wie im Store)
    // darf eine Vorhersage nennen; Frühwarnung, Wecker und amtliche Warnungen bleiben auch dort verboten (WETTER_ALLE).
    const textWetter = texte(ohneDach.replace(new RegExp(`<figure class="sk-f">(?:(?!</figure>)[\\s\\S])*?/sprachen/${c}-2\\.webp(?:(?!</figure>)[\\s\\S])*?</figure>`), ' '));
    const textGanz = texte(html);
    // --- Wörter
    const treffer = (re, t) => { const m = t.match(re); return m ? `„${m[0]}“ … ${t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/gu, ' ')}` : null; };
    let x;
    if ((x = treffer(WETTER_ALLE, text)) || (x = treffer(WETTER[c], textWetter))) f(datei, `Wetter-Funktion außerhalb des DACH-Abschnitts: ${x}`);
    if ((x = treffer(RECHT_ALLE, textGanz)) || (x = treffer(RECHT[c], textGanz))) f(datei, `Rechtsbehauptung: ${x}`);
    if ((x = treffer(PREIS, textGanz))) f(datei, `Preis: ${x}`);
    if ((x = treffer(KI, textGanz))) f(datei, `KI-Hinweis: ${x}`);
    if ((x = treffer(DEUTSCH, text.replace(/\bDeutsch\b/gu, '')))) f(datei, `deutscher Rest: ${x}`);
    if ((x = treffer(KAPUTT, textGanz))) f(datei, `Platzhalter: ${x}`);
    // --- Hinweis privates Produkt / keine Rechtsberatung
    if (c === 'en') { for (const re of HINWEIS_EN) if (!re.test(text)) f(datei, `Hinweis fehlt (${re})`); }
    else if (!hinweise[c] || !text.includes(hinweise[c])) f(datei, 'Store-Hinweis „privates Produkt, keine Rechtsberatung“ fehlt');
    if (!text.includes('support@dexware.app')) f(datei, 'Kontakt support@dexware.app fehlt');
    // --- Links
    const alle = links(html);
    const ausserhalbDach = links(ohneDach);
    let playZahl = 0;
    for (const l of alle) {
      if (l === 'mailto:info@dexware.app' || l === 'tel:+436603741411') continue; // Kontakt wie im Impressum
      if (l.startsWith('mailto:')) { if (!/^mailto:support@dexware\.app(\?|$)/u.test(l)) f(datei, `Mail-Adresse ${l}`); continue; }
      if (l.startsWith('https://') && !l.startsWith(BASIS)) {
        const u = new URL(l);
        if (u.host === 'play.google.com') {
          playZahl++;
          if (u.searchParams.get('id') !== 'com.winterdex.app' || u.searchParams.get('hl') !== HL[c]) f(datei, `Google-Play-Link ohne id/hl=${HL[c]}: ${l}`);
        } else if (FREMD_DACH.has(u.host)) { /* nur im DACH-Abschnitt, siehe unten */ }
        else if (!FREMD_OK.has(u.host)) f(datei, `fremde Adresse ${l}`);
        continue;
      }
      if (/^[a-z]+:/iu.test(l) && !l.startsWith(BASIS)) { f(datei, `unbekanntes Linkziel ${l}`); continue; }
      const z = ziel(l, datei);
      if (!gibt(z.datei)) { f(datei, `Link ins Leere: ${l} (${z.datei})`); continue; }
      if (z.anker && !new RegExp(`\\sid="${z.anker}"`).test(inhalt(z.datei))) f(datei, `Anker fehlt: ${l}`);
      if (RECHT_DE.test(z.datei)) f(datei, `deutsche Rechtsseite verlinkt: ${l}`);
      if (RECHT_EIGEN.has(c) && RECHT_EN_SEITE.test(l)) f(datei, `englische Rechtsseite verlinkt, obwohl es /${c}/… gibt: ${l}`);
    }
    for (const l of ausserhalbDach) if (/^https:\/\//u.test(l) && FREMD_DACH.has(new URL(l).host)) f(datei, `${new URL(l).host} außerhalb des DACH-Abschnitts`);
    if (!playZahl) f(datei, 'kein Google-Play-Link');
    for (const r of rechtSoll(c)) if (!alle.includes(r)) f(datei, `Rechtstext fehlt: ${r}`);
    // --- PDFs je Sprache (Beschriftung wie in der App) und Rechtstext-Beschriftungen
    const anker = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gu)].map((m) => ({ href: entity(m[1].match(/\shref="([^"]*)"/u)?.[1] ?? ''), text: klartext(m[2]) }));
    const a = app[c] ?? {};
    const soll = {};
    for (const [art, [titel, text]] of Object.entries(PDF_SCHLUESSEL)) soll[`/assets/${art}-${c}.pdf`] = `${a[titel]} ${a[text]}`;
    for (const [href, text] of Object.entries(soll)) {
      const da = anker.filter((x) => ziel(x.href, datei).datei === href.slice(1));
      if (da.length !== 1) { f(datei, `PDF-Link ${href} ${da.length}× statt 1×`); continue; }
      if (da[0].text !== text) f(datei, `PDF-Link ${href}: Text „${da[0].text}“ ≠ App „${text}“`);
      if (!gibt(href.slice(1))) f(datei, `PDF-Datei fehlt: ${href}`);
      else { const p = pdfFehler(href.slice(1)); if (p) f(datei, `${href}: ${p}`); }
    }
    const erlaubt = new Set([...Object.keys(soll), ...(c === 'en' ? PDF_EN_EXTRA : [])].map((h) => h.slice(1)));
    for (const l of alle) {
      if (!/\.pdf(?:[?#]|$)/iu.test(l) || /^mailto:/u.test(l)) continue;
      const z = ziel(l, datei).datei;
      if (!erlaubt.has(z)) f(datei, `PDF einer anderen Sprache oder fremdes PDF verlinkt: ${l}`);
    }
    if (c !== 'en') {
      RECHT_SCHLUESSEL.forEach((k, i) => {
        const href = rechtSoll(c)[i];
        const r = anker.filter((x) => x.href === href);
        const text = RECHT_EIGEN.has(c) ? a[k] : `${a[k]} (EN)`;
        if (r.length !== 1) f(datei, `Rechtstext-Link ${href} ${r.length}× statt 1×`);
        else if (r[0].text !== text) f(datei, `Rechtstext-Link ${href}: „${r[0].text}“ ≠ App „${text}“`);
      });
    }
    // --- Verträge kündigen / Vertrag widerrufen: Sprachfassung auf dexware.app, Wortlaut wie dort
    for (const seite of ['kuendigen', 'widerrufen']) {
      const soll = `https://dexware.app/${c}/${seite}.html?app=winterdex`;
      const r = anker.filter((x) => x.href === soll);
      if (r.length !== 1) f(datei, `Link ${soll} ${r.length}× statt 1×`);
      else if (r[0].text !== VERTRAG[c]?.[seite]) f(datei, `Link ${soll}: „${r[0].text}“ ≠ „${VERTRAG[c]?.[seite]}“ (tools/vertrag-links.json)`);
    }
    for (const x of anker) if (/^https:\/\/dexware\.app\/(kuendigen|widerrufen)\.html/u.test(x.href)) f(datei, `deutsche Seite auf dexware.app verlinkt: ${x.href}`);
  }

  // --- Deutsch: nur hreflang-Zeilen und der Link „English“ anders
  const ENGLISH = '<a href="en/" hreflang="en" lang="en">English</a>';
  const ohneHreflang = (t) => t.replace(/\r\n/g, '\n').split('\n').filter((z) => !/^\s*<link rel="alternate" hreflang=/u.test(z)).join('\n').split(ENGLISH).join('');
  const deAlt = execFileSync('git', ['show', `${DE_REF}:index.html`], { cwd: ROOT, encoding: 'utf8' });
  const deNeu = inhalt('index.html');
  if (ohneHreflang(deAlt) !== ohneHreflang(deNeu)) f('index.html', `außer den hreflang-Zeilen und dem Link „English“ geändert (Vergleich mit ${DE_REF})`);
  if (deNeu.split(ENGLISH).length !== 2) f('index.html', 'Fußzeilen-Link „English“ nicht genau einmal');
  if (gruppe(deNeu) !== SOLL_GRUPPE) f('index.html', `hreflang-Gruppe „${gruppe(deNeu)}“`);

  // --- sitemap.xml
  const sm = inhalt('sitemap.xml');
  if ((sm.match(/<url>/gu) ?? []).length !== (sm.match(/<\/url>/gu) ?? []).length) f('sitemap.xml', '<url> und </url> ungleich');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/gu)].map((m) => m[1]);
  if (new Set(locs).size !== locs.length) f('sitemap.xml', 'doppelte <loc>');
  const SOLL_SM = [...CODES.map((c) => `${c}=${BASIS}${pfad(c)}`), `x-default=${BASIS}${X_DEFAULT}`].join(' ');
  for (const c of CODES) {
    const e = sm.split('\n').find((z) => z.includes(`<loc>${BASIS}${pfad(c)}</loc>`));
    if (!e) { f('sitemap.xml', `Eintrag ${pfad(c)} fehlt`); continue; }
    const alt = [...e.matchAll(/hreflang="([^"]+)" href="([^"]+)"/gu)].map((m) => `${m[1]}=${m[2]}`).join(' ');
    if (alt !== SOLL_SM) f('sitemap.xml', `${pfad(c)}: Alternativen „${alt}“`);
  }

  // --- llms.txt
  const llms = inhalt('llms.txt');
  for (const c of SEITEN) if (!llms.includes(`${BASIS}/${c}/`)) f('llms.txt', `${BASIS}/${c}/ fehlt`);
  return fehler;
}

// ------------------------------------------------------------------------------------------------ Ablauf
const daten = JSON.parse(lesen(path.join(__dirname, 'sprachseiten-daten.json')));
const appTexte = JSON.parse(lesen(path.join(__dirname, 'sprachseiten-app-texte.json')));
/** Hinweis-Absatz der Store-Texte (vorletzter Block der Langbeschreibung) */
const hinweise = Object.fromEntries(Object.entries(daten).map(([c, d]) => [c, d.lang.split(/\n{2,}/)[8].replace(/[\s\u00a0\u202f]+/gu, ' ')]));

if (process.argv.includes('--gegenprobe')) {
  const fr = lesen(path.join(ROOT, 'fr/index.html'));
  const en = lesen(path.join(ROOT, 'en/index.html'));
  const de = lesen(path.join(ROOT, 'index.html'));
  const proben = [
    ['Preis', { 'fr/index.html': fr.replace('<h1>', '<h1>19,99 € ') }],
    ['Wetter fr', { 'fr/index.html': fr.replace('</h1>', ' avec préalerte verglas</h1>') }],
    ['Wetter en außerhalb DACH', { 'en/index.html': en.replace('<h2>What WinterDex records', '<h2>Early ice warning and what WinterDex records') }],
    ['Wetter im og-Text', { 'en/index.html': en.replace('<meta property="og:description" content="', '<meta property="og:description" content="Snow alarm. ') }],
    ['Wetterdienst-Link außerhalb DACH', { 'en/index.html': en.replace('<p class="lead">Anything else?', '<p class="lead"><a href="https://opendata.dwd.de">x</a> Anything else?') }],
    ['DACH-Abschnitt auf fr', { 'fr/index.html': fr.replace('<section id="kontakt">', '<section data-nur-dach><h2>Only for businesses in Germany, Austria and Switzerland</h2></section><section id="kontakt">') }],
    ['Rechtsbehauptung en (auch im DACH-Abschnitt)', { 'en/index.html': en.replace('Weather notices are a planning aid', 'Legally binding weather notices') }],
    ['Rechtsbehauptung pl', { 'pl/index.html': lesen(path.join(ROOT, 'pl/index.html')).replace('</h1>', ' – dowód w sądzie</h1>') }],
    ['KI', { 'it/index.html': lesen(path.join(ROOT, 'it/index.html')).replace('</h1>', ' con AI</h1>') }],
    ['deutscher Rest', { 'nl/index.html': lesen(path.join(ROOT, 'nl/index.html')).replace('</h1>', ' Einsatz</h1>') }],
    ['deutsche Rechtsseite', { 'cs/index.html': lesen(path.join(ROOT, 'cs/index.html')).replace('/cs/privacy.html', '/datenschutz.html') }],
    ['englische Rechtsseite statt der eigenen', { 'sv/index.html': lesen(path.join(ROOT, 'sv/index.html')).replace('/sv/terms.html', '/en/terms.html') }],
    ['Link ins Leere', { 'hu/index.html': lesen(path.join(ROOT, 'hu/index.html')).replace('/assets/apps/winterdex.webp', '/assets/apps/fehlt.webp') }],
    ['Anker fehlt', { 'en/index.html': en.replace('href="#faq"', 'href="#gibtsnicht"') }],
    ['Play ohne hl', { 'nb/index.html': lesen(path.join(ROOT, 'nb/index.html')).replace(/&amp;hl=no/u, '') }],
    ['hreflang fehlt', { 'sv/index.html': lesen(path.join(ROOT, 'sv/index.html')).replace(/\n\s*<link rel="alternate" hreflang="da"[^\n]*/u, '') }],
    ['Hinweis fehlt', { 'da/index.html': lesen(path.join(ROOT, 'da/index.html')).replace(hinweise.da.replace(/&/g, '&amp;'), '') }],
    ['Titel zu lang', { 'fi/index.html': lesen(path.join(ROOT, 'fi/index.html')).replace('<title>', '<title>' + 'x'.repeat(80)) }],
    ['Deutsch sichtbar geändert', { 'index.html': de.replace('</h1>', ' </h1>') }],
    ['English-Link weg', { 'index.html': de.replace('<a href="en/" hreflang="en" lang="en">English</a>', '') }],
    ['sitemap ohne Alternative', { 'sitemap.xml': lesen(path.join(ROOT, 'sitemap.xml')).replace(`<xhtml:link rel="alternate" hreflang="bg" href="${BASIS}/bg/"/>`, '') }],
    ['llms.txt ohne Sprache', { 'llms.txt': lesen(path.join(ROOT, 'llms.txt')).replace(`${BASIS}/ro/`, `${BASIS}/xx/`) }],
    ['fremde Mail', { 'ro/index.html': lesen(path.join(ROOT, 'ro/index.html')).replace('mailto:support@dexware.app?subject=WinterDex%20Support', 'mailto:x@example.com') }],
    ['PDF-Link fehlt', { 'fr/index.html': fr.replace(/<a class="doc" href="\/assets\/fahrer-fr\.pdf"[\s\S]*?<\/a>/u, '') }],
    ['PDF-Datei fehlt', { 'assets/fahrer-sv.pdf': null }],
    ['Datei ist kein PDF', { 'assets/einfuehrung-da.pdf': '<!DOCTYPE html>' }],
    ['PDF der falschen Sprache', { 'it/index.html': lesen(path.join(ROOT, 'it/index.html')).replace('/assets/einfuehrung-it.pdf', '/assets/einfuehrung-fr.pdf') }],
    ['deutsches PDF auf fremder Seite', { 'nl/index.html': lesen(path.join(ROOT, 'nl/index.html')).replace('<p class="lead">', '<p class="lead"><a href="/assets/fahrer.pdf">PDF</a> ') }],
    ['PDF-Linktext nicht wie in der App', { 'en/index.html': en.replace('Guide for drivers (PDF)', 'Driver manual (PDF)') }],
    ['Rechtstext-Beschriftung nicht wie in der App', { 'fi/index.html': lesen(path.join(ROOT, 'fi/index.html')).replace('>Tietosuoja</a>', '>Yksityisyys</a>') }],
    ['„(EN)“ an eigener Rechtsseite', { 'nl/index.html': lesen(path.join(ROOT, 'nl/index.html')).replace(/(<a href="\/nl\/dpa\.html"[^>]*>[^<]*)<\/a>/u, '$1 (EN)</a>') }],
    ['Kündigen-Link fehlt', { 'fr/index.html': fr.replace(/<a href="https:\/\/dexware\.app\/fr\/kuendigen\.html\?app=winterdex"[^>]*>[^<]*<\/a>/u, '') }],
    ['Widerrufen auf die deutsche Seite', { 'en/index.html': en.replace('https://dexware.app/en/widerrufen.html?app=winterdex', 'https://dexware.app/widerrufen.html?app=winterdex') }],
    ['Kündigen-Linktext ro „Anulați“', { 'ro/index.html': lesen(path.join(ROOT, 'ro/index.html')).replace('Reziliați contractele aici', 'Anulați contractele aici') }],
  ];
  // Ausgangsstand muss fehlerfrei sein, sonst „erkennt“ jede Probe nur die alten Fehler
  const basis = pruefen({}, hinweise, appTexte);
  if (basis.length) { for (const x of basis) console.log('FEHLER  ' + x); console.log('\nGegenprobe nicht möglich: Ausgangsstand hat Fehler'); process.exit(1); }
  let nichtErkannt = 0;
  for (const [name, aenderung] of proben) {
    const geaendert = Object.entries(aenderung).every(([datei, t]) => t !== lesen(path.join(ROOT, datei)));
    const n = pruefen(aenderung, hinweise, appTexte).length;
    const ok = geaendert && n > 0;
    if (!ok) nichtErkannt++;
    console.log(`${ok ? 'erkannt   ' : 'NICHT ERKANNT'}  ${name}${geaendert ? '' : ' (Änderung griff nicht)'}${ok ? ` (${n})` : ''}`);
  }
  console.log(nichtErkannt ? `\nGEGENPROBE FEHLGESCHLAGEN: ${nichtErkannt} von ${proben.length}` : `\nGegenprobe: alle ${proben.length} eingebauten Fehler erkannt`);
  process.exit(nichtErkannt ? 1 : 0);
}

const fehler = pruefen({}, hinweise, appTexte);
// Stand der App: die übernommenen Beschriftungen müssen noch wortgleich in der App stehen
const appOrdner = process.argv.includes('--app-texte') ? process.argv[process.argv.indexOf('--app-texte') + 1] : null;
if (appOrdner) {
  const frisch = appTexteLesen(appOrdner, SEITEN);
  for (const c of SEITEN) for (const k of SCHLUESSEL) {
    if (frisch[c][k] !== appTexte[c]?.[k]) fehler.push(`tools/sprachseiten-app-texte.json: ${c} ${k} „${appTexte[c]?.[k]}“, App jetzt „${frisch[c][k]}“ → node tools/sprachseiten.js --app-texte <ordner>`);
  }
}
for (const x of fehler) console.log('FEHLER  ' + x);
console.log(fehler.length ? `\n${fehler.length} Fehler` : `alles grün: ${SEITEN.length} Sprachseiten, index.html nur hreflang, sitemap.xml, llms.txt`);
process.exit(fehler.length ? 1 : 0);
