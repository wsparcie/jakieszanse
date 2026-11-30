import { PageHeader, Section } from '../components/ui/Card'

interface ArticleProps {
  title: string
  lead: string
  children: React.ReactNode
}

function Article({ title, lead, children }: ArticleProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={title} lead={lead} />
      <div className="space-y-6 [&_h2]:section-title [&_p]:leading-relaxed [&_p]:text-navy-800 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ul]:text-navy-800 [&_li]:leading-relaxed">
        {children}
      </div>
    </div>
  )
}

export function Methodology() {
  return (
    <Article
      title="Metodologia"
      lead="Skąd biorą się liczby na jakieszanse.pl i jak je rozumieć. Piszemy to wprost, bo zła interpretacja statystyki potrafi wprowadzić w błąd."
    >
      <Section title="Źródła danych">
        <p>
          Wynagrodzenia, ryzyko bezrobocia, czas szukania pracy i wskaźniki ukończenia studiów pochodzą z systemu{' '}
          <strong>ELA — Ekonomiczne Losy Absolwentów</strong> prowadzonego przez Ministerstwo Nauki i Szkolnictwa
          Wyższego (ela.nauka.gov.pl). ELA opiera się na danych ZUS i POL-on. Nazwy, miasta i strony uczelni pochodzą z{' '}
          <strong>RAD-on</strong> (radon.nauka.gov.pl).
        </p>
        <p>
          Progi punktowe, limity miejsc, liczba chętnych, terminy rekrutacji, akademiki, wydarzenia, organizacje
          studenckie i wyniki matur są <strong>danymi przykładowymi</strong> — ELA ich nie publikuje. Oznaczamy je w
          interfejsie.
        </p>
        <p>
          Dane źródłowe ELA pobieramy z sekcji „Strefa eksperta” (ela.nauka.gov.pl), a rejestr uczelni z RAD-on
          (radon.nauka.gov.pl). MNiSW publikuje te zbiory na dane.gov.pl na licencji <strong>CC0 1.0</strong> (domena
          publiczna, bez wymogu atrybucji) — mimo to zawsze podajemy źródło i rok danych przy każdym wykresie.
          Szczegóły i linki: <code>docs/DATA_SOURCES.md</code> w repozytorium.
        </p>
      </Section>

      <Section title="Wskaźnik ukończenia studiów (szansa na dyplom)">
        <p>
          ELA podaje odsetek osób, które uzyskały dyplom w ciągu dwóch lat po planowanym terminie zakończenia studiów
          (kolumna <em>P_TERMP2_DYP</em>). To właśnie ten odsetek pokazujemy jako „szansę na ukończenie”. Nie jest to
          prognoza dla konkretnej osoby — to historyczna wartość dla danej grupy (rocznika), która już zaczęła studia.
        </p>
        <p>
          <em>Rezygnacja (dropout)</em> to odsetek osób, które przerwały studia. Oba wskaźniki opisują rocznik, który
          zaczął studia w danym roku, więc dla najnowszych roczników mogą być jeszcze niepełne.
        </p>
      </Section>

      <Section title="Zarobki i bezrobocie">
        <p>
          Mediana wynagrodzenia to wartość środkowa — połowa absolwentów zarabia mniej, połowa więcej. Podajemy ją w
          złotych brutto. „Pierwszy rok po dyplomie” (mediana zarobków w pierwszym roku) pozwala porównywać roczniki,
          bo późniejsze roczniki są obserwowane krócej. Wskaźniki względne (np. względny wskaźnik zarobków) porównują
          absolwentów danego kierunku do średniej dla absolwentów w podobnym wieku i regionie.
        </p>
        <p>
          Ryzyko bezrobocia to odsetek osób bez pracy. Małe grupy (kilka–kilkanaście osób) potrafią zniekształcić
          medianę i odsetki — dlatego w rankingach pomijamy kierunki z mniej niż 30 absolwentami w danym roczniku.
        </p>
      </Section>

      <Section title="Czego te liczby NIE oznaczają">
        <ul>
          <li>Nie gwarantują, że dostaniesz się na studia albo je ukończysz.</li>
          <li>Nie uwzględniają Twoich predyspozycji, sytuacji życiowej ani zmian na rynku pracy w przyszłości.</li>
          <li>Opisują przeszłość — rynek pracy i progi rekrutacyjne zmieniają się co roku.</li>
          <li>Tam, gdzie danych brakuje, pokazujemy „brak danych”, zamiast zgadywać.</li>
        </ul>
      </Section>
    </Article>
  )
}

