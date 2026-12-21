// Baut die ausdruckbaren Vertragsmuster für Schneeräumung (Alex-Ja 21.12.2026):
//   sv/avtal-snorojning-mall.html · pl/umowa-na-odsniezanie-wzor.html · nb/kontrakt-broyting.html · fr/contrat-deneigement-exemple.html
//   node tools/vertragsmuster.js
// Anlass: Googles Suchvorschläge (21.12.2026): „avtal snöröjning mall“, „umowa na odśnieżanie wzór“, „kontrakt brøyting“,
// „contrat déneigement exemple“.
// Grundsatz: Das Muster ist eine Ausfüll-Vorlage zwischen Betrieben (Lücken + Ankreuzfelder), keine Rechtsberatung.
// Rechtliche Aussagen nur, wo die Quelle am 21.12.2026 im Volltext gelesen wurde:
//   PL  Kodeks cywilny art. 750 (Dienstleistungsvertrag → Auftragsrecht entsprechend)
//   QC  Office de la protection du consommateur: Inhalt eines Vertrags, schriftlicher Vertrag bei Haustür-/Fernabsatz,
//       10 Tage Rücktritt beim „commerçant itinérant“, Preis im befristeten Vertrag nicht einseitig änderbar,
//       Treibstoff-Klausel verboten → das Muster enthält bewusst KEINE Preisanpassungs-Klausel.
// Stil und Schnee-Skript kommen aus en/snow-removal-log.html; Fußzeilen-Beschriftungen aus <code>/index.html.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const lesen = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const vorlage = lesen('en/snow-removal-log.html');
const zwischen = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('Stelle fehlt: ' + a); return s.slice(i, j + b.length); };
const stil = zwischen(vorlage, '  <style>', '</style>').replace('</style>', `
    /* Vertragsmuster */
    .sheet.vertrag { padding: 30px 34px; }
    .sheet.vertrag h3 { font-size: 20px; margin: 0 0 14px; text-align: center; }
    .sheet.vertrag h4 { font-size: 14.5px; color: #111; margin: 16px 0 5px; }
    .sheet.vertrag p { font-size: 13.5px; line-height: 1.75; color: #111; margin: 0 0 6px; }
    .sheet.vertrag .u { display: inline-block; border-bottom: 1px solid #555; min-width: 150px; height: 1em; vertical-align: baseline; }
    .sheet.vertrag .u.k { min-width: 46px; }
    .sheet.vertrag .u.l { display: block; min-width: 0; width: 100%; height: 1.5em; }
    .sheet.vertrag .sign { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-top: 34px; }
    .sheet.vertrag .sign div { border-top: 1px solid #333; padding-top: 5px; font-size: 12.5px; color: #333; }
    @media print { @page { size: portrait; margin: 16mm; } .sheet.vertrag { padding: 0; } .sheet.vertrag h4 { break-after: avoid; } }
  </style>`);
const schnee = zwischen(vorlage, '  <script>\n    (function () {\n      var reduced', '</script>');
const escH = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = (o) => '  <script type="application/ld+json">' + JSON.stringify(o) + '</script>';
const BASIS = 'https://winterdex.dexware.app';
// {k} kurze Lücke, {m} mittlere Lücke, {l} ganze Zeile
const luecken = (s) => escH(s).replace(/\{k\}/g, '<span class="u k"></span>').replace(/\{m\}/g, '<span class="u"></span>').replace(/\{l\}/g, '<span class="u l"></span>');

const OPC = 'https://www.opc.gouv.qc.ca/consommateur/bien-service/habitation-renovation/amenagement-exterieur/conseils/deneigeur';
const OPC_PRIX = 'https://www.opc.gouv.qc.ca/consommateur/bien-service/habitation-renovation/amenagement-exterieur/deneigement/modification-prix';
const OPC_ANN = 'https://www.opc.gouv.qc.ca/consommateur/bien-service/habitation-renovation/amenagement-exterieur/deneigement/annulation-dun-contrat';
const PL_KC = 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19640160093';

