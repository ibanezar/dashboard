# Dashboard

Osebni dashboard na enem zaslonu: vreme (Rečica ob Savinji), gobarske razmere, Lakers in Luka Dončić, kripto, delnice, AI novice, potresi in vulkani, chaserji, polarni sij, Pokémon karte.

- `index.html` – celotna stran, brez gradnje. Nastavitve so v `CONFIG` na začetku skripte.
- `worker.js` – neobvezen Cloudflare Worker proxy (delnice z grafi, naslovi najnovejših videov, Smithsonian vulkani). Naslov vpiši v `CONFIG.proxy`.

Objava: GitHub Pages, veja `main`, mapa `/`.

Viri: Open-Meteo, iNaturalist, ESPN, CoinGecko, alternative.me, Yahoo Finance, Hacker News, Hugging Face, USGS, EMSC, NOAA SWPC in SPC, YouTube, pokemontcg.io.

## Gmail (ploščica Pošta)

Pošta se bere samo v brskalniku, kjer se prijaviš. Na strani ni nobenega gesla ali ključa, Client ID je javen podatek. Obiskovalec brez tvoje prijave vidi samo gumb.

Enkratna nastavitev (približno 5 minut):

1. https://console.cloud.google.com → nov projekt, npr. `dashboard`.
2. **APIs & Services → Library** → poišči **Gmail API** → Enable.
3. **OAuth consent screen** (Google Auth Platform) → tip **External** → ime aplikacije, tvoj e-naslov → v **Audience / Test users** dodaj Gmail račun, ki ga želiš brati. Aplikacija lahko ostane v načinu *Testing*.
4. **Credentials → Create credentials → OAuth client ID** → tip **Web application** → pri **Authorized JavaScript origins** dodaj `https://ibanezar.github.io` (in kasneje svojo domeno, če jo povežeš).
5. Kopiraj **Client ID** (konča se z `.apps.googleusercontent.com`) v `CONFIG.googleClientId` v `index.html`.

Na strani klikneš **Poveži Gmail**. Dostop (samo branje) velja eno uro, potem klikneš znova. Za službeni Google Workspace račun mora tovrstne aplikacije dovoliti skrbnik domene.

## Personal OS (prototip)

V mapi [`personal-os/`](personal-os/) je ločen Next.js prototip »Personal OS« (10 sekcij, simulirani podatki). Obstoječi `index.html` ostane nespremenjen. Navodila: `personal-os/README.md`.
