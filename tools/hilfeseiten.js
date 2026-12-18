/* Hilfeseite je Sprache (hilfe.html, /<code>/support.html): Anschrift, E-Mail und Telefon wie im Impressum der Sprache, dazu
 * kurze Hilfe zu Anmeldung, Abo und Konto löschen. Support-Adresse im App Store.
 *
 *   node tools/hilfeseiten.js                       alle Seiten neu schreiben
 *   node tools/hilfeseiten.js --app-texte <ordner>  vorher die Beschriftungen aus der App übernehmen (<ordner> =
 *                                                   mobile/src/i18n der WinterDex-App)
 *   node tools/hilfeseiten.js --pruefen             nur prüfen, nichts schreiben (Exit-Code 1 bei jedem Fehler)
 *
 * Kopf, Aussehen und Kopfzeile kommen von der Seite „Konto löschen“ derselben Sprache, Anschrift und Kontakt wörtlich aus dem
 * Impressum, Texte aus hilfeseiten-texte.js. Kein Link auf die Startseite (dort stehen Läden und Preise). noindex: Hilfe für Kunden, kein Suchtreffer; nicht in sitemap.xml. */
'use strict';
const fs = require('fs');
const path = require('path');
const { appTexteLesen } = require('./app-texte');
const impressumKontakt = require('./impressum-kontakt');

const ROOT = path.join(__dirname, '..');
const BASIS = 'https://winterdex.dexware.app';
const TEXTE = require('./hilfeseiten-texte');
const APP_TEXTE = path.join(__dirname, 'hilfeseiten-app-texte.json');
const CODES = ['de', 'en', 'fr', 'it', 'nl', 'pl', 'cs', 'hu', 'ro', 'bg', 'fi', 'sv', 'nb', 'da'];
/** Name in den Texten → Schlüssel im Wörterbuch der App */
const SCHLUESSEL = {
  vergessen: 'konto.auth.vergessen',
  nochmal: 'konto.mail.erneutSenden',
  einstellungen: 'app.tab.einstellungen',
  verwalten: 'einstellungen.abo.verwalten',
  freischalten: 'einstellungen.abo.freischalten',
  wiederherstellen: 'kauf.wiederherstellen.knopf',
  konto: 'einstellungen.recht.kontoLoeschen',
  impressum: 'einstellungen.recht.impressum',
  datenschutz: 'einstellungen.recht.datenschutz',
};
const datei = (c) => (c === 'de' ? 'hilfe.html' : `${c}/support.html`);
const loeschSeite = (c) => (c === 'de' ? 'konto-loeschung.html' : `${c}/delete-account.html`);
const impressum = (c) => (c === 'de' ? 'impressum.html' : `${c}/imprint.html`);
const datenschutz = (c) => (c === 'de' ? 'datenschutz.html' : `${c}/privacy.html`);
const lesen = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function eins(s, re, neu, wo) {
  const n = (s.match(new RegExp(re.source, re.flags.replace('g', '') + 'g')) || []).length;
  if (n !== 1) throw new Error(`${wo}: ${re} ${n}-mal gefunden`);
  return s.replace(re, () => neu);
}

