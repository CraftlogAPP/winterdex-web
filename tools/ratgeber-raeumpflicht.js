// Baut die Länder-Ratgeber „Wer muss räumen?“ für Polnisch, Dänisch und Finnisch:
//   pl/odsniezanie-chodnika-obowiazek.html · da/snerydning-pligt.html · fi/lumityot-vastuu.html
//   node tools/ratgeber-raeumpflicht.js
// Anlass: Googles Suchvorschläge (21.12.2026) zeigen „odśnieżanie chodnika obowiązek“, „snerydning pligt“,
// „taloyhtiö lumityöt vastuu“ – aber keine Suche nach Protokoll-Vorlagen. Schwedisch: tools/sv-snorojning-ansvar.js.
// Quellen am 21.12.2026 im Volltext gelesen (Gesetzestexte) – vor inhaltlichen Änderungen neu prüfen:
//   PL  Ustawa o utrzymaniu czystości i porządku w gminach art. 5, 10; Prawo budowlane art. 61
//   DK  Vejloven, LBK nr. 435 af 24/04/2024, §§ 62–69
//   FI  Laki 669/1978 1, 3, 4, 8, 16, 17 §
// Stil und Schnee-Skript kommen aus en/snow-removal-log.html; Fußzeilen-Beschriftungen aus <code>/index.html.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = process.argv[2] || path.join(__dirname, '..');
const lesen = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const vorlage = lesen('en/snow-removal-log.html');
const zwischen = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('Stelle fehlt: ' + a); return s.slice(i, j + b.length); };
const stil = zwischen(vorlage, '  <style>', '</style>');
const schnee = zwischen(vorlage, '  <script>\n    (function () {\n      var reduced', '</script>');
const escH = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ld = (o) => '  <script type="application/ld+json">' + JSON.stringify(o) + '</script>';
const BASIS = 'https://winterdex.dexware.app';

const PL_UCP = 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19961320622';
const PL_PB = 'https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19940890414';
const DK_VEJ = 'https://www.retsinformation.dk/eli/lta/2024/435';
const FI_LAKI = 'https://www.finlex.fi/fi/lainsaadanto/1978/669';

