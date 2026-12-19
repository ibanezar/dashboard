'use client';
import { useMemo, useState } from 'react';
import { AlertTriangle, Droplets, Gauge, Snowflake, Sparkles, Thermometer, Wind, Sun } from 'lucide-react';
import { useTab } from '@/hooks/useTab';
import { useDays, useStore } from '@/lib/store';
import { useStation, type StationData } from '@/lib/station';
import { useLiveWeather, wmo, type LiveWeather, type LiveModel } from '@/lib/openmeteo';
import { AreaC, BarC, ComboC, EnsembleChart, LineC } from '@/components/charts';
import { Badge, Btn, DataTable, DemoBadge, Kpi, PageHeader, Panel, Progress, Segment, Select, Skeleton, StatusBadge, Tabs, Toggle } from '@/components/ui';
import { ALERTS, LOCATIONS, MODELS, MODEL_COLORS, RECORDS, SNOW_STATIONS, climateMonthly, ensemble, forecast10, hourly24, modelRuns, snowDepth, stationNow, verification, type Loc } from '@/data/demo/weather';
import { cn } from '@/lib/utils';

const MODEL_LIST_LIVE: LiveModel[] = ['ECMWF', 'GFS', 'ICON'];
function liveRuns(l: LiveWeather, v: 'temp' | 'precip') {
  return Array.from({ length: 10 }, (_, i) => {
    const vals = MODEL_LIST_LIVE.map((m) => l.models[m][v][i]);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const row: Record<string, number | string> = { d: `D+${i}`, lo: +lo.toFixed(1), spread: +(hi - lo).toFixed(1) };
    MODEL_LIST_LIVE.forEach((m, k) => (row[m] = vals[k]));
    row.agree = Math.max(20, Math.round(100 - (hi - lo) * (v === 'temp' ? 11 : 9)));
    return row;
  });
}
const TABS = ['live', 'forecast', 'models', 'ensemble', 'radar', 'snow', 'climate', 'alerts', 'archive'] as const;

