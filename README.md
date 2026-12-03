# Czerwona Kropka – strona wywozu gruzu

Strona w Nuxt 4: strona główna z formularzem zgłoszeniowym i podstrona **Kontakt**.
Zgłoszenia trafiają do **Arkusza Google** (każde w osobnym wierszu), a firma dostaje **e-mail** z treścią zgłoszenia.

## Uruchomienie lokalne

Wymagany Node.js 22.18 lub nowszy (zalecana aktualna wersja LTS) oraz [pnpm](https://pnpm.io/installation) w wersji 12.
Projekt używa wyłącznie pnpm – nie uruchamiaj `npm install`.

```bash
pnpm install
cp .env.example .env   # tylko jeśli nie masz jeszcze pliku .env
pnpm dev
```

Strona działa pod adresem http://localhost:3000.
Dopóki w `.env` nie ma `NUXT_GOOGLE_SCRIPT_URL`, zgłoszenia wysłane lokalnie trafiają tylko do konsoli (terminala).

Testy walidacji formularza: `pnpm test`.

## Co trzeba uzupełnić

1. **Dane firmy** – plik `app/app.config.ts`: adres, godziny pracy, obszar działania
   i pełne dane administratora danych osobowych (nazwa z CEIDG/KRS, adres siedziby, NIP).
   Wszystko w nawiasach kwadratowych `[...]` to miejsca do uzupełnienia. Przy zmianie numeru telefonu
   popraw też `telefonLink` (format `tel:+48` i same cyfry).
2. **Klauzula RODO** – `app/components/FormularzZgloszenia.vue`, sekcja „Informacja o przetwarzaniu danych osobowych”.
   To szablon – warto dać go do sprawdzenia prawnikowi.
3. **Arkusz Google i plik `.env`** – instrukcja poniżej.
4. **Listy wyboru** – `shared/zgloszenie.ts`: wielkości kontenerów (`KONTENERY` – wpisz te, którymi firma dysponuje),
   rodzaje gruzu, czasy wynajmu i pory podstawienia. Lista odpadów niedozwolonych jest w `FormularzZgloszenia.vue`.

## Arkusz Google – konfiguracja (jednorazowo, ok. 30 minut)

Najlepiej na firmowym koncie Google (Google Workspace). Arkusza nie udostępniaj publicznie – to dane osobowe klientów.

1. Utwórz nowy arkusz (https://sheets.new), nazwij go np. „Zgłoszenia – wywóz gruzu”.
2. W arkuszu wybierz **Rozszerzenia → Apps Script**.
3. Usuń całą zawartość pliku `Kod.gs` w edytorze i wklej zawartość pliku `google-apps-script/Kod.gs` z tego projektu.
4. W linii `const SEKRET = '...'` wklej wartość `NUXT_GOOGLE_SCRIPT_SEKRET` z pliku `.env`
   (plik `.env` ma już wygenerowany sekret; nowy możesz utworzyć poleceniem `openssl rand -hex 24`).
   Opcjonalnie w `EMAIL_POWIADOMIEN` wpisz adres, na który mają przychodzić powiadomienia
   (puste = konto Google, na którym zakładasz skrypt).
5. Zapisz (ikona dyskietki).
6. Kliknij **Wdróż → Nowe wdrożenie**, jako typ wybierz **Aplikacja internetowa** i ustaw:
   - *Wykonaj jako*: **Ja**
   - *Kto ma dostęp*: **Każdy**
7. Kliknij **Wdróż** i zezwól na dostęp. Jeśli Google pokaże ostrzeżenie „Google nie zweryfikował tej aplikacji”,
   wybierz **Zaawansowane → Przejdź do projektu** – to Twój własny skrypt.
   Następnie w edytorze wybierz z listy funkcję **`autoryzuj`** i kliknij **Uruchom**. Jeśli Google pokaże listę
   uprawnień z polami do zaznaczenia, zaznacz **wszystkie** (arkusze i wysyłanie e-maili). W dzienniku wykonania
   powinna pojawić się nazwa arkusza – wtedy uprawnienia są w porządku.
8. Skopiuj **URL aplikacji internetowej** (kończy się na `/exec`) i wklej go w `.env` jako `NUXT_GOOGLE_SCRIPT_URL`.
9. Uruchom ponownie `pnpm dev` i wyślij testowe zgłoszenie. W arkuszu pojawi się zakładka **Zgłoszenia**
   (z kolumną **Status** do oznaczania: Nowe / Potwierdzone / Zrealizowane / Anulowane), a na skrzynkę przyjdzie e-mail.
   Jeśli klient podał e-mail, na wiadomość można od razu odpowiedzieć – odpowiedź trafi do klienta.

**Zmiana skryptu w przyszłości:** po edycji wybierz **Wdróż → Zarządzaj wdrożeniami → ołówek → Wersja: Nowa wersja → Wdróż**.
Adres `/exec` się nie zmienia.

**Nowe pola w formularzu:** kolumny arkusza są zdefiniowane w `POLA` w skrypcie. Nagłówki tworzą się tylko raz,
przy pierwszym zgłoszeniu. Jeśli zmienisz kolumny, a zakładka **Zgłoszenia** już istnieje, wklej nowy skrypt,
wdróż nową wersję i zmień nazwę starej zakładki (np. na „Zgłoszenia – stare”) – skrypt utworzy nową z aktualnymi nagłówkami.

**Limity Google:** powiadomienia e-mail – 100 odbiorców dziennie na zwykłym koncie Gmail, 1500 w Google Workspace.
Po przekroczeniu limitu zgłoszenie i tak zapisze się w arkuszu, nie przyjdzie tylko e-mail.

## Publikacja strony

Formularz ma część serwerową, więc strona potrzebuje hostingu z Node.js (albo platformy obsługiwanej przez Nuxt,
np. Netlify, Cloudflare – patrz https://nuxt.com/deploy). Sam hosting plików statycznych (`pnpm generate`) nie wystarczy.

```bash
pnpm build
node .output/server/index.mjs
```

Na serwerze ustaw zmienne środowiskowe `NUXT_GOOGLE_SCRIPT_URL` i `NUXT_GOOGLE_SCRIPT_SEKRET`
(w panelu hostingu – wersja produkcyjna nie czyta pliku `.env`). Bez nich formularz pokaże klientowi błąd
z numerem telefonu, zamiast gubić zgłoszenia.

## Ochrona przed spamem

Ukryte pole-pułapka i odrzucanie formularzy wysłanych szybciej niż 3 sekundy. Boty dostają odpowiedź „wysłano”,
ale nic nie trafia do arkusza. Jeśli spam mimo to się pojawi, można dodać darmową weryfikację Cloudflare Turnstile.

## Gdzie co jest

| Plik | Co zawiera |
|------|------------|
| `app/app.config.ts` | dane firmy |
| `app/pages/index.vue` | strona główna |
| `app/pages/kontakt.vue` | podstrona Kontakt |
| `app/components/FormularzZgloszenia.vue` | formularz, komunikaty, klauzula RODO |
| `shared/zgloszenie.ts` | pola i reguły walidacji (wspólne dla przeglądarki i serwera) |
| `server/api/zgloszenie.post.ts` | odbiór zgłoszenia, antyspam, walidacja na serwerze |
| `server/utils/zapiszZgloszenie.ts` | wysyłka do Arkusza Google |
| `google-apps-script/Kod.gs` | skrypt do wklejenia w arkuszu |
| `app/assets/main.css` | kolory i wygląd |

## Aktualizacja paczek

```bash
pnpm update --latest
```

pnpm domyślnie nie instaluje wersji opublikowanych w ciągu ostatnich 24 godzin (ochrona przed zainfekowanymi wydaniami),
więc najnowsze wydanie może pojawić się dopiero następnego dnia. Paczki, które mogą uruchamiać skrypty instalacyjne,
są wymienione w `pnpm-workspace.yaml` (`allowBuilds`).
