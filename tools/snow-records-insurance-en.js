// Baut en/snow-removal-records-insurance.html (englischer Ratgeber: Versicherer-Empfehlungen + Ontario 60 Tage).
// Quellen am 21.12.2026 gelesen (ibc.ca, ontario.ca) – vor inhaltlichen Änderungen erneut prüfen.
//   node tools/snow-records-insurance-en.js
// Stil und Schnee-Skript kommen aus en/snow-removal-log.html (gleicher Seitenaufbau wie die Ratgeber).
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const vorlage = fs.readFileSync(path.join(ROOT, 'en', 'snow-removal-log.html'), 'utf8').replace(/\r\n/g, '\n');
const zwischen = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('Stelle fehlt: ' + a); return s.slice(i, j + b.length); };
const stil = zwischen(vorlage, '  <style>', '</style>');
const schnee = zwischen(vorlage, '  <script>\n    (function () {\n      var reduced', '</script>');
const kopfLeiste = zwischen(vorlage, '  <div class="sitehead">', '  <div class="wrap">\n    <div class="article-head">').replace('  <div class="wrap">\n    <div class="article-head">', '');

const URL = 'https://winterdex.dexware.app/en/snow-removal-records-insurance.html';
const TITEL = 'Snow Removal Records for Insurance: What to Log (and Ontario’s 60-Day Rule) | WinterDex';
const OGT = 'Snow removal records for insurance: what to log, and Ontario’s 60-day notice rule';
const BESCHR = 'What the Insurance Bureau of Canada suggests snow contractors record, what Ontario’s 60-day notice rule means for your logs, and a per-visit checklist.';
const IBC = 'https://www.ibc.ca/news-insights/in-focus/are-you-a-snow-clearing-operator-know-how-to-help-protect-yourself-from-a-lawsuit';
const OLA = 'https://www.ontario.ca/laws/statute/90o02';
const PLAY = 'https://play.google.com/store/apps/details?id=com.winterdex.app&amp;hl=en&amp;referrer=utm_source%3Dwinterdex-web%26utm_medium%3Dweb%26utm_campaign%3Dsnow-records-insurance';
const FAQ = [
  ['What should a snow removal log include for insurance purposes?', 'The Insurance Bureau of Canada suggests logs that record the time of the work, who did it, the location and the customer’s name, and exactly what was done, for example scraping, salting, sanding or a post-work inspection. It also suggests before and after photos of the site.'],
  ['What is Ontario’s 60-day notice rule for snow and ice injuries?', 'Under section 6.1 of Ontario’s Occupiers’ Liability Act, a person injured by snow or ice must give written notice of the claim within 60 days of the injury, including the date, time and location. The notice goes to the occupier or to the independent contractor hired to remove snow or ice. There are exceptions, for example where a judge finds a reasonable excuse and the defendant is not prejudiced.'],
  ['Does the 60-day rule mean I can delete my records after two months?', 'No. The 60 days are the period for the written notice, not for the lawsuit itself, and the Act lists exceptions to the notice requirement. Keep your records for several years and ask your broker or lawyer how long is right for you.'],
  ['Are site checks without any work worth logging?', 'Yes. A visit where you inspected the site and nothing needed doing shows that someone was there and what the conditions were. The Insurance Bureau of Canada names post-work inspections as one of the things a log can record.'],
  ['Will good records lower my insurance premium?', 'Nobody can promise that. The Insurance Bureau of Canada lists logs, incident reporting and a written code of conduct under ways to minimise risk and premiums, and advises sharing them with your broker, agent or insurer. What an insurer makes of them is its own decision.'],
  ['Is a paper log or spreadsheet enough?', 'It is far better than nothing, if it is kept promptly and for every visit. Its weak point is that time and place are typed in by hand, so the other side can question when the entries were really made. An app that stamps time and GPS location automatically closes that gap.'],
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
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="WinterDex" />
  <meta property="og:locale" content="en_CA" />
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

${ld({ '@context': 'https://schema.org', '@type': 'Article', headline: OGT, description: BESCHR, inLanguage: 'en', datePublished: '2026-12-21', dateModified: '2026-12-21', mainEntityOfPage: URL, image: 'https://winterdex.dexware.app/og-image.png', author: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' }, publisher: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' } })}
${ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'WinterDex', item: 'https://winterdex.dexware.app/en/' }, { '@type': 'ListItem', position: 2, name: 'Snow removal records for insurance', item: URL }] })}
${ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })}
  <script>/[?&]app=ios(&|$)/.test(location.search)&&document.write('<script src="/assets/app-ansicht.js"><\\/script>')</script>
