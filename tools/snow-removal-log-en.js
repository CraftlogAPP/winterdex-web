// Baut en/snow-removal-log.html (englisches Gegenstück zu streuprotokoll-online.html).
//   node tools/snow-removal-log-en.js
// Stil und Skript kommen aus der deutschen Seite (eine Quelle), Kopf und Text stehen hier auf Englisch.
// Unterschiede zum Deutschen: Temperatur mit Einheit (°F/°C), Datum als „Dec 21, 2026“, CSV mit Komma,
// Druckformat ohne feste Papiergröße (Letter/A4), zusätzlicher Knopf „leeres Blatt drucken“.
// Bricht ab, wenn eine erwartete Stelle im deutschen Skript fehlt – dann hier nachziehen.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const de = fs.readFileSync(path.join(ROOT, 'streuprotokoll-online.html'), 'utf8').replace(/\r\n/g, '\n');

const zwischen = (s, a, b, ab = 0) => { const i = s.indexOf(a, ab); const j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('Stelle fehlt: ' + a.slice(0, 40)); return s.slice(i, j + b.length); };
let stil = zwischen(de, '  <style>', '</style>');
const stilAlt = '@page { size: A4 landscape; margin: 12mm; }';
if (!stil.includes(stilAlt)) throw new Error('Druckformat nicht gefunden');
stil = stil.replace(stilAlt, '@page { size: landscape; margin: 12mm; }');
const schnee = zwischen(de, '  <script>\n    (function () {\n      var reduced', '</script>');
let js = zwischen(de, "  <script>\n    (function () {\n      'use strict';", '</script>');

