/* Texte aus der WinterDex-App wortgleich übernehmen (Quelle: mobile/src/i18n/<code>/einstellungen.ts der App).
 * Die Sprachseiten zeigen damit genau die Beschriftungen, die auch in der App stehen: die Links auf die Einführung und die
 * Fahrer-Anleitung (PDF, je Sprache) und die Rechtstexte. Nichts davon wird hier von Hand übersetzt.
 *
 * Gelesen wird nur `'schlüssel': 'text'` bzw. `"text"` (eine Zeichenkette, auch in der nächsten Zeile). Fehlt ein
 * Schlüssel, steht er doppelt oder ist er anders geschrieben (Vorlage `…`, Verkettung, Platzhalter {{…}}), bricht das
 * Lesen ab, statt etwas zu raten.
 */
'use strict';
const fs = require('fs');
const path = require('path');

/** Schlüssel, die die Sprachseiten brauchen (Reihenfolge Recht = Reihenfolge der englischen Rechtsseiten) */
const PDF_SCHLUESSEL = {
  einfuehrung: ['einstellungen.hilfe.pdf', 'einstellungen.hilfe.pdfText'],
  fahrer: ['einstellungen.hilfe.fahrer', 'einstellungen.hilfe.fahrerText'],
};
const RECHT_SCHLUESSEL = ['einstellungen.recht.impressum', 'einstellungen.recht.datenschutz', 'einstellungen.recht.agb', 'einstellungen.recht.avv', 'einstellungen.recht.kontoLoeschen'];
const SCHLUESSEL = [...Object.values(PDF_SCHLUESSEL).flat(), ...RECHT_SCHLUESSEL];

const ZEICHENKETTE = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/.source;
const ESCAPE = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' };

/** '…' / "…" wie im Quelltext → Text (Escape-Folgen wie in JavaScript) */
function zeichenkette(roh) {
  return roh.slice(1, -1).replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[\s\S])/g, (m, e) => {
    if (e[0] === 'u' && e.length > 1) return String.fromCodePoint(parseInt(e[1] === '{' ? e.slice(2, -1) : e.slice(1), 16));
    if (e[0] === 'x' && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16));
    return ESCAPE[e] ?? e;
  });
}

/** i18nOrdner = mobile/src/i18n der App; Ergebnis: { <code>: { <schlüssel>: text } }. Die Datei ergibt sich aus dem Schlüssel
 *  ('einstellungen.…' → einstellungen.ts). */
function appTexteLesen(i18nOrdner, codes, schluessel = SCHLUESSEL) {
  const aus = {};
  for (const c of codes) {
    aus[c] = {};
    for (const k of schluessel) {
      const name = `${k.split('.')[0]}.ts`;
      const datei = path.join(i18nOrdner, c, name);
      if (!fs.existsSync(datei)) throw new Error(`App-Texte: ${c}/${name} fehlt in ${i18nOrdner}`);
      const ts = fs.readFileSync(datei, 'utf8');
      const roh = [...ts.matchAll(new RegExp(`'${k.replace(/\./g, '\\.')}'\\s*:`, 'g'))];
      const treffer = [...ts.matchAll(new RegExp(`'${k.replace(/\./g, '\\.')}'\\s*:\\s*(${ZEICHENKETTE})\\s*[,}]`, 'g'))];
      if (roh.length !== 1 || treffer.length !== 1) {
        throw new Error(`App-Texte ${c}/${name}: „${k}“ ${roh.length}× gefunden, davon ${treffer.length}× als einfache Zeichenkette (erwartet je 1)`);
      }
      const text = zeichenkette(treffer[0][1]);
      if (!text.trim() || /\{\{|\}\}/.test(text)) throw new Error(`App-Texte ${c}: „${k}“ ist leer oder hat Platzhalter: „${text}“`);
      aus[c][k] = text;
    }
  }
  return aus;
}

module.exports = { PDF_SCHLUESSEL, RECHT_SCHLUESSEL, SCHLUESSEL, appTexteLesen };
