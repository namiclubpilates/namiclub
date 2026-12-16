# Nami Pilates Club — ustalenia z odręcznych notatek

Źródło: dwa zdjęcia notatek właściciela przekazane w rozmowie. Bez dopisywania nieustalonych cen, godzin lub terminów ważności karnetów.

## Marka i strona
- Marka: Nami Pilates Club.
- Motto: „Ruch w twoim rytmie.”
- Logo główne umieszczone u góry; sygnet fali.
- Strona: cennik, opisy form zajęć, sekcja „O studiu”, FAQ rozwijane, grafik i rezerwacje.
- W notatkach pojawia się domena `nami.pilatesclub.pl` (do potwierdzenia, nie konfigurować DNS automatycznie).

## Cennik (PLN)
| Oferta | Wejścia | Cena |
|---|---:|---:|
| Reformer START | 1 | 60 |
| Mata START | 1 | 30 |
| Reformer BASIC | 4 | 400 |
| Reformer PLUS | 8 | 700 |
| Reformer PREMIUM | 12 | 1000 |
| Mata BASIC | 4 | 200 |
| Mata PLUS | 8 | 350 |
| Indywidualne | 1 | 160 |

**Uwaga:** nie ma podanych okresów ważności poszczególnych karnetów. Nie wpisywać domyślnych wartości do produkcyjnej bazy bez decyzji właściciela.

## Reguły
- Standardowy czas lekcji: 55 minut.
- Maksymalnie 6 osób — reformer.
- Maksymalnie 10 osób — mata.
- Odwołanie rezerwacji: najpóźniej 6 godzin przed zajęciami. Należy egzekwować w funkcji transakcyjnej Supabase (a nie tylko w interfejsie).
- Przypomnienia o zajęciach oraz przypomnienia przed upływem terminu karnetu — potrzeba backendu i zaakceptowanej treści wiadomości.
- Informacja o zapisach indywidualnych: przez wiadomość prywatną / kontakt telefoniczny.
- Rejestracja użytkownika i konto klienta; brak sprecyzowanego pełnego zestawu pól do wypełnienia.
- Zakup karnetów przez system płatności oraz obowiązkowa akceptacja regulaminu przed zakupem.
- Możliwość podania kodu rabatowego przy zakupie karnetu (szczegółowe zasady promocji do ustalenia).
- Uzupełnić „O studiu” oraz rozwijane najczęściej zadawane pytania.

## Status implementacji w repo
- [x] Cennik i opisy ofert w `lib/nami-offer.ts` oraz na stronie głównej.
- [x] Motto, logo i stylistyka marki.
- [x] Sekcja rozwijanego FAQ.
- [x] Komunikaty o czasie trwania i limitach miejsc.
- [x] Domyślna pojemność zajęć w panelu zgodna z wybranym typem (wymaga poprawnego ustawienia typu w bazie).
- [ ] Zasady anulowania egzekwowane atomowo w Supabase RPC `cancel_my_booking`.
- [ ] Konfiguracja powiadomień e-mail/SMS (kanał i harmonogram jeszcze do ustalenia).
- [ ] Automatyczne monitorowanie ważności karnetów i wysyłka przypomnień.
- [ ] System płatności, finalizacja zamówienia, kod rabatowy i akceptacja wersjonowanego regulaminu.
- [ ] Uzupełnienie danych kontaktowych, adresu studia i opisów form zajęć.
- [ ] Wprowadzenie cennika do tabel `pass_types` po ustaleniu ważności karnetów.
- [ ] Testy end-to-end z rzeczywistymi zapisami i kontrola uprawnień użytkowników.

Nie oznaczać nieukończonych funkcji jako dostępnych dla klientów. Dopóki nowe repo nie jest połączone z Vercel, zmiany pozostają tylko na GitHubie.