export function WeatherModule() {
  const [tab, setTab] = useTab(TABS, 'live');
  const [loc, setLoc] = useState<Loc>('Rečica ob Savinji');
  const lw = useLiveWeather(loc);
  const live = lw.status === 'live' ? lw.data : null;
  const stn = useStation(loc === 'Rečica ob Savinji');
  const station = stn.status === 'live' ? stn.data : null;
  const simulatedTabs = ['radar', 'snow', 'climate', 'alerts', 'archive'];
  return (
    <div>
      <PageHeader title="Weather Intelligence" sub="Station, forecast models, ensembles and verification for the Savinja valley and Golte."
        actions={<>{simulatedTabs.includes(tab) ? <DemoBadge label="SIMULATED WEATHER DATA" /> : tab === 'live' && station ? <Badge tone={station.now.ageMin > 30 ? 'warning' : 'success'} dot>LIVE · station IREICA1 · {new Date(station.now.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}{station.now.ageMin > 30 ? ` (${station.now.ageMin} min old)` : ''}</Badge> : lw.status === 'live' ? <Badge tone="success" dot>LIVE · Open-Meteo · {new Date(lw.data.fetchedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</Badge> : lw.status === 'loading' ? <Badge tone="accent">Loading Open-Meteo…</Badge> : <><DemoBadge label="SIMULATED – Open-Meteo unavailable" /><Btn size="sm" variant="outline" onClick={lw.retry} title={lw.error}>Retry</Btn></>}<Select value={loc} onChange={(v) => setLoc(v as Loc)} options={LOCATIONS} label="Location" /></>} />
      <Tabs value={tab} onChange={setTab} className="mb-4" tabs={[{ id: 'live', label: 'Live Station' }, { id: 'forecast', label: 'Local Forecast' }, { id: 'models', label: 'Model Center' }, { id: 'ensemble', label: 'Ensemble' }, { id: 'radar', label: 'Radar & Satellite' }, { id: 'snow', label: 'Snow Intelligence' }, { id: 'climate', label: 'Climate Data' }, { id: 'alerts', label: 'Weather Alerts', count: 2 }, { id: 'archive', label: 'Archive' }]} />
      {tab === 'live' && <Live loc={loc} live={live} station={station} stnErr={stn.status === 'error' ? stn.error : null} />}
      {tab === 'forecast' && <Forecast loc={loc} live={live} />}
      {tab === 'models' && <Models loc={loc} live={live} />}
      {tab === 'ensemble' && <Ensemble loc={loc} live={live} />}
      {lw.status === 'error' && ['live', 'forecast', 'models', 'ensemble'].includes(tab) && <p className="mt-3 text-xs text-warning">Could not reach Open-Meteo ({lw.error}). Showing simulated values instead.</p>}
      {tab === 'radar' && <Radar />}
      {tab === 'snow' && <Snow />}
      {tab === 'climate' && <Climate />}
      {tab === 'alerts' && <Alerts />}
      {tab === 'archive' && <Archive />}
    </div>
  );
}

function Live({ loc, live, station, stnErr }: { loc: Loc; live: LiveWeather | null; station: StationData | null; stnErr: string | null }) {
  const sim = stationNow(loc);
  const base = live ? { ...sim, temp: live.current.temp, feels: live.current.feels, hum: live.current.hum, pressure: live.current.pressure, wind: live.current.wind, windDir: live.current.windDir, gust: Math.max(live.current.gust, ...live.hourly.map((x) => x.gust)), rain24: +live.hourly.reduce((a, x) => a + x.rain, 0).toFixed(1), dew: null as number | null } : { ...sim, dew: sim.dew as number | null };
  const S = station?.now;
  const n = S ? { ...base, temp: S.temp, hum: S.hum, pressure: S.pressure, wind: S.wind, windDir: S.dir, gust: Math.max(S.gust, ...(station!.hourly.map((x) => x.gust))), rain24: S.rainToday, dew: S.dew } : base;
  const simH = useMemo(() => hourly24(loc), [loc]); const h = station && station.hourly.length ? station.hourly : live ? live.hourly : simH; const [m, setM] = useState<'temp' | 'wind' | 'rain'>('temp');
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">
        <Kpi label="Temperature" value={`${n.temp.toFixed(1)}°C`} sub={S && !live ? 'outdoor sensor' : `Feels ${n.feels.toFixed(1)}° (model)`} />
        <Kpi label="Humidity" value={`${n.hum}%`} sub={n.dew === null ? 'relative' : `Dew ${n.dew.toFixed(1)}°`} />
        <Kpi label="Pressure" value={`${n.pressure}`} sub="hPa · steady" />
        <Kpi label="Wind" value={`${n.wind}`} sub={`km/h ${n.windDir}`} />
        <Kpi label="Gust (24h max)" value={`${n.gust}`} sub="km/h" tone="warning" />
        <Kpi label={S ? 'Rain today' : 'Rain 24h'} value={`${n.rain24}`} sub="mm" />
      </div>
      <Panel title={`${loc} · last 24 h`} sub={station ? `Station IREICA1 (outdoor sensors)${station.hourly.length ? '' : ' · hourly history unavailable, chart shows model'}` : live ? (stnErr ? `Model analysis. Station IREICA1 unavailable: ${stnErr}` : 'Model analysis at this location (station only for Rečica ob Savinji).') : loc === 'Rečica ob Savinji' ? 'Station IREICA1 (simulated)' : 'Interpolated (simulated)'} demo={!live && !station} actions={<Segment value={m} onChange={setM} options={[{ id: 'temp', label: 'Temp' }, { id: 'wind', label: 'Wind' }, { id: 'rain', label: 'Rain' }]} />}>
        {m === 'temp' && <AreaC data={h} x="h" series={[{ key: 'temp', name: 'Temperature °C' }]} height={240} unit="°C" xInterval={3} />}
        {m === 'wind' && <LineC data={h} x="h" series={[{ key: 'wind', name: 'Wind km/h', color: '#28B985' }, { key: 'gust', name: 'Gust km/h', color: '#E5A33B' }]} height={240} legend xInterval={3} />}
        {m === 'rain' && <BarC data={h} x="h" series={[{ key: 'rain', name: 'Rain mm', color: '#35A7E8' }]} height={240} />}
      </Panel>
      <Panel title="All locations (simulated)" demo><DataTable searchable={false} rows={LOCATIONS.map((l) => ({ id: l, loc: l, ...stationNow(l) }))} cols={[{ key: 'loc', label: 'Location' }, { key: 'alt', label: 'Altitude m', align: 'right' }, { key: 'temp', label: 'Temp °C', align: 'right', render: (r) => r.temp.toFixed(1) }, { key: 'hum', label: 'Hum %', align: 'right' }, { key: 'wind', label: 'Wind km/h', align: 'right' }, { key: 'rain24', label: 'Rain 24h', align: 'right' }]} /></Panel>
    </div>
  );
}

function Forecast({ loc, live }: { loc: Loc; live: LiveWeather | null }) {
  const f = live ? live.daily.map((d) => ({ ...d, cond: wmo(d.code) })) : forecast10(loc); const h = live ? live.hourly : hourly24(loc);
  const icon = (c: string) => (/snow/i.test(c) ? <Snowflake size={16} className="text-accent" /> : /rain/i.test(c) ? <Droplets size={16} className="text-accent" /> : /clear/i.test(c) ? <Sun size={16} className="text-warning" /> : <Gauge size={16} className="text-mute" />);
  return (
    <div className="space-y-3">
      <Panel title="10-day forecast" demo={!live} bodyClass="!p-0 overflow-x-auto">
        <div className="grid min-w-[760px]" style={{ gridTemplateColumns: `repeat(${f.length}, minmax(0, 1fr))` }}>{f.map((d, i) => <div key={i} className="p-3 border-r border-line/60 last:border-0 text-center space-y-1.5"><div className="text-xs text-dim">{d.day}</div><div className="flex justify-center">{icon(d.cond)}</div><div className="text-sm font-semibold num">{d.hi}°</div><div className="text-xs text-dim num">{d.lo}°</div><div className="text-2xs text-accent num">{d.precip} mm</div><Progress value={d.prob} /></div>)}</div>
      </Panel>
      <div className="grid lg:grid-cols-2 gap-3">
        <Panel title={live ? 'Last 24 h temperature' : 'Hourly temperature'} demo={!live}><AreaC data={h} x="h" series={[{ key: 'temp', name: '°C' }]} height={200} xInterval={3} /></Panel>
        <Panel title="Daily precipitation" demo={!live}><BarC data={f.map((d) => ({ d: d.day + ' ' + (f.indexOf(d) + 1), precip: d.precip }))} x="d" series={[{ key: 'precip', name: 'mm' }]} height={200} /></Panel>
      </div>
    </div>
  );
}

function Models({ loc, live }: { loc: Loc; live: LiveWeather | null }) {
  const [v, setV] = useState<'temp' | 'precip'>('precip');
  const names: readonly string[] = live ? MODEL_LIST_LIVE : MODELS;
  const [on, setOn] = useState<Record<string, boolean>>({ ECMWF: true, GFS: true, ICON: true, MTR: true });
  const data = useMemo(() => (live ? liveRuns(live, v) : modelRuns(loc, v)), [loc, v, live]);
  const ver = useMemo(() => verification(loc), [loc]);
  const agree = Math.round(data.reduce((a, r) => a + (r.agree as number), 0) / data.length);
  const worst = data.reduce((a, r) => ((r.spread as number) > (a.spread as number) ? r : a), data[0]);
  const series = names.filter((m) => on[m]).map((m) => ({ key: m, color: MODEL_COLORS[m] }));
  const totals = live ? MODEL_LIST_LIVE.map((m) => ({ m, p: live.models[m].precip.reduce((a, b) => a + b, 0), t: live.models[m].temp.reduce((a, b) => a + b, 0) / 10 })) : [];
  const key = v === 'precip' ? 'p' : 't';
  const hi = [...totals].sort((a, b) => b[key] - a[key])[0], lo = [...totals].sort((a, b) => a[key] - b[key])[0];
  const best = [...ver.rows].sort((a, b) => a.mae - b.mae)[0];
  return (
    <div className="space-y-3">
      <div className="grid md:grid-cols-4 gap-3">
        <Kpi label="Model agreement (10 d)" value={`${agree}%`} tone={agree > 75 ? 'success' : agree > 55 ? 'warning' : 'critical'} sub={agree > 75 ? 'High confidence' : agree > 55 ? 'Medium – uncertainty' : 'Low confidence'} />
        <Kpi label="Largest spread" value={`${worst.spread}${v === 'temp' ? '°C' : ' mm'}`} sub={`at ${worst.d}`} />
        {live ? <Kpi label="Models compared" value="3" sub="ECMWF IFS · GFS · ICON (live)" /> : <Kpi label="Best 7d MAE" value={best.model} sub={`${best.mae} °C`} />}
        <Kpi label="Updated" value={live ? new Date(live.fetchedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '12 UTC'} sub={live ? 'cached 10 min · Open-Meteo' : 'simulated'} />
      </div>
      <Panel title="Model Comparison Engine" sub={live ? 'Daily mean temperature / total precipitation by model. MTR is not available from Open-Meteo.' : 'Forecast by model with min–max range'} demo={!live} actions={<Segment value={v} onChange={setV} options={[{ id: 'precip', label: 'Precipitation' }, { id: 'temp', label: 'Temperature' }]} />}>
        <div className="flex gap-3 flex-wrap mb-2">{names.map((m) => <label key={m} className="flex items-center gap-1.5 text-sm cursor-pointer"><Toggle on={on[m]} onChange={(b) => setOn((s) => ({ ...s, [m]: b }))} label={`Show ${m}`} /><span className="w-2 h-2 rounded-full" style={{ background: MODEL_COLORS[m] }} />{m}</label>)}</div>
        <LineC data={data} x="d" series={series} height={260} unit={v === 'temp' ? '°C' : ' mm'} legend />
        <div className="mt-3"><div className="label mb-1">Spread (max − min)</div><BarC data={data} x="d" series={[{ key: 'spread', name: 'Spread', color: '#E5A33B' }]} height={90} /></div>
      </Panel>
      <div className="grid lg:grid-cols-3 gap-3">
        <Panel title="Agreement by lead time" demo={!live}>
          <div className="space-y-1.5">{data.map((r) => <div key={r.d as string} className="flex items-center gap-2 text-xs"><span className="w-9 text-dim">{r.d}</span><div className="flex-1"><Progress value={r.agree as number} tone={(r.agree as number) > 75 ? 'success' : (r.agree as number) > 55 ? 'warning' : 'critical'} /></div><span className="w-8 text-right num">{r.agree}%</span></div>)}</div>
        </Panel>
        <Panel title={live ? 'Model summary' : 'AI interpretation'} className="lg:col-span-2" demo={!live} actions={<Badge tone="accent"><Sparkles size={10} />{live ? 'Computed from model output' : 'Weather Intelligence Agent'}</Badge>}>
          <div className="space-y-2 text-sm">
            {live && hi && lo ? <>
              <p>For <b>{loc}</b> over the next 10 days <b>{hi.m}</b> is the {v === 'precip' ? 'wettest' : 'warmest'} ({v === 'precip' ? `${hi.p.toFixed(1)} mm` : `${hi.t.toFixed(1)}°C mean`}) and <b>{lo.m}</b> the {v === 'precip' ? 'driest' : 'coolest'} ({v === 'precip' ? `${lo.p.toFixed(1)} mm` : `${lo.t.toFixed(1)}°C mean`}). Models disagree most at <b>{worst.d}</b> (spread {worst.spread}{v === 'temp' ? '°C' : ' mm'}, agreement {worst.agree}%).</p>
              <p className="text-mute">Rule-based summary, not an AI model. Treat {v === 'precip' ? 'precipitation amounts' : 'temperatures'} as uncertain where agreement falls below 60%.</p>
            </> : <>
              <p>For <b>{loc}</b>, ECMWF and ICON cluster together through {worst.d}, while GFS runs {v === 'precip' ? 'drier' : 'warmer'} and MTR is the outlier from D+4. Agreement falls below 60% at <b>{worst.d}</b>.</p>
              <p className="text-mute">Likely cause: different timing of the Atlantic front. Treat the {v === 'precip' ? 'precipitation amount' : 'temperature'} as uncertain beyond D+3 and wait for the 12 UTC run before publishing.</p>
            </>}
            <div className="flex gap-2 pt-1"><Badge tone={agree > 75 ? 'success' : 'warning'} dot>Uncertainty: {agree > 75 ? 'Low' : agree > 55 ? 'Medium' : 'High'}</Badge>{!live && <Badge>Simulated reasoning</Badge>}</div>
          </div>
        </Panel>
      </div>
      <Panel title="Forecast Verification" sub="Needs an archive of past forecasts and station observations – not connected yet" demo>
        <div className="grid lg:grid-cols-2 gap-4">
          <DataTable searchable={false} rows={ver.rows.map((r) => ({ ...r, id: r.model }))} cols={[{ key: 'model', label: 'Model', render: (r) => <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: MODEL_COLORS[r.model] }} />{r.model}</span> }, { key: 'mae', label: 'MAE °C', align: 'right' }, { key: 'bias', label: 'Bias °C', align: 'right' }, { key: 'precipHit', label: 'Precip hit %', align: 'right' }, { key: 'n', label: 'N', align: 'right' }]} initialSort={{ key: 'mae', dir: 1 }} />
          <div><div className="label mb-1">Absolute error over time (°C)</div><LineC data={ver.over} x="d" series={MODELS.map((m) => ({ key: m, color: MODEL_COLORS[m] }))} height={170} legend /></div>
        </div>
      </Panel>
    </div>
  );
}

function Ensemble({ loc, live }: { loc: Loc; live: LiveWeather | null }) {
  const sim = useMemo(() => ensemble(loc), [loc]);
  const useLive = !!live && live.ensemble.length > 8;
  const d = useLive ? live!.ensemble : sim;
  const members = useLive ? Object.keys(d[0]).filter((k) => /^m\d+$/.test(k)).length : 12;
  const at = (i: number) => d[Math.min(i, d.length - 1)];
  const sp = (i: number) => (((at(i).p90 as number) - (at(i).p10 as number))).toFixed(1);
  return (
    <div className="space-y-3">
      <Panel title={`Ensemble temperature plume (${members} members)`} sub={useLive ? 'ECMWF IFS ensemble · daily mean 2 m temperature · thin = members, bold = mean, dashed = P10/P90' : 'Thin lines = members · bold = mean · dashed = P10/P90'} demo={!useLive}><EnsembleChart data={d} members={members} height={280} /></Panel>
      <div className="grid md:grid-cols-3 gap-3">
        <Kpi label="Mean D+7" value={`${at(7).mean}°C`} sub={`P10 ${at(7).p10}° · P90 ${at(7).p90}°`} />
        <Kpi label="Spread D+7" value={`${sp(7)}°C`} sub="P90 − P10" tone="warning" />
        <Kpi label={`Spread D+${Math.min(14, d.length - 1)}`} value={`${sp(14)}°C`} sub="Confidence decays with lead time" tone="critical" />
      </div>
    </div>
  );
}

function Radar() {
  const [t, setT] = useState(0); const [layer, setLayer] = useState<'radar' | 'sat'>('radar');
  return (
    <Panel title="Radar & Satellite" sub="Placeholder imagery – no live feed is connected" demo actions={<Segment value={layer} onChange={setLayer} options={[{ id: 'radar', label: 'Radar' }, { id: 'sat', label: 'Satellite' }]} />}>
      <div className="relative aspect-[16/8] min-h-[220px] rounded-md overflow-hidden border border-line bg-bg">
        <svg viewBox="0 0 800 400" className="w-full h-full" role="img" aria-label="Placeholder radar map">
          <defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#263140" strokeWidth="1" /></pattern><radialGradient id="r1"><stop offset="0" stopColor="#E05252" stopOpacity=".7" /><stop offset=".5" stopColor="#E5A33B" stopOpacity=".45" /><stop offset="1" stopColor="#35A7E8" stopOpacity="0" /></radialGradient><radialGradient id="r2"><stop offset="0" stopColor="#28B985" stopOpacity=".6" /><stop offset="1" stopColor="#35A7E8" stopOpacity="0" /></radialGradient></defs>
          <rect width="800" height="400" fill={layer === 'sat' ? '#10171f' : '#0B0F14'} /><rect width="800" height="400" fill="url(#g)" />
          <path d="M120 250 L190 190 L300 205 L360 160 L470 175 L560 140 L650 190 L610 280 L480 320 L330 310 L200 330 Z" fill="none" stroke="#3a4a5e" strokeWidth="1.5" />
          {layer === 'sat' && <><ellipse cx={260 + t * 5} cy="130" rx="200" ry="60" fill="#E8EDF3" opacity=".12" /><ellipse cx={520 + t * 4} cy="90" rx="160" ry="50" fill="#E8EDF3" opacity=".1" /></>}
          {layer === 'radar' && <><ellipse cx={230 + t * 6} cy="170" rx="90" ry="50" fill="url(#r1)" /><ellipse cx={420 + t * 5} cy="230" rx="110" ry="40" fill="url(#r2)" /><ellipse cx={620 + t * 4} cy="150" rx="70" ry="35" fill="url(#r2)" /></>}
          {[['Rečica', 420, 235], ['Golte', 395, 205], ['Ljubno', 378, 218], ['Mozirje', 440, 222]].map(([n, x, y]) => <g key={n as string}><circle cx={x as number} cy={y as number} r="3.5" fill="#35A7E8" /><text x={(x as number) + 7} y={(y as number) + 3} fontSize="11" fill="#98A5B5">{n}</text></g>)}
        </svg>
        <div className="absolute top-2 left-2"><Badge tone="warning">PLACEHOLDER · NOT LIVE</Badge></div>
      </div>
      <div className="flex items-center gap-3 mt-3"><span className="text-xs text-dim w-16">−60 min</span><input type="range" min={0} max={12} value={t} onChange={(e) => setT(+e.target.value)} className="flex-1 accent-[#35A7E8]" aria-label="Time step" /><span className="text-xs text-dim w-16 text-right">+60 min</span></div>
    </Panel>
  );
}

function Snow() {
  const d = useMemo(() => snowDepth(30), []);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">{SNOW_STATIONS.map((s) => <Kpi key={s.name} label={s.name} value={`${s.depth} cm`} sub={`+${s.fresh24} cm 24h · ${s.tempC}°C · ${s.quality}`} />)}</div>
      <Panel title="Snow depth – Golte (30 days)" demo><ComboC data={d} x="d" series={[{ key: 'fresh', name: 'New snow cm', axis: 'l' }, { key: 'depth', name: 'Depth cm', type: 'line', axis: 'r', color: '#E8EDF3' }]} height={260} /></Panel>
      <Panel title="AI snow outlook" demo><p className="text-sm">10–20 cm of new snow forecast above 900 m on Sunday. Snow line expected near 700 m, dropping to 500 m overnight. <span className="text-mute">Confidence: medium (model agreement 62%).</span></p></Panel>
    </div>
  );
}

