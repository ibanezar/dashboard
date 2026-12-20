# Personal OS – high-fidelity prototip

Osebni Command Center (vmesnik v angleščini). **Prototip z dvema pravima povezavama**: vreme (Open-Meteo, brez ključa) in shranjevanje (Supabase, neobvezno). Vse ostalo je simulirano in označeno z »DEMO DATA« / »SIMULATED«. Ni drugih API-jev ali dejanskih AI akcij; asistent odgovarja iz skriptiranih odgovorov.

## Zagon

```bash
cd personal-os
npm install
npm run dev          # http://localhost:3000
npm run build        # statični export v out/
```

Za GitHub Pages podmapo: `NEXT_PUBLIC_BASE_PATH=/dashboard/personal-os npm run build`.

## Kaj je notri

10 sekcij (Overview, AI Intelligence, Weather Intelligence, Business & Marketing, Meteorec Control Center, Projects & Tasks, Finance, Personal Life, Hobbies & Collections, Data Center), globalni command palette (`Ctrl/Cmd + K`), AI panel (`Ctrl/Cmd + .`), obvestila, globalni filter obdobja (7d / 30d / 90d), prilagodljiv Overview (skrij, razvrsti, osveži), CRUD nad demo nalogami in projekti, kanban z drag & drop, simulirane avtomatizacije in workflow builder. Nastavitve in demo spremembe se shranjujejo lokalno v brskalniku (`localStorage`, ključ `personal-os:v1`); »Reset demo data« v command palette ponastavi vse.

## Arhitektura (priprava na prave integracije)

| Mapa | Vsebina |
| --- | --- |
| `app/<sekcija>/page.tsx` | tanke strani, ena na sekcijo |
| `components/features/` | zaslon posamezne sekcije |
| `components/layout/` | shell, navigacija, command palette, obvestila |
| `components/ui/`, `components/charts/` | ponovno uporabne komponente (tabele, KPI, drawer, grafi) |
| `components/ai/` | AI Assistant panel |
| `data/demo/` | **ločene demo datoteke**; kasneje zamenjaj z API/Supabase klici z istimi tipi |
| `lib/nav.ts` | centralna definicija navigacije |
| `lib/store.tsx` | stanje + lokalna persistenca |
| `types/` | skupni TypeScript tipi |

Opombe: aktivni zavihek je v URL (`?tab=…`), zato so povezave globoke. Namesto shadcn/ui so lastne ui komponente v `components/ui` (enak princip, brez generatorja). Alias `@` je nastavljen v `next.config.mjs`.

## Povezave (faza 2)

- **Open-Meteo**: Weather (Live, Forecast, Models, Ensemble) in Overview berejo prave modelske podatke (ECMWF IFS, GFS, ICON; ensemble ECMWF). Ob napaki (npr. dnevna omejitev) se prikažejo simulirani podatki z oznako. Postaja IREICA1, ARSO, radar, MTR, sneg in verifikacija ostanejo simulirani. Rezultati se predpomnijo 10 min.
- **Supabase**: Data Center → Supabase → Configure. Zaženi `supabase/schema.sql`, vnesi URL in *anon* ključ ter se prijavi. Sinhronizirajo se naloge, projekti, ideje, avtomatizacije, odobritve, vsebinski koledar, TCG, seznami, navade, widgeti, aktivnost in obvestila. Varnost: RLS (vsak uporabnik samo svoje vrstice). Ključa `service_role` nikoli ne vnašaj. Geslo se ne shrani.
- **Med moduli**: vremenski signali ustvarijo obvestila, predlog vsebine in zapis v Weather Alert avtomatizaciji; predlog vsebine → koledar + naloga; opozorilo/obvestilo → naloga; odobritev → avtomatizacija + aktivnost; dokončana naloga → aktivnost; napredek projekta se računa iz nalog.


## Faza 3: dodatne povezave

- **ARSO opozorila, radar in nowcast** prek `api.meteorec.si` (`lib/meteorec.ts`); povsod z navedbo vira (Vir: ARSO).
- **Cene kart** iz pokemontcg.io in YGOPRODeck (`lib/tcg.ts`): iskanje pri dodajanju karte in gumb Refresh prices v Hobbies. Cene se osvežijo samo, če se ujemata ime in set.
- **Kripto** prek CoinGecko (`lib/crypto.ts`), ob napaki simulirani podatki.
- ECB tečajev ni: strežnik ne vrača CORS glav, zato jih brskalnik ne more prebrati.
- Notranje meritve hiše so namenoma izpuščene.

## Faza 4: iNaturalist in vožnja v službo

- **iNaturalist** (`lib/inat.ts`): zadnja opažanja uporabnika v Hobbies → Photography & Nature. Uporabniško ime se vnese v aplikaciji in shrani v brskalnik.
- **Vožnja** Rečica ob Savinji → Zgornji Brnik (`lib/commute.ts`, `CommuteCard.tsx`): najhitrejša pot (OSRM, brez prometa), vreme na treh točkah poti ob odhodu (privzeto 6:00–6:20, vsak dan), povratna pot in ocena tveganja poledice. Zavihek Commute v Personal Life in widget na Overview.

## Faza 5: Google (samo branje)

- Prijava prek Google Identity Services v brskalniku (`lib/google.ts`). Client ID je javen; client secret se ne uporablja. Žeton velja 1 uro in ostane v brskalniku; odjava ga prekliče.
- Pravice: `calendar.readonly`, `gmail.readonly`, `webmasters.readonly`. Nič se ne piše ali pošilja.
- **Koledar** (Personal Life → Today), **Gmail** neprebrano (isti zavihek), **Search Console** za meteorec.si (Meteorec → SEO Analytics in widget na Overview).
- Povezava: Data Center → Calendar / Email / Search Console → Connect Google. Izvor `https://ibanezar.github.io` mora biti med Authorised JavaScript origins.

## Faza 6: zaklep aplikacije

- Ob odprtju aplikacija zahteva prijavo z Google računom lastnika (`lib/gate.ts`, `components/layout/Gate.tsx`). Do prijave se ne naloži noben podatek ali API klic.
- V kodi je samo soljen SHA-256 e-naslova, ne e-naslov. Odobritev velja 14 dni v tem brskalniku; gumb s ključavnico v zgornji vrstici (ali ukaz »Lock Personal OS«) zaklene takoj in prekliče Google žeton.
- To je zaklep vmesnika, ne varovanje datotek: datoteke na GitHub Pages so javne. Podatki so zaščiteni z Google (Test users) in Supabase (RLS, izklopljena registracija). Pravo zaščito daje Cloudflare Access.
