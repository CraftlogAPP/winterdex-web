// Baut sv/snorojning-ansvar.html (schwedischer Ratgeber: Wer ist für Schneeräumung, Streuen und Dachschnee verantwortlich?).
//   node tools/sv-snorojning-ansvar.js
// Anlass: Googles Suchvorschläge (SE, 21.12.2026) zeigen „snöröjning ansvar“, „snöröjning trottoar ansvar“,
// „snöröjning fastighetsägarens ansvar“, „ansvar snöröjning bostadsrätt“ – aber keine Suche nach Protokoll-Vorlagen.
// Quellen am 21.12.2026 im Volltext gelesen (riksdagen.se, malmo.se, trafik.stockholm) – vor inhaltlichen Änderungen neu prüfen.
// Stil und Schnee-Skript kommen aus en/snow-removal-log.html.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const vorlage = fs.readFileSync(path.join(ROOT, 'en', 'snow-removal-log.html'), 'utf8').replace(/\r\n/g, '\n');
const zwischen = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('Stelle fehlt: ' + a); return s.slice(i, j + b.length); };
const stil = zwischen(vorlage, '  <style>', '</style>');
const schnee = zwischen(vorlage, '  <script>\n    (function () {\n      var reduced', '</script>');

const URL = 'https://winterdex.dexware.app/sv/snorojning-ansvar.html';
const TITEL = 'Snöröjning: vem ansvarar? Fastighetsägarens ansvar för trottoar och tak | WinterDex';
const OGT = 'Snöröjning: vem ansvarar för trottoar, tak och istappar?';
const BESCHR = 'Vem ansvarar för snöröjning och halkbekämpning – kommunen eller fastighetsägaren? Lagen i korthet, exempel från Malmö och Stockholm, och vad du bör anteckna.';
const LAG = 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-1998814-med-sarskilda-bestammelser-om_sfs-1998-814/';
const ORDN = 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/ordningslag-19931617_sfs-1993-1617/';
const MALMO = 'https://malmo.se/For-foretag-och-verksamheter/For-fastighetsagare/Skotsel-och-underhall-av-din-fastighet/Miljon-runt-din-fastighet/Snorojning-och-halkbekampning-vid-din-fastighet.html';
const MALMO2 = 'https://malmo.se/Bo-och-leva/Stadsmiljo-och-trafik/Skotsel-och-underhall/Sno-och-halka.html';
const STHLM = 'https://trafik.stockholm/sno-halka/fastighetsagares-ansvar/';
const PLAY = 'https://play.google.com/store/apps/details?id=com.winterdex.app&amp;hl=sv&amp;referrer=utm_source%3Dwinterdex-web%26utm_medium%3Dweb%26utm_campaign%3Dsv-snorojning-ansvar';
const FAQ = [
  ['Vem ansvarar för snöröjningen på trottoaren utanför huset?', 'Det beror på kommunen. Enligt lagen (1998:814) ansvarar kommunen i grunden för allmänna platser, men kommunen kan ålägga fastighetsinnehavaren att sköta gångbanan utanför fastigheten. Malmö stad lägger till exempel ansvaret för gångbanan på fastighetsägaren. Kontrollera vad som gäller hos din kommun.'],
  ['Vad gäller i en bostadsrättsförening?', 'Lagen pekar ut fastighetsinnehavaren, alltså den som äger fastigheten. I en bostadsrättsförening är det normalt föreningen. Hur arbetet fördelas mellan styrelse, boende och entreprenör bestämmer föreningen själv, till exempel i ett avtal.'],
  ['Vem ansvarar för snö och istappar på taket?', 'Enligt ordningslagen 3 kap. 3 § ska snö och is som kan rasa ned och skada personer eller egendom på offentlig plats tas bort från tak och rännor utan oskäligt dröjsmål. Ansvaret ligger på ägaren eller den som är i ägarens ställe.'],
  ['Kan man få böter?', 'Ja. Lagen (1998:814) har en bötesbestämmelse i 14 § för fastighetsinnehavare som inte fullgör sin skyldighet, och kommunen kan besluta om föreläggande med vite enligt 12 §. För tak gäller bötesbestämmelsen i ordningslagen 3 kap. 22 §.'],
  ['Måste jag dokumentera snöröjningen?', 'Lagarna som nämns här kräver ingen journal. Men om någon halkar eller om det blir en diskussion med kommunen, försäkringsbolaget eller en kund hjälper det att kunna visa när ni var på plats och vad ni gjorde.'],
  ['Vad ska en anteckning om snöröjning innehålla?', 'Datum och klockslag, plats och yta, vad som gjordes (skottat, plogat, sandat, saltat eller kontroll utan åtgärd), halkbekämpningsmedel, väder och temperatur, vem som utförde arbetet och gärna foton före och efter.'],
];
const ld = (o) => '  <script type="application/ld+json">' + JSON.stringify(o) + '</script>';
const escH = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const html = `<!DOCTYPE html>
<html lang="sv">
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
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="WinterDex" />
  <meta property="og:locale" content="sv_SE" />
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

${ld({ '@context': 'https://schema.org', '@type': 'Article', headline: OGT, description: BESCHR, inLanguage: 'sv', datePublished: '2026-12-21', dateModified: '2026-12-21', mainEntityOfPage: URL, image: 'https://winterdex.dexware.app/og-image.png', author: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' }, publisher: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' } })}
${ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'WinterDex', item: 'https://winterdex.dexware.app/sv/' }, { '@type': 'ListItem', position: 2, name: 'Snöröjning: vem ansvarar?', item: URL }] })}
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
        <a class="brand" href="/sv/">WinterDex</a>
        <nav>
          <a href="/sv/">Start</a>
        </nav>
      </header>
    </div>
  </div>

  <div class="wrap">
    <div class="article-head">
      <span class="badge">Guide · Sverige</span>
      <h1>Snöröjning: <span class="hl">vem ansvarar</span> för trottoar, tak och istappar?</h1>
      <p class="lead">
        Kommunen eller fastighetsägaren? Svaret står i två lagar och i kommunens lokala föreskrifter. Här är reglerna
        i korthet, två exempel från Malmö och Stockholm och en lista över vad som är klokt att anteckna.
      </p>
      <div class="meta">
        <span>Uppdaterad 21 december 2026</span>
        <span class="dot">·</span>
        <span>5 min läsning</span>
        <span class="dot">·</span>
        <span>För fastighetsägare, bostadsrättsföreningar, förvaltare och entreprenörer</span>
      </div>
    </div>

    <article>
      <div class="toc">
        <div class="t">På den här sidan</div>
        <ol>
          <li><a href="#kort">Kort svar</a></li>
          <li><a href="#lagen">Trottoar och gångbana: vad lagen säger</a></li>
          <li><a href="#tak">Tak, takrännor och istappar</a></li>
          <li><a href="#exempel">Exempel: Malmö och Stockholm</a></li>
          <li><a href="#anteckna">Vad du bör anteckna</a></li>
          <li><a href="#faq">Vanliga frågor</a></li>
        </ol>
      </div>

      <h2 id="kort">Kort svar</h2>
      <div class="checklist">
        <ul>
          <li>Kommunen ansvarar i grunden för gator, torg och andra allmänna platser.</li>
          <li>Kommunen kan ålägga fastighetsinnehavaren att sköta gångbanan utanför fastigheten. Vad som gäller står i kommunens lokala föreskrifter.</li>
          <li>Snö och is som kan rasa från tak och rännor ska bort utan oskäligt dröjsmål. Det ansvaret ligger på ägaren.</li>
          <li>Reglerna skiljer sig mellan kommuner. Läs alltid vad din egen kommun skriver.</li>
        </ul>
      </div>

      <h2 id="lagen">Trottoar och gångbana: vad lagen säger</h2>
      <p>Grunden finns i lagen (1998:814) med särskilda bestämmelser om gaturenhållning och skyltning:</p>
      <ul>
        <li><strong>2 §: kommunen.</strong> På gator, torg, parker och andra allmänna platser där kommunen är huvudman
        ansvarar kommunen för gaturenhållning, snöröjning och liknande åtgärder.</li>
        <li><strong>2 § andra stycket: kvartersmark.</strong> Fastighetsinnehavaren ska själv utföra åtgärderna på
        kvartersmark som har iordningställts och används för allmän trafik.</li>
        <li><strong>3 §: gångbanan utanför fastigheten.</strong> Kommunen kan ålägga en fastighetsinnehavare inom ett område
        med detaljplan att utföra åtgärderna på gångbanor eller andra utrymmen utanför fastigheten som behövs för gångtrafiken.
        Närmare föreskrifter får meddelas av regeringen eller, efter bemyndigande, av kommunen.</li>
        <li><strong>12 och 14 §§: följder.</strong> Kommunen kan besluta om föreläggande med vite. En fastighetsinnehavare
        som inte fullgör sin skyldighet kan dömas till böter.</li>
      </ul>
      <p>Med fastighetsinnehavare menar lagen den som äger fastigheten (1 §). Lagtexten finns hos
      <a href="${LAG}" rel="noopener">riksdagen.se</a>.</p>

      <h2 id="tak">Tak, takrännor och istappar</h2>
      <p>För tak gäller ordningslagen (1993:1617). Enligt 3 kap. 3 § ska snö och is som kan rasa ned och skada personer
      eller egendom på offentlig plats tas bort från tak, rännor och liknande anordningar utan oskäligt dröjsmål.</p>
      <p>Ansvaret ligger på ägaren eller den som genom nyttjanderättsavtal eller på annan grund är i ägarens ställe.
      Den som bryter mot bestämmelsen kan dömas till böter enligt 3 kap. 22 §. Lagtexten finns hos
      <a href="${ORDN}" rel="noopener">riksdagen.se</a>.</p>

      <h2 id="exempel">Exempel: Malmö och Stockholm</h2>
      <p><strong>Malmö.</strong> Malmö stad skriver att fastighetsägaren ansvarar för att snöröja och halkbekämpa gångbanor
      och tillfarter intill tomten. Staden tar hand om körbanor, cykelbanor och övrig allmän platsmark (<a href="${MALMO2}" rel="noopener">malmo.se</a>). Hamnar snö på
      gångbanan när staden plogar gatan är det fastighetsägaren som ser till att gångbanan blir framkomlig igen.
      Fastighetsägaren ansvarar också för att ingen skadas av snö eller istappar från taket
      (<a href="${MALMO}" rel="noopener">malmo.se</a>).</p>
      <p><strong>Stockholm.</strong> Stockholms stad skriver att fastighetsägare som bostadsrättsföreningar, hyresvärdar och
      villaägare ansvarar för att snö och is inte utgör någon fara kring fastigheten. Staden nämner bland annat:
      se till att snö och is inte rasar från taket, spärra av före takskottning, flytta snön från gång- och cykelbanan
      efter takskottning, forsla bort snömassorna och åtgärda is på gångbanan som kommer från stuprör
      (<a href="${STHLM}" rel="noopener">trafik.stockholm</a>).</p>
      <div class="callout">
        <div class="cl-t">Kontrollera din egen kommun</div>
        <p>Kommunerna beskriver ansvaret på olika sätt, så utgå inte från grannkommunens regler. Sök på kommunens webbplats efter
        ”snöröjning fastighetsägare” eller läs de lokala föreskrifterna om gaturenhållning.</p>
      </div>

      <h2 id="anteckna">Vad du bör anteckna</h2>
      <p>Lagarna ovan kräver ingen journal. Men den som kan visa när snöröjningen gjordes har det lättare om någon
      halkar, om kommunen hör av sig eller om en kund frågar vad som ingick i uppdraget.</p>
      <div class="checklist">
        <h3>Vid varje insats</h3>
        <ul>
          <li>Datum och klockslag.</li>
          <li>Fastighet och yta: gångbana, entré, parkering, trappa.</li>
          <li>Vad som gjordes: skottat, plogat, sandat, saltat eller kontroll utan åtgärd.</li>
          <li>Halkbekämpningsmedel och ungefärlig mängd.</li>
          <li>Väder och temperatur.</li>
          <li>Vem som utförde arbetet.</li>
          <li>Foton före och efter.</li>
          <li>Tak: när taket kontrollerades och när det skottades.</li>
        </ul>
      </div>
      <p>Papper och kalkylblad fungerar om de fylls i direkt och vid varje insats. Svagheten är att tid och plats skrivs
      in för hand. I WinterDex stämplas varje insats automatiskt med tid och GPS-position, väderdata läggs till med källa
      och foton sparas tillsammans med posten. Poster kan inte ändras i efterhand, bara makuleras med motivering.
      Du får en PDF-rapport per fastighet. Appen är gratis för 2 fastigheter och 1 gaturutt.</p>

      <h2 id="faq">Vanliga frågor</h2>
      <div class="faq">
${FAQ.map(([q, a]) => `        <details>\n          <summary>${escH(q)}</summary>\n          <p>${escH(a)}</p>\n        </details>`).join('\n')}
      </div>

      <div class="cta">
        <h3>Logga varje insats på cirka 30 sekunder</h3>
        <p>WinterDex sparar tid, GPS-position, väderdata och foton för varje insats och gör en PDF-rapport per fastighet. Gratis för 2 fastigheter.</p>
        <a class="btn" href="${PLAY}">WinterDex på Google Play →</a>
      </div>

      <h2 id="kallor" style="font-size:20px">Källor</h2>
      <ul>
        <li><a href="${LAG}" rel="noopener">Lag (1998:814) med särskilda bestämmelser om gaturenhållning och skyltning, 1–3, 12 och 14 §§ – riksdagen.se</a></li>
        <li><a href="${ORDN}" rel="noopener">Ordningslag (1993:1617), 3 kap. 3 § och 22 § – riksdagen.se</a></li>
        <li><a href="${MALMO}" rel="noopener">Malmö stad: Snöröjning och halkbekämpning vid din fastighet – malmo.se</a></li>
        <li><a href="${MALMO2}" rel="noopener">Malmö stad: Snö och halka (uppdaterad 2026-11-19) – malmo.se</a></li>
        <li><a href="${STHLM}" rel="noopener">Stockholms stad: Fastighetsägarens ansvar – trafik.stockholm</a></li>
      </ul>

      <p class="disclaimer">
        Obs: sidan innehåller allmän information och är ingen juridisk rådgivning. Den sammanfattar källorna ovan så som
        de lästes den 21 december 2026; lagar och kommunala föreskrifter kan ändras. Vad som gäller för dig beror på din
        kommun, dina avtal och omständigheterna. WinterDex är en privat produkt från Dexware, ingen myndighetsapp, och har
        ingen koppling till riksdagen eller till någon kommun.
      </p>
    </article>

    <footer>
      <span>© 2026 WinterDex · Dexware</span>
      <nav>
        <a href="/sv/">Start</a>
        <a href="/sv/imprint.html">Företagsinfo</a>
        <a href="/sv/terms.html">Villkor</a>
        <a href="/sv/privacy.html">Integritetspolicy</a>
        <a href="/sv/delete-account.html">Radera konto</a>
        <a href="/en/" hreflang="en" lang="en">English</a>
      </nav>
    </footer>
  </div>

${schnee}
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'sv', 'snorojning-ansvar.html'), html.replace(/\n/g, '\r\n'));
console.log('sv/snorojning-ansvar.html geschrieben,', html.length, 'Zeichen');
