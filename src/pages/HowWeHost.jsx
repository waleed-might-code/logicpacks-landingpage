import { useState } from 'react';
import { MinimalShell } from '../components/LabShell';
import { Sprite } from '../components/Pixel';
import { HOSTING_TITLE, HOSTING_LEAD, PLANNED_STOP, PLANNED_STOP_LIVE, WE_HOST, fmtDay, hostingView } from '../hosting';
import { STATUS_URL } from '../computeNotice';

// /how-we-host in the pixel theme (--px-* in src/index.css). Short on purpose. Host-neutral (coordinator 2026-12-24): no place,
// no hardware, no power or setup details; uptime only. Charts are plain SVG rects (no chart library). The
// markdown twin (/how-we-host.md) is this render: charts drop out, so each caption carries its numbers.
const C = { mint: '#7ed9a8', amber: '#efb548', deep: '#a8742a', rose: '#f08a7e', sky: '#8ab8ff', gap: '#232830', line: '#2a2f38' };
const link = 'underline decoration-[#5e636c] underline-offset-4 hover:text-[#ece8df] hover:decoration-[#ece8df]';
const body = 'max-w-[44rem] text-[16px] leading-relaxed text-[#9a978f]';

// Stacked bars, one column per item. A null column is a gap (a short grey stub), never a zero.
function Bars({ n, series, max, height = 96, marks = [], label, readout, base = 0, testid, unit }) {
  const [pick, setPick] = useState(null);
  const H = 48;
  const y = (v) => Math.max(0, Math.min(H, Math.round(((v - base) / (max - base)) * H)));
  const at = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPick(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))));
  };
  const rects = [];
  for (let i = 0; i < n; i += 1) {
    if (series[0].values[i] == null) { rects.push(<rect key={`g${i}`} x={i * 4} y={H - 2} width="3" height="2" fill={C.gap} />); continue; }
    let top = H;
    series.forEach((s, k) => {
      const v = s.values[i];
      if (v == null || v <= (k ? 0 : base)) return;
      const hgt = k ? Math.max(1, Math.round((v / (max - base)) * H)) : Math.max(1, y(v));
      top -= hgt;
      rects.push(<rect key={`${k}-${i}`} x={i * 4} y={Math.max(0, top)} width="3" height={Math.min(hgt, top + hgt)} fill={typeof s.color === 'function' ? s.color(i) : s.color} />);
    });
  }
  return (
    <div data-testid={testid}>
      {unit ? <p aria-hidden="true" className="mb-1 font-mono text-[10px] text-[#5e636c]">top of chart: {max.toLocaleString('en-US')} {unit}</p> : null}
      <svg
        viewBox={`0 0 ${n * 4} ${H}`} preserveAspectRatio="none" shapeRendering="crispEdges" role="img" aria-label={label}
        className="block w-full touch-pan-y bg-[#0e1115]" style={{ height }}
        onPointerMove={at} onPointerDown={at} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setPick(null); }} /* a finger lifting fires pointerleave: keep the tapped day's value on touch */
      >
        {marks.map((m) => <rect key={m.v} x="0" y={H - y(m.v)} width={n * 4} height="0.5" fill={m.color} opacity="0.7" />)}
        {rects}
        {pick != null && <rect x={pick * 4 - 0.5} y="0" width="4" height={H} fill="#ece8df" opacity="0.12" />}
      </svg>
      <p data-md-skip="true" aria-live="polite" className="mt-2 min-h-[2.6em] font-mono text-[12px] leading-snug text-[#9a978f] sm:min-h-[1.3em]">
        {pick != null ? readout(pick) : 'Tap or move over the chart for a value.'}
      </p>
    </div>
  );
}

