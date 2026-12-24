/* Ansicht für die WinterDex-App auf iPhone und iPad.
   Die App öffnet unsere Seiten mit „?app=ios“. Dann zeigen Rechtstexte und Ratgeber nur ihren Inhalt: ohne Kauf über andere
   Wege, ohne andere Läden und ohne Weg zur Startseite. Die Kennung wandert beim Weiterklicken mit.
   Ohne Kennung lädt keine Seite diese Datei (siehe die eine Zeile im <head>). Nichts wird gespeichert, kein Cookie.
   Rechtstexte: Es wird nur ausgeblendet, nie umgeschrieben; oben steht dann ein Hinweis auf die vollständige Fassung.
   Löschseite: Beim laufenden Abo steht der Weg über Apple (ABO). Prüfseite: ohne Hinweis für Auftraggeber. */
(function () {
  'use strict';
  var KENNUNG = 'app=ios';
  var wurzel = document.documentElement;
  wurzel.classList.add('app-ios');

  var stil = document.createElement('style');
  stil.textContent =
    '.app-ios [hidden],.app-ios a.back,.app-ios .cta,.app-ios .auftraggeber,.app-ios .sitehead nav{display:none!important}' +
    '.app-ios a:not([href]){color:inherit;text-decoration:none;cursor:default}';
  document.head.appendChild(stil);

  // Stellen in AGB und Datenschutz, die nur Käufe außerhalb des App Store betreffen: vor{weg}nach, „…“ = beliebiger Text
  var STELLEN = {
    de: [
      '{WinterDex ist nicht Teil des Abonnements „Dexware Suite“…ununterbrochen läuft.}',
      'Apple App Store{ bzw. Google Play})',
      'App-Store{ bzw. Paddle})',
      'Apple-ID{ bzw. Google-Konto})',
      'Google-Konto){, bei Käufen über die Webseite…oder unseren Support}.',
      'Abonnement{ oder Kauf auf Rechnung})',
      '{Den Widerruf eines Kaufs über die Webseite…per E-Mail. }Die Abwicklung',
      'App-Stores{, bei Käufen über die Webseite durch Paddle nach dessen Bedingungen}.',
      'über {Google Play bzw. }den Apple App Store',
      '{Google Play bzw. }Apple App Store / RevenueCat'
    ],
    en: [
      '{WinterDex is not part of the “Dexware Suite” subscription…without interruption.}',
      'Apple App Store{ or Google Play})',
      'app store{ or Paddle})',
      'Apple ID{ or Google account})',
      'Google account){; for purchases via the website…or our support}.',
      'subscription{ or purchase on invoice})',
      '{The consumer can declare withdrawal from a purchase via the website…by email. }Refunds',
      'app store{, for purchases via the website by Paddle in accordance with its terms}.',
      'via {Google Play or }the Apple App Store',
      '{Google Play or }Apple App Store / RevenueCat'
    ],
    fr: [
      '{WinterDex ne fait pas partie de l’abonnement « Dexware Suite »…sans interruption.}',
      'Apple App Store{ ou Google Play})',
      'store d’applications{ ou Paddle})',
      'identifiant Apple{ ou compte Google})',
      'compte Google){ ; pour les achats via le site web…via notre support}.',
      'abonnement{ ou achat sur facture})',
      '{Pour un achat effectué via le site web…par e-mail. }Le traitement',
      'concerné{ et, pour les achats via le site web, par Paddle conformément à ses conditions}.',
      'via {Google Play ou }l’Apple App Store',
      '{Google Play ou }Apple App Store / RevenueCat'
    ],
    it: [
      '{WinterDex non fa parte dell’abbonamento «Dexware Suite»…senza interruzioni.}',
      'Apple App Store{ o Google Play})',
      'app store{ o Paddle})',
      'ID Apple{ o account Google})',
      'account Google){; per gli acquisti tramite il sito web…il nostro supporto}.',
      'abbonamento{ o acquisto su fattura})',
      '{Per un acquisto effettuato tramite il sito web…via e-mail. }La gestione',
      'app store{, per gli acquisti tramite il sito web da parte di Paddle secondo le proprie condizioni}.',
      'tramite {Google Play o }l’Apple App Store',
      '{Google Play o }Apple App Store / RevenueCat'
    ],
    nl: [
      '{WinterDex maakt geen deel uit van het abonnement ‘Dexware Suite’…ononderbroken loopt.}',
      'Apple App Store{ resp. Google Play})',
      'app store{ resp. Paddle})',
      'Apple ID{ resp. Google-account})',
      'Google-account){, bij aankopen via de website…of onze support}.',
      'abonnement{ of aankoop op factuur})',
      '{De herroeping van een aankoop via de website…per e-mail. }De afhandeling',
      'app store{, bij aankopen via de website door Paddle volgens diens voorwaarden}.',
      'via {Google Play resp. }de Apple App Store',
      '{Google Play resp. }Apple App Store / RevenueCat'
    ],
    nb: [
      '{WinterDex er ikke en del av abonnementet «Dexware Suite»…uten avbrudd.}',
      'Apple App Store{ eller Google Play})',
      'appbutikk{ eller Paddle})',
      'Apple-ID{ eller Google-konto})',
      'Google-konto){, ved kjøp via nettstedet…via supporten vår}.',
      'abonnement{ eller kjøp mot faktura})',
      '{Angring av et kjøp via nettstedet…på e-post. }Refusjoner',
      'appbutikken{, ved kjøp via nettstedet av Paddle etter Paddles vilkår}.',
      'via {Google Play eller }Apple App Store',
      '{Google Play eller }Apple App Store / RevenueCat'
    ],
    da: [
      '{WinterDex er ikke en del af abonnementet »Dexware Suite«…løber uafbrudt.}',
      'Apple App Store{ eller Google Play})',
      'app-butikken{ eller Paddle})',
      'Apple-id{ eller Google-konto})',
      'Google-konto){, ved køb via webstedet…eller vores support}.',
      'abonnement{ eller køb på faktura})',
      '{Fortrydelse af et køb via webstedet…pr. e-mail. }Refusioner',
      'bestemmelser{, ved køb via webstedet af Paddle efter Paddles betingelser}.',
      'via {Google Play eller }Apple App Store',
      '{Google Play eller }Apple App Store / RevenueCat'
    ],
    sv: [
      '{WinterDex ingår inte i prenumerationen ”Dexware Suite”…utan avbrott.}',
      'Apple App Store{ eller Google Play})',
      'appbutik{ respektive Paddle})',
      'Apple-ID{ respektive Google-konto})',
      'Google-konto){, vid köp via webbplatsen…eller vår support}.',
      'prenumeration{ eller köp mot faktura})',
      '{Ångerrätten vid ett köp via webbplatsen…per e-post. }Återbetalningar',
      'bestämmelser{, vid köp via webbplatsen av Paddle enligt dess villkor}.',
      'via {Google Play respektive }Apple App Store',
      '{Google Play respektive }Apple App Store / RevenueCat'
    ],
    fi: [
      '{WinterDex ei kuulu tilaukseen ”Dexware Suite”…jatkuu keskeytyksettä.}',
      'Apple App Store{ tai Google Play})',
      'sovelluskauppa{ tai Paddle})',
      'Apple ID{ tai Google-tili})',
      'Google-tili){, verkkosivuston kautta…tai tukemme kautta}.',
      'tilaus{ tai osto laskulla})',
      '{Kuluttaja voi ilmoittaa verkkosivuston kautta tehdyn oston peruuttamisesta…sähköpostitse. }Maksujen',
      'mukaisesti{, verkkosivuston kautta tehdyissä ostoissa Paddlen toimesta sen ehtojen mukaisesti}.',
      'hoidetaan {Google Playn tai }Apple App Storen',
      '{Google Play tai }Apple App Store / RevenueCat'
    ],
    pl: [
      '{WinterDex nie jest częścią subskrypcji „Dexware Suite”…trwa bez przerwy.}',
      'Apple App Store{ lub Google Play})',
      'sklepu z aplikacjami{ lub Paddle})',
      'Apple ID{ lub konto Google})',
      'konto Google){, a w przypadku zakupów przez stronę internetową…nasz dział wsparcia}.',
      'subskrypcja{ lub zakup na fakturę})',
      '{Oświadczenie o odstąpieniu od umowy zakupu przez stronę internetową…potwierdzenie otrzymania. }Zwroty',
      'aplikacjami{, a w przypadku zakupów przez stronę internetową – przez Paddle zgodnie z jego warunkami}.',
      'pośrednictwem {Google Play lub }Apple App Store',
      '{Google Play lub }Apple App Store / RevenueCat'
    ],
    cs: [
      '{WinterDex není součástí předplatného „Dexware Suite“…nepřetržitě trvá.}',
      'Apple App Store{, resp. Google Play})',
      'obchodu s aplikacemi{, resp. Paddle})',
      'Apple ID{, resp. účet Google})',
      'účet Google){, u nákupů přes webové stránky…přes naši podporu}.',
      'předplatné{ nebo nákup na fakturu})',
      '{Odstoupení od nákupu přes webové stránky…e-mailem. }Vrácení',
      'aplikacemi{, u nákupů přes webové stránky prostřednictvím Paddle podle jeho podmínek}.',
      'přes {Google Play, resp. }Apple App Store',
      '{Google Play, resp. }Apple App Store / RevenueCat'
    ],
    hu: [
      '{A WinterDex nem része a „Dexware Suite” előfizetésnek…megszakítás nélkül fut.}',
      'Apple App Store{, illetve Google Play})',
      'alkalmazásáruház{, illetve Paddle})',
      'Apple ID{, illetve Google-fiók})',
      'történik{, a weboldalon keresztül történt vásárlásoknál a Paddle vásárlási…ügyfélszolgálatunkon keresztül}.',
      'előfizetés{ vagy vásárlás számlára})',
      '{A weboldalon keresztül történt vásárlásra vonatkozó elállási…visszaigazolást kap. }A visszatérítések',
      'rendelkezései szerint{, a weboldalon keresztül történt vásárlásoknál a Paddle által, annak feltételei szerint} történik',
      'lebonyolítása {a Google Playen, illetve }az Apple App Store',
      '{Google Play, illetve }Apple App Store / RevenueCat'
    ],
    ro: [
      '{WinterDex nu face parte din abonamentul „Dexware Suite”…fără întrerupere.}',
      'Apple App Store{, respectiv Google Play})',
      'magazinul de aplicații{, respectiv Paddle})',
      'ID Apple{, respectiv cont Google})',
      'cont Google){, iar în cazul achizițiilor prin site…echipa noastră de asistență}.',
      'abonamentul{ sau achiziția pe bază de factură})',
      '{Retragerea dintr-o achiziție prin site…prin e-mail. }Rambursările',
      'respectiv{, iar în cazul achizițiilor prin site, de către Paddle, conform condițiilor sale}.',
      'prin {Google Play, respectiv }Apple App Store',
      '{Google Play, respectiv }Apple App Store / RevenueCat'
    ],
    bg: [
      '{WinterDex не е част от абонамента „Dexware Suite“…без прекъсване.}',
      'Apple App Store{ или Google Play})',
      'магазина за приложения{, съответно Paddle})',
      'Apple ID{, съответно профил в Google})',
      'профил в Google){, а при покупки чрез уебсайта…чрез нашата поддръжка}.',
      'абонамент{ или покупка срещу фактура})',
      '{Отказ от покупка чрез уебсайта…по имейл. }Обработката',
      'приложения{, а при покупки чрез уебсайта – от Paddle съгласно неговите условия}.',
      'чрез {Google Play, съответно }Apple App Store',
      '{Google Play, съответно }Apple App Store / RevenueCat'
    ]
  };

  var HINWEIS = {
    de: 'Fassung für die App auf iPhone und iPad. Vollständige Fassung: ',
    en: 'Version for the app on iPhone and iPad. Full version: ',
    fr: 'Version pour l’application sur iPhone et iPad. Version complète : ',
    it: 'Versione per l’app su iPhone e iPad. Versione completa: ',
    nl: 'Versie voor de app op iPhone en iPad. Volledige versie: ',
    nb: 'Versjon for appen på iPhone og iPad. Fullstendig versjon: ',
    da: 'Version til appen på iPhone og iPad. Fuld version: ',
    sv: 'Version för appen på iPhone och iPad. Fullständig version: ',
    fi: 'Versio iPhonen ja iPadin sovellukselle. Koko versio: ',
    pl: 'Wersja dla aplikacji na iPhonie i iPadzie. Pełna wersja: ',
    cs: 'Znění pro aplikaci na iPhonu a iPadu. Úplné znění: ',
    hu: 'Változat az iPhone-on és iPaden futó alkalmazáshoz. Teljes változat: ',
    ro: 'Versiune pentru aplicația de pe iPhone și iPad. Versiunea completă: ',
    bg: 'Версия за приложението на iPhone и iPad. Пълна версия: '
  };

  // Löschseite, Absatz „Laufendes Abo“ nach dem fetten Wort: im App Store gekaufte Abos kündigt man in den Geräte-Einstellungen
  // (Namen der Menüpunkte nach support.apple.com/118428); {mail} = der Link, der dort schon steht
  var ABO = {
    de: 'Das Löschen des Kontos beendet ein Abo nicht. Bitte kündigen Sie es separat: auf dem iPhone oder iPad unter Einstellungen → Ihr Name → Abonnements. Läuft es nicht über Apple, schreiben Sie bitte an {mail}.',
    en: 'Deleting the account does not end a subscription. Please cancel it separately: on your iPhone or iPad under Settings → your name → Subscriptions. If it isn’t billed by Apple, please write to {mail}.',
    fr: 'la suppression du compte ne met pas fin à un abonnement. Veuillez le résilier séparément : sur votre iPhone ou iPad, dans Réglages → votre nom → Abonnements. S’il ne passe pas par Apple, veuillez écrire à {mail}.',
    it: 'l’eliminazione dell’account non termina un abbonamento. La preghiamo di disdirlo separatamente: su iPhone o iPad, in Impostazioni → il Suo nome → Abbonamenti. Se non passa da Apple, scriva a {mail}.',
    nl: 'het verwijderen van het account beëindigt een abonnement niet. Zeg het afzonderlijk op: op uw iPhone of iPad via Instellingen → uw naam → Abonnementen. Loopt het niet via Apple, stuur dan een e-mail naar {mail}.',
    nb: 'sletting av kontoen avslutter ikke et abonnement. Si det opp separat: på iPhone eller iPad under Innstillinger → navnet ditt → Abonnementer. Går det ikke via Apple, skriv til {mail}.',
    da: 'sletning af kontoen afslutter ikke et abonnement. Opsig det separat: på iPhone eller iPad under Indstillinger → dit navn → Abonnementer. Kører det ikke via Apple, så skriv til {mail}.',
    sv: 'när kontot raderas avslutas inte prenumerationen. Säg upp den separat: på din iPhone eller iPad under Inställningar → ditt namn → Abonnemang. Går den inte via Apple, skriv till {mail}.',
    fi: 'tilin poistaminen ei päätä tilausta. Peru se erikseen: iPhonessa tai iPadissa kohdassa Asetukset → oma nimesi → Tilaukset. Jos se ei kulje Applen kautta, kirjoita osoitteeseen {mail}.',
    pl: 'usunięcie konta nie kończy subskrypcji. Prosimy anulować ją osobno: na iPhonie lub iPadzie w Ustawienia → imię i nazwisko → Subskrypcje. Jeśli nie jest prowadzona przez Apple, prosimy napisać na adres {mail}.',
    cs: 'smazáním účtu předplatné nekončí. Zrušte je prosím samostatně: v iPhonu nebo iPadu v Nastavení → vaše jméno → Předplatná. Pokud neběží přes Apple, napište prosím na {mail}.',
    hu: 'a fiók törlése nem szünteti meg az előfizetést. Kérjük, mondja le külön: iPhone-on vagy iPaden a Beállítások → az Ön neve → Előfizetések menüpontban. Ha nem az Apple-ön keresztül fut, kérjük, írjon a következő címre: {mail}.',
    ro: 'ștergerea contului nu încheie un abonament. Vă rugăm să îl anulați separat: pe iPhone sau iPad, în Configurări → numele dumneavoastră → Abonamente. Dacă nu este prin Apple, vă rugăm să scrieți la {mail}.',
    bg: 'изтриването на профила не прекратява абонамента. Моля, прекратете го отделно: на iPhone или iPad в Настройки → вашето име → Абонаменти. Ако не е през Apple, моля, пишете на {mail}.'
  };

  var alle = function (wahl, in_) {
    return Array.prototype.slice.call((in_ || document).querySelectorAll(wahl));
  };
  var zuRegex = function (s) {
    return s
      .replace(/[.*+?^$()|[\]\\\/]/g, '\\$&')
      .replace(/\s+/g, '\\s+')
      .replace(/…/g, '[\\s\\S]*?');
  };

  /** Textstück [von, bis) eines Elements ausblenden, auch über Links hinweg */
  function ausblenden(el, von, bis) {
    var gang = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var knoten = [];
    var ort = 0;
    while (gang.nextNode()) {
      knoten.push([gang.currentNode, ort]);
      ort += gang.currentNode.data.length;
    }
    knoten.forEach(function (k) {
      var a = Math.max(von - k[1], 0);
      var b = Math.min(bis - k[1], k[0].data.length);
      if (a >= b) return;
      var teil = a ? k[0].splitText(a) : k[0];
      if (b - a < teil.data.length) teil.splitText(b - a);
      var huelle = document.createElement('span');
      huelle.hidden = true;
      teil.parentNode.replaceChild(huelle, teil);
      huelle.appendChild(teil);
    });
  }

  /** Was man von einem Element noch sieht */
  function sichtbar(el) {
    var k = el.cloneNode(true);
    alle('[hidden]', k).forEach(function (x) {
      x.parentNode.removeChild(x);
    });
    return k.textContent;
  }

  /** Überschrift samt allem bis zur nächsten */
  function abschnittWeg(h) {
    h.hidden = true;
    for (var n = h.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) n.hidden = true;
  }

  function rechtstext() {
    var sprache = (wurzel.lang || 'de').slice(0, 2);
    var bloecke = alle('.wrap p, .wrap li');
    (STELLEN[sprache] || []).forEach(function (s) {
      var t = /^([\s\S]*)\{([\s\S]*)\}([\s\S]*)$/.exec(s);
      var re = new RegExp('(' + zuRegex(t[1]) + ')(' + zuRegex(t[2]) + ')' + zuRegex(t[3]));
      bloecke.forEach(function (el) {
        var m = re.exec(el.textContent);
        if (m) ausblenden(el, m.index + m[1].length, m.index + m[1].length + m[2].length);
      });
    });
    // § 4a (Rechnung) und § 4b (Ganzjahres-Paket) samt Überschrift
    alle('.wrap h2').forEach(function (h) {
      if (/§\s*4[ab]\b|\b4[ab]\.\s*§/.test(h.textContent)) abschnittWeg(h);
    });
    // Was danach noch einen anderen Verkäufer nennt, betrifft nur Käufe dort
    bloecke.forEach(function (el) {
      if (/Paddle|Google Play/.test(sichtbar(el))) el.hidden = true;
    });
    var h1 = document.querySelector('.wrap h1');
    if (h1 && HINWEIS[sprache]) {
      var n = document.createElement('div');
      n.className = 'note';
      n.textContent = HINWEIS[sprache] + location.host + location.pathname;
      h1.parentNode.insertBefore(n, h1.nextSibling);
    }
  }

  function loeschseite() {
    var satz = ABO[(wurzel.lang || 'de').slice(0, 2)];
    alle('.wrap p').forEach(function (p) {
      if (!/Google Play/.test(p.textContent)) return;
      var fett = p.querySelector('strong');
      var mail = p.querySelector('a[href^="mailto:"]');
      if (!satz || !fett || !mail) {
        p.hidden = true;
        return;
      }
      while (fett.nextSibling) p.removeChild(fett.nextSibling);
      var teile = satz.split('{mail}');
      p.appendChild(document.createTextNode(' ' + teile[0]));
      p.appendChild(mail);
      p.appendChild(document.createTextNode(teile[1]));
    });
  }

  /** Prüfseite: Sie setzt ihre Links in der Sprache der Antwort neu, danach gelten hier wieder dieselben Regeln */
  function pruefseite() {
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      alle('a[href]').forEach(link);
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
  }

  /** Ratgeber: Abschnitte und Fragen zu WinterDex selbst (Pakete, Preise) — die App ist ja schon da */
  function ratgeber() {
    alle('article h2[id="app"],article h2[id="preis"],article h2[id="vergleich"]').forEach(function (h) {
      abschnittWeg(h);
      alle('a[href="#' + h.id + '"]').forEach(function (a) {
        (a.closest('li') || a).hidden = true;
      });
    });
    alle('article details').forEach(function (d) {
      var s = d.querySelector('summary');
      if (s && /kostet WinterDex|\bAbo\b/.test(s.textContent)) d.hidden = true;
    });
  }

  // --------------------------------------------------------------------------------------------------------------- Links
  var EIGEN = /(^|\.)winterdex\.dexware\.app$/;
  function ziel(a) {
    try {
      return new URL(a.getAttribute('href'), location.href);
    } catch (e) {
      return null;
    }
  }
  function link(a) {
    var u = ziel(a);
    if (!u || !/^https?:$/.test(u.protocol)) return;
    var hier = u.host === location.host || EIGEN.test(u.host);
    if (hier && /^\/([a-z]{2}\/)?(index\.html)?$/.test(u.pathname)) {
      // Startseiten: in Leisten verschwindet der Eintrag, im Text bleibt nur das Wort
      if (a.closest('nav')) a.hidden = true;
      else a.removeAttribute('href');
    } else if (hier && /(\.html|\/)$/.test(u.pathname)) {
      if (u.search.slice(1).split('&').indexOf(KENNUNG) < 0) u.search += (u.search ? '&' : '?') + KENNUNG;
      var neu = u.host === location.host ? u.pathname + u.search + u.hash : u.href;
      if (a.getAttribute('href') !== neu) a.setAttribute('href', neu);
    } else if (u.host === 'play.google.com') {
      a.hidden = true;
    } else if (!hier && /(^|\.)(dexware\.app|paddle\.net|paddle\.com)$/.test(u.host)) {
      // Leiste am Seitenende: Eintrag weg (umgezogene Ratgeber), im Text bleibt nur das Wort
      if (a.closest('nav')) a.hidden = true;
      a.removeAttribute('href');
      a.removeAttribute('target');
    }
  }

  function los() {
    if (/\/(agb|datenschutz|[a-z]{2}\/(terms|privacy))(\.html)?$/.test(location.pathname)) rechtstext();
    else if (/\/(konto-loeschung|[a-z]{2}\/delete-account)(\.html)?$/.test(location.pathname)) loeschseite();
    else if (/^\/pruefen\//.test(location.pathname)) pruefseite();
    else ratgeber();
    alle('a[href]').forEach(link);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los);
  else los();
})();