// [deutsch, englisch, wie oft erwartet]
const ERSATZ = [
  ["var KEY = 'winterdex.streuprotokoll.v1';", "var KEY = 'winterdex.snowlog.en.v1';\n      var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];\n      var leerDruck = false;", 1],
  ["var stand = { kopf: {}, eintraege: [], name: '' };", "var stand = { kopf: {}, eintraege: [], name: '', einheit: '' };", 1],
  ["stand.name = typeof s.name === 'string' ? s.name : '';", "stand.name = typeof s.name === 'string' ? s.name : '';\n            stand.einheit = s.einheit === 'C' || s.einheit === 'F' ? s.einheit : '';", 1],
  ["'Dein Browser lässt gerade kein Speichern zu (z. B. privates Fenster). Sichere das Protokoll vor dem Schließen als PDF.'", "'Your browser is not saving right now (for example in a private window). Save the log as a PDF before you close the page.'", 1],
  ["return m ? m[3] + '.' + m[2] + '.' + m[1] : ''; }", "return m ? MON[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1] : ''; }", 1],
  ["function tempText(t) { if (t === '' || t == null || isNaN(Number(t))) return ''; return String(t).replace('.', ',') + ' °C'; }", "function tempText(t, u) { if (t === '' || t == null || isNaN(Number(t))) return ''; return String(t) + ' °' + (u === 'C' ? 'C' : 'F'); }", 1],
  ["$('p-sub').textContent = 'Saison ' + (txt(k.saison) || '____') + ' · Stand ' + datumDe(heute());", "$('p-sub').textContent = 'Season ' + (txt(k.saison) || '____') + (leerDruck ? '' : ' · as of ' + datumDe(heute()));", 1],
  ["if (!liste.length) html = '<tr><td class=\"leer\" colspan=\"9\">Noch keine Einsätze. Trag oben den ersten ein.</td></tr>';", "if (leerDruck) { liste = []; for (var z = 0; z < 14; z++) html += '<tr style=\"height:9mm\"><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td class=\"weg\"></td></tr>'; }\n        else if (!liste.length) html = '<tr><td class=\"leer\" colspan=\"9\">No entries yet. Add the first one above.</td></tr>';", 1],
  ["var wetter = [txt(e.wetter), tempText(e.temp)].filter(Boolean).join(', ');", "var wetter = [txt(e.wetter), tempText(e.temp, e.einheit)].filter(Boolean).join(', ');", 1],
  ["aria-label=\"Einsatz vom ' + esc(datumDe(e.datum)) + ' ' + esc(e.zeit) + ' löschen\" title=\"Löschen\">", "aria-label=\"Delete entry from ' + esc(datumDe(e.datum)) + ' ' + esc(e.zeit) + '\" title=\"Delete\">", 1],
  ["if (stand.name && !$('e-name').value) $('e-name').value = stand.name;", "if (stand.name && !$('e-name').value) $('e-name').value = stand.name;\n        if (stand.einheit) $('e-einheit').value = stand.einheit;", 1],
  ["wetter: $('e-wetter').value, temp: $('e-temp').value.trim(),", "wetter: $('e-wetter').value, temp: $('e-temp').value.trim(), einheit: $('e-einheit').value === 'C' ? 'C' : 'F',", 1],
  ["fehlt.push('Datum');", "fehlt.push('date');", 1],
  ["fehlt.push('Uhrzeit');", "fehlt.push('time');", 1],
  ["fehlt.push('Maßnahme');", "fehlt.push('service');", 1],
  ["fehlt.push('Wetter');", "fehlt.push('conditions');", 1],
  ["fehlt.push('Name');", "fehlt.push('name');", 1],
  ["melden(meld, 'Bitte noch ausfüllen: ' + fehlt.join(', ') + '.', 'fehler');", "melden(meld, 'Please fill in: ' + fehlt.join(', ') + '.', 'fehler');", 1],
  ["var tz = e.temp.replace(',', '.').replace(/[−–]/g, '-').replace(/\\s+/g, '').replace(/°?c?$/i, '');", "var tz = e.temp.replace(',', '.').replace(/[−–]/g, '-').replace(/\\s+/g, '').replace(/°?[cf]?$/i, '');", 1],
  ["(!/^-?\\d{1,2}(\\.\\d)?$/.test(tz) || Number(tz) < -50 || Number(tz) > 40)) { melden(meld, 'Die Temperatur bitte als Zahl eintragen, z. B. -3 oder 1,5.', 'fehler'); return; }", "(!/^-?\\d{1,3}(\\.\\d)?$/.test(tz) || Number(tz) < -60 || Number(tz) > 110)) { melden(meld, 'Please enter the temperature as a number, for example 27 or -3.', 'fehler'); return; }", 1],
  ["stand.name = e.name;", "stand.name = e.name; stand.einheit = e.einheit;", 1],
  ["var hinweis = /gestreut/i.test(e.massnahme) && !e.mittel ? ' Tipp: Beim Streuen auch das Streumittel angeben.' : '';", "var hinweis = /salted|sanded|treated/i.test(e.massnahme) && !e.mittel ? ' Tip: also note which material you applied.' : '';", 1],
  ["melden(meld, 'Eingetragen: ' + datumDe(e.datum) + ', ' + e.zeit + ' Uhr, ' + e.massnahme + '.' + hinweis, 'ok');", "melden(meld, 'Added: ' + datumDe(e.datum) + ', ' + e.zeit + ', ' + e.massnahme + '.' + hinweis, 'ok');", 1],
  ["aMeld.innerHTML = 'Einsatz gelöscht. <button type=\"button\" id=\"a-undo\">Rückgängig</button>';", "aMeld.innerHTML = 'Entry deleted. <button type=\"button\" id=\"a-undo\">Undo</button>';", 1],
  ["melden(aMeld, 'Wiederhergestellt.', 'ok');", "melden(aMeld, 'Restored.', 'ok');", 1],
  ["melden(aMeld, 'Es gibt noch keine Einsätze.', '');", "melden(aMeld, 'There are no entries yet.', '');", 1],
  ["leeren.textContent = 'Wirklich alle ' + stand.eintraege.length + ' löschen?';", "leeren.textContent = 'Really delete all ' + stand.eintraege.length + '?';", 1],
  ["leeren.textContent = 'Alle Einsätze löschen';", "leeren.textContent = 'Delete all entries';", 2],
  ["aMeld.innerHTML = 'Alle Einsätze gelöscht. <button type=\"button\" id=\"a-undo\">Rückgängig</button>';", "aMeld.innerHTML = 'All entries deleted. <button type=\"button\" id=\"a-undo\">Undo</button>';", 1],
  ["return 'Streuprotokoll' + (o ? ' ' + o : '') + ' ' + datumDe(heute()); }", "return 'Snow removal log' + (o ? ' ' + o : '') + ' ' + heute(); }", 1],
  ["if (!stand.eintraege.length) { melden(aMeld, 'Trag zuerst einen Einsatz ein. Eine leere Vorlage gibt es in der Streuprotokoll-Vorlage.', 'fehler'); return; }", "if (!stand.eintraege.length) { melden(aMeld, 'Add an entry first. For an empty sheet, use “Print blank log sheet”.', 'fehler'); return; }", 1],
  ["window.addEventListener('afterprint', function () { document.title = titelAlt; });", "$('a-leer').addEventListener('click', function () {\n        leerDruck = true; zeichnen();\n        document.title = 'Snow removal log sheet';\n        window.print();\n        // Browser ohne afterprint-Ereignis: nach kurzer Zeit selbst zurückstellen\n        setTimeout(function () { if (leerDruck) { leerDruck = false; zeichnen(); document.title = titelAlt; } }, 60000);\n      });\n      window.addEventListener('afterprint', function () { document.title = titelAlt; if (leerDruck) { leerDruck = false; zeichnen(); } });", 1],
  ["if (!stand.eintraege.length) { melden(aMeld, 'Trag zuerst einen Einsatz ein.', 'fehler'); return; }", "if (!stand.eintraege.length) { melden(aMeld, 'Add an entry first.', 'fehler'); return; }", 1],
  ["if (/^[=+\\-@\\t\\r]/.test(s) && !/^-\\d+(,\\d+)?$/.test(s)) s = \"'\" + s;", "if (/^[=+\\-@\\t\\r]/.test(s) && !/^-\\d+(\\.\\d+)?( °[CF])?$/.test(s)) s = \"'\" + s;", 1],
  ["['Objekt', k.objekt], ['Flächen', k.flaechen], ['Verantwortlich', k.verantwortlich], ['Auftraggeber', k.auftraggeber], ['Saison', k.saison], [],", "['Site', k.objekt], ['Areas', k.flaechen], ['Contractor', k.verantwortlich], ['Client', k.auftraggeber], ['Season', k.saison], [],", 1],
  ["['Datum', 'Uhrzeit', 'Fläche', 'Maßnahme', 'Streumittel', 'Menge', 'Wetter', 'Temperatur °C', 'Name', 'Bemerkung']", "['Date', 'Time', 'Area', 'Service', 'Material', 'Amount', 'Conditions', 'Temperature', 'Name', 'Notes']", 1],
  ["e.wetter, txt(e.temp).replace('.', ','), e.name, e.notiz]", "e.wetter, tempText(e.temp, e.einheit), e.name, e.notiz]", 1],
  ["return r.map(q).join(';'); }).join('\\r\\n');", "return r.map(q).join(','); }).join('\\r\\n');", 1],
  ["melden(aMeld, 'Tabelle heruntergeladen.', 'ok');", "melden(aMeld, 'Spreadsheet downloaded.', 'ok');", 1],
];
for (const [a, b, n] of ERSATZ) {
  const teile = js.split(a);
  if (teile.length - 1 !== n) throw new Error(`Skript-Stelle ${teile.length - 1}× statt ${n}×: ${a.slice(0, 70)}`);
  js = teile.join(b);
}
// Deutsche Kommentare im Skript bleiben (kein sichtbarer Text). Sichtbare deutsche Wörter dürfen nicht übrig sein:
const ohneKommentare = js.replace(/\/\/[^\n]*/g, '');
const rest = ohneKommentare.match(/'[^'\n]*[äöüÄÖÜß][^'\n]*'/g) || [];
const erlaubt = rest.filter((r) => !/\\wäöüÄÖÜß/.test(r) && !/−–/.test(r));
if (erlaubt.length) throw new Error('Deutscher Text im Skript übrig: ' + erlaubt.join(' | '));

