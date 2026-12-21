/* WinterDex – schlanke Startseiten je Sprache (/<code>/index.html) aus den Play-Store-Texten, dazu die hreflang-Gruppe
 * aller Startseiten und die Einträge in sitemap.xml.
 *
 *   node tools/sprachseiten.js                          Seiten aus tools/sprachseiten-daten.json neu schreiben
 *   node tools/sprachseiten.js --store-texte <ordner>   vorher Titel, Kurz- und Langbeschreibung aus <ordner>/<code>.md
 *                                                       (Ausgabe des Store-Text-Generators) in die Daten übernehmen
 *   node tools/sprachseiten.js --app-texte <ordner>     vorher die Beschriftungen aus der App übernehmen (<ordner> =
 *                                                       mobile/src/i18n der WinterDex-App, tools/app-texte.js)
 *   node tools/sprachseiten.js --og                     zusätzlich /<code>/og-image.png (Microsoft Edge, tools/gen-og.js)
 *
 * Inhalt je Seite = Store-Text der Sprache (gleiche Aussagen wie bei Google Play: keine Preise, keine Rechtsbehauptungen,
 * keine Wetter-Funktionen, die es außerhalb DE/AT/CH nicht gibt). Rechtstexte in der Sprache der Seite (/<code>/imprint.html,
 * privacy.html, terms.html, dpa.html, delete-account.html; Liste RECHT_EIGEN), sonst die englische Fassung /en/… mit „(EN)“.
 * Beschriftungen der Rechtstexte und der PDF-Links (Einführung, Fahrer-Anleitung je Sprache unter
 * /assets/einfuehrung-<code>.pdf und /assets/fahrer-<code>.pdf) wortgleich aus der App: tools/sprachseiten-app-texte.json.
 * „Verträge hier kündigen“ und „Vertrag widerrufen“ (§ 312k BGB, § 356a BGB) auf die Sprachfassung von dexware.app
 * (/<code>/kuendigen.html bzw. widerrufen.html?app=winterdex), Wortlaut wie dort: tools/vertrag-links.json.
 * Deutsch (index.html): nur die hreflang-Zeilen werden ersetzt, sonst nichts. en/index.html ist von Hand geschrieben; hier
 * nur dessen hreflang-Zeilen, die Sprachliste in der Fußzeile und die PDF-Links (<!-- pdf:start --> … <!-- pdf:end -->).
 * Prüfung danach: node tools/sprachseiten-pruefen.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { PDF_SCHLUESSEL, RECHT_SCHLUESSEL, appTexteLesen } = require('./app-texte');
const impressumKontakt = require('./impressum-kontakt');

const ROOT = path.join(__dirname, '..');
const BASIS = 'https://winterdex.dexware.app';
const DATEN = path.join(__dirname, 'sprachseiten-daten.json');
const APP_TEXTE = path.join(__dirname, 'sprachseiten-app-texte.json');
const HEUTE = '2026-12-17';

/** Reihenfolge = Reihenfolge der hreflang-Gruppe und der Sprachliste. latin1: Inter (nur Latin-Teil) reicht für alle Zeichen. */
const SPRACHEN = {
  de: { name: 'Deutsch', pfad: '/' },
  en: { name: 'English', pfad: '/en/' },
  fr: { name: 'Français', og: 'fr_FR', hl: 'fr', latin1: true },
  it: { name: 'Italiano', og: 'it_IT', hl: 'it', latin1: true },
  nl: { name: 'Nederlands', og: 'nl_NL', hl: 'nl', latin1: true },
  pl: { name: 'Polski', og: 'pl_PL', hl: 'pl' },
  cs: { name: 'Čeština', og: 'cs_CZ', hl: 'cs' },
  hu: { name: 'Magyar', og: 'hu_HU', hl: 'hu' },
  ro: { name: 'Română', og: 'ro_RO', hl: 'ro' },
  bg: { name: 'Български', og: 'bg_BG', hl: 'bg' },
  fi: { name: 'Suomi', og: 'fi_FI', hl: 'fi', latin1: true },
  sv: { name: 'Svenska', og: 'sv_SE', hl: 'sv', latin1: true },
  nb: { name: 'Norsk bokmål', og: 'nb_NO', hl: 'no', latin1: true },
  da: { name: 'Dansk', og: 'da_DK', hl: 'da', latin1: true },
};
/** Überschrift über Anschrift, E-Mail und Telefon (Zeilen selbst: wörtlich aus dem Impressum, tools/impressum-kontakt.js) */
const KONTAKT_TITEL = {
  fr: 'Contact et assistance', it: 'Contatti e assistenza', nl: 'Contact en ondersteuning', pl: 'Kontakt i pomoc', cs: 'Kontakt a podpora', hu: 'Kapcsolat és segítség',
  ro: 'Contact și asistență', bg: 'Контакт и помощ', fi: 'Yhteystiedot ja tuki', sv: 'Kontakt och support', nb: 'Kontakt og hjelp', da: 'Kontakt og hjælp',
};
const CODES = Object.keys(SPRACHEN);
const NEU = CODES.filter((c) => c !== 'de' && c !== 'en');
const pfad = (c) => SPRACHEN[c].pfad ?? `/${c}/`;
/** Sprachen mit eigener Einführung und Fahrer-Anleitung als PDF (wie in der App: alle außer Deutsch) */
const PDF_CODES = CODES.filter((c) => c !== 'de');
/** Rechtstexte (Dateinamen wie unter /en/): Reihenfolge wie RECHT_SCHLUESSEL in tools/app-texte.js */
const RECHT_DATEIEN = ['imprint', 'privacy', 'terms', 'dpa', 'delete-account'];
/** Sprachen mit eigenen Rechtstexten unter /<code>/ (übersetzte Seiten seit 18.12.2026). Jede andere Sprache außer Deutsch
 *  verlinkt die englische Fassung /en/… mit „(EN)“. */