export function Privacy() {
  return (
    <Article
      title="Polityka prywatności"
      lead="Zbieramy minimum danych potrzebnych do działania serwisu. Nie sprzedajemy danych i nie pokazujemy reklam śledzących."
    >
      <Section title="Kto odpowiada za dane">
        <p>
          Administratorem danych jest operator serwisu. Kontakt w sprawach prywatności: <a href="mailto:privacy@ksztabert.eu" className="link">privacy@ksztabert.eu</a>.
        </p>
      </Section>

      <Section title="Jakie dane zbieramy i po co">
        <p>Konto jest dobrowolne. Zakładając je, podajesz tylko adres e-mail i hasło. Przechowujemy:</p>
        <ul>
          <li>adres e-mail (logowanie, weryfikacja, odzyskiwanie hasła),</li>
          <li>skrót hasła (bcrypt), samego hasła nie znamy,</li>
          <li>wyniki matury, które sam wpiszesz (przedmiot, poziom, wynik, rok),</li>
          <li>zapisane przez Ciebie uczelnie i kierunki,</li>
          <li>licznik użycia doradcy AI (punkt końcowy i liczba tokenów, bez treści zapytań).</li>
        </ul>
        <p>
          Dane służą do prowadzenia konta, liczenia Twoich szans na podstawie wyników matury, wysyłania wiadomości
          transakcyjnych (weryfikacja, reset hasła) i ochrony serwisu. Nie pytamy o imię, nazwisko, telefon ani adres.
        </p>
        <p>
          Gdy prosisz doradcę AI o poradnik, wysyłamy do Google Gemini Twoje wyniki matury i treść pytania, bez
          adresu e-mail. Tych treści nie zapisujemy.
        </p>
      </Section>

      <Section title="Podstawa prawna">
        <ul>
          <li>art. 6 ust. 1 lit. b RODO: prowadzenie konta i świadczenie usługi,</li>
          <li>art. 6 ust. 1 lit. f RODO: bezpieczeństwo serwisu i ochrona przed nadużyciami.</li>
        </ul>
      </Section>

      <Section title="Jak długo przechowujemy dane">
        <ul>
          <li>dane konta, wyniki matury i zapisane pozycje: do usunięcia konta,</li>
          <li>logi sieciowe i bezpieczeństwa u Cloudflare: według ustawień tego dostawcy.</li>
        </ul>
      </Section>

      <Section title="Odbiorcy danych">
        <ul>
          <li>Resend: dostarczanie wiadomości e-mail,</li>
          <li>Cloudflare: obsługa sieci i zabezpieczeń oraz logi dostępu zawierające adresy IP,</li>
          <li>Google Gemini: obsługa próśb do doradcy AI (wyniki matury i pytanie, bez e-maila).</li>
        </ul>
        <p>Nie sprzedajemy danych, nie używamy ich do reklam ani analityki.</p>
      </Section>

      <Section title="Twoje prawa">
        <p>
          Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, sprzeciwu oraz
          przenoszenia. Po zalogowaniu w sekcji konta możesz pobrać wszystkie swoje dane (z wynikami matury) albo
          usunąć konto, a razem z nim wyniki matury i zapisane pozycje. W pozostałych sprawach napisz na <a href="mailto:privacy@ksztabert.eu" className="link">privacy@ksztabert.eu</a>. Masz
          też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa,{' '}
          <a href="https://uodo.gov.pl" className="link">
            uodo.gov.pl
          </a>
          ).
        </p>
      </Section>

      <Section title="Cookies i pamięć przeglądarki">
        <p>
          Nie używamy analityki ani śledzących plików cookie. Po zalogowaniu zapisujemy w pamięci lokalnej przeglądarki
          (localStorage) token sesji i podstawowe dane konta; są niezbędne do logowania i znikają po wylogowaniu.
        </p>
      </Section>

      <p className="text-sm text-steel-600">Ostatnia aktualizacja: 29 listopada 2026</p>
    </Article>
  )
}

