# Dashboard

Osebni center na enem zaslonu: pozdrav in ključni kazalniki, vreme (Rečica ob Savinji), marketing, e-commerce, avtomatizacije, cilji, zdravje, finance, vsebina, koledar, naloge, projekti, vremenski modeli in kamera.

## Datoteke

- `index.html` – glavna stran **Pregled** (ogrodje in ikone)
- `assets/dashboard.css` – celoten slog (tokeni na vrhu)
- `assets/dashboard.js` – logika, grafi, ilustracije, interakcije
- `assets/data.js` – **nastavitve (`CONFIG`) in vzorčni podatki (`DATA`)**. Tu spreminjaš lokacijo, vire, kamero in demo vrednosti.
- `classic.html` – prejšnji dashboard (Lakers, gobe, Pokémon karte …), dostopen iz stranskega menija
- `worker.js` – neobvezen Cloudflare Worker proxy za `classic.html` (naslov v `CONFIG.proxy` v `classic.html`)

Brez gradnje in brez knjižnic. Objava: GitHub Pages, veja `main`, mapa `/`.

## Kaj je živo in kaj demo

| Živo | Demo (`DATA` v `assets/data.js`, oznaka »demo« na ploščici) |
|---|---|
| ura, datum, sončni vzhod/zahod (izračun), koledar | marketing (Meta/Google), e-commerce |
| vreme: postaja IREICA1 (`api.meteorec.si`) + Open-Meteo | AI avtomatizacije, cilji, zdravje |
| modeli snežne odeje (ECMWF, GFS, ICON) | finance, vsebina, projekti, KPI v pasici |
| naloge (shranjene v brskalniku, `localStorage`) | obvestila |

Oznake »demo« se skrijejo v nastavitvah (zobnik).

**Pozor:** stran je javna. Pravih finančnih ali oglaševalskih številk ne vpisuj v `data.js`. Za prave podatke naredi zaščiten vir (npr. Cloudflare Worker za Access) in ga preberi v `dashboard.js`.

## Kamera

V `CONFIG.camera` vpiši `imageUrl` (naslov zadnje slike, JPG, ki se osvežuje) in po želji `pageUrl`. Brez slike se pokaže ilustracija z oznako »BREZ SLIKE«. `lat`/`lon` sta približna, popravi ju na pravi položaj.

## Odzivnost

≥ 1561 px poln meni · 1101–1560 px meni v traku z ikonami (vse ostane na enem zaslonu) · ≤ 1359 px dva stolpca · ≤ 1100 px meni kot predal · ≤ 760 px en stolpec.

## Gmail v classic.html (ploščica Pošta)

Pošta se bere samo v brskalniku, kjer se prijaviš. Na strani ni nobenega gesla ali ključa, Client ID je javen podatek. Obiskovalec brez tvoje prijave vidi samo gumb.

Enkratna nastavitev (približno 5 minut):

1. https://console.cloud.google.com → nov projekt, npr. `dashboard`.
2. **APIs & Services → Library** → poišči **Gmail API** → Enable.
3. **OAuth consent screen** (Google Auth Platform) → tip **External** → ime aplikacije, tvoj e-naslov → v **Audience / Test users** dodaj Gmail račun, ki ga želiš brati. Aplikacija lahko ostane v načinu *Testing*.
4. **Credentials → Create credentials → OAuth client ID** → tip **Web application** → pri **Authorized JavaScript origins** dodaj `https://ibanezar.github.io` (in kasneje svojo domeno, če jo povežeš).
5. Kopiraj **Client ID** (konča se z `.apps.googleusercontent.com`) v `CONFIG.googleClientId` v `classic.html`.

Na strani klikneš **Poveži Gmail**. Dostop (samo branje) velja eno uro, potem klikneš znova. Za službeni Google Workspace račun mora tovrstne aplikacije dovoliti skrbnik domene.