const RECHT_EIGEN = new Set(['fr', 'it', 'nl', 'pl', 'cs', 'hu', 'ro', 'bg', 'fi', 'sv', 'nb', 'da']);
const rechtLinks = (c, app) =>
  RECHT_SCHLUESSEL.map((k, i) => (RECHT_EIGEN.has(c)
    ? `<a href="/${c}/${RECHT_DATEIEN[i]}.html" hreflang="${c}">${esc(app[k])}</a>`
    : `<a href="/en/${RECHT_DATEIEN[i]}.html" hreflang="en">${esc(app[k])} (EN)</a>`)).join('');
/** Verträge kündigen / Vertrag widerrufen: Sprachfassung auf dexware.app (gleiche Ordner wie unsere Sprachcodes) */
const VERTRAG = JSON.parse(fs.readFileSync(path.join(__dirname, 'vertrag-links.json'), 'utf8'));
const vertragLinks = (c) =>
  `<a href="https://dexware.app/${c}/kuendigen.html?app=winterdex" hreflang="${c}">${esc(VERTRAG[c].kuendigen)}</a>` +
  `<a href="https://dexware.app/${c}/widerrufen.html?app=winterdex" hreflang="${c}">${esc(VERTRAG[c].widerrufen)}</a>`;
/** x-default: Besucher, deren Sprache keine eigene Seite hat, verstehen eher Englisch als Deutsch */
const X_DEFAULT = '/en/';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lesen = (f) => fs.readFileSync(f, 'utf8');
/** Datei schreiben und die Zeilenenden der vorhandenen Datei behalten (Arbeitskopie unter Windows: CRLF) */
function schreiben(f, text) {
  const alt = fs.existsSync(f) ? lesen(f) : null;
  const crlf = alt ? alt.includes('\r\n') : false;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, crlf ? text.replace(/\r?\n/g, '\r\n') : text);
}

// ------------------------------------------------------------------------------------------------ Daten aus den Store-Texten
function storeTexteUebernehmen(ordner) {
  const daten = {};
  for (const c of NEU) {
    const md = lesen(path.join(ordner, `${c}.md`)).replace(/\r\n/g, '\n');
    const block = (titel) => {
      const m = md.match(new RegExp(`## ${titel}\\n\`\`\`\\n([\\s\\S]*?)\\n\`\`\``));
      if (!m) throw new Error(`${c}.md: Abschnitt „${titel}“ fehlt`);
      return m[1];
    };
    daten[c] = { titel: block('App-Name'), kurz: block('Kurzbeschreibung'), lang: block('Vollständige Beschreibung') };
  }
  fs.writeFileSync(DATEN, JSON.stringify(daten, null, 1) + '\n');
  console.log(`Store-Texte übernommen: ${NEU.length} Sprachen → ${path.relative(ROOT, DATEN)}`);
}