const URL = 'https://winterdex.dexware.app/en/snow-removal-log.html';
const TITEL = 'Free Snow Removal Log Sheet – fill in online, print or PDF | WinterDex';
const BESCHR = 'Free snow removal log: fill in each plowing and salting visit online, save it as a PDF or print a blank log sheet. No sign-up, your entries stay on your device.';
const OGT = 'Free snow removal log sheet: fill in online, print or save as PDF';
const PLAY = 'https://play.google.com/store/apps/details?id=com.winterdex.app&amp;hl=en&amp;referrer=utm_source%3Dwinterdex-web%26utm_medium%3Dweb%26utm_campaign%3Dsnow-removal-log';
const FAQ = [
  ['Is the snow removal log really free?', 'Yes. You need no account and no sign-up, and there are no ads. You enter your visits and save the log as a PDF, print it, or download it as a spreadsheet.'],
  ['Can I print a blank snow removal log sheet?', 'Yes. Fill in the site details at the top if you like, then choose “Print blank log sheet”. You get a landscape page with empty rows to fill in by hand, on Letter or A4 paper.'],
  ['Where are my entries stored?', 'Only in the browser on your device, so they are still there on your next visit. Nothing is sent to us or to anyone else. On another device, or after you clear your browser data, the entries are gone. So save the log as a PDF regularly.'],
  ['What should a snow removal log include?', 'For each visit: date and time, the site and the area you serviced, what you did (plowed, shoveled, salted, sanded or a site check), the material and amount, the weather and surface conditions, and who did the work. Insurers and industry groups also suggest photos and a note of anything unusual.'],
  ['Is a log I fill in myself enough if someone slips and falls?', 'A log that is kept promptly and consistently is much better than none. It has the same weak point as paper, though: you enter the time and place yourself, and the other side can question whether the entries were made at the stated time. What counts in a claim depends on your contract, your insurer and local law.'],
  ['What does the WinterDex app add?', 'In the app, every visit records the time and GPS location automatically, weather data is added with its source, photos are stored with the entry, and entries cannot be edited afterwards, only cancelled with a reason. The app is free for 2 sites; the PDF then carries a watermark.'],
];
const ld = (o) => '  <script type="application/ld+json">' + JSON.stringify(o) + '</script>';
const escH = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${TITEL}</title>
  <meta name="description" content="${BESCHR}" />
  <meta name="theme-color" content="#0A1520" />
  <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
  <link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png" />
  <link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png" />
  <link rel="canonical" href="${URL}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="WinterDex" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content="${OGT}" />
  <meta property="og:description" content="${BESCHR}" />
  <meta property="og:url" content="${URL}" />
  <meta property="og:image" content="https://winterdex.dexware.app/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${OGT}" />
  <meta name="twitter:description" content="${BESCHR}" />
  <meta name="twitter:image" content="https://winterdex.dexware.app/og-image.png" />
  <meta name="robots" content="all" />

