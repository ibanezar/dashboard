# Namestitev na os.meteorec.si (Cloudflare Pages + Access)

Cilj: strežnik pošlje datoteke samo po prijavi z Googlom (Cloudflare Access), koda je v zasebnem repozitoriju.

## 1. Zasebni repozitorij
Ustvari **private** repozitorij (npr. `personal-os`) in vanj prenesi vsebino mape `personal-os/` (package.json mora biti v korenu). Prenos naredi Claude, ko repozitorij obstaja.

## 2. Cloudflare Pages
*Workers & Pages → Create → Pages → Connect to Git* → izberi repozitorij.
- Build command: `npm ci && npm run build:cf`
- Build output directory: `out`
- Environment variable: `NODE_VERSION` = `22`
- **Ne** nastavljaj `NEXT_PUBLIC_BASE_PATH` (aplikacija je v korenu domene).

`npm run build:cf` zgradi stran in napiše `out/_headers` (stroga CSP z zgoščenkami vgrajenih skript, HSTS, X-Frame-Options DENY, Referrer-Policy no-referrer, noindex).

## 3. Domena
Projekt → *Custom domains → Set up a domain* → `os.meteorec.si`. Ker je `meteorec.si` na Cloudflare, se DNS vnos ustvari sam.

## 4. Cloudflare Access (to je prava zaščita)
*Zero Trust → Access → Applications → Add an application → Self-hosted*
- Application domain: `os.meteorec.si`
- Policy: **Allow**, Include → *Emails* → tvoj Google e-naslov (samo ta)
- Login method: Google ali One-time PIN. Račun mora imeti 2-stopenjsko preverjanje ali passkey.
- Session duration: po želji (npr. 24 h).

**Zakleni tudi `*.pages.dev`:** projekt → *Settings → General → Access policy → Enable*. Brez tega ostane `ime-projekta.pages.dev` javen in obide Access.

## 5. Google OAuth
*Google Cloud → Credentials → Client ID → Authorised JavaScript origins*: dodaj `https://os.meteorec.si`. Ko vse deluje, odstrani `https://ibanezar.github.io`.

## 6. Supabase
*Authentication → Sign In / Providers → Allow new users to sign up = off.*

## 7. Preverjanje
- V zasebnem oknu odpri `https://os.meteorec.si`: pokazati se mora prijava Cloudflare Access, ne aplikacija.
- `curl -I https://os.meteorec.si/` mora vrniti `302` na `*.cloudflareaccess.com`.
- Po prijavi odpri Data Center → Connect Google.

## 8. Pospravljanje
Ko deluje, izbriši mapo `os/` iz javnega repozitorija `dashboard` (da stara javna kopija izgine) in odstrani ukaz za objavo v GitHub Pages.

## Pravice in žetoni
- Calendar `calendar.readonly`, Search Console `webmasters.readonly`, Gmail **`gmail.metadata`** (samo glave: pošiljatelj, zadeva, datum; brez vsebine in prilog).
- Google žeton je v `sessionStorage` in izgine ob zaprtju zavihka.