// ------------------------------------------------------------------------------------------------ Beschriftungen aus der App
function appTexteUebernehmen(ordner) {
  const texte = appTexteLesen(ordner, PDF_CODES);
  const kopf = { _quelle: 'WinterDex-App, mobile/src/i18n/<code>/einstellungen.ts – wortgleich übernommen mit node tools/sprachseiten.js --app-texte <ordner>; nicht von Hand ändern' };
  fs.writeFileSync(APP_TEXTE, JSON.stringify({ ...kopf, ...texte }, null, 1) + '\n');
  console.log(`App-Texte übernommen: ${PDF_CODES.length} Sprachen → ${path.relative(ROOT, APP_TEXTE)}`);
}

/** Links auf Einführung und Fahrer-Anleitung der Sprache (Beschriftung + Unterzeile wie in den App-Einstellungen) */
function pdfLinks(c, app) {
  const link = (datei, [titel, text]) => `<a class="doc" href="/assets/${datei}-${c}.pdf" type="application/pdf" hreflang="${c}" target="_blank" rel="noopener"><b>${esc(app[titel])}</b><span>${esc(app[text])}</span></a>`;
  for (const datei of ['einfuehrung', 'fahrer']) {
    if (!fs.existsSync(path.join(ROOT, 'assets', `${datei}-${c}.pdf`))) throw new Error(`assets/${datei}-${c}.pdf fehlt`);
  }
  // Nur Englisch: Gratis-Werkzeug en/snow-removal-log.html (tools/snow-removal-log-en.js), damit die Seite von der Startseite aus erreichbar ist
  const werkzeug = c === 'en' ? '<a class="doc" href="/en/snow-removal-log.html" hreflang="en"><b>Free snow removal log sheet</b><span>Fill in online, save as PDF or print a blank sheet</span></a>' : '';
  // Länder-Ratgeber „Wer muss räumen?“ (sv: tools/sv-snorojning-ansvar.js)
  // Je Sprache: Ratgeber und Vorlagen [Datei, Titel, Unterzeile] (tools/sv-snorojning-ansvar.js, ratgeber-raeumpflicht.js, vertragsmuster.js)
  const RATGEBER = {
    sv: [['snorojning-ansvar.html', 'Snöröjning: vem ansvarar?', 'Trottoar, tak och istappar – lagen i korthet'], ['avtal-snorojning-mall.html', 'Avtal snöröjning: mall', 'Gratis mall att skriva ut och fylla i']],
    pl: [['odsniezanie-chodnika-obowiazek.html', 'Odśnieżanie chodnika: czyj to obowiązek?', 'Przepisy w skrócie, kary i śnieg na dachu'], ['umowa-na-odsniezanie-wzor.html', 'Umowa na odśnieżanie: wzór', 'Darmowy wzór do wydrukowania i uzupełnienia']],
    da: [['snerydning-pligt.html', 'Snerydning: hvem har pligten?', 'Fortov og trapper – vejloven i korte træk']],
    fi: [['lumityot-vastuu.html', 'Lumityöt: kenen vastuulla?', 'Jalkakäytävä ja kulkutie – laki lyhyesti']],
    nb: [['kontrakt-broyting.html', 'Kontrakt brøyting: mal', 'Gratis mal til utskrift og utfylling']],
    fr: [['contrat-deneigement-exemple.html', 'Contrat de déneigement : exemple', 'Modèle gratuit à imprimer (Québec)']],
  };
  const ratgeber = (RATGEBER[c] ?? []).map((r) => `<a class="doc" href="/${c}/${r[0]}" hreflang="${c}"><b>${esc(r[1])}</b><span>${esc(r[2])}</span></a>`).join('');
  return link('einfuehrung', PDF_SCHLUESSEL.einfuehrung) + link('fahrer', PDF_SCHLUESSEL.fahrer) + werkzeug + ratgeber;
}