${stil}

${ld({ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Snow Removal Log (WinterDex)', url: URL, description: BESCHR, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: 'en', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } })}
${ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'WinterDex', item: 'https://winterdex.dexware.app/en/' }, { '@type': 'ListItem', position: 2, name: 'Snow removal log', item: URL }] })}
${ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })}
  <script>/[?&]app=ios(&|$)/.test(location.search)&&document.write('<script src="/assets/app-ansicht.js"><\\/script>')</script>
</head>
<body>
  <div class="snow" aria-hidden="true"></div>

  <div class="sitehead">
    <div class="wrap">
      <header>
        <span class="logo">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round">
            <line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="5.5" y1="5.5" x2="18.5" y2="18.5"/><line x1="18.5" y1="5.5" x2="5.5" y2="18.5"/>
          </svg>
        </span>
        <a class="brand" href="/en/">WinterDex</a>
        <nav>
          <a href="/en/">Home</a>
          <a href="/en/#features">Features</a>
        </nav>
      </header>
    </div>
  </div>

  <div class="wrap">
    <div class="article-head">
      <span class="badge">Free tool · no sign-up</span>
      <h1>Snow removal log sheet: <span class="hl">fill in online</span>, print or save as PDF</h1>
      <p class="lead">
        Enter each plowing, shoveling or salting visit and your snow removal log builds below. Save it as a PDF, print it,
        or print a blank log sheet to fill in by hand. Free and without an account. Your entries stay on your device.
      </p>
      <div class="meta">
        <span>Free</span>
        <span class="dot">·</span>
        <span>No sign-up</span>
        <span class="dot">·</span>
        <span>For snow contractors, property managers, landlords &amp; maintenance crews</span>
      </div>
    </div>

    <article>
      <form class="tool" id="t-kopf" autocomplete="on" onsubmit="return false">
        <h2><span class="nr">1</span>Site</h2>
        <div class="tgrid">
          <div class="tf voll"><label for="k-objekt">Site / address</label><input id="k-objekt" data-k="objekt" maxlength="120" placeholder="e.g. 12 Maple Street, Springfield" /></div>
          <div class="tf voll"><label for="k-flaechen">Areas to be cleared</label><input id="k-flaechen" data-k="flaechen" maxlength="160" placeholder="e.g. front sidewalk, entrance, parking lot" /></div>
          <div class="tf"><label for="k-verantw">Contractor <small>(company / person)</small></label><input id="k-verantw" data-k="verantwortlich" maxlength="100" /></div>
          <div class="tf"><label for="k-auftrag">Client / property manager <small>(optional)</small></label><input id="k-auftrag" data-k="auftraggeber" maxlength="100" /></div>
          <div class="tf"><label for="k-saison">Season</label><input id="k-saison" data-k="saison" maxlength="20" /></div>
        </div>
      </form>

      <form class="tool" id="t-einsatz" autocomplete="off" novalidate>
        <h2><span class="nr">2</span>Add a visit</h2>
        <div class="tgrid drei">
          <div class="tf"><label for="e-datum">Date</label><input id="e-datum" type="date" required /></div>
          <div class="tf"><label for="e-zeit">Time</label><input id="e-zeit" type="time" required /></div>
          <div class="tf"><label for="e-massnahme">Service</label><select id="e-massnahme" required><option value="">Please choose</option><option value="Plowed and salted">Plowed and salted</option><option value="Plowed / shoveled">Plowed / shoveled</option><option value="Salted / de-iced">Salted / de-iced</option><option value="Sanded">Sanded</option><option value="Pre-treated">Pre-treated (anti-icing)</option><option value="Site check – no action needed">Site check – no action needed</option></select></div>
          <div class="tf"><label for="e-flaeche">Area <small>(optional)</small></label><input id="e-flaeche" maxlength="80" list="e-flaechen" placeholder="e.g. front sidewalk" /><datalist id="e-flaechen"></datalist></div>
          <div class="tf"><label for="e-mittel">Material</label><select id="e-mittel"><option value="">– no material –</option><option value="Rock salt">Rock salt</option><option value="Ice melt">Ice melt</option><option value="Brine">Brine</option><option value="Sand">Sand</option><option value="Grit">Grit</option><option value="Salt-sand mix">Salt-sand mix</option><option value="Other">Other</option></select></div>
          <div class="tf"><label for="e-menge">Amount <small>(optional)</small></label><input id="e-menge" maxlength="40" placeholder="e.g. 2 bags, 50 lb" /></div>
          <div class="tf"><label for="e-wetter">Conditions</label><select id="e-wetter" required><option value="">Please choose</option><option value="Snowing">Snowing</option><option value="Snow on the ground">Snow on the ground</option><option value="Ice">Ice</option><option value="Frost">Frost</option><option value="Freezing rain">Freezing rain</option><option value="Slush">Slush</option><option value="Refreeze">Refreeze</option><option value="No precipitation">No precipitation</option></select></div>
          <div class="tf"><label for="e-temp">Temperature <small>(optional)</small></label><input id="e-temp" type="text" maxlength="6" placeholder="e.g. 27" /></div>
          <div class="tf"><label for="e-einheit">Unit</label><select id="e-einheit"><option value="F">°F</option><option value="C">°C</option></select></div>
          <div class="tf"><label for="e-name">Name</label><input id="e-name" maxlength="60" autocomplete="name" required /></div>
          <div class="tf voll"><label for="e-notiz">Notes <small>(optional)</small></label><input id="e-notiz" maxlength="140" placeholder="e.g. ice only in the shade, driveway salted twice" /></div>
        </div>
        <div class="tbar">
          <button class="tbtn" type="submit">Add visit</button>
          <button class="tbtn leise" type="button" id="e-jetzt">Set time to now</button>
        </div>
        <p class="tmeld" id="e-meld" role="status" aria-live="polite"></p>
      </form>

      <div class="tool no-print" id="t-aktionen">
        <h2><span class="nr">3</span>Save or print</h2>
        <p style="margin-bottom:0">Your log is shown below. Save it as a PDF regularly: that is your backup if the browser data is cleared.</p>
        <div class="tbar">
          <button class="tbtn" type="button" id="a-pdf">Save as PDF / print</button>
          <button class="tbtn leise" type="button" id="a-leer">Print blank log sheet</button>
          <button class="tbtn leise" type="button" id="a-csv">Spreadsheet (CSV, Excel)</button>
          <button class="tbtn warn" type="button" id="a-leeren">Delete all entries</button>
        </div>
        <p class="tmeld" id="a-meld" role="status" aria-live="polite"></p>
        <p class="tspeicher" id="a-speicher">Your entries are stored only by your browser on this device. Nothing is sent to us.</p>
      </div>

      <div class="sheet" id="protokoll">
        <h3>Snow removal &amp; ice control log</h3>
        <div class="sub" id="p-sub">Season</div>
        <div class="kopf">
          <div><b>Site / address:</b><span id="p-objekt"></span></div>
          <div><b>Contractor:</b><span id="p-verantw"></span></div>
          <div><b>Areas:</b><span id="p-flaechen"></span></div>
          <div><b>Client:</b><span id="p-auftrag"></span></div>
        </div>
        <table>
          <thead>
            <tr><th>Date</th><th>Time</th><th>Area</th><th>Service</th><th>Material &amp; amount</th><th>Conditions / temp.</th><th>Name</th><th>Notes</th><th class="weg"><span class="no-print" aria-hidden="true"></span></th></tr>
          </thead>
          <tbody id="p-zeilen">
            <tr><td class="leer" colspan="9">No entries yet. Add the first one above.</td></tr>
          </tbody>
        </table>
        <div class="unter">
          <div>Date, signature of contractor</div>
          <div>Seen: date, signature of client</div>
        </div>
        <p class="fuss">Created with the free snow removal log from WinterDex (winterdex.dexware.app). All entries were made by hand.</p>
      </div>

      <div class="callout">
        <div class="cl-t">What a fill-in log cannot do</div>
        <p>You enter the time, place and weather yourself here, just like on paper. In a dispute, the other side can ask
        whether the entries were really made at the stated time. In the WinterDex app, every visit records the time and
        GPS location automatically, weather data is added with its source, and entries cannot be edited afterwards.</p>
      </div>

      <div class="checklist">
        <h3>How to get the most out of your log</h3>
        <ul>
          <li>Log every round separately. During a long storm that means several entries a day.</li>
          <li>Log site checks too, even when nothing needed doing. They show that someone was on site.</li>
          <li>Write it down promptly, ideally right after the visit.</li>
          <li>Note the material and roughly how much you applied.</li>
          <li>Take before and after photos and keep them with the log.</li>
          <li>Save the log as a PDF regularly and keep it for several years. Slip-and-fall claims can arrive long after the season.</li>
        </ul>
      </div>
      <p>More on this: <a href="/en/snow-removal-records-insurance.html">what insurers suggest snow contractors record, and Ontario’s 60-day notice rule</a>.</p>

      <h2 id="faq">Frequently asked questions</h2>
      <div class="faq">