function Climate() {
  return (
    <div className="grid lg:grid-cols-2 gap-3">
      <Panel title="Monthly mean temperature vs normal" demo><LineC data={climateMonthly} x="m" series={[{ key: 'temp', name: '2026 °C' }, { key: 'normal', name: 'Normal °C', color: '#98A5B5', dashed: true }]} height={240} legend /></Panel>
      <Panel title="Monthly precipitation" demo><BarC data={climateMonthly} x="m" series={[{ key: 'precip', name: 'mm' }]} height={240} /></Panel>
    </div>
  );
}

function Alerts() {
  const { s, addTask, toast } = useStore();
  const [ack, setAck] = useState<string[]>([]);
  return (
    <div className="space-y-3">
      {ALERTS.map((a) => (
        <div key={a.id} className={cn('panel p-3.5 flex gap-3 items-start', a.level === 'Yellow' && 'border-warning/40')}>
          <AlertTriangle size={18} className={a.level === 'Yellow' ? 'text-warning' : 'text-success'} />
          <div className="flex-1"><div className="flex gap-2 items-center flex-wrap"><b>{a.type}</b><Badge tone={a.level === 'Yellow' ? 'warning' : 'success'}>{a.level}</Badge><span className="text-xs text-dim">{a.area}</span></div><p className="text-sm text-mute mt-0.5">{a.text}</p><p className="text-xs text-dim mt-1">{a.from} → {a.to} · Source: ARSO (simulated)</p></div>
          {a.level !== 'Green' && <div className="flex gap-1.5 flex-wrap justify-end"><Btn size="sm" variant="outline" disabled={ack.includes(a.id)} onClick={() => setAck([...ack, a.id])}>{ack.includes(a.id) ? 'Acknowledged' : 'Acknowledge'}</Btn><Btn size="sm" variant="outline" disabled={s.tasks.some((t) => t.title === `Publish update: ${a.type} warning`)} onClick={() => { addTask({ title: `Publish update: ${a.type} warning`, projectId: 'p-meteorec', priority: 'P1', dueIn: 1, tags: ['weather', 'alert'] }, { silent: true }); toast('Task created in Meteorec.si'); }}>{s.tasks.some((t) => t.title === `Publish update: ${a.type} warning`) ? 'Task exists' : '→ Task'}</Btn></div>}
        </div>
      ))}
      <p className="text-xs text-dim">Alerts are demo content; Personal OS does not read real ARSO warnings in this prototype.</p>
    </div>
  );
}

function Archive() {
  const [loc, setLoc] = useState('All');
  const rows = RECORDS.filter((r) => loc === 'All' || r.loc === loc);
  return <Panel title="Records & archive" sub="Station and historical extremes" demo><DataTable rows={rows} cols={[{ key: 'metric', label: 'Metric' }, { key: 'value', label: 'Value', align: 'right' }, { key: 'date', label: 'Date' }, { key: 'loc', label: 'Location' }, { key: 'series', label: 'Series' }]} toolbar={<Select value={loc} onChange={setLoc} options={['All', ...LOCATIONS]} label="Location" />} /></Panel>;
}