// ------------------------------------------------------------------------------------------------ Langbeschreibung zerlegen
/**
 * Aufbau jeder Langbeschreibung (alle 12 Sprachen gleich): Einleitung, Absatz „nach einem Sturz“, dann Abschnitte mit
 * Überschrift in Großbuchstaben (So funktioniert's 1.–4., Funktionen •, Sprache •, Team •, Für wen ¶, Gratis/Pro •),
 * Hinweis-Absatz, Kontakt-Zeile.
 */
function zerlegen(c, lang) {
  const bloecke = lang.split(/\n{2,}/).map((b) => b.split('\n'));
  if (bloecke.length !== 10) throw new Error(`${c}: Langbeschreibung hat ${bloecke.length} statt 10 Blöcke`);
  const abschnitt = (b) => {
    const [kopf, ...rest] = b;
    if (kopf !== kopf.toLocaleUpperCase(c)) throw new Error(`${c}: „${kopf}“ ist keine Überschrift`);
    return { kopf, zeilen: rest };
  };
  const punkte = (z) => z.map((x) => {
    const m = x.match(/^(?:•|\d+\.)\s+(.*)$/u);
    if (!m) throw new Error(`${c}: Zeile ohne Aufzählungszeichen: „${x}“`);
    return m[1];
  });
  const [einleitung, sturz, wie, funktionen, sprache, team, fuerWen, gratisPro, hinweis, kontakt] = bloecke;
  const s = { wie: abschnitt(wie), funktionen: abschnitt(funktionen), sprache: abschnitt(sprache), team: abschnitt(team), fuerWen: abschnitt(fuerWen), gratisPro: abschnitt(gratisPro) };
  for (const k of ['wie', 'funktionen', 'sprache', 'team', 'gratisPro']) s[k].punkte = punkte(s[k].zeilen);
  if (s.fuerWen.zeilen.length !== 1) throw new Error(`${c}: „Für wen“ ist nicht ein Absatz`);
  if (!kontakt.join(' ').includes('support@dexware.app')) throw new Error(`${c}: Kontaktzeile ohne support@dexware.app`);
  return { einleitung: einleitung.join(' '), sturz: sturz.join(' '), ...s, hinweis: hinweis.join(' '), kontakt: kontakt.join(' ') };
}

/** „IN THE TEAM (PRO)“ → „In the team (Pro)“, „ZDARMA A PRO“ → „Zdarma a Pro“ */
function satzanfang(c, kopf) {
  let s = kopf.toLocaleLowerCase(c);
  s = s.charAt(0).toLocaleUpperCase(c) + s.slice(1);
  return s.replace(/\(pro\)/u, '(Pro)').replace(/ pro$/u, ' Pro');
}

/** „Free: 2 properties …“ → <b>Free:</b> 2 properties … (nur wenn der Teil vor dem Doppelpunkt kurz ist) */
function fett(text) {
  const m = text.match(/^(.{2,42}?)([\s\u00a0\u202f]?:)\s(.+)$/u);
  if (!m || /[.!?]/.test(m[1])) return esc(text);
  return `<b>${esc(m[1] + m[2])}</b> ${esc(m[3])}`;
}

// ------------------------------------------------------------------------------------------------ Seiten
function hreflangZeilen(einzug) {
  const z = CODES.map((c) => `${einzug}<link rel="alternate" hreflang="${c}" href="${BASIS}${pfad(c)}" />`);
  z.push(`${einzug}<link rel="alternate" hreflang="x-default" href="${BASIS}${X_DEFAULT}" />`);
  return z.join('\n');
}

function sprachListe(aktuell) {
  return CODES.map((c) => (c === aktuell
    ? `<span lang="${c}" aria-current="page">${esc(SPRACHEN[c].name)}</span>`
    : `<a href="${pfad(c)}" hreflang="${c}" lang="${c}">${esc(SPRACHEN[c].name)}</a>`)).join('');
}

const play = (c, stelle) => `https://play.google.com/store/apps/details?id=com.winterdex.app&amp;hl=${SPRACHEN[c].hl}&amp;referrer=utm_source%3Dwinterdex-landing%26utm_medium%3Dweb%26utm_campaign%3D${c}-${stelle}`;
const PLAY_SYMBOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l14-8.5z"/></svg>';

