/* Anschrift, E-Mail und Telefon wörtlich aus dem Impressum der Sprache (impressum.html bzw. /<code>/imprint.html), damit
 * Startseiten und Hilfeseiten nie etwas anderes nennen. Genutzt von sprachseiten.js und hilfeseiten.js. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

/** umbruch = '<br/>' oder '<br />', je nach Seite */
module.exports = function impressumKontakt(c, umbruch) {
  const datei = c === 'de' ? 'impressum.html' : `${c}/imprint.html`;
  const s = fs.readFileSync(path.join(ROOT, datei), 'utf8');
  const a = s.match(/(Alexander Pfalz)<br\s*\/?>[\s\S]*?(Hofsatz 29)<br\s*\/?>\s*(7082 [^<\r\n]+)/);
  const k = s.match(/[\r\n]\s*([^\r\n<]*?)info@dexware\.app<br\s*\/?>\s*([^\r\n<]*?)(\+43 660 3741411)/);
  if (!a || !k) throw new Error(`${datei}: Anschrift oder Kontakt nicht gefunden`);
  return {
    anschrift: [a[1], a[2], a[3].trim()].join(umbruch),
    kontakt: `${k[1]}<a href="mailto:info@dexware.app">info@dexware.app</a>${umbruch}${k[2]}<a href="tel:+436603741411">${k[3]}</a>`,
  };
};