const SEITEN = {
  pl: {
    datei: 'odsniezanie-chodnika-obowiazek.html', locale: 'pl_PL',
    titel: 'Odśnieżanie chodnika: czyj to obowiązek? Przepisy i kary | WinterDex',
    og: 'Odśnieżanie chodnika: czyj to obowiązek?',
    beschr: 'Kto musi odśnieżyć chodnik przy posesji – właściciel czy gmina? Przepisy w skrócie, kary, śnieg na dachu i lista tego, co warto zapisywać.',
    badge: 'Poradnik · Polska',
    h1: 'Odśnieżanie chodnika: <span class="hl">czyj to obowiązek</span>?',
    lead: 'Właściciel czy gmina? Odpowiedź daje ustawa o utrzymaniu czystości i porządku w gminach. Poniżej przepisy w skrócie, kary oraz lista tego, co warto zapisywać przy każdym odśnieżaniu.',
    meta: ['Aktualizacja: 21 grudnia 2026', '4 min czytania', 'Dla właścicieli i zarządców nieruchomości, wspólnot oraz firm odśnieżających'],
    toc: 'Na tej stronie', start: 'Start',
    teile: [
      ['krotko', 'W skrócie', `      <div class="checklist">
        <ul>
          <li>Właściciel nieruchomości usuwa błoto, śnieg i lód z drogi dla pieszych (chodnika) położonej bezpośrednio przy granicy nieruchomości.</li>
          <li>Wyjątek: chodnik, na którym dopuszczono płatny postój lub parkowanie pojazdów.</li>
          <li>Za drogi publiczne odpowiada zarząd drogi, za pozostałe tereny gmina.</li>
          <li>Za niewykonanie obowiązku grozi grzywna.</li>
        </ul>
      </div>`],
      ['przepisy', 'Chodnik: co mówi ustawa', `      <p>Podstawą jest ustawa z 13 września 1996 r. o utrzymaniu czystości i porządku w gminach:</p>
      <ul>
        <li><strong>Art. 5 ust. 1 pkt 4: właściciel.</strong> Właściciele nieruchomości zapewniają utrzymanie czystości i porządku
        między innymi przez uprzątnięcie błota, śniegu, lodu i innych zanieczyszczeń z dróg dla pieszych położonych wzdłuż
        nieruchomości. Chodzi o wydzieloną część drogi publicznej przeznaczoną do ruchu pieszych, położoną bezpośrednio przy
        granicy nieruchomości.</li>
        <li><strong>Wyjątek.</strong> Właściciel nie musi uprzątać drogi dla pieszych, na której dopuszczono płatny postój lub
        parkowanie pojazdów samochodowych. Wtedy robi to zarząd drogi albo gmina, zależnie od tego, kto pobiera opłaty
        (art. 5 ust. 4 i 5).</li>
        <li><strong>Art. 5 ust. 4: zarząd drogi.</strong> Utrzymanie czystości i porządku na drogach publicznych należy do zarządu
        drogi. Zarząd drogi pozbywa się także śniegu i lodu uprzątniętych z chodników przez właścicieli.</li>
        <li><strong>Art. 5 ust. 5: gmina.</strong> Pozostałe tereny należą do gminy.</li>
        <li><strong>Art. 10 ust. 2: kara.</strong> Kto nie wykonuje obowiązków z art. 5 ust. 1, podlega karze grzywny.</li>
      </ul>
      <p>Ustawa mówi dziś o „drodze dla pieszych”; potocznie chodzi o chodnik. Tekst ustawy znajdziesz w
      <a href="${PL_UCP}" rel="noopener">Internetowym Systemie Aktów Prawnych</a>.</p>`],
      ['dach', 'Śnieg i lód na dachu', `      <p>Prawo budowlane (art. 61 pkt 2) zobowiązuje właściciela lub zarządcę obiektu budowlanego, aby z należytą starannością
      zapewnił bezpieczne użytkowanie obiektu, gdy działają na niego czynniki zewnętrzne, takie jak intensywne opady
      atmosferyczne. Przepis nie wymienia śniegu wprost. Tekst ustawy:
      <a href="${PL_PB}" rel="noopener">Internetowy System Aktów Prawnych</a>.</p>`],
    ],
    notiz: ['zapis', 'Co warto zapisywać', 'Ustawa nie wymaga prowadzenia dziennika. Ale kto potrafi pokazać, kiedy chodnik był odśnieżony i posypany, ma łatwiej, gdy ktoś się poślizgnie, gdy pojawi się kontrola albo gdy klient pyta, co zostało zrobione.',
      'Przy każdym wyjeździe', ['Data i godzina.', 'Nieruchomość i miejsce: chodnik, wejście, parking, schody.', 'Co zrobiono: odśnieżanie, posypywanie albo kontrola bez działań.', 'Środek do posypywania i przybliżona ilość.', 'Pogoda i temperatura.', 'Kto wykonał pracę.', 'Zdjęcia przed i po.'],
      'Kartka i arkusz kalkulacyjny wystarczą, jeśli są wypełniane od razu i przy każdym wyjeździe. Ich słabością jest to, że godzinę i miejsce wpisuje się ręcznie. W WinterDex każdy wpis dostaje automatycznie godzinę i pozycję GPS, aplikacja dodaje dane pogodowe ze źródłem i zapisuje zdjęcia razem z wpisem. Wpisów nie da się później zmienić, można je tylko anulować z podaniem powodu. Otrzymujesz raport PDF dla każdego obiektu. Aplikacja jest darmowa dla 2 obiektów i 1 trasy ulicznej.'],
    faqTitel: 'Częste pytania',
    faq: [
      ['Kto odśnieża chodnik przed domem?', 'Właściciel nieruchomości, jeśli chodnik leży bezpośrednio przy granicy nieruchomości (art. 5 ust. 1 pkt 4 ustawy o utrzymaniu czystości i porządku w gminach). Wyjątkiem jest chodnik, na którym dopuszczono płatny postój lub parkowanie.'],
      ['Co grozi za nieodśnieżony chodnik?', 'Art. 10 ust. 2 ustawy przewiduje karę grzywny dla tego, kto nie wykonuje obowiązków z art. 5 ust. 1.'],
      ['Kto wywozi zgarnięty śnieg?', 'Pozbycie się błota, śniegu i lodu uprzątniętych z chodników przez właścicieli nieruchomości przyległych do drogi publicznej należy do zarządu drogi (art. 5 ust. 4).'],
      ['Czy muszę prowadzić dziennik odśnieżania?', 'Ustawa tego nie wymaga. Zapis z datą, godziną, miejscem i zdjęciami pomaga jednak pokazać, że obowiązek został wykonany.'],
    ],
    cta: ['Zapisz każdy wyjazd w około 30 sekund', 'WinterDex zapisuje godzinę, pozycję GPS, dane pogodowe i zdjęcia dla każdego wpisu i tworzy raport PDF dla każdego obiektu. Za darmo dla 2 obiektów.', 'WinterDex w Google Play →'],
    quellenTitel: 'Źródła',
    quellen: [[PL_UCP, 'Ustawa z dnia 13 września 1996 r. o utrzymaniu czystości i porządku w gminach, art. 5 i art. 10 – isap.sejm.gov.pl'], [PL_PB, 'Ustawa z dnia 7 lipca 1994 r. – Prawo budowlane, art. 61 – isap.sejm.gov.pl']],
    hinweis: 'Uwaga: strona zawiera informacje ogólne i nie jest poradą prawną. Streszcza przepisy w brzmieniu odczytanym 21 grudnia 2026 r.; przepisy mogą się zmienić, a gminy mają własne regulaminy. WinterDex to prywatny produkt firmy Dexware, nie aplikacja urzędowa, i nie jest powiązany z żadnym urzędem.',
  },
  da: {
    datei: 'snerydning-pligt.html', locale: 'da_DK',
    titel: 'Snerydning: hvem har pligten? Grundejerens ansvar for fortov | WinterDex',
    og: 'Snerydning: hvem har pligten?',
    beschr: 'Hvem skal rydde sne og bekæmpe glat føre på fortovet – kommunen eller grundejeren? Vejlovens regler i korte træk, og hvad du bør notere.',
    badge: 'Guide · Danmark',
    h1: 'Snerydning: <span class="hl">hvem har pligten</span> på fortov og trapper?',
    lead: 'Kommunen eller grundejeren? Svaret står i vejloven og i kommunens egne beslutninger. Her er reglerne i korte træk og en liste over, hvad det er klogt at notere ved hver rydning.',
    meta: ['Opdateret 21. december 2026', '4 min. læsning', 'For grundejere, ejerforeninger, ejendomsadministratorer og entreprenører'],
    toc: 'På denne side', start: 'Start',
    teile: [
      ['kort', 'Kort fortalt', `      <div class="checklist">
        <ul>
          <li>På offentlige veje og stier har vejmyndigheden pligten til snerydning og glatførebekæmpelse.</li>
          <li>Trapper til ejendommen er altid grundejerens ansvar i byer og bymæssige områder.</li>
          <li>Fortov og sti ud for ejendommen er grundejerens ansvar, hvis vejmyndigheden har bestemt det. Tjek kommunens regulativ.</li>
          <li>Sneen skal ryddes snarest muligt efter snefald, og glat føre skal bekæmpes snarest muligt, efter at det er opstået.</li>
        </ul>
      </div>`],
      ['loven', 'Hvad vejloven siger', `      <p>Reglerne står i lov om offentlige veje (vejloven), senest bekendtgjort som lovbekendtgørelse nr. 435 af 24. april 2024:</p>
      <ul>
        <li><strong>§ 62: vejmyndigheden.</strong> På offentlige veje og stier sørger vejmyndigheden for snerydning, foranstaltninger
        mod glat føre og renholdelse. Vejmyndigheden bestemmer omfang og rækkefølge.</li>
        <li><strong>§ 63: trapper.</strong> I byer og bymæssige områder har grundejerne altid pligt til at snerydde, glatførebekæmpe
        og renholde trapper til deres ejendomme.</li>
        <li><strong>§ 64: fortov og sti.</strong> Vejmyndigheden kan efter forhandling med politiet bestemme, at grundejere, hvis
        ejendom grænser op til en offentlig vej eller sti, skal snerydde, glatførebekæmpe og renholde fortov og sti ud for
        ejendommen. Beslutningen skal offentliggøres.</li>
        <li><strong>§ 64, stk. 2: grænser.</strong> Pligten kan kun pålægges for fortov eller sti i ubrudt forlængelse af en adgang
        til ejendommen, i en bredde af højst 10 m og for det areal, der ligger nærmest ejendommen.</li>
        <li><strong>§§ 66 og 67: hvor hurtigt.</strong> Fortov og sti ryddes for sne snarest muligt efter snefald. Glat føre
        bekæmpes snarest muligt efter førets indtræden.</li>
        <li><strong>§ 69: tilsyn.</strong> Vejmyndigheden fører tilsyn og kan om nødvendigt lade arbejdet udføre for grundejerens regning.</li>
      </ul>
      <p>Vejmyndigheden kan give nærmere forskrifter, blandt andet om hvilke midler der må bruges (§ 65). Se derfor også
      kommunens regulativ for vintervedligeholdelse. Lovteksten findes på
      <a href="${DK_VEJ}" rel="noopener">retsinformation.dk</a>. For private fællesveje gælder en anden lov.</p>`],
    ],
    notiz: ['notere', 'Hvad du bør notere', 'Vejloven kræver ikke en logbog. Men den, der kan vise, hvornår der blev ryddet og saltet, står bedre, hvis nogen falder, hvis kommunen henvender sig, eller hvis en kunde spørger, hvad der blev udført.',
      'Ved hver opgave', ['Dato og klokkeslæt.', 'Ejendom og areal: fortov, indgang, parkering, trappe.', 'Hvad der blev gjort: sneryddet, saltet, gruset eller tilsyn uden indsats.', 'Tømiddel eller grus og omtrentlig mængde.', 'Vejr og temperatur.', 'Hvem der udførte arbejdet.', 'Fotos før og efter.'],
      'Papir og regneark fungerer, hvis de udfyldes med det samme og ved hver opgave. Svagheden er, at tid og sted skrives ind i hånden. I WinterDex får hver opgave automatisk tidspunkt og GPS-position, vejrdata tilføjes med kilde, og fotos gemmes sammen med registreringen. Registreringer kan ikke ændres bagefter, kun annulleres med begrundelse. Du får en PDF-rapport pr. ejendom. Appen er gratis for 2 ejendomme og 1 vejrute.'],
    faqTitel: 'Ofte stillede spørgsmål',
    faq: [
      ['Hvem skal rydde sne på fortovet ud for huset?', 'Grundejeren, hvis vejmyndigheden har bestemt det efter vejlovens § 64. Ellers er det vejmyndigheden. Trapper til ejendommen er altid grundejerens ansvar i byer og bymæssige områder (§ 63).'],
      ['Hvor hurtigt skal der ryddes?', 'Vejloven siger snarest muligt efter snefald (§ 66) og, for glat føre, snarest muligt efter førets indtræden (§ 67). Kommunens regulativ kan have nærmere regler.'],
      ['Hvor stort et areal har grundejeren pligt til at rydde?', 'Højst 10 meters bredde og kun det fortov eller stiareal, der ligger nærmest ejendommen og i ubrudt forlængelse af en adgang til ejendommen (§ 64, stk. 2).'],
      ['Skal jeg føre logbog over snerydningen?', 'Vejloven kræver det ikke. En registrering med dato, klokkeslæt, sted og fotos gør det dog lettere at vise, at pligten er opfyldt.'],
    ],
    cta: ['Registrér hver opgave på cirka 30 sekunder', 'WinterDex gemmer tidspunkt, GPS-position, vejrdata og fotos for hver opgave og laver en PDF-rapport pr. ejendom. Gratis for 2 ejendomme.', 'WinterDex på Google Play →'],
    quellenTitel: 'Kilder',
    quellen: [[DK_VEJ, 'Bekendtgørelse af lov om offentlige veje m.v. (vejloven), LBK nr. 435 af 24/04/2024, §§ 62–69 – retsinformation.dk']],
    hinweis: 'Bemærk: siden indeholder generel information og er ikke juridisk rådgivning. Den gengiver lovteksten, som den blev læst den 21. december 2026; love og kommunale regulativer kan blive ændret. WinterDex er et privat produkt fra Dexware, ikke en myndighedsapp, og har ingen tilknytning til nogen myndighed.',
  },
  fi: {
    datei: 'lumityot-vastuu.html', locale: 'fi_FI',
    titel: 'Lumityöt: kenen vastuulla? Tontinomistajan ja taloyhtiön velvollisuudet | WinterDex',
    og: 'Lumityöt: kenen vastuulla jalkakäytävä on?',
    beschr: 'Kuka vastaa lumitöistä ja liukkauden torjunnasta jalkakäytävällä – kunta vai tontinomistaja? Laki lyhyesti ja mitä jokaisesta käynnistä kannattaa kirjata.',
    badge: 'Opas · Suomi',
    h1: 'Lumityöt: <span class="hl">kenen vastuulla</span> jalkakäytävä on?',
    lead: 'Kunta vai tontinomistaja? Vastaus on laissa kadun ja eräiden yleisten alueiden kunnossa- ja puhtaanapidosta. Tässä säännökset lyhyesti ja lista siitä, mitä jokaisesta käynnistä kannattaa kirjata.',
    meta: ['Päivitetty 21.12.2026', 'Lukuaika 4 min', 'Tontinomistajille, taloyhtiöille, isännöitsijöille ja huoltoyhtiöille'],
    toc: 'Tällä sivulla', start: 'Etusivu',
    teile: [
      ['lyhyesti', 'Lyhyesti', `      <div class="checklist">
        <ul>
          <li>Kadun kunnossapito kuuluu kunnalle.</li>
          <li>Tontinomistaja pitää tontin kohdalla olevan jalkakäytävän käyttökelpoisena: poistaa jalankulkua haittaavan lumen ja jään ja huolehtii liukkauden torjunnasta.</li>
          <li>Tontinomistaja vastaa myös tontille johtavasta kulkutiestä.</li>
          <li>Kunta voi päätöksellään ottaa tontinomistajan tehtävät hoitaakseen. Tarkista oman kuntasi käytäntö.</li>
        </ul>
      </div>`],
      ['laki', 'Mitä laki sanoo', `      <p>Säännökset ovat laissa kadun ja eräiden yleisten alueiden kunnossa- ja puhtaanapidosta (669/1978):</p>
      <ul>
        <li><strong>3 §: talvikunnossapito.</strong> Kunnossapitoon kuuluvat talvella muun muassa lumen ja jään poistaminen,
        liukkauden torjuminen ja liukkauden torjumiseen käytetyn kiviaineksen poistaminen.</li>
        <li><strong>4 §: kunta ja tontinomistaja.</strong> Kadun kunnossapito kuuluu kunnalle. Tontinomistajan velvollisuutena on
        kuitenkin pitää tontin kohdalla oleva jalkakäytävä käyttökelpoisena poistamalla jalankulkua haittaava lumi ja jää sekä
        huolehtia liukkauden torjumisesta ja siihen käytetyn kiviaineksen poistamisesta jalkakäytävältä.</li>
        <li><strong>4 §: lumivallit ja kulkutie.</strong> Tontinomistajan on tarvittaessa poistettava jalkakäytävälle tai sen
        vierelle kertyneet lumivallit ja pidettävä jalkakäytävän viereinen katuoja ja sadevesikouru lumettomana ja jäättömänä.
        Tontinomistaja vastaa myös tontille johtavan kulkutien kunnossapidosta.</li>
        <li><strong>4 §: pyörätiet.</strong> Pyörätien sekä rakenteellisesti erottamattoman jalankulku- ja pyörätien kunnossapito kuuluu kunnalle.</li>
        <li><strong>8 §: kunta voi ottaa tehtävät.</strong> Kunta voi päätöksellään ottaa tontinomistajalle kuuluvat
        kunnossapitotehtävät kokonaan tai osittain hoitaakseen.</li>
        <li><strong>16 ja 17 §: seuraukset.</strong> Kunnan valvontaviranomainen voi velvoittaa laiminlyöjän täyttämään
        velvollisuutensa sakon uhalla tai teettää työn hänen kustannuksellaan. Laiminlyönnistä voidaan myös tuomita sakkoon.</li>
      </ul>
      <p>Mitä laissa säädetään kiinteistönomistajasta, koskee myös vuokramiestä, joka hallitsee kiinteistöä tontinvuokra- tai
      maanvuokrasopimuksen nojalla (1 §). Lakiteksti on <a href="${FI_LAKI}" rel="noopener">Finlexissä</a>.</p>`],
    ],
    notiz: ['kirjaa', 'Mitä kannattaa kirjata', 'Laki ei vaadi työpäiväkirjaa. Mutta se, joka pystyy näyttämään, milloin lumityöt ja hiekoitus tehtiin, on vahvemmalla, jos joku liukastuu, jos kunta ottaa yhteyttä tai jos asiakas kysyy, mitä on tehty.',
      'Jokaisesta käynnistä', ['Päivämäärä ja kellonaika.', 'Kohde ja alue: jalkakäytävä, sisäänkäynti, pysäköintialue, portaat.', 'Mitä tehtiin: auraus, lumen luonti, hiekoitus, suolaus tai tarkastus ilman toimenpiteitä.', 'Liukkaudentorjunta-aine ja arvioitu määrä.', 'Sää ja lämpötila.', 'Kuka työn teki.', 'Valokuvat ennen ja jälkeen.'],
      'Paperi ja taulukko toimivat, jos ne täytetään heti ja jokaisella käynnillä. Heikkous on, että aika ja paikka kirjoitetaan käsin. WinterDex leimaa jokaisen merkinnän automaattisesti ajalla ja GPS-sijainnilla, lisää säätiedot lähteineen ja tallentaa valokuvat merkinnän yhteyteen. Merkintöjä ei voi muokata jälkikäteen, ne voi vain mitätöidä perustelun kanssa. Saat PDF-raportin kohteittain. Sovellus on ilmainen 2 kohteelle ja 1 katureitille.'],
    faqTitel: 'Usein kysyttyä',
    faq: [
      ['Kuka vastaa jalkakäytävän lumitöistä?', 'Tontinomistaja pitää tontin kohdalla olevan jalkakäytävän käyttökelpoisena ja huolehtii liukkauden torjunnasta (laki 669/1978, 4 §), ellei kunta ole 8 §:n nojalla ottanut tehtäviä hoitaakseen. Kadun kunnossapito muuten kuuluu kunnalle.'],
      ['Kuka vastaa lumitöistä taloyhtiössä?', 'Laki puhuu tontinomistajasta ja rinnastaa häneen vuokramiehen, joka hallitsee tonttia vuokrasopimuksen nojalla. Taloyhtiössä velvollisuus on siis yhtiöllä tontin omistajana tai vuokraajana. Käytännön työn tekijästä, esimerkiksi huoltoyhtiöstä, sovitaan sopimuksella.'],
      ['Kuuluuko hiekoitushiekan poisto tontinomistajalle?', 'Kyllä. Lain 4 §:n mukaan tontinomistaja huolehtii myös liukkauden torjumiseen käytetyn kiviaineksen poistamisesta jalkakäytävältä.'],
      ['Pitääkö lumitöistä pitää kirjaa?', 'Laki ei sitä vaadi. Merkintä, jossa on päivämäärä, kellonaika, paikka ja valokuvat, auttaa kuitenkin osoittamaan, että velvollisuus on hoidettu.'],
    ],
    cta: ['Kirjaa jokainen käynti noin 30 sekunnissa', 'WinterDex tallentaa jokaisesta käynnistä ajan, GPS-sijainnin, säätiedot ja valokuvat ja tekee PDF-raportin kohteittain. Ilmainen 2 kohteelle.', 'WinterDex Google Playssa →'],
    quellenTitel: 'Lähteet',
    quellen: [[FI_LAKI, 'Laki kadun ja eräiden yleisten alueiden kunnossa- ja puhtaanapidosta (669/1978), 1, 3, 4, 8, 16 ja 17 § – finlex.fi']],
    hinweis: 'Huomio: sivu sisältää yleistä tietoa eikä ole oikeudellista neuvontaa. Se tiivistää lain sellaisena kuin se luettiin 21.12.2026; laki ja kuntien päätökset voivat muuttua. WinterDex on Dexwaren yksityinen tuote, ei viranomaissovellus, eikä sillä ole yhteyttä mihinkään viranomaiseen.',
  },
};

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
  const play = `https://play.google.com/store/apps/details?id=com.winterdex.app&amp;hl=${c}&amp;referrer=utm_source%3Dwinterdex-web%26utm_medium%3Dweb%26utm_campaign%3D${c}-raeumpflicht`;
  const [nId, nTitel, nText, nListe, nPunkte, nApp] = s.notiz;
  const toc = [...s.teile.map(([id, t]) => [id, t]), [nId, nTitel], ['faq', s.faqTitel]];
  const html = `<!DOCTYPE html>
<html lang="${c}">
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

${ld({ '@context': 'https://schema.org', '@type': 'Article', headline: s.og, description: s.beschr, inLanguage: c, datePublished: '2026-12-21', dateModified: '2026-12-21', mainEntityOfPage: url, image: `${BASIS}/og-image.png`, author: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' }, publisher: { '@type': 'Organization', name: 'Dexware', url: 'https://dexware.app/' } })}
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
      <div class="toc">
        <div class="t">${s.toc}</div>
        <ol>
${toc.map(([id, t]) => `          <li><a href="#${id}">${escH(t)}</a></li>`).join('\n')}
        </ol>
      </div>

${s.teile.map(([id, t, inhalt]) => `      <h2 id="${id}">${escH(t)}</h2>\n${inhalt}`).join('\n\n')}

      <h2 id="${nId}">${escH(nTitel)}</h2>
      <p>${escH(nText)}</p>
      <div class="checklist">
        <h3>${escH(nListe)}</h3>
        <ul>
${nPunkte.map((p) => `          <li>${escH(p)}</li>`).join('\n')}
        </ul>
      </div>
      <p>${escH(nApp)}</p>

      <h2 id="faq">${escH(s.faqTitel)}</h2>
      <div class="faq">
${s.faq.map(([q, a]) => `        <details>\n          <summary>${escH(q)}</summary>\n          <p>${escH(a)}</p>\n        </details>`).join('\n')}
      </div>

      <div class="cta">
        <h3>${escH(s.cta[0])}</h3>
        <p>${escH(s.cta[1])}</p>
        <a class="btn" href="${play}">${escH(s.cta[2])}</a>
      </div>

      <h2 id="quellen" style="font-size:20px">${escH(s.quellenTitel)}</h2>
      <ul>
${s.quellen.map(([u, t]) => `        <li><a href="${u}" rel="noopener">${escH(t)}</a></li>`).join('\n')}
      </ul>

      <p class="disclaimer">
        ${escH(s.hinweis)}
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