// 14 days by 24 hours, one square per hour.
function HourGrid({ start, up, label }) {
  const [pick, setPick] = useState(null);
  const rows = up.length / 24;
  const t0 = Date.parse(`${start.replace(' ', 'T')}:00Z`);
  const stamp = (i) => new Date(t0 + i * 36e5).toISOString();
  const first = new Date(t0).getUTCHours();
  // Lay hours out by clock hour: the first row starts at the series' first hour.
  const cell = (i) => ({ col: (first + i) % 24, row: Math.floor((first + i) / 24) });
  const R = Math.ceil((first + up.length) / 24);
  return (
    <div data-testid="uptime-hours">
      <svg viewBox={`0 0 ${24 * 4 - 1} ${R * 4 - 1}`} shapeRendering="crispEdges" role="img" aria-label={label} className="block w-full max-w-[40rem] bg-[#0e1115]">
        {up.map((v, i) => {
          const { col, row } = cell(i);
          return <rect key={i} x={col * 4} y={row * 4} width="3" height="3" fill={v == null ? C.gap : v >= 1 ? C.mint : v > 0 ? C.amber : C.rose} opacity={pick === i ? 0.6 : 1} onPointerEnter={() => setPick(i)} onPointerDown={() => setPick(i)} />;
        })}
      </svg>
      <div aria-hidden="true" className="mt-1 flex max-w-[40rem] justify-between font-mono text-[10px] text-[#5e636c]"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
      <p data-md-skip="true" aria-live="polite" className="mt-2 min-h-[1.3em] font-mono text-[12px] text-[#9a978f]">
        {pick != null ? `${fmtDay(stamp(pick).slice(0, 10))}, ${stamp(pick).slice(11, 16)}: ${up[pick] == null ? 'no record' : `${Math.round(up[pick] * 100)}% of checks answered`}` : `${rows} days, one square per hour, oldest at the top. Tap a square.`}
      </p>
    </div>
  );
}

