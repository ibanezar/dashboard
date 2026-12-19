'use client';
import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { useLiveWeather, wmo } from '@/lib/openmeteo';
import { useStation } from '@/lib/station';
import { useArso } from '@/lib/meteorec';

/** Poveže prave vremenske podatke z drugimi moduli: obvestila, predlog vsebine, avtomatizacija, activity feed.
 *  Vsak signal ima stabilen id (dan + vrsta), zato se ne podvaja. */
export function useWeatherSignals() {
  const { ready, notify, log, set, today } = useStore();
  const lw = useLiveWeather('Rečica ob Savinji', ready);
  const stn = useStation(ready);
  const gust = stn.status === 'live' ? stn.data.now.gust : null;
  const gustSrc = gust !== null ? 'Station IREICA1' : 'Live model analysis for Rečica ob Savinji (Open-Meteo)';
  const ar = useArso(ready);
  const arData = ar.status === 'live' ? ar.data : null;
  useEffect(() => {
    if (!ready || !arData) return;
    for (const a of arData) {
      if (a.level !== 'orange' && a.level !== 'red') continue;
      notify({ id: `sig-arso-${a.type}-${a.start}`, title: `ARSO ${a.level} warning: ${a.label}`, body: `${a.desc} (Vir: ARSO)`, tone: a.level === 'red' ? 'critical' : 'warning', module: 'Weather', href: '/weather/?tab=alerts' });
    }
  }, [ready, arData, notify]);
  const d0 = lw.status === 'live' ? lw.data : null;
  useEffect(() => {
    if (!ready || !d0) return;
    const d = d0; const day = today.toISOString().slice(0, 10);
    const found: string[] = [];
    const g = gust ?? d.current.gust;
    if (g >= 60) { notify({ id: `sig-gust-${day}`, title: `Strong gusts: ${g} km/h`, body: gustSrc + '.', tone: 'warning', module: 'Weather', href: '/weather/?tab=live' }); found.push('gusts'); }
    const snow = d.daily.slice(0, 4).findIndex((x) => [71, 73, 75, 77, 85, 86].includes(x.code));
    if (snow >= 0) {
      const sd = d.daily[snow];
      notify({ id: `sig-snow-${day}`, title: `Snow in the forecast (${snow === 0 ? 'today' : sd.day})`, body: `${sd.precip} mm precipitation expected, ${wmo(sd.code).toLowerCase()}.`, tone: 'accent', module: 'Weather', href: '/meteorec/?tab=studio' });
      set('contentIdeas', (l) => (l.some((x) => x.id === `ci-live-snow-${day}`) ? l : [{ id: `ci-live-snow-${day}`, title: `Update: "Snežna odeja" ahead of snow on ${sd.day}`, type: 'Update', reason: [`Live forecast: ${wmo(sd.code)} on ${sd.day} (${sd.precip} mm)`, 'Seasonal interest peaks with first snow', 'Created from live weather signal'], score: 93, est: 'timely traffic' }, ...l]));
      found.push('snow');
    }
    const lo = d.models.GFS.precip.map((g, i) => Math.abs(g - d.models.ECMWF.precip[i])).findIndex((x, i) => i < 5 && x >= 6);
    if (lo >= 0) { notify({ id: `sig-spread-${day}`, title: `Models disagree on precipitation at D+${lo}`, body: 'ECMWF and GFS differ by 6 mm or more.', tone: 'warning', module: 'Weather', href: '/weather/?tab=models' }); found.push('model spread'); }
    if (found.length) {
      const key = `sig-log-${day}`;
      try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch { /* ignoriraj */ }
      log('Weather Alert (live check)', `found: ${found.join(', ')}`, 'warning');
      set('automations', (l) => l.map((a) => (a.id === 'au2' ? { ...a, lastRun: 'Just now', result: `Live check: ${found.join(', ')}`, history: [{ when: 'Just now', ok: true, note: `Open-Meteo: ${found.join(', ')}` }, ...a.history] } : a)));
    }
  }, [ready, d0, gust, gustSrc, notify, log, set, today]);
  return lw;
}