${FAQ.map(([q, a]) => `        <details>\n          <summary>${escH(q)}</summary>\n          <p>${escH(a)}</p>\n        </details>`).join('\n')}
      </div>

      <div class="cta">
        <h3>Rather log it automatically?</h3>
        <p>WinterDex records every visit with time, GPS location, weather data and photos and turns it into a PDF per site or month. Free for 2 sites.</p>
        <a class="btn" href="${PLAY}">WinterDex on Google Play →</a>
      </div>

      <p class="disclaimer">
        Note: this tool and the information on this page are general and are not legal advice.
        What applies to you depends on local law, your contract, your insurer and the specific circumstances.
        WinterDex is a private product by Dexware, not a government app and not affiliated with any authority.
      </p>
    </article>

    <footer>
      <span>© 2026 WinterDex · Dexware</span>
      <nav>
        <a href="/en/">Home</a>
        <a href="/en/snow-removal-log.html">Snow removal log</a>
        <a href="/en/imprint.html">Imprint</a>
        <a href="/en/terms.html">Terms</a>
        <a href="/en/privacy.html">Privacy</a>
        <a href="/en/delete-account.html">Delete account</a>
        <a href="/" hreflang="de" lang="de">Deutsch</a>
      </nav>
    </footer>
  </div>

${schnee}
${js}
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'en', 'snow-removal-log.html'), html.replace(/\n/g, '\r\n'));
console.log('en/snow-removal-log.html geschrieben,', html.length, 'Zeichen');