function Legend({ items }) {
  return (
    <ul aria-hidden="true" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-[#9a978f]">
      {items.map(([c, t]) => <li key={t} className="flex items-center gap-2"><span className="inline-block h-2 w-2" style={{ background: c }} />{t}</li>)}
    </ul>
  );
}

function Axis({ a, b }) {
  return <div aria-hidden="true" className="mt-1 flex justify-between font-mono text-[10px] text-[#5e636c]"><span>{a}</span><span>{b}</span></div>;
}

function Fig({ title, children, caption }) {
  return (
    <figure className="mt-10">
      <h3 className="px-font text-[20px] text-[#ece8df]">{title}</h3>
      <div className="mt-4">{children}</div>
      <figcaption className="mt-3 max-w-[44rem] text-[14px] leading-relaxed text-[#9a978f]">{caption}</figcaption>
    </figure>
  );
}

function Stat({ value, unit, label, note, color = '#ece8df' }) {
  return (
    <li className="px-frame bg-[#2a2f38] p-[2px]">
      <div className="px-frame h-full p-4 sm:p-5" style={{ background: 'var(--px-stitch), #12151a' }}>
        <p className="px-font text-[38px] leading-none sm:text-[46px]" style={{ color }}>{value}<span className="ml-1 text-[18px] text-[#9a978f]">{unit}</span></p>
        <p className="mt-3 text-[14px] leading-snug text-[#ece8df]">{label}</p>
        {note ? <p className="mt-1 font-mono text-[11px] leading-snug text-[#9a978f]">{note}</p> : null}
      </div>
    </li>
  );
}

function Block({ id, kicker, sprite, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 border-t-2 border-dashed border-[#2a2f38]">
      <div className="mx-auto max-w-[76rem] px-5 py-14 sm:px-8 sm:py-20">
        <div className="flex items-end gap-4"><Sprite name={sprite} scale={3} /><p className="px-kicker pb-1">{kicker}</p></div>
        <h2 className="px-font mt-5 max-w-[22ch] text-[30px] leading-[1.1] text-[#ece8df] sm:text-[40px]">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Tag({ live }) {
  return <span className={`ml-2 inline-block border px-1.5 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.12em] ${live ? 'border-[#7ed9a8] text-[#7ed9a8]' : 'border-[#efb548] text-[#efb548]'}`}>{live ? 'live' : 'planned'}</span>;
}

export default function HowWeHost() {
  const v = hostingView();
  return (
    <MinimalShell>
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto max-w-[76rem] px-5 pb-12 pt-32 sm:px-8 md:pt-40">
          <div className="flex items-end gap-4"><Sprite name="server" scale={4} /><p className="px-kicker pb-1">How we host</p></div>
          <h1 data-testid="host-title" className="px-font mt-8 max-w-[16ch] text-[40px] leading-[1.04] text-[#ece8df] sm:text-[64px]">{HOSTING_TITLE}</h1>
          <p data-testid="host-lead" className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-[#ece8df]">{HOSTING_LEAD}</p>
          {v ? <p data-testid="host-stamp" className="mt-4 font-mono text-[12px] text-[#9a978f]">Uptime data: {v.stamp.from} to {v.stamp.through} UTC.</p>
            : <p className="mt-4 font-mono text-[12px] text-[#9a978f]">The data file is missing from this build, so no numbers are shown.</p>}
          <nav aria-label="On this page" data-md-skip="true" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 font-mono text-[13px] text-[#9a978f]">
            {[...(v ? [['#uptime', 'Uptime']] : []), ['#how', 'Stops'], ['#what', 'What we host']].map(([h, t]) => <a key={h} href={h} className={`${link} inline-flex min-h-[32px] items-center`}>{t}</a>)}
          </nav>
        </div>
      </section>

      {v ? (
        <section className="mx-auto max-w-[76rem] px-5 pb-14 sm:px-8">
          <ul data-testid="host-stats" className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Stat value={v.uptime.since_new_monitor.up_pct} unit="%" color={C.mint} label="uptime" note={`since ${v.uptime.newFrom}`} />
            <Stat value={v.uptime.newHours.toLocaleString('en-US')} unit="h" color={C.amber} label="hours checked, one check a minute" note={`since ${v.uptime.newFrom}`} />
            <Stat value={v.uptime.streak} color={C.sky} label="up without a break" note={`as of ${v.stamp.through} UTC`} />
          </ul>
        </section>
      ) : null}

      <Block id="how" kicker="Stops" sprite="chip" title="Off cleanly, back on by itself.">
        <p className={`mt-6 ${body}`} data-testid="host-how">
          {PLANNED_STOP_LIVE ? `${PLANNED_STOP} ` : ''}If a server has to stop anyway, every workspace shuts down cleanly and comes back by itself. Snapshot often. Live status: <a href={STATUS_URL} className={link}>{STATUS_URL.replace('https://', '')}</a>.
        </p>
      </Block>

      {v ? (
        <Block id="uptime" kicker="Uptime" sprite="scroll" title="Every minute, checked.">
          <Fig title="Uptime, day by day" caption={`Since ${v.uptime.newFrom}: ${v.uptime.since_new_monitor.up_pct}% over ${v.uptime.newHours} hours. Earlier days have gaps where the monitor was not running. The status page measures on its own (a check every 2 minutes, over the last 30 days, updated live), so its figure differs from this one.`}>
            <Bars
              testid="uptime-days" unit="minutes (a full day)" n={v.d.n} max={1440} label="Minutes per day the main server answered, did not answer, or has no record"
              series={[{ values: v.d.up_min, color: C.mint }, { values: v.d.down_min, color: C.rose }, { values: v.d.norecord_min, color: '#3a404b' }]}
              readout={(i) => `${fmtDay(v.dates[i])}: up ${(v.d.up_min[i] / 60).toFixed(1)} h, down ${(v.d.down_min[i] / 60).toFixed(1)} h, no record ${(v.d.norecord_min[i] / 60).toFixed(1)} h`}
            />
            <Axis a={fmtDay(v.dates[0])} b={fmtDay(v.dates[v.d.n - 1])} />
            <Legend items={[[C.mint, 'answered'], [C.rose, 'no answer'], ['#3a404b', 'no record']]} />
          </Fig>
          <Fig title="The last 14 days, hour by hour" caption="Hours in UTC. Green: every check answered. Amber: some. Red: none. Grey: no record.">
            <HourGrid start={v.h.hourly.start} up={v.h.hourly.up} label="Share of checks the main server answered in each of the last 336 hours" />
          </Fig>
        </Block>
      ) : null}

      <Block id="what" kicker="What we host" sprite="server" title="What runs on it.">
        <ul data-testid="host-we-host" className={`mt-6 space-y-2 ${body}`}>
          {WE_HOST.map(([t, s, href]) => <li key={t} className="border-l-2 border-[#2a2f38] pl-4">{href ? <a href={href} className={link}>{t}</a> : t}<Tag live={s === 'live'} /></li>)}
        </ul>
      </Block>
    </MinimalShell>
  );
}