</head>
<body>
  <div class="snow" aria-hidden="true"></div>

${kopfLeiste}
  <div class="wrap">
    <div class="article-head">
      <span class="badge">Guide · Canada &amp; Ontario</span>
      <h1>Snow removal records for insurance: <span class="hl">what to log</span>, and Ontario’s 60-day rule</h1>
      <p class="lead">
        When someone slips on a site you service, the first question is what you did there and when. This guide sums up
        what the Insurance Bureau of Canada suggests snow contractors record, what Ontario’s 60-day notice rule says,
        and what a useful record of a single visit looks like.
      </p>
      <div class="meta">
        <span>Updated December 21, 2026</span>
        <span class="dot">·</span>
        <span>5 min read</span>
        <span class="dot">·</span>
        <span>For snow contractors, property managers &amp; maintenance crews</span>
      </div>
    </div>

    <article>
      <div class="toc">
        <div class="t">On this page</div>
        <ol>
          <li><a href="#short">The short version</a></li>
          <li><a href="#ibc">What the Insurance Bureau of Canada suggests</a></li>
          <li><a href="#ontario">Ontario: the 60-day notice rule</a></li>
          <li><a href="#visit">What to record on every visit</a></li>
          <li><a href="#paper">Paper, spreadsheet or app</a></li>
          <li><a href="#faq">Frequently asked questions</a></li>
        </ol>
      </div>

      <h2 id="short">The short version</h2>
      <div class="checklist">
        <ul>
          <li>Log every visit: time, place, customer, who did the work and what was done.</li>
          <li>Take photos before and after the work.</li>
          <li>Log site checks too, even when nothing needed doing.</li>
          <li>Record incidents separately and tell your broker early.</li>
          <li>In Ontario, a written notice of a snow or ice injury can reach you up to 60 days after the day in question. Your records need to be complete long before that.</li>
        </ul>
      </div>

      <h2 id="ibc">What the Insurance Bureau of Canada suggests</h2>
      <p>The Insurance Bureau of Canada (IBC), the industry association of Canada’s home, car and business insurers, published
      guidance for snow clearing operators in November 2025. Under the heading of minimising risk and premiums it lists,
      among other points:</p>
      <ul>
        <li><strong>Work logs.</strong> Comprehensive logs with the time of the work, who performed it, the location and the
        customer’s name, and exactly what was done. IBC gives scraping, salting, sanding and post-work inspection as examples.</li>
        <li><strong>Photos.</strong> The condition of the site before and after the work.</li>
        <li><strong>Incident reporting.</strong> A record of every incident with the claimant’s details and a description of
        what happened, shared with your broker or agent in good time.</li>
        <li><strong>A written code of conduct.</strong> Your own procedures for logging, incident reporting and solving
        problems, written down and followed daily.</li>
        <li><strong>Contracts.</strong> Consider having a lawyer review a contract before you sign with a new client.</li>
      </ul>
      <p>IBC also advises sharing your snow logs, code of conduct and incident reporting procedure with your broker, agent or
      insurer. The full text, including a sample snow log, is on the
      <a href="${IBC}" rel="noopener">IBC website</a>.</p>

      <h2 id="ontario">Ontario: the 60-day notice rule</h2>
      <p>Ontario added a notice period for snow and ice injuries to its Occupiers’ Liability Act (section 6.1, added by
      S.O. 2020, c. 33). In outline:</p>
      <ul>
        <li>An action for personal injury caused by snow or ice needs a <strong>written notice of the claim within 60 days</strong>
        of the injury. The notice must include the date, time and location.</li>
        <li>It must be served personally or sent by registered mail to the <strong>occupier</strong> or to an
        <strong>independent contractor</strong> hired by the occupier to remove snow or ice at the time.</li>
        <li>Whoever receives the notice has to pass a copy on: the occupier to the contractor, the contractor to the occupier.</li>
        <li>There are <strong>exceptions</strong>. A missing notice does not bar the action if the injured person died as a
        result of the injury, or if a judge finds a reasonable excuse and the defendant is not prejudiced in its defence.</li>
      </ul>
      <p>What this means for your records: the first you hear of a fall may be a letter that arrives weeks later and names
      a date, a time and a place. Then you need to find that day’s entries for that site quickly, and they need to have
      been written on the day, not reconstructed from memory.</p>
      <p>The 60 days are a period for the notice only. The lawsuit itself can follow later, so do not treat 60 days as
      a date for throwing records away. The wording of the Act is on
      <a href="${OLA}" rel="noopener">ontario.ca</a>. Rules in other provinces and in US states differ.</p>

      <div class="callout">
        <div class="cl-t">Property managers: this reaches you too</div>
        <p>The notice can go to the occupier or to the contractor, and each has to pass it on to the other. If you manage
        the property, ask your contractor now how visits are logged and how fast you can get the records for one specific day.</p>
      </div>

      <h2 id="visit">What to record on every visit</h2>
      <div class="checklist">
        <h3>Per visit</h3>
        <ul>
          <li>Date and time, ideally start and end.</li>
          <li>Site and the exact area: sidewalk, entrance, parking lot, steps.</li>
          <li>Customer or property manager.</li>
          <li>Who did the work.</li>
          <li>What was done: plowed, shoveled, salted, sanded, pre-treated, or a site check.</li>
          <li>Material and roughly how much.</li>
          <li>Weather and surface conditions, with the temperature.</li>
          <li>Photos before and after.</li>
          <li>Anything unusual: blocked areas, parked cars, a downspout draining onto the walkway, refreeze.</li>
        </ul>
      </div>
      <p>Need a sheet for this today? Our <a href="/en/snow-removal-log.html">free snow removal log sheet</a> can be filled
      in online and saved as a PDF, or printed blank. No sign-up.</p>

      <h2 id="paper">Paper, spreadsheet or app</h2>
      <p>A paper log or a spreadsheet does the job if it is filled in promptly and for every single visit. Both have the
      same weak point: time and place are written in by hand. In a dispute the other side can ask whether the entries
      were really made at the stated time, and photos sit on someone’s phone without a link to the entry.</p>
      <p>WinterDex is built for exactly this record. On each visit the app stamps the time and GPS location automatically,
      adds weather data with its source, and stores photos with the entry. Entries cannot be edited afterwards, only
      cancelled with a reason that stays visible. You get a PDF per site for a month or for the whole season. The app is
      free for 2 sites; the PDF then carries a watermark.</p>

      <h2 id="faq">Frequently asked questions</h2>
      <div class="faq">