const SEITEN = {
  sv: {
    datei: 'avtal-snorojning-mall.html', lang: 'sv', locale: 'sv_SE', start: 'Start',
    titel: 'Avtal snöröjning: mall att skriva ut (gratis) | WinterDex',
    og: 'Avtal om snöröjning och halkbekämpning: gratis mall att skriva ut',
    beschr: 'Gratis mall för avtal om snöröjning och halkbekämpning: ytor, snödjup, klockslag, pris, dokumentation och försäkring. Skriv ut eller spara som PDF.',
    badge: 'Gratis mall · utan konto',
    h1: 'Avtal om snöröjning: <span class="hl">mall att skriva ut</span>',
    lead: 'En mall för avtal om snöröjning och halkbekämpning mellan fastighetsägare och entreprenör. Skriv ut den, fyll i luckorna och stryk det som inte gäller. Gratis och utan konto.',
    meta: ['Gratis', 'Utan konto', 'För fastighetsägare, bostadsrättsföreningar, förvaltare och entreprenörer'],
    knopf: 'Skriv ut / spara som PDF',
    soTitel: 'Så använder du mallen',
    so: ['Skriv ut mallen eller spara den som PDF.', 'Fyll i luckorna tillsammans och kryssa för det som ska ingå.', 'Stryk det som inte gäller och skriv till det som saknas under ”Övrigt”.', 'Båda parter skriver under och behåller var sitt exemplar.'],
    vertrag: {
      titel: 'Avtal om snöröjning och halkbekämpning',
      kopf: ['Beställare: {m} Org.nr/personnr: {m}', 'Adress: {l}', 'Kontaktperson, telefon: {l}', 'Entreprenör: {m} Org.nr: {m}', 'Adress: {l}', 'Kontaktperson, telefon: {l}'],
      p: [
        ['1. Fastighet och ytor', ['Fastighet/adress: {l}', 'Ytor som ingår (t.ex. gångbana, entréer, parkering, trappor): {l}', 'Ytor som inte ingår: {l}']],
        ['2. Avtalstid', ['Avtalet gäller från {m} till {m}.']],
        ['3. När arbetet ska utföras', ['Snöröjning påbörjas vid ett snödjup på {k} cm.', 'Ytorna ska vara röjda senast kl. {k} vardagar och kl. {k} lördagar, söndagar och helgdagar.', 'Halkbekämpning utförs ☐ vid halka efter egen kontroll ☐ på beställarens begäran.']],
        ['4. Vad som ingår', ['☐ Plogning/skottning ☐ Sandning ☐ Saltning ☐ Bortforsling av snö ☐ Sandupptagning på våren ☐ Takskottning (avtalas separat)', 'Halkbekämpningsmedel: {m}', 'Snön läggs upp här: {l}']],
        ['5. Dokumentation', ['Entreprenören antecknar varje insats med datum, klockslag, yta och åtgärd, om möjligt med foton. Beställaren får en sammanställning ☐ varje månad ☐ på begäran.']],
        ['6. Pris och betalning', ['☐ Fast pris per säsong: {m} kr ☐ Pris per insats: {m} kr ☐ Timpris: {m} kr', 'Halkbekämpningsmedel ☐ ingår ☐ debiteras med {m} kr per {k}.', 'Priserna anges ☐ exklusive ☐ inklusive moms. Betalning sker mot faktura inom {k} dagar.']],
        ['7. Hinder och utmärkning', ['Beställaren märker ut kanter, brunnar och andra hinder före säsongen. Hinder som gör att arbetet inte kan utföras, till exempel parkerade fordon eller låsta grindar, antecknas av entreprenören.']],
        ['8. Skador och försäkring', ['Entreprenören har ansvarsförsäkring hos {m}, försäkringsnummer {m}.', 'Skador anmäls skriftligen inom {k} dagar från att de upptäckts.']],
        ['9. Ändringar och uppsägning', ['Ändringar och tillägg ska vara skriftliga. Avtalet kan sägas upp skriftligen med {k} veckors uppsägningstid.']],
        ['10. Övrigt', ['{l}', '{l}']],
      ],
      ort: 'Ort och datum: {m}', sign: ['Beställare', 'Entreprenör'],
    },
    punkteTitel: 'Punkter som ofta glöms',
    punkte: ['<strong>Snödjup.</strong> ”Vid behov” leder till diskussion. Ett mått i centimeter gör det tydligt.', '<strong>Klockslag.</strong> När ska ytorna vara klara på vardagar och på helger?', '<strong>Snöupplag.</strong> Var får snön läggas, och vem betalar om den måste köras bort?', '<strong>Dokumentation.</strong> Bestäm från början hur insatserna antecknas och när beställaren får se dem.', '<strong>Tak.</strong> Takskottning är ett eget arbete med egna risker. Avtala det separat.'],
    hinweisTitel: 'Bra att veta',
    hinweisHtml: `      <p>Mallen är skriven för avtal mellan företag, föreningar och fastighetsägare. Är kunden en privatperson kan konsumentregler gälla.
      Avtalet styr vad parterna lovar varandra. Vem som enligt lag ansvarar för gångbanan och taket läser du om i guiden
      <a href="/sv/snorojning-ansvar.html">Snöröjning: vem ansvarar?</a></p>`,
    app: 'Punkt 5 i mallen blir enkel med WinterDex: varje insats stämplas automatiskt med tid och GPS-position, väderdata läggs till med källa och foton sparas tillsammans med posten. Beställaren får en PDF-rapport per fastighet. Appen är gratis för 2 fastigheter och 1 gaturutt.',
    faqTitel: 'Vanliga frågor',
    faq: [
      ['Är mallen gratis?', 'Ja. Du behöver inget konto. Skriv ut mallen eller spara den som PDF och fyll i den för hand.'],
      ['Vilket snödjup ska stå i avtalet?', 'Det bestämmer parterna. Skriv ett mått i centimeter i stället för ”vid behov”, så vet båda när arbetet ska påbörjas.'],
      ['Flyttar avtalet över ansvaret till entreprenören?', 'Avtalet reglerar vad parterna lovar varandra. Vem som ansvarar enligt lag och kommunens föreskrifter ändras inte av mallen. Fråga en jurist om du är osäker.'],
    ],
    cta: ['Dokumentera varje insats på cirka 30 sekunder', 'WinterDex sparar tid, GPS-position, väderdata och foton för varje insats och gör en PDF-rapport per fastighet. Gratis för 2 fastigheter.', 'WinterDex på Google Play →'],
    quellenTitel: '', quellen: [],
    schluss: 'Obs: mallen är ett allmänt exempel och ingen juridisk rådgivning. Den är inte anpassad till ditt uppdrag och ersätter inte en granskning av en jurist. WinterDex är en privat produkt från Dexware och har ingen koppling till någon myndighet.',
  },
  pl: {
    datei: 'umowa-na-odsniezanie-wzor.html', lang: 'pl', locale: 'pl_PL', start: 'Start',
    titel: 'Umowa na odśnieżanie: wzór do druku (za darmo) | WinterDex',
    og: 'Umowa na odśnieżanie: darmowy wzór do wydrukowania',
    beschr: 'Darmowy wzór umowy na odśnieżanie i posypywanie: powierzchnie, grubość śniegu, godziny, cena, dokumentacja i ubezpieczenie. Wydrukuj lub zapisz jako PDF.',
    badge: 'Darmowy wzór · bez konta',
    h1: 'Umowa na odśnieżanie: <span class="hl">wzór do druku</span>',
    lead: 'Wzór umowy na odśnieżanie i posypywanie między właścicielem lub zarządcą nieruchomości a wykonawcą. Wydrukuj, uzupełnij puste pola i skreśl to, co nie dotyczy. Za darmo i bez konta.',
    meta: ['Za darmo', 'Bez konta', 'Dla właścicieli i zarządców nieruchomości, wspólnot oraz firm odśnieżających'],
    knopf: 'Drukuj / zapisz jako PDF',
    soTitel: 'Jak korzystać ze wzoru',
    so: ['Wydrukuj wzór albo zapisz go jako PDF.', 'Uzupełnijcie wspólnie puste pola i zaznaczcie, co wchodzi w zakres.', 'Skreślcie to, co nie dotyczy, a brakujące ustalenia dopiszcie w punkcie „Postanowienia dodatkowe”.', 'Obie strony podpisują umowę i zachowują po jednym egzemplarzu.'],
    vertrag: {
      titel: 'Umowa o świadczenie usług odśnieżania i posypywania',
      kopf: ['Zleceniodawca: {m} NIP/PESEL: {m}', 'Adres: {l}', 'Osoba kontaktowa, telefon: {l}', 'Wykonawca: {m} NIP: {m}', 'Adres: {l}', 'Osoba kontaktowa, telefon: {l}'],
      p: [
        ['1. Nieruchomość i powierzchnie', ['Nieruchomość/adres: {l}', 'Powierzchnie objęte umową (np. chodnik, wejścia, parking, schody): {l}', 'Powierzchnie nieobjęte umową: {l}']],
        ['2. Okres obowiązywania', ['Umowa obowiązuje od {m} do {m}.']],
        ['3. Kiedy wykonuje się usługę', ['Odśnieżanie rozpoczyna się przy pokrywie śniegu od {k} cm.', 'Powierzchnie mają być odśnieżone do godz. {k} w dni robocze oraz do godz. {k} w soboty, niedziele i święta.', 'Posypywanie wykonuje się ☐ przy śliskości, po własnej kontroli Wykonawcy ☐ na zgłoszenie Zleceniodawcy.']],
        ['4. Zakres usług', ['☐ Odśnieżanie ☐ Posypywanie piaskiem ☐ Posypywanie solą ☐ Wywóz śniegu ☐ Wiosenne uprzątnięcie piasku ☐ Odśnieżanie dachu (ustalane osobno)', 'Środek do posypywania: {m}', 'Miejsce składowania śniegu: {l}']],
        ['5. Dokumentacja', ['Wykonawca zapisuje każdy wyjazd z datą, godziną, miejscem i wykonaną czynnością, w miarę możliwości ze zdjęciami. Zleceniodawca otrzymuje zestawienie ☐ co miesiąc ☐ na żądanie.']],
        ['6. Wynagrodzenie i płatność', ['☐ Ryczałt za sezon: {m} zł ☐ Cena za wyjazd: {m} zł ☐ Stawka godzinowa: {m} zł', 'Środek do posypywania ☐ jest wliczony w cenę ☐ jest rozliczany po {m} zł za {k}.', 'Ceny podano ☐ netto ☐ brutto. Płatność na podstawie faktury w terminie {k} dni.']],
        ['7. Przeszkody i oznakowanie', ['Zleceniodawca oznacza przed sezonem krawężniki, studzienki i inne przeszkody. Przeszkody uniemożliwiające wykonanie usługi, na przykład zaparkowane pojazdy lub zamknięte bramy, Wykonawca odnotowuje.']],
        ['8. Szkody i ubezpieczenie', ['Wykonawca posiada ubezpieczenie odpowiedzialności cywilnej w {m}, nr polisy {m}.', 'Szkody zgłasza się pisemnie w terminie {k} dni od ich zauważenia.']],
        ['9. Zmiany i wypowiedzenie', ['Zmiany i uzupełnienia umowy wymagają formy pisemnej. Umowę można wypowiedzieć pisemnie z zachowaniem {k}-tygodniowego okresu wypowiedzenia.']],
        ['10. Postanowienia dodatkowe', ['{l}', '{l}']],
      ],
      ort: 'Miejscowość i data: {m}', sign: ['Zleceniodawca', 'Wykonawca'],
    },
    punkteTitel: 'O czym często się zapomina',
    punkte: ['<strong>Grubość śniegu.</strong> „W razie potrzeby” kończy się sporem. Liczba centymetrów jest jednoznaczna.', '<strong>Godziny.</strong> Do której godziny powierzchnie mają być gotowe w dni robocze i w weekendy?', '<strong>Miejsce składowania śniegu.</strong> Gdzie wolno go zostawić i kto płaci za wywóz?', '<strong>Dokumentacja.</strong> Ustalcie od początku, jak zapisywane są wyjazdy i kiedy zleceniodawca je zobaczy.', '<strong>Dach.</strong> Odśnieżanie dachu to osobna praca z własnym ryzykiem. Ustalcie ją osobno.'],
    hinweisTitel: 'Warto wiedzieć',
    hinweisHtml: `      <p>Umowa na odśnieżanie jest umową o świadczenie usług. Do takich umów, jeśli nie regulują ich inne przepisy, stosuje się
      odpowiednio przepisy o zleceniu (art. 750 Kodeksu cywilnego). Wzór przygotowano z myślą o umowach między firmami,
      wspólnotami i właścicielami nieruchomości. Jeśli klientem jest konsument, mogą obowiązywać przepisy konsumenckie.</p>
      <p>Umowa określa, co strony sobie obiecują. O tym, kto według ustawy odpowiada za chodnik, przeczytasz w poradniku
      <a href="/pl/odsniezanie-chodnika-obowiazek.html">Odśnieżanie chodnika: czyj to obowiązek?</a></p>`,
    app: 'Punkt 5 wzoru jest prosty z WinterDex: każdy wpis dostaje automatycznie godzinę i pozycję GPS, aplikacja dodaje dane pogodowe ze źródłem i zapisuje zdjęcia razem z wpisem. Zleceniodawca otrzymuje raport PDF dla każdego obiektu. Aplikacja jest darmowa dla 2 obiektów i 1 trasy ulicznej.',
    faqTitel: 'Częste pytania',
    faq: [
      ['Czy wzór jest darmowy?', 'Tak. Nie potrzebujesz konta. Wydrukuj wzór albo zapisz go jako PDF i uzupełnij ręcznie.'],
      ['Jaką grubość śniegu wpisać do umowy?', 'To ustalają strony. Zamiast „w razie potrzeby” wpisz liczbę centymetrów, wtedy obie strony wiedzą, kiedy zaczyna się praca.'],
      ['Czy umowa przenosi obowiązek na wykonawcę?', 'Umowa określa, co strony sobie obiecują. Wzór nie zmienia tego, kto odpowiada według ustawy. W razie wątpliwości zapytaj prawnika.'],
    ],
    cta: ['Zapisz każdy wyjazd w około 30 sekund', 'WinterDex zapisuje godzinę, pozycję GPS, dane pogodowe i zdjęcia dla każdego wpisu i tworzy raport PDF dla każdego obiektu. Za darmo dla 2 obiektów.', 'WinterDex w Google Play →'],
    quellenTitel: 'Źródła', quellen: [[PL_KC, 'Ustawa z dnia 23 kwietnia 1964 r. – Kodeks cywilny, art. 750 – isap.sejm.gov.pl']],
    schluss: 'Uwaga: wzór jest ogólnym przykładem i nie stanowi porady prawnej. Nie jest dopasowany do Twojego zlecenia i nie zastępuje sprawdzenia umowy przez prawnika. WinterDex to prywatny produkt firmy Dexware i nie jest powiązany z żadnym urzędem.',
  },
  nb: {
    datei: 'kontrakt-broyting.html', lang: 'nb', locale: 'nb_NO', start: 'Start',
    titel: 'Kontrakt brøyting: mal til utskrift (gratis) | WinterDex',
    og: 'Kontrakt for brøyting og strøing: gratis mal til utskrift',
    beschr: 'Gratis mal for kontrakt om brøyting og strøing: arealer, snødybde, klokkeslett, pris, dokumentasjon og forsikring. Skriv ut eller lagre som PDF.',
    badge: 'Gratis mal · uten konto',
    h1: 'Kontrakt for brøyting: <span class="hl">mal til utskrift</span>',
    lead: 'En mal for avtale om brøyting og strøing mellom oppdragsgiver og entreprenør. Skriv den ut, fyll inn feltene og stryk det som ikke gjelder. Gratis og uten konto.',
    meta: ['Gratis', 'Uten konto', 'For gårdeiere, borettslag, sameier, hytteeiere, veilag og entreprenører'],
    knopf: 'Skriv ut / lagre som PDF',
    soTitel: 'Slik bruker du malen',
    so: ['Skriv ut malen eller lagre den som PDF.', 'Fyll inn feltene sammen og kryss av for det som skal inngå.', 'Stryk det som ikke gjelder, og skriv det som mangler under «Annet».', 'Begge parter signerer og beholder hvert sitt eksemplar.'],
    vertrag: {
      titel: 'Avtale om brøyting og strøing',
      kopf: ['Oppdragsgiver: {m} Org.nr./fødselsdato: {m}', 'Adresse: {l}', 'Kontaktperson, telefon: {l}', 'Entreprenør: {m} Org.nr.: {m}', 'Adresse: {l}', 'Kontaktperson, telefon: {l}'],
      p: [
        ['1. Eiendom og arealer', ['Eiendom/adresse: {l}', 'Arealer som inngår (f.eks. vei, innkjørsel, parkering, gangvei, trapper): {l}', 'Arealer som ikke inngår: {l}']],
        ['2. Avtaleperiode', ['Avtalen gjelder fra {m} til {m}.']],
        ['3. Når arbeidet skal utføres', ['Brøyting starter ved {k} cm snødybde.', 'Arealene skal være ryddet innen kl. {k} på hverdager og kl. {k} på lørdager, søndager og helligdager.', 'Strøing utføres ☐ ved glatte forhold etter egen kontroll ☐ etter bestilling fra oppdragsgiver.']],
        ['4. Hva som inngår', ['☐ Brøyting/måking ☐ Strøing med sand eller grus ☐ Salting ☐ Bortkjøring av snø ☐ Oppsamling av strøsand om våren ☐ Takmåking (avtales særskilt)', 'Strømiddel: {m}', 'Snøen legges her: {l}']],
        ['5. Dokumentasjon', ['Entreprenøren noterer hvert oppdrag med dato, klokkeslett, areal og tiltak, om mulig med bilder. Oppdragsgiver får en oversikt ☐ hver måned ☐ på forespørsel.']],
        ['6. Pris og betaling', ['☐ Fast pris per sesong: kr {m} ☐ Pris per oppdrag: kr {m} ☐ Timepris: kr {m}', 'Strømiddel ☐ er inkludert ☐ faktureres med kr {m} per {k}.', 'Prisene er oppgitt ☐ eksklusive ☐ inklusive mva. Betaling skjer mot faktura innen {k} dager.']],
        ['7. Hindringer og merking', ['Oppdragsgiver setter opp brøytestikker og merker kanter, kummer og andre hindringer før sesongen. Hindringer som gjør at arbeidet ikke kan utføres, for eksempel parkerte kjøretøy eller låste porter, noteres av entreprenøren.']],
        ['8. Skader og forsikring', ['Entreprenøren har ansvarsforsikring hos {m}, forsikringsnummer {m}.', 'Skader meldes skriftlig innen {k} dager etter at de ble oppdaget.']],
        ['9. Endringer og oppsigelse', ['Endringer og tillegg skal være skriftlige. Avtalen kan sies opp skriftlig med {k} ukers varsel.']],
        ['10. Annet', ['{l}', '{l}']],
      ],
      ort: 'Sted og dato: {m}', sign: ['Oppdragsgiver', 'Entreprenør'],
    },
    punkteTitel: 'Punkter som ofte glemmes',
    punkte: ['<strong>Snødybde.</strong> «Ved behov» ender i diskusjon. Et mål i centimeter er tydelig.', '<strong>Klokkeslett.</strong> Når skal arealene være ferdige på hverdager og i helger?', '<strong>Snødeponi.</strong> Hvor kan snøen legges, og hvem betaler hvis den må kjøres bort?', '<strong>Dokumentasjon.</strong> Avtal fra starten hvordan oppdragene noteres, og når oppdragsgiver får se dem.', '<strong>Brøytestikker.</strong> Hvem setter dem opp, og innen hvilken dato?', '<strong>Tak.</strong> Takmåking er et eget arbeid med egen risiko. Avtal det særskilt.'],
    hinweisTitel: 'Greit å vite',
    hinweisHtml: `      <p>Malen er skrevet for avtaler mellom næringsdrivende, veilag, borettslag og eiere. Er kunden forbruker, kan egne
      forbrukerregler gjelde. Avtalen bestemmer hva partene lover hverandre. Den endrer ikke hvem som har ansvar etter lov
      eller kommunale regler.</p>`,
    app: 'Punkt 5 i malen blir enkelt med WinterDex: hvert oppdrag får automatisk klokkeslett og GPS-posisjon, værdata legges til med kilde, og bilder lagres sammen med oppføringen. Oppdragsgiver får en PDF-rapport per eiendom. Appen er gratis for 2 eiendommer og 1 veirute.',
    faqTitel: 'Vanlige spørsmål',
    faq: [
      ['Er malen gratis?', 'Ja. Du trenger ingen konto. Skriv ut malen eller lagre den som PDF og fyll den ut for hånd.'],
      ['Hvilken snødybde bør stå i kontrakten?', 'Det avtaler partene. Skriv et mål i centimeter i stedet for «ved behov», så vet begge når arbeidet skal starte.'],
      ['Passer malen for hytteveier og veilag?', 'Ja, som utgangspunkt. Fyll inn hvilke veier og innkjørsler som inngår, og skriv egne ordninger, for eksempel brøyting før ankomst, under «Annet».'],
    ],
    cta: ['Dokumenter hvert oppdrag på cirka 30 sekunder', 'WinterDex lagrer klokkeslett, GPS-posisjon, værdata og bilder for hvert oppdrag og lager en PDF-rapport per eiendom. Gratis for 2 eiendommer.', 'WinterDex på Google Play →'],
    quellenTitel: '', quellen: [],
    schluss: 'Merk: malen er et generelt eksempel og ikke juridisk rådgivning. Den er ikke tilpasset ditt oppdrag og erstatter ikke en gjennomgang hos advokat. WinterDex er et privat produkt fra Dexware og har ingen tilknytning til noen myndighet.',
  },
  fr: {
    datei: 'contrat-deneigement-exemple.html', lang: 'fr-CA', locale: 'fr_CA', start: 'Accueil',
    titel: 'Contrat de déneigement : exemple à imprimer (gratuit) | WinterDex',
    og: 'Contrat de déneigement : exemple gratuit à imprimer',
    beschr: 'Exemple gratuit de contrat de déneigement pour le Québec : surfaces, accumulation en cm, heures, prix, registre et assurance. À imprimer ou à enregistrer en PDF.',
    badge: 'Modèle gratuit · Québec',
    h1: 'Contrat de déneigement : <span class="hl">exemple à imprimer</span>',
    lead: 'Un modèle de contrat de déneigement entre un client et un entrepreneur en déneigement. Imprimez-le, remplissez les espaces et rayez ce qui ne s’applique pas. Gratuit et sans compte.',
    meta: ['Gratuit', 'Sans compte', 'Pour les propriétaires, gestionnaires d’immeubles, syndicats de copropriété et déneigeurs'],
    knopf: 'Imprimer / enregistrer en PDF',
    soTitel: 'Comment utiliser le modèle',
    so: ['Imprimez le modèle ou enregistrez-le en PDF.', 'Remplissez les espaces ensemble et cochez ce qui est compris.', 'Rayez ce qui ne s’applique pas et ajoutez ce qui manque sous « Autres ententes ».', 'Les deux parties signent et gardent chacune un exemplaire.'],
    vertrag: {
      titel: 'Contrat de déneigement',
      kopf: ['Client : {m} Téléphone : {m}', 'Adresse : {l}', 'Entrepreneur en déneigement : {m} NEQ : {m}', 'Adresse : {l}', 'Téléphone, courriel : {l}', 'Numéros de TPS/TVQ : {l}'],
      p: [
        ['1. Lieu et surfaces', ['Adresse des travaux : {l}', 'Surfaces comprises (p. ex. entrée, stationnement, trottoir, escaliers, accès aux portes) : {l}', 'Surfaces exclues : {l}']],
        ['2. Durée', ['Le contrat est en vigueur du {m} au {m}.']],
        ['3. Déclenchement et délais', ['Le déneigement est effectué à partir d’une accumulation de {k} cm de neige.', 'Les surfaces sont dégagées avant {k} h en semaine et avant {k} h la fin de semaine et les jours fériés.', 'L’épandage d’abrasif est effectué ☐ lorsque la surface est glissante, après vérification par l’entrepreneur ☐ à la demande du client.']],
        ['4. Travaux compris', ['☐ Déneigement ☐ Épandage de sable ☐ Épandage de sel ☐ Transport de la neige hors du terrain ☐ Ramassage de l’abrasif au printemps ☐ Déneigement de la toiture (entente séparée)', 'Abrasif ou fondant utilisé : {m}', 'Endroit où la neige est déposée (selon les règlements municipaux) : {l}']],
        ['5. Registre des interventions', ['L’entrepreneur note chaque intervention avec la date, l’heure, la surface et les travaux effectués, si possible avec des photos. Le client reçoit un relevé ☐ chaque mois ☐ sur demande.']],
        ['6. Prix et paiement', ['☐ Prix fixe pour la saison : {m} $ ☐ Prix par intervention : {m} $ ☐ Taux horaire : {m} $', 'L’abrasif ☐ est compris ☐ est facturé {m} $ par {k}.', 'Prix ☐ avant taxes ☐ taxes comprises. Modalités de paiement : {l}']],
        ['7. Obstacles et balises', ['Le client installe des balises et signale les bordures, puisards et autres obstacles avant la saison. L’entrepreneur note les obstacles qui empêchent les travaux, par exemple un véhicule stationné ou une barrière verrouillée.']],
        ['8. Dommages et assurance', ['L’entrepreneur détient une assurance responsabilité civile auprès de {m}, police no {m}.', 'Les dommages sont signalés par écrit dans les {k} jours suivant leur constatation.']],
        ['9. Modifications et résiliation', ['Toute modification est faite par écrit et acceptée par les deux parties.', 'Conditions de résiliation : {l}']],
        ['10. Autres ententes', ['{l}', '{l}']],
      ],
      ort: 'Lieu et date : {m}', sign: ['Client', 'Entrepreneur'],
    },
    punkteTitel: 'Ce que l’Office de la protection du consommateur conseille d’inscrire',
    punkte: ['<strong>La durée</strong>, avec des dates fixes.', '<strong>La quantité précise de neige</strong> qui déclenche le déneigement, par exemple « 5 cm de neige minimum ».', '<strong>L’heure</strong> avant laquelle la neige doit être enlevée.', '<strong>L’endroit où la neige est déposée.</strong> Informez-vous des règlements municipaux.', '<strong>Les tâches connexes</strong>, comme épandre du sel ou du sable et déblayer l’accès aux portes.', '<strong>Le prix total</strong> et les modalités de paiement.'],
    hinweisTitel: 'Client consommateur : règles à connaître',
    hinweisHtml: `      <p>Selon l’Office de la protection du consommateur (OPC), le contrat de déneigement n’a pas de forme imposée, sauf dans
      certains cas (<a href="${OPC}" rel="noopener">opc.gouv.qc.ca</a>) :</p>
      <ul>
        <li><strong>Commerçant itinérant.</strong> Si le déneigeur sollicite le client ailleurs qu’à son établissement, par exemple
        à domicile, il doit détenir un permis de l’Office et remettre un contrat écrit qui contient tous les renseignements
        obligatoires. Le client peut annuler ce contrat dans un délai de 10 jours. Ce modèle ne suffit pas pour ce cas.</li>
        <li><strong>Contrat conclu par téléphone ou par Internet.</strong> La loi prévoit qu’il doit être fait par écrit, et le
        déneigeur doit fournir certains renseignements avant la conclusion.</li>
        <li><strong>Prix.</strong> Dans un contrat à durée déterminée, par exemple pour une saison, le commerçant ne peut pas
        modifier unilatéralement le prix. Une clause de hausse liée au prix du carburant est interdite
        (<a href="${OPC_PRIX}" rel="noopener">opc.gouv.qc.ca</a>). C’est pourquoi ce modèle n’en contient pas.</li>
      </ul>
      <p>L’OPC explique les détails de l’annulation, par exemple comment se calcule le délai de 10 jours
      (<a href="${OPC_ANN}" rel="noopener">opc.gouv.qc.ca</a>). Ailleurs au Canada et en France, d’autres règles s’appliquent.</p>`,
    app: 'Le point 5 du modèle devient simple avec WinterDex : chaque intervention reçoit automatiquement l’heure et la position GPS, les données météo sont ajoutées avec leur source et les photos sont enregistrées avec l’entrée. Le client reçoit un rapport PDF par site. L’application est gratuite pour 2 sites et 1 tournée de rues.',
    faqTitel: 'Questions fréquentes',
    faq: [
      ['Le modèle est-il gratuit ?', 'Oui. Aucun compte n’est nécessaire. Imprimez le modèle ou enregistrez-le en PDF et remplissez-le à la main.'],
      ['Quelle accumulation de neige inscrire ?', 'Les parties en conviennent. L’Office de la protection du consommateur conseille une quantité précise, par exemple « 5 cm de neige minimum », plutôt qu’une formule vague.'],
      ['Peut-on prévoir une hausse de prix selon le coût du carburant ?', 'Selon l’Office de la protection du consommateur, une telle clause est interdite dans un contrat valide pour une certaine période, comme une saison, parce qu’elle touche un élément essentiel de l’entente.'],
    ],
    cta: ['Notez chaque intervention en 30 secondes environ', 'WinterDex enregistre l’heure, la position GPS, les données météo et les photos de chaque intervention et produit un rapport PDF par site. Gratuit pour 2 sites.', 'WinterDex sur Google Play →'],
    quellenTitel: 'Sources',
    quellen: [[OPC, 'Office de la protection du consommateur : Avant d’engager un déneigeur (dernière modification : 5 mars 2025) – opc.gouv.qc.ca'], [OPC_PRIX, 'Office de la protection du consommateur : Déneigement – Modification du prix prévu au contrat (dernière modification : 27 janvier 2023) – opc.gouv.qc.ca'], [OPC_ANN, 'Office de la protection du consommateur : Déneigement – Annulation d’un contrat – opc.gouv.qc.ca']],
    schluss: 'Note : ce modèle est un exemple général et ne constitue pas un avis juridique. Il n’est pas adapté à votre situation et ne remplace pas la vérification par un juriste. Il résume les sources ci-dessus telles que lues le 21 décembre 2026. WinterDex est un produit privé de Dexware, sans lien avec l’Office de la protection du consommateur ni avec aucun organisme public.',
  },
};