const STIL = `
    :root{--accent:#0EA5E9;--on-accent:#03202f;--bg:#08111a;--soft:#0c1a27;--surface:#0f1f2e;--border:rgba(255,255,255,.085);--ink:#f6f5f7;--muted:#aab4bf;--accent-text:#38bdf8;--wrap:1040px}
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:var(--bg);color:var(--ink);font:400 16px/1.6 SCHRIFT;-webkit-font-smoothing:antialiased;overflow-x:hidden}
    a{color:var(--accent-text);text-decoration:none}
    a:hover{text-decoration:underline}
    .wrap{max-width:var(--wrap);margin:0 auto;padding:0 24px}
    .top{position:sticky;top:0;z-index:40;background:rgba(8,17,26,.84);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--border)}
    .top .wrap{display:flex;align-items:center;gap:24px;height:64px}
    .brand{display:flex;align-items:center;gap:10px;color:var(--ink);font-weight:700;font-size:18px;letter-spacing:-.02em}
    .brand:hover{text-decoration:none}
    .brand img{border-radius:8px}
    .brand .wm span{color:var(--accent-text)}
    .top .btn{margin-left:auto}
    .btn{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 22px;border-radius:15px;font-weight:600;font-size:15.5px;background:var(--accent);color:var(--on-accent)}
    .btn:hover{text-decoration:none;filter:brightness(1.06)}
    .btn.sm{height:38px;padding:0 16px;font-size:14px;border-radius:12px}
    .btn svg{width:15px;height:15px;fill:currentColor}
    .hero{position:relative;overflow:hidden}
    .hero::before{content:'';position:absolute;inset:-20% -10% auto 40%;height:120%;z-index:-1;pointer-events:none;background:radial-gradient(closest-side,rgba(14,165,233,.22),transparent 75%)}
    .hero .wrap{padding-top:56px;padding-bottom:48px}
    .kicker{display:inline-block;font-size:13px;font-weight:600;color:var(--accent-text);background:rgba(14,165,233,.12);padding:6px 12px;border-radius:999px;margin-bottom:22px}
    h1{font-size:clamp(32px,4.4vw,50px);line-height:1.08;font-weight:750;letter-spacing:-.03em;max-width:820px}
    .sub{margin-top:20px;font-size:18px;color:var(--muted);max-width:720px}
    .cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
    section{padding:60px 0}
    section.soft{background:var(--soft);border-top:1px solid var(--border);border-bottom:1px solid var(--border)}
    h2{font-size:clamp(24px,3vw,34px);line-height:1.15;font-weight:650;letter-spacing:-.025em;max-width:780px}
    .lead{margin-top:14px;font-size:17px;color:var(--muted);max-width:760px}
    ul.liste{list-style:none;margin-top:24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px 28px}
    ul.liste li{font-size:15.5px;padding-left:24px;position:relative;color:var(--muted)}
    ul.liste li b{color:var(--ink);font-weight:600}
    ul.liste li::before{content:'✓';position:absolute;left:0;color:var(--accent-text);font-weight:800}
    .zwei{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px 40px}
    .zwei ul.liste{grid-template-columns:1fr}
    ol.steps{counter-reset:s;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:26px}
    ol.steps li{counter-increment:s;background:var(--surface);border:1px solid var(--border);border-radius:18px;padding:20px 22px;font-size:15px;color:var(--muted)}
    ol.steps li::before{content:counter(s);display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--accent);color:var(--on-accent);font-weight:800;margin-bottom:10px}
    ol.steps b{display:block;font-size:16.5px;color:var(--ink);margin-bottom:4px}
    .plan{background:var(--surface);border:1px solid rgba(14,165,233,.5);border-radius:20px;padding:20px 24px;margin-top:24px;max-width:860px}
    .plan ul.liste{margin-top:0;grid-template-columns:1fr}
    .note{margin-top:22px;font-size:14px;color:var(--muted);max-width:860px}
    footer{border-top:1px solid var(--border);padding:32px 0 44px;font-size:14px;color:var(--muted)}
    footer .wrap{display:flex;flex-wrap:wrap;gap:18px 36px;justify-content:space-between}
    footer nav{display:flex;flex-wrap:wrap;gap:8px 20px}
    footer a{color:var(--muted)}
    footer a:hover{color:var(--ink)}
    footer .langs{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px 16px;padding-top:14px;border-top:1px solid var(--border)}
    footer .langs span{color:var(--ink)}
    .docs{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:16px}
    .doc{display:block;background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:16px 20px}
    .doc:hover{text-decoration:none;border-color:rgba(14,165,233,.5)}
    .doc b{display:block;font-size:16px;font-weight:650;color:var(--accent-text)}
    .doc span{display:block;margin-top:4px;font-size:14.5px;color:var(--muted)}`;

