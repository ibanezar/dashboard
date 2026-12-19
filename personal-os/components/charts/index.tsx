'use client';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useEffect, useState } from 'react';

export const PALETTE = ['#35A7E8', '#28B985', '#E5A33B', '#B58CF0', '#E05252', '#6FD3D0'];
const fmtTick = (v: number | string): string => { const n = typeof v === 'number' ? v : NaN; if (Number.isNaN(n)) return String(v); const a = Math.abs(n); return a >= 10000 ? `${(n / 1000).toFixed(0)}k` : a >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n); };
const AX = { stroke: '#6B7889', fontSize: 10.5, tickLine: false, axisLine: false, tickFormatter: fmtTick } as const;

/** Recharts potrebuje klientski render – prepreči SSR opozorila pri statičnem exportu. */
function useMounted() { const [m, setM] = useState(false); useEffect(() => setM(true), []); return m; }

const Tip = ({ active, payload, label, unit }: { active?: boolean; payload?: { name: string; value: number; color: string; dataKey: string }[]; label?: string; unit?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-elevated border border-line rounded-md px-2.5 py-1.5 text-xs shadow-lg">
      <div className="text-mute mb-1">{label}</div>
      {payload.filter((p) => !String(p.dataKey).startsWith('_')).map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2"><span className="w-2 h-2 rounded-sm" style={{ background: p.color }} /><span className="text-mute">{p.name}</span><span className="ml-auto pl-3 num text-fg">{typeof p.value === 'number' ? p.value.toLocaleString('en-GB') : p.value}{unit}</span></div>
      ))}
    </div>
  );
};

export interface SeriesDef { key: string; name?: string; color?: string; dashed?: boolean; type?: 'line' | 'area' | 'bar'; axis?: 'l' | 'r'; width?: number }
interface BaseProps { data: Record<string, number | string>[]; x: string; series: SeriesDef[]; height?: number; unit?: string; legend?: boolean; yDomain?: [number | 'auto', number | 'auto']; xInterval?: number; grid?: boolean; yWidth?: number }