// Preis-Auswahl (mehrere Ankreuzfelder mit Betrag) untereinander statt in einer umbrechenden Zeile
const preisZeilen = (z) => (z.startsWith('☐') && (z.match(/\{m\}/g) || []).length >= 2 ? z.split(/ (?=☐)/) : [z]);

function fussLinks(c) {
  const idx = lesen(`${c}/index.html`);
  return ['imprint', 'terms', 'privacy', 'delete-account'].map((d) => {
    const m = idx.match(new RegExp(`<a href="/${c}/${d}\\.html"[^>]*>([^<]+)</a>`));
    if (!m) throw new Error(`${c}/index.html: Link ${d} fehlt`);
    return `        <a href="/${c}/${d}.html">${m[1]}</a>`;
  }).join('\n');
}

for (const [c, s] of Object.entries(SEITEN)) {
  const url = `${BASIS}/${c}/${s.datei}`;
  const play = `https://play.google.com/store/apps/details?id=com.winterdex.app&amp;hl=${c}&amp;referrer=utm_source%3Dwinterdex-web%26utm_medium%3Dweb%26utm_campaign%3D${c}-vertragsmuster`;
  const v = s.vertrag;
  const html = `<!DOCTYPE html>
<html lang="${s.lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${s.titel}</title>
  <meta name="description" content="${s.beschr}" />
  <meta name="theme-color" content="#0A1520" />
  <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
  <link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png" />
  <link rel="icon" type="image/png" sizes="96x96" href="/assets/favicon-96.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="WinterDex" />
  <meta property="og:locale" content="${s.locale}" />
  <meta property="og:title" content="${s.og}" />
  <meta property="og:description" content="${s.beschr}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${BASIS}/og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${s.og}" />
  <meta name="twitter:description" content="${s.beschr}" />
  <meta name="twitter:image" content="${BASIS}/og-image.png" />
  <meta name="robots" content="all" />

${stil}

${ld({ '@context': 'https://schema.org', '@type': 'Article', headline: s.og, description: s.beschr, inLanguage: s.lang, datePublished: '2026-12-21', dateModified: '2026-12-21', mainEntityOfPage: url, image: `${BASIS}/og-image.png`, author: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' }, publisher: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' } })}
${ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'WinterDex', item: `${BASIS}/${c}/` }, { '@type': 'ListItem', position: 2, name: s.og, item: url }] })}
${ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })}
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
        <a class="brand" href="/${c}/">WinterDex</a>
        <nav>
          <a href="/${c}/">${s.start}</a>
        </nav>
      </header>
    </div>
  </div>

  <div class="wrap">
    <div class="article-head">
      <span class="badge">${s.badge}</span>
      <h1>${s.h1}</h1>
      <p class="lead">
        ${escH(s.lead)}
      </p>
      <div class="meta">
        <span>${s.meta[0]}</span>
        <span class="dot">·</span>
        <span>${s.meta[1]}</span>
        <span class="dot">·</span>
        <span>${s.meta[2]}</span>
      </div>
    </div>

    <article>
      <div class="checklist">
        <h3>${escH(s.soTitel)}</h3>
        <ul>
${s.so.map((p) => `          <li>${escH(p)}</li>`).join('\n')}
        </ul>
      </div>
      <div class="tbar no-print" style="margin:0 0 6px">
        <button class="tbtn" type="button" onclick="window.print()">${escH(s.knopf)}</button>
      </div>

      <div class="sheet vertrag" id="vertrag">
        <h3>${escH(v.titel)}</h3>
${v.kopf.map((z) => `        <p>${luecken(z)}</p>`).join('\n')}
${v.p.map(([h, zeilen]) => `        <h4>${escH(h)}</h4>\n${zeilen.flatMap(preisZeilen).map((z) => `        <p>${luecken(z)}</p>`).join('\n')}`).join('\n')}
        <p style="margin-top:22px">${luecken(v.ort)}</p>
        <div class="sign"><div>${escH(v.sign[0])}</div><div>${escH(v.sign[1])}</div></div>
      </div>

      <h2 id="punkte">${escH(s.punkteTitel)}</h2>
      <ul>
${s.punkte.map((p) => `        <li>${p}</li>`).join('\n')}
      </ul>

      <h2 id="wissen">${escH(s.hinweisTitel)}</h2>
${s.hinweisHtml}
      <p>${escH(s.app)}</p>

      <h2 id="faq">${escH(s.faqTitel)}</h2>
      <div class="faq">
${s.faq.map(([q, a]) => `        <details>\n          <summary>${escH(q)}</summary>\n          <p>${escH(a)}</p>\n        </details>`).join('\n')}
      </div>

      <div class="cta">
        <h3>${escH(s.cta[0])}</h3>
        <p>${escH(s.cta[1])}</p>
        <a class="btn" href="${play}">${escH(s.cta[2])}</a>
      </div>
${s.quellen.length ? `
      <h2 id="quellen" style="font-size:20px">${escH(s.quellenTitel)}</h2>
      <ul>
${s.quellen.map(([u, t]) => `        <li><a href="${u}" rel="noopener">${escH(t)}</a></li>`).join('\n')}
      </ul>
` : ''}
      <p class="disclaimer">
        ${escH(s.schluss)}
      </p>
    </article>

    <footer>
      <span>© 2026 WinterDex · Dexware</span>
      <nav>
        <a href="/${c}/">${s.start}</a>
${fussLinks(c)}
        <a href="/en/" hreflang="en" lang="en">English</a>
      </nav>
    </footer>
  </div>

${schnee}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, c, s.datei), html.replace(/\n/g, '\r\n'));
  console.log(`${c}/${s.datei} geschrieben, ${html.length} Zeichen`);
}