// Seitentitel mit dem Wort „App“, wo Googles Suchvorschläge am 21.12.2026 die Suche „<Schneewort> app“ zeigen
// (snöröjning app, brøyting app, snerydning app, application déneigement). Sonst: Anfang der Kurzbeschreibung.
const SEITEN_TITEL = {
  sv: 'App för snöröjning: logg med GPS, foton och PDF | WinterDex',
  nb: 'App for brøyting og strøing: logg med GPS og PDF | WinterDex',
  da: 'App til snerydning og saltning: log med GPS og PDF | WinterDex',
  fr: 'Application de déneigement : registre GPS et PDF | WinterDex',
};

function seite(c, d, app) {
  const sp = SPRACHEN[c];
  const t = zerlegen(c, d.lang);
  const url = `${BASIS}/${c}/`;
  const kopfzeile = d.kurz.split(/\s*:\s/u)[0];
  const titelSeite = SEITEN_TITEL[c] ?? `${kopfzeile} | WinterDex`;
  const ogBild = fs.existsSync(path.join(ROOT, c, 'og-image.png')) ? `${BASIS}/${c}/og-image.png` : `${BASIS}/en/og-image.png`;
  const schrift = sp.latin1 ? "'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" : "system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  const ld = {
    '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#webpage`, url, name: d.titel, description: d.kurz, inLanguage: c,
    about: { '@id': `${BASIS}/#app` },
    publisher: { '@type': 'Organization', '@id': 'https://dexware.app/#organization', name: 'Dexware', url: 'https://dexware.app/' },
  };
  const kontakt = esc(t.kontakt).replace('support@dexware.app', '<a href="mailto:support@dexware.app?subject=WinterDex">support@dexware.app</a>');
  const anbieter = impressumKontakt(c, '<br />');
  const liste = (p) => `<ul class="liste">${p.map((x) => `<li>${fett(x)}</li>`).join('')}</ul>`;
  const schritt = (x) => {
    const m = x.match(/^(.{2,60}?)([\s\u00a0\u202f]?:)\s(.+)$/u);
    return m ? `<li><b>${esc(m[1])}</b>${esc(m[3])}</li>` : `<li>${esc(x)}</li>`;
  };
  const recht = rechtLinks(c, app) + vertragLinks(c);
  return `<!DOCTYPE html>
<html lang="${c}" class="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(titelSeite)}</title>
  <meta name="description" content="${esc(d.kurz)}" />
  <meta name="theme-color" content="#08111a" />
  <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
  <link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png" />
  <link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png" />
  <link rel="canonical" href="${url}" />
${hreflangZeilen('  ')}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="WinterDex" />
  <meta property="og:locale" content="${sp.og}" />
  <meta property="og:title" content="${esc(d.titel)}" />
  <meta property="og:description" content="${esc(d.kurz)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${ogBild}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${ogBild}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
${sp.latin1 ? `  <link rel="preload" href="/assets/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin />\n` : ''}  <style>${sp.latin1 ? "\n    @font-face{font-family:'Inter';src:url('/assets/inter-latin-var.woff2') format('woff2');font-weight:100 900;font-style:normal;font-display:swap}" : ''}${STIL.replace('SCHRIFT', schrift)}
  </style>