export function Terms() {
  return (
    <Article
      title="Regulamin"
      lead="Krótko i po polsku: jak działa serwis i na jakich zasadach możesz z niego korzystać."
    >
      <Section title="O serwisie">
        <p>
          jakieszanse.pl to bezpłatna pomoc przy wyborze studiów. Łączy dane o kierunkach i uczelniach ze statystykami
          ELA. Nie jesteśmy uczelnią ani organem administracji i nie prowadzimy rekrutacji.
        </p>
      </Section>

      <Section title="Zasady korzystania">
        <ul>
          <li>Serwis służy do celów informacyjnych i edukacyjnych.</li>
          <li>Nie wolno automatyzować zapytań w sposób, który obciąża serwis.</li>
          <li>Konto jest osobiste; nie udostępniaj danych logowania innym.</li>
        </ul>
      </Section>

      <Section title="Odpowiedzialność">
        <p>
          Staramy się, aby dane były aktualne, ale nie gwarantujemy ich kompletności ani poprawności. Decyzje o
          rekrutacji podejmujesz na własną odpowiedzialność, po weryfikacji na stronach uczelni.
        </p>
      </Section>

      <Section title="Kontakt">
        <p>Kontakt w sprawie serwisu i danych: kontakt@jakieszanse.pl.</p>
      </Section>
    </Article>
  )
}

export function Disclaimer() {
  return (
    <Article
      title="Zastrzeżenia"
      lead="Co serwis robi, a czego — mimo statystyk i doradcy AI — nie robi."
    >
      <Section title="Statystyki i prognozy">
        <p>
          Prezentowane statystyki (zarobki, bezrobocie, wskaźniki ukończenia) mają charakter informacyjny i opisują
          przeszłe roczniki absolwentów. <strong>Nie stanowią porady rekrutacyjnej</strong> ani gwarancji przyjęcia,
          ukończenia studiów czy znalezienia pracy.
        </p>
      </Section>

      <Section title="Doradca AI">
        <p>
          Odpowiedzi doradcy AI są generowane automatycznie na podstawie danych ELA i mogą być niekompletne lub
          nieaktualne. <strong>Nie stanowią porady rekrutacyjnej ani doradztwa zawodowego.</strong> Aktualne progi,
          limity i terminy zawsze sprawdzaj na stronach uczelni.
        </p>
      </Section>
    </Article>
  )
}

export function Cookies() {
  return (
    <Article
      title="Pliki cookie i analityka"
      lead="Używamy tylko niezbędnych plików cookie. Nie śledzimy Cię w celach reklamowych."
    >
      <Section title="Jakie cookies używamy">
        <ul>
          <li>
            <strong>Niezbędne</strong> — do działania serwisu (np. utrzymanie sesji po zalogowaniu).
          </li>
        </ul>
        <p>Nie używamy reklamowych ani śledzących plików cookie.</p>
      </Section>

      <Section title="Analityka">
        <p>
          Jeśli korzystamy z narzędzi analitycznych, są to wyłącznie rozwiązania przyjazne prywatności, które nie
          profilują użytkowników i nie wymagają plików cookie do pomiaru odwiedzin. Dane są anonimowe i zbiorcze.
        </p>
      </Section>
    </Article>
  )
}
