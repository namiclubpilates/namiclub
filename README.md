# Nami Pilates Club

Aplikacja studia Nami Pilates Club (Next.js App Router, Supabase).

## Tożsamość marki

- Motto: **Ruch w twoim rytmie.**
- Typografia: Playfair Display (nagłówki), Montserrat (interfejs)
- Kolory: Ivory `#F7F4ED`, Sand `#E8DDCF`, Beige `#CDBBA8`, Taupe `#9B887B`, Espresso `#4A3A2F`
- Znak marki: `public/nami-logo.svg` i `public/nami-wave.svg` — adaptacja referencji graficznych; przed drukiem należy podmienić na oryginalne pliki wektorowe.

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Skopiuj `.env.example` do `.env.local` i skonfiguruj klucze **publiczne** Supabase (nie umieszczaj service_role w kodzie klienta).

## Funkcje

- `/` — strona Nami, oferta i grafik zajęć z Supabase;
- `/rezerwacje` — logowanie, zapisy, anulowanie, karnety;
- `/admin` — panel dla użytkowników z przypisaną rolą w `staff_roles`.

## Wdrożenie

Repozytorium **namiclubpilates/namiclub** nie jest jeszcze połączone z Vercel. Dotychczasowa strona produkcyjna nadal działa ze starego repozytorium. Zmiany w tym repo nie trafiają automatycznie do produkcji.

Nie usuwaj istniejącego projektu Supabase ani starego repozytorium przed migracją wdrożenia.