</head>
<body>
  <header class="top">
    <div class="wrap">
      <a class="brand" href="/${c}/" aria-label="WinterDex"><img src="/assets/apps/winterdex.webp" alt="" width="32" height="32" /><span class="wm">Winter<span>Dex</span></span></a>
      <a class="btn sm" href="${play(c, 'leiste')}" target="_blank" rel="noopener">${PLAY_SYMBOL}Google Play</a>
    </div>
  </header>

  <main>
    <div class="hero">
      <div class="wrap">
        <span class="kicker">${esc(kopfzeile)}</span>
        <h1>${esc(d.titel)}</h1>
        <p class="sub">${esc(t.einleitung)}</p>
        <div class="cta"><a class="btn" href="${play(c, 'kopf')}" target="_blank" rel="noopener">${PLAY_SYMBOL}Google Play</a></div>
        <p class="note">${esc(t.sturz)}</p>
      </div>
    </div>

    <section id="ablauf" class="soft">
      <div class="wrap">
        <h2>${esc(satzanfang(c, t.wie.kopf))}</h2>
        <ol class="steps">${t.wie.punkte.map(schritt).join('')}</ol>
        <div class="docs">${pdfLinks(c, app)}</div>
      </div>
    </section>

    <section id="funktionen">
      <div class="wrap">
        <h2>${esc(satzanfang(c, t.funktionen.kopf))}</h2>
        ${liste(t.funktionen.punkte)}
      </div>
    </section>

    <section id="team" class="soft">
      <div class="wrap zwei">
        <div><h2>${esc(satzanfang(c, t.team.kopf))}</h2>${liste(t.team.punkte)}</div>
        <div><h2>${esc(satzanfang(c, t.sprache.kopf))}</h2>${liste(t.sprache.punkte)}</div>
      </div>
    </section>

    <section id="fuer-wen">
      <div class="wrap">
        <h2>${esc(satzanfang(c, t.fuerWen.kopf))}</h2>
        <p class="lead">${esc(t.fuerWen.zeilen[0])}</p>
      </div>
    </section>

    <section id="tarife" class="soft">
      <div class="wrap">
        <h2>${esc(satzanfang(c, t.gratisPro.kopf))}</h2>
        <div class="plan">${liste(t.gratisPro.punkte)}</div>
        <div class="cta"><a class="btn" href="${play(c, 'abschluss')}" target="_blank" rel="noopener">${PLAY_SYMBOL}Google Play</a></div>
      </div>
    </section>

    <section id="kontakt">
      <div class="wrap" id="contact">
        <h2>${esc(KONTAKT_TITEL[c])}</h2>
        <p class="lead">${anbieter.anschrift}</p>
        <p class="lead">${anbieter.kontakt}</p>
        <p class="lead">${kontakt}</p>
        <p class="note">${esc(t.hinweis)}</p>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap">
      <div>
        <a class="brand" href="/${c}/" aria-label="WinterDex"><img src="/assets/apps/winterdex.webp" alt="" width="32" height="32" loading="lazy" /><span class="wm">Winter<span>Dex</span></span></a>
        <p style="margin-top:10px">© 2026 WinterDex · <a href="https://dexware.app/">Dexware</a></p>
      </div>
      <nav>${recht}<a href="mailto:support@dexware.app?subject=WinterDex%20Support">support@dexware.app</a></nav>
      <nav class="langs">${sprachListe(c)}</nav>
    </div>
  </footer>
</body>
</html>
`;
}

// ------------------------------------------------------------------------------------------------ hreflang in de/en, Sprachliste in en
/** Den Block aufeinanderfolgender <link rel="alternate" hreflang=…>-Zeilen durch die ganze Gruppe ersetzen (nichts sonst). */
function hreflangErsetzen(datei) {
  const f = path.join(ROOT, datei);
  const t = lesen(f).replace(/\r\n/g, '\n');
  const zeilen = t.split('\n');
  const ist = (z) => /^\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+" \/>\s*$/.test(z);
  const von = zeilen.findIndex(ist);
  if (von < 0) throw new Error(`${datei}: keine hreflang-Zeilen`);
  let bis = von;
  while (bis + 1 < zeilen.length && ist(zeilen[bis + 1])) bis++;
  if (zeilen.slice(bis + 1).some(ist)) throw new Error(`${datei}: hreflang-Zeilen an mehr als einer Stelle`);
  const einzug = zeilen[von].match(/^\s*/)[0];
  zeilen.splice(von, bis - von + 1, ...hreflangZeilen(einzug).split('\n'));
  schreiben(f, zeilen.join('\n'));
}

/** en/index.html (von Hand geschrieben): nur die Sprachliste und die PDF-Links zwischen ihren Markierungen */
function enMarkierungen(app) {
  const f = path.join(ROOT, 'en', 'index.html');
  let t = lesen(f).replace(/\r\n/g, '\n');
  const ersetzen = (name, inhalt) => {
    const re = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`);
    if ((t.match(new RegExp(re.source, 'g')) ?? []).length !== 1) throw new Error(`en/index.html: Markierung <!-- ${name}:start --> … <!-- ${name}:end --> nicht genau einmal`);
    t = t.replace(re, () => `<!-- ${name}:start -->${inhalt}<!-- ${name}:end -->`);
  };
  ersetzen('sprachen', sprachListe('en'));
  ersetzen('pdf', pdfLinks('en', app));
  schreiben(f, t);
}