${FAQ.map(([q, a]) => `        <details>\n          <summary>${escH(q)}</summary>\n          <p>${escH(a)}</p>\n        </details>`).join('\n')}
      </div>

      <div class="cta">
        <h3>Log every visit in about 30 seconds</h3>
        <p>WinterDex records time, GPS location, weather data and photos for each visit and turns them into a PDF per site. Free for 2 sites.</p>
        <a class="btn" href="${PLAY}">WinterDex on Google Play →</a>
      </div>

      <h2 id="sources" style="font-size:20px">Sources</h2>
      <ul>
        <li><a href="${IBC}" rel="noopener">Insurance Bureau of Canada: “Are you a snow clearing operator? Know how to help protect yourself from a lawsuit”, November 13, 2025 – ibc.ca</a></li>
        <li><a href="${OLA}" rel="noopener">Occupiers’ Liability Act, R.S.O. 1990, c. O.2, section 6.1 “Notice period — injury from snow, ice” – ontario.ca</a></li>
      </ul>

      <p class="disclaimer">
        Note: this page is general information, not legal or insurance advice. It summarises the sources above as read on
        December 21, 2026; laws and guidance can change. What applies to you depends on your province or state, your
        contract, your insurer and the circumstances. WinterDex is a private product by Dexware. It is not a government
        app and is not affiliated with the Insurance Bureau of Canada, the Government of Ontario or any insurer.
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
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'en', 'snow-removal-records-insurance.html'), html.replace(/\n/g, '\r\n'));
console.log('geschrieben', html.length);
