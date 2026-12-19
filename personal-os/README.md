# Personal OS – high-fidelity prototip

Osebni Command Center (vmesnik v angleščini). **Samo prototip**: vsi podatki so simulirani in označeni z »DEMO DATA« / »SIMULATED«. Ni pravih API-jev, avtentikacije, baze ali dejanskih AI akcij. Asistent odgovarja iz skriptiranih odgovorov.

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