// ------------------------------------------------------------------------------------------------ sitemap.xml
function sitemap() {
  const f = path.join(ROOT, 'sitemap.xml');
  const zeilen = lesen(f).replace(/\r\n/g, '\n').split('\n');
  const alternativen = CODES.map((c) => `<xhtml:link rel="alternate" hreflang="${c}" href="${BASIS}${pfad(c)}"/>`).join('') +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${BASIS}${X_DEFAULT}"/>`;
  const eintrag = (c, lastmod, prio) => `  <url><loc>${BASIS}${pfad(c)}</loc><lastmod>${lastmod}</lastmod><priority>${prio}</priority>${alternativen}</url>`;
  const finde = (c) => zeilen.findIndex((z) => z.includes(`<loc>${BASIS}${pfad(c)}</loc>`));
  // Deutsch und Englisch: Stelle, lastmod und priority bleiben, nur die Alternativen werden ergänzt
  for (const c of ['de', 'en']) {
    const i = finde(c);
    if (i < 0) throw new Error(`sitemap.xml: Eintrag ${pfad(c)} fehlt`);
    const lm = zeilen[i].match(/<lastmod>([^<]+)<\/lastmod>/)[1];
    const pr = zeilen[i].match(/<priority>([^<]+)<\/priority>/)[1];
    zeilen[i] = eintrag(c, c === 'en' ? HEUTE : lm, pr);
  }
  for (const c of NEU) {
    const i = finde(c);
    if (i >= 0) zeilen[i] = eintrag(c, zeilen[i].match(/<lastmod>([^<]+)<\/lastmod>/)[1], '0.8');
    else {
      const vorher = finde(NEU[NEU.indexOf(c) - 1] ?? 'en');
      zeilen.splice(vorher + 1, 0, eintrag(c, HEUTE, '0.8'));
    }
  }
  schreiben(f, zeilen.join('\n'));
}

// ------------------------------------------------------------------------------------------------ Ablauf
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined; };
if (arg('--store-texte')) storeTexteUebernehmen(arg('--store-texte'));
if (arg('--app-texte')) appTexteUebernehmen(arg('--app-texte'));
const daten = JSON.parse(lesen(DATEN));
const appTexte = JSON.parse(lesen(APP_TEXTE));
for (const c of PDF_CODES) if (!appTexte[c]) throw new Error(`App-Texte für ${c} fehlen: node tools/sprachseiten.js --app-texte <mobile/src/i18n>`);
if (process.argv.includes('--og')) {
  for (const c of NEU) {
    const tag = daten[c].titel.replace(/^WinterDex\s*–\s*/u, '');
    execFileSync(process.execPath, [path.join(__dirname, 'gen-og.js'), path.join(ROOT, c, 'og-image.png'), '--lang', c, '--tag', tag], { stdio: 'inherit' });
  }
}
for (const c of NEU) {
  if (!daten[c]) throw new Error(`Daten für ${c} fehlen`);
  schreiben(path.join(ROOT, c, 'index.html'), seite(c, daten[c], appTexte[c]));
}
hreflangErsetzen('index.html');
hreflangErsetzen(path.join('en', 'index.html'));
enMarkierungen(appTexte.en);
sitemap();
console.log(`geschrieben: ${NEU.map((c) => `${c}/index.html`).join(' ')}; hreflang in index.html und en/index.html, dort Sprachliste + PDF-Links; sitemap.xml`);
