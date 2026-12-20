/* ==========================================================================
   Filip Dashboard · nastavitve in podatki
   --------------------------------------------------------------------------
   CONFIG  – nastavitve (lokacija, viri, kamera)
   DATA    – DEMO vrednosti za ploščice, ki še nimajo živega vira
             (marketing, e-commerce, zdravje, finance …).

   Živo je: ura, sončni vzhod/zahod, koledar, vreme (postaja IREICA1 +
   Open-Meteo), modeli snežne odeje, naloge (shranjene v brskalniku).

   POZOR: stran je javna (GitHub Pages). Pravih finančnih ali oglaševalskih
   številk ne vpisuj sem – za to naredi zaščiten vir (npr. Cloudflare Worker
   za Access) in ga preberi v dashboard.js.
   ========================================================================== */

window.CONFIG = {
  owner: { first: 'Filip', full: 'Filip Eremita', role: 'Osebni center', avatar: '' }, // avatar: URL fotografije
  quote: '„Podatki, fokus, disciplina, rezultati.“',

  // Domača lokacija in vremenska postaja
  place: 'Rečica ob Savinji', station: 'IREICA1', lat: 46.3258, lon: 14.9211,
  stationUrl: 'https://api.meteorec.si/',
  stationWindKmh: true,                 // postaja javlja veter v km/h (WU "metric"); na strani se prikaže v m/s
  detailUrl: 'https://meteorec.si/',

  // Modeli za snežno odejo (Open-Meteo ID-ji)
  models: [
    { id: 'ecmwf_ifs025', name: 'ECMWF' },
    { id: 'gfs_seamless', name: 'GFS' },
    { id: 'icon_seamless', name: 'ICON' }
  ],

  // Kamera. imageUrl = naslov zadnje slike (JPG, ki se osvežuje). Brez njega se pokaže ilustracija.
  // lat/lon sta PRIBLIŽNA – popravi na pravi položaj smučišča.
  camera: { name: 'Črnivec', lat: 46.30, lon: 14.76, imageUrl: '', pageUrl: '', refreshSec: 60 },

  showDemoBadges: true
};

window.DATA = {
  kpis: {
    projects: { v: 12, d: 2 },
    tasks: { v: 28, pct: 73 },
    goal: { label: 'Skupni cilj (Q4)', pct: 82 },
    focus: { label: 'Visoko', level: 3 }
  },

  // Zadnjih 7 dni, zadnji element = danes
  marketing: {
    meta:   { total: 4892, roas: 42, v: [540, 610, 700, 690, 780, 860, 712] },
    google: { total: 1276, roas: 71, v: [150, 170, 210, 190, 160, 196, 200] }
  },

  ecommerce: {
    revenue: 12846, revDelta: 22, v: [1620, 1790, 1710, 1940, 2050, 1880, 1856],
    orders: { v: 412, d: 19 }, cr: { v: 3.67, d: 0.8 }, aov: { v: 31.18, d: 2.4 }
  },

  automations: {
    count: 18,
    list: ['Dnevno vreme (Meteorec)', 'Generiranje vsebin (AI)', 'Poročilo Meta / Google', 'Keyword monitoring (SEO)', 'E-commerce alerti (zaloga, cena)']
  },

  goals: [
    { n: 'Rast Meteorec.si (SEO / obisk)', p: 86 },
    { n: 'Fitnes – tek (5 km < 30 min)', p: 68 },
    { n: 'Portfolio (foto / vsebina)', p: 75 },
    { n: 'Finančni cilj (Q1 2027)', p: 82 }
  ],

  health: {
    week:  { km: 24.8, kmD: 32, kcal: 3420, steps: 56320, goal: 70000, bars: [6200, 7400, 9800, 6900, 7300, 9100, 9620] },
    month: { km: 96.4, kmD: 12, kcal: 14180, steps: 221840, goal: 280000, bars: [52300, 58900, 54320, 56320] }
  },

  finance: {
    total: 24830, d: 6.9,
    v: [23220, 23310, 23280, 23420, 23510, 23460, 23640, 23700, 23690, 23820, 23910, 23880, 24010, 24090, 24040, 24160, 24230, 24200, 24310, 24420, 24380, 24470, 24560, 24520, 24610, 24690, 24650, 24740, 24790, 24830],
    rows: [
      { n: 'Investicije', icon: 'invest', v: 17420, d: 7.1 },
      { n: 'Kripto', icon: 'coin', v: 5210, d: 5.8 },
      { n: 'Rezerva', icon: 'shield', v: 2200, d: null }
    ]
  },

  content: {
    week:  [{ n: 'Objave (blog / Meteorec)', a: 2, b: 3 }, { n: 'Foto (obdelava / objava)', a: 18, b: 25 }, { n: 'Video (reel / YouTube)', a: 1, b: 2 }],
    month: [{ n: 'Objave (blog / Meteorec)', a: 9, b: 12 }, { n: 'Foto (obdelava / objava)', a: 71, b: 100 }, { n: 'Video (reel / YouTube)', a: 5, b: 8 }]
  },

  // Začetne naloge; stanje (kljukice, dodane/izbrisane) se shranjuje v brskalniku
  tasks: [
    { text: 'Pregled Meta rezultatov', done: true },
    { text: 'Finalize objavo (jutrišnje poslabšanje)', done: true },
    { text: 'Urediti fotografije – makro set', done: false },
    { text: 'Načrt vsebin (teden 52)', done: false },
    { text: 'Družina – plan za vikend', done: false }
  ],

  projects: [
    { n: 'Meteorec.si (SEO + vsebina)', s: 'Aktiven', p: 86 },
    { n: 'E-commerce (Hanksly/MyHank)', s: 'Aktiven', p: 78 },
    { n: 'Fotografija (portfolio + prodaja)', s: 'V teku', p: 64 },
    { n: 'AI avtomatizacije (razširitev)', s: 'Aktiven', p: 90 },
    { n: 'Osebni sistem (dashboard v2)', s: 'Razvoj', p: 42 }
  ],

  // Dogodki za pikice v koledarju (YYYY-MM-DD)
  events: ['2026-12-04', '2026-12-09', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-18', '2026-12-20', '2026-12-22', '2026-12-24', '2026-12-28', '2027-01-02'],

  notifications: [
    { t: 'Meta: ROAS je v zadnjih 7 dneh narasel za 42 %', when: 'pred 2 h' },
    { t: 'Meteorec: jutri poslabšanje, objava je pripravljena', when: 'pred 5 h' },
    { t: 'E-commerce: zaloga pod pragom pri 2 izdelkih', when: 'včeraj' }
  ]
};