export function AreaC({ data, x, series, height = 200, unit, legend, yDomain, xInterval, stacked, yWidth = 36 }: BaseProps & { stacked?: boolean }) {
  const m = useMounted();
  if (!m) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 6, right: 6, left: -8, bottom: 0 }}>
        <defs>{series.map((s, i) => { const c = s.color ?? PALETTE[i]; return <linearGradient key={s.key} id={`g-${s.key}-${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={c} stopOpacity={0.3} /><stop offset="100%" stopColor={c} stopOpacity={0} /></linearGradient>; })}</defs>
        <CartesianGrid stroke="#263140" strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey={x} {...AX} interval={xInterval ?? 'preserveStartEnd'} minTickGap={24} />
        <YAxis {...AX} width={yWidth} domain={yDomain} />
        <Tooltip content={<Tip unit={unit} />} cursor={{ stroke: '#3a4a5e' }} />
        {legend && <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11, color: '#98A5B5' }} />}
        {series.map((s, i) => <Area key={s.key} type="monotone" dataKey={s.key} name={s.name ?? s.key} stackId={stacked ? 's' : undefined} stroke={s.color ?? PALETTE[i]} strokeWidth={1.8} fill={`url(#g-${s.key}-${i})`} dot={false} strokeDasharray={s.dashed ? '4 3' : undefined} />)}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LineC({ data, x, series, height = 200, unit, legend, yDomain, xInterval, yWidth = 36 }: BaseProps) {
  const m = useMounted();
  if (!m) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 6, right: 6, left: -8, bottom: 0 }}>
        <CartesianGrid stroke="#263140" strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey={x} {...AX} interval={xInterval ?? 'preserveStartEnd'} minTickGap={24} />
        <YAxis {...AX} width={yWidth} domain={yDomain} />
        <Tooltip content={<Tip unit={unit} />} cursor={{ stroke: '#3a4a5e' }} />
        {legend && <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11, color: '#98A5B5' }} />}
        {series.map((s, i) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.name ?? s.key} stroke={s.color ?? PALETTE[i]} strokeWidth={s.width ?? 1.8} strokeDasharray={s.dashed ? '4 3' : undefined} dot={false} activeDot={{ r: 3 }} />)}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function BarC({ data, x, series, height = 200, unit, legend, stacked, horizontal, yWidth = 36 }: BaseProps & { stacked?: boolean; horizontal?: boolean }) {
  const m = useMounted();
  if (!m) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 6, right: 6, left: horizontal ? 24 : -8, bottom: 0 }}>
        <CartesianGrid stroke="#263140" strokeDasharray="2 4" vertical={!!horizontal} horizontal={!horizontal} />
        {horizontal ? <><XAxis type="number" {...AX} /><YAxis type="category" dataKey={x} {...AX} width={Math.max(yWidth, 60)} /></> : <><XAxis dataKey={x} {...AX} interval="preserveStartEnd" minTickGap={16} /><YAxis {...AX} width={yWidth} /></>}
        <Tooltip content={<Tip unit={unit} />} cursor={{ fill: '#ffffff08' }} />
        {legend && <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11, color: '#98A5B5' }} />}
        {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.name ?? s.key} fill={s.color ?? PALETTE[i]} stackId={stacked ? 's' : undefined} radius={stacked ? 0 : [2, 2, 0, 0]} maxBarSize={28} />)}
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Kombiniran graf: bar + line z dvema osema (npr. poraba + ROAS). */
export function ComboC({ data, x, series, height = 200, yWidth = 36 }: BaseProps) {
  const m = useMounted();
  if (!m) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 6, right: 0, left: -8, bottom: 0 }}>
        <CartesianGrid stroke="#263140" strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey={x} {...AX} interval="preserveStartEnd" minTickGap={24} />
        <YAxis yAxisId="l" {...AX} width={yWidth} />
        <YAxis yAxisId="r" orientation="right" {...AX} width={30} />
        <Tooltip content={<Tip />} cursor={{ fill: '#ffffff08' }} />
        <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11, color: '#98A5B5' }} />
        {series.map((s, i) => s.type === 'line'
          ? <Line key={s.key} yAxisId={s.axis ?? 'r'} type="monotone" dataKey={s.key} name={s.name ?? s.key} stroke={s.color ?? PALETTE[i]} strokeWidth={1.8} dot={false} />
          : <Bar key={s.key} yAxisId={s.axis ?? 'l'} dataKey={s.key} name={s.name ?? s.key} fill={s.color ?? PALETTE[i]} fillOpacity={0.75} radius={[2, 2, 0, 0]} maxBarSize={18} />)}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function Spark({ data, color = '#35A7E8' }: { data: number[]; color?: string }) {
  const m = useMounted();
  if (!m) return null;
  const d = data.map((v, i) => ({ i, v }));
  return <ResponsiveContainer width="100%" height="100%"><LineChart data={d}><Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer>;
}

export function Donut({ data, size = 120, center }: { data: { name: string; value: number; color: string }[]; size?: number; center?: string }) {
  const m = useMounted();
  if (!m) return <div style={{ width: size, height: size }} />;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <ResponsiveContainer><PieChart><Pie data={data} dataKey="value" innerRadius={size * 0.33} outerRadius={size * 0.48} stroke="none" paddingAngle={2}>{data.map((d) => <Cell key={d.name} fill={d.color} />)}</Pie><Tooltip content={<Tip />} /></PieChart></ResponsiveContainer>
      {center && <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold num pointer-events-none">{center}</div>}
    </div>
  );
}

/** Ensemble spaghetti + razpon P10–P90. */
export function EnsembleChart({ data, members, height = 240 }: { data: Record<string, number | string>[]; members: number; height?: number }) {
  const m = useMounted();
  if (!m) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 6, right: 6, left: -8, bottom: 0 }}>
        <CartesianGrid stroke="#263140" strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="d" {...AX} /><YAxis {...AX} width={34} unit="°" />
        <Tooltip content={<Tip unit="°C" />} />
        {Array.from({ length: members }, (_, k) => <Line key={k} dataKey={`m${k}`} name={`Member ${k + 1}`} stroke="#35A7E8" strokeOpacity={0.22} strokeWidth={1} dot={false} isAnimationActive={false} legendType="none" />)}
        <Line dataKey="p10" name="P10" stroke="#98A5B5" strokeDasharray="3 3" strokeWidth={1} dot={false} />
        <Line dataKey="p90" name="P90" stroke="#98A5B5" strokeDasharray="3 3" strokeWidth={1} dot={false} />
        <Line dataKey="mean" name="Ensemble mean" stroke="#E8EDF3" strokeWidth={2.2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