function seite(c, app) {
  const t = TEXTE[c];
  const [auf, zu] = t.zeichen;
  const satz = (s) =>
    html(s)
      .replace(/\{(\w+)\}/g, (_, n) => {
        const wert = n === 'apple' ? t.apple : app[SCHLUESSEL[n]];
        if (!wert) throw new Error(`${c}: Beschriftung ${n} fehlt`);
        return `${auf}${html(wert)}${zu}`;
      })
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const url = `${BASIS}/${datei(c)}`;
  const wo = loeschSeite(c);
  let s = lesen(wo);
  s = eins(s, /<title>[^<]*<\/title>/, `<title>${html(t.titel)} — WinterDex</title>`, wo);
  s = eins(s, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${html(t.desc)}" />`, wo);
  s = eins(s, /<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, follow" />', wo);
  s = eins(s, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, wo);
  s = eins(
    s,
    /(?: {2}<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>\n)+/,
    [...CODES.map((x) => [x, datei(x)]), ['x-default', datei('de')]].map(([x, d]) => `  <link rel="alternate" hreflang="${x}" href="${BASIS}/${d}" />\n`).join(''),
    wo
  );
  s = eins(s, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${html(t.titel)} — WinterDex" />`, wo);
  s = eins(s, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${html(t.desc)}" />`, wo);
  s = eins(s, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, wo);
  s = s.replace(/ {2}<script type="application\/ld\+json">[\s\S]*?<\/script>\n/g, '');
  if (c !== 'de') {
    s = eins(s, /<a class="lang-switch" href="[^"]*"/, '<a class="lang-switch" href="/hilfe.html"', wo);
    s = eins(s, /\n {4}<p class="translation"[^\n]*<\/p>\n/, '', wo);
    s = eins(s, /<a class="brand" href="[^"]*">WinterDex<\/a>/, '<span class="brand">WinterDex</span>', wo);
  }
  const kontakt = impressumKontakt(c, '<br/>');
  const liste = (...n) => `<ul>\n${n.map((x) => `      <li>${satz(t[x])}</li>`).join('\n')}\n    </ul>`;
  const inhalt = `<h1>${html(t.titel)}</h1>
    <p>${html(t.intro)}</p>

    <h2 id="kontakt">${html(t.kontakt)}</h2>
    <p>${kontakt.anschrift}</p>
    <p>${kontakt.kontakt}</p>

    <h2 id="anmeldung">${html(t.anmelden)}</h2>
    ${liste('a1', 'a2', 'a3')}

    <h2 id="abo">${html(t.abo)}</h2>
    ${liste('b1', 'b2', 'b3', 'b4')}

    <h2 id="konto">${html(t.loeschen)}</h2>
    ${liste('c1', 'c2', 'c3')}
    <p><a href="/${loeschSeite(c)}">${html(t.mehr)}</a></p>

    <p class="muted" style="margin-top:28px"><a href="/${impressum(c)}">${html(app[SCHLUESSEL.impressum])}</a> · <a href="/${datenschutz(c)}">${html(app[SCHLUESSEL.datenschutz])}</a></p>
  </div>
</body>
</html>
`;
  return s.slice(0, s.indexOf('<h1>')) + inhalt;
}

/** Nichts, was im App Store stört: andere Läden, Preise, andere Apps von uns; dazu Reste und Längen */
function pruefen(c, s) {
  const f = [];
  const text = s.replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
  if (/google\s*play|play\s*store|android|paddle|€|\beur\b|\bsuite\b/i.test(text)) f.push('anderer Laden oder Preis');
  if (/\b(?!WinterDex)[A-ZÄÖÜ][a-zäöü]+Dex\b/.test(text)) f.push('andere App');
  if (/href="(\/|\/[a-z]{2}\/|index\.html)"/.test(s)) f.push('Link auf die Startseite');
  if (/undefined|NaN|\{|\}|\*\*/.test(text)) f.push('Platzhalter');
  const d = s.match(/name="description" content="([^"]*)"/)[1];
  if (d.length < 50 || d.length > 160) f.push(`Beschreibung ${d.length} Zeichen`);
  if ((s.match(/<h1>/g) || []).length !== 1) f.push('h1');
  if (!s.includes(`<html lang="${c}">`)) f.push('lang');
  for (const [, l] of s.matchAll(/href="(\/[^"#?]*)/g)) if (!fs.existsSync(path.join(ROOT, l.endsWith('/') ? l + 'index.html' : l)) && l !== '/' + datei(c) && l !== '/hilfe.html') f.push(`Ziel fehlt: ${l}`);
  return f;
}

const arg = process.argv.slice(2);
if (arg.includes('--app-texte')) {
  const ordner = path.resolve(arg[arg.indexOf('--app-texte') + 1]);
  fs.writeFileSync(APP_TEXTE, JSON.stringify(appTexteLesen(ordner, CODES, Object.values(SCHLUESSEL)), null, 2) + '\n');
}
const app = JSON.parse(fs.readFileSync(APP_TEXTE, 'utf8'));
let fehler = 0;
for (const c of CODES) {
  const s = seite(c, app[c]);
  const f = pruefen(c, s);
  if (arg.includes('--pruefen')) {
    if (!fs.existsSync(path.join(ROOT, datei(c))) || lesen(datei(c)) !== s) f.push('Seite nicht aktuell (node tools/hilfeseiten.js)');
  } else fs.writeFileSync(path.join(ROOT, datei(c)), s);
  fehler += f.length;
  console.log(`${f.length ? 'FEHLER' : 'ok    '} ${datei(c)}${f.length ? ': ' + f.join('; ') : ''}`);
}
process.exit(fehler ? 1 : 0);
