import { useState } from 'react';
import { MinimalShell } from '../components/LabShell';
import { Sprite } from '../components/Pixel';
import { STATUS_URL } from '../computeNotice';
import { HARDWARE, HOSTING_QUESTION, ISOLATION, NOT_PUBLISHED, PHOTO_SLOTS, SHUTDOWN_STEPS, TRAFFIC, TRAFFIC_NOTES, fmtDay, fmtDayYear, hostingView } from '../hosting';

// /how-we-host: the free compute's hosting, told with our own telemetry, in the pixel theme (--px-* in src/index.css).
// Charts are plain SVG rects on a pixel grid (no chart library). The markdown twin (/how-we-host.md) is this render:
// charts drop out there, so every figure carries its numbers in the caption and the tables are real tables.
const C = { mint: '#7ed9a8', amber: '#efb548', deep: '#a8742a', rose: '#f08a7e', sky: '#8ab8ff', gap: '#232830', line: '#2a2f38' };
const link = 'underline decoration-[#5e636c] underline-offset-4 hover:text-[#ece8df] hover:decoration-[#ece8df]';
const body = 'max-w-[44rem] text-[16px] leading-relaxed text-[#9a978f]';
const strong = 'text-[#ece8df]';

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
        onPointerMove={at} onPointerDown={at} onPointerLeave={() => setPick(null)}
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

function More({ summary, children }) {
  return (
    <details className="group mt-8 border-2 border-[#2a2f38] bg-[#0e1115]">
      <summary className="flex min-h-[48px] cursor-pointer list-none items-center gap-3 px-4 font-mono text-[13px] text-[#ece8df] [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="text-[#efb548] group-open:hidden">[+]</span><span aria-hidden="true" className="hidden text-[#efb548] group-open:inline">[-]</span>{summary}
      </summary>
      <div className="overflow-x-auto border-t-2 border-[#2a2f38] p-4">{children}</div>
    </details>
  );
}

function Table({ head, rows }) {
  return (
    <table data-md-table className="w-full min-w-[34rem] border-collapse text-left font-mono text-[12px] text-[#9a978f]">
      <thead><tr>{head.map((h) => <th key={h} className="border-b-2 border-[#2a2f38] py-2 pr-4 font-medium text-[#ece8df]">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="border-b border-[#1a1e25] py-2 pr-4 align-top">{c}</td>)}</tr>)}</tbody>
    </table>
  );
}

function Photo({ p }) {
  // A real file at public/hosting/photos/<slot>.webp replaces the frame (src/hosting.js finds it at build time).
  return (
    <li className="px-frame bg-[#2a2f38] p-[2px]" data-testid="host-photo" data-slot={p.slot}>
      <div className="px-frame relative aspect-[4/3] overflow-hidden" style={{ background: 'var(--px-stitch), #12151a' }}>
        {p.src ? <img src={p.src} alt={p.alt} width="1600" height="1200" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : (
          <div className="absolute inset-3 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-[#2a2f38] p-3 text-center">
            <Sprite name={p.slot === 'gateway-pi' ? 'chip' : p.slot === 'server-tower' ? 'server' : 'block'} scale={4} />
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#9a978f]">{p.label}</p>
          </div>
        )}
      </div>
    </li>
  );
}

export default function HowWeHost() {
  const v = hostingView();
  return (
    <MinimalShell>
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto max-w-[76rem] px-5 pb-12 pt-32 sm:px-8 md:pt-40">
          <div className="flex items-end gap-4"><Sprite name="server" scale={4} /><p className="px-kicker pb-1">How we host</p></div>
          <h1 data-testid="host-title" className="px-font mt-8 max-w-[16ch] text-[40px] leading-[1.04] text-[#ece8df] sm:text-[64px]">{HOSTING_QUESTION}</h1>
          <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-[#ece8df]">
            The free machines run on one tower server in a home in Pakistan, on solar panels and a battery, behind a tunnel. No data centre. This page shows how, with our own measurements: when it was up, when the grid cut out, what it draws.
          </p>
          {v ? (
            <p data-testid="host-stamp" className="mt-4 max-w-[42rem] font-mono text-[12px] leading-relaxed text-[#9a978f]">
              Data: {v.stamp.from} to {v.stamp.through} Pakistan time. The newest {v.stamp.delay} hours are held back on purpose. Source: our own telemetry database, exported {v.stamp.generated}. Gaps are shown as gaps.
            </p>
          ) : (
            <p className="mt-4 max-w-[42rem] font-mono text-[12px] text-[#9a978f]">The data file is missing from this build, so no numbers are shown.</p>
          )}
          <nav aria-label="On this page" data-md-skip="true" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 font-mono text-[13px] text-[#9a978f]">
            {[['#uptime', 'Uptime'], ['#electricity', 'Electricity'], ['#solar', 'Solar'], ['#hardware', 'Hardware'], ['#data', 'The data']].map(([h, t]) => <a key={h} href={h} className={`${link} inline-flex min-h-[32px] items-center`}>{t}</a>)}
          </nav>
        </div>
      </section>

      {v ? (
        <>
          <section className="mx-auto max-w-[76rem] px-5 pb-14 sm:px-8">
            <ul data-testid="host-stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat value={v.uptime.since_new_monitor.up_pct} unit="%" color={C.mint} label="of checks answered by the main server" note={`since ${v.uptime.newFrom} (${v.uptime.newHours} hours)`} />
              <Stat value={v.grid.cuts} unit="cuts" color={C.rose} label={`grid power cuts, ${v.grid.hours_out} hours in total`} note={`since ${v.grid.from}`} />
              <Stat value={v.power.avg_w} unit="W" color={C.sky} label="average draw of the main server" note={`${v.power.min_w} to ${v.power.max_w} W, since ${v.power.from}`} />
              <Stat value={v.solar.peakKw} unit="kW" color={C.amber} label="highest panel output we see" note={`${v.solar.total.toLocaleString('en-US')} kWh over ${v.solar.days} recorded days`} />
            </ul>
          </section>

          <Block id="uptime" kicker="Uptime" sprite="terminal" title="When the server answered, and when it did not">
            <p className={`mt-6 ${body}`}>
              <span className={strong}>Since {v.uptime.newFrom}:</span> {v.uptime.since_new_monitor.up_pct}% of checks answered over {v.uptime.newHours} hours, {v.uptime.since_new_monitor.down_hours} hours recorded down, longest gap {v.uptime.longest_stretch_since_new_monitor_min} minutes. Current run without a missed check: {v.uptime.streak}. That is a short window; it will grow.
            </p>
            <p className={`mt-4 ${body}`}>
              <span className={strong}>Before that ({fmtDayYear(v.h.from)} to {v.uptime.newFrom}):</span> {v.uptime.before_new_monitor.up_pct}% recorded up and {v.uptime.before_new_monitor.norecord_pct}% with no record ({v.uptime.before_new_monitor.norecord_hours} hours). The monitor ran on the same servers it was watching, so when they lost power it went silent with them. Most of those silent hours were the servers being off. We count them as "no record", not as up.
            </p>
            <Fig
              title="Every day since we started recording"
              caption={`One column per day, ${fmtDayYear(v.dates[0])} to ${fmtDayYear(v.dates[v.d.n - 1])}. Over the whole period: ${v.uptime.all.up_pct}% recorded up (${v.uptime.all.up_hours} h), ${v.uptime.all.norecord_pct}% no record (${v.uptime.all.norecord_hours} h), ${v.uptime.all.down_hours} h recorded down. The long grey block in November is the old monitoring host dying; the new monitor runs on the gateway, which stays on battery.`}
            >
              <Bars
                testid="uptime-days" unit="minutes (a full day)" n={v.d.n} max={1440} label="Minutes per day the main server answered, did not answer, or has no record"
                series={[{ values: v.d.up_min, color: C.mint }, { values: v.d.down_min, color: C.rose }, { values: v.d.norecord_min, color: '#3a404b' }]}
                readout={(i) => `${fmtDay(v.dates[i])}: up ${(v.d.up_min[i] / 60).toFixed(1)} h, down ${(v.d.down_min[i] / 60).toFixed(1)} h, no record ${(v.d.norecord_min[i] / 60).toFixed(1)} h`}
              />
              <Axis a={fmtDay(v.dates[0])} b={fmtDay(v.dates[v.d.n - 1])} />
              <Legend items={[[C.mint, 'answered'], [C.rose, 'checked, no answer'], ['#3a404b', 'no record']]} />
            </Fig>
            <Fig title="The last 14 days, hour by hour" caption={`From ${v.h.hourly.start} Pakistan time. Green: every check in that hour answered. Amber: some did. Red: none. Grey: no record.`}>
              <HourGrid start={v.h.hourly.start} up={v.h.hourly.up} label="Share of checks the main server answered in each of the last 336 hours" />
            </Fig>
            <More summary={`Every gap of 10 minutes or more (${v.incidents.length}), with the cause where the logs show one`}>
              <Table head={['Start (Pakistan time, to the hour)', 'Length', 'Cause', 'Record']} rows={[...v.incidents].reverse().map((x) => [x.when, x.length, x.why, x.recorded])} />
              <p className="mt-4 max-w-[44rem] text-[13px] leading-relaxed text-[#9a978f]">Causes come from matching each gap against the grid record and the guard logs. "Grid power cut" means a cut overlapped the gap. Where nothing matches we say so.</p>
            </More>
            <More summary="Month by month">
              <Table head={['Month', 'Recorded up', 'Recorded down', 'No record', 'Grid cuts', 'Grid out', 'Panel output', 'Server used']} rows={v.monthRows} />
            </More>
            <p className={`mt-8 ${body}`}>
              Live checks from outside, every two minutes: <a href={STATUS_URL} className={link}>status.logicpacks.io</a>. No uptime is promised on the free tier. <a href="/machines/terms" className={link}>Terms for machines</a>.
            </p>
          </Block>

          <Block id="electricity" kicker="Electricity" sprite="chip" title="What the server draws, and how often the grid goes">
            <p className={`mt-6 ${body}`}>
              The main server reports its own input power. Since {v.power.from} it has averaged <span className={strong}>{v.power.avg_w} W</span> (lowest {v.power.min_w} W, highest {v.power.max_w} W), about <span className={strong}>{v.power.kwhDay} kWh a day</span> over {v.power.fullDays} full days. The longest gap between readings is {v.power.largest_gap_min} minutes. The meter did not exist before {v.power.from}, so there is nothing earlier to show.
            </p>
            <Fig title="Server watts, hour by hour" caption={`Average input power per hour for the last 14 days, from ${v.h.hourly.start}. ${v.power.samples.toLocaleString('en-US')} readings in total. Only the main server is metered: the gateway, router and switch are not.`}>
              <Bars
                testid="power-hours" unit="W" n={v.h.hourly.n} max={Math.ceil(Math.max(...v.h.hourly.server_w.filter((x) => x != null)) / 50) * 50} label="Average server input power per hour, in watts"
                series={[{ values: v.h.hourly.server_w, color: C.sky }]}
                readout={(i) => { const t = new Date(Date.parse(`${v.h.hourly.start.replace(' ', 'T')}:00Z`) + i * 36e5).toISOString(); return `${fmtDay(t.slice(0, 10))}, ${t.slice(11, 16)}: ${v.h.hourly.server_w[i] == null ? 'no reading' : `${v.h.hourly.server_w[i]} W`}`; }}
              />
              <Axis a={v.h.hourly.start} b={v.stamp.through} />
            </Fig>
            <p className={`mt-10 ${body}`}>
              <span className={strong}>The grid.</span> Since {v.grid.from} it cut out <span className={strong}>{v.grid.cuts} times</span>, {v.grid.hours_out} hours in total, on {v.grid.cutDays} of {v.grid.gridDays} recorded days. The longest cut was {v.grid.longest} on {v.grid.longestDay}. Grid power was there {v.grid.available_pct}% of the recorded time. A cut is counted when the voltage at the inverter stays under 150 V for two minutes or more.
            </p>
            <Fig title="Minutes without grid power, per day" caption="Grey stubs are days with no inverter record (the collector was down), not days without cuts.">
              <Bars
                testid="grid-days" unit="minutes" n={v.d.n} max={Math.max(...v.d.grid_out_min.map((x) => x ?? 0))} label="Minutes without grid power per day"
                series={[{ values: v.d.grid_out_min, color: C.rose }]}
                readout={(i) => `${fmtDay(v.dates[i])}: ${v.d.grid_out_min[i] == null ? 'no record' : `${v.d.grid_out_min[i]} min without grid, ${v.d.grid_cuts[i]} cut${v.d.grid_cuts[i] === 1 ? '' : 's'}`}`}
              />
              <Axis a={fmtDay(v.dates[0])} b={fmtDay(v.dates[v.d.n - 1])} />
            </Fig>
            <p className={`mt-8 ${body}`}>We do not show a cost. No tariff is recorded in the telemetry, and we will not guess one.</p>
            {v.internet.days ? (
              <p className={`mt-4 ${body}`}>
                <span className={strong}>The internet link.</span> Since {v.internet.from} the gateway has pinged two public resolvers every 30 seconds: {v.internet.loss}% of packets lost on average, {v.internet.downMin} minutes with both unreachable over {v.internet.days} days.{v.internet.speedtests_ok ? ` Speed tests: ${v.internet.speedtests_ok} of ${v.internet.speedtests_total} scheduled runs worked (${v.internet.down_mbps} Mbit/s down, ${v.internet.up_mbps} up, on ${fmtDayYear(v.internet.speedtest_day)}); the rest failed in the test tool itself, so there is no speed trend to show.` : ''}
              </p>
            ) : null}
          </Block>

          <Block id="solar" kicker="Solar" sprite="block" title="Panels, a battery, and a clean shutdown before the battery runs low">
            <p className={`mt-6 ${body}`}>
              The panels delivered <span className={strong}>{v.solar.total.toLocaleString('en-US')} kWh</span> over {v.solar.days} recorded days{v.solar.avgFull ? <>, about <span className={strong}>{v.solar.avgFull} kWh a day</span> on the {v.solar.fullDays} days with a full record</> : null}. Best day with a full record: {v.solar.best?.kwh} kWh on {v.solar.best?.day}. Highest output we see: {v.solar.peakKw} kW. This is what the panels delivered, not what they could make: when the battery is full and nothing needs the power, the inverter holds them back. The panels and battery also run the home they sit in.
            </p>
            <Fig title="Panel output per day, kWh" caption={`${fmtDayYear(v.h.solar.from)} to ${fmtDayYear(v.h.solar.to)}, ${v.h.solar.samples.toLocaleString('en-US')} readings. Darker columns are days with less than 23 hours of readings (the number is too low for those days). Grey stubs are days with none. ${v.h.solar.glitches_dropped} readings above 10 kW were dropped as sensor glitches.`}>
              <Bars
                testid="solar-days" unit="kWh" n={v.d.n} max={Math.ceil(Math.max(...v.d.solar_kwh.map((x) => x ?? 0)) / 5) * 5} label="Solar panel output per day in kilowatt hours"
                series={[{ values: v.d.solar_kwh, color: (i) => ((v.d.solar_cov_min[i] ?? 0) >= 1380 ? C.amber : C.deep) }]}
                readout={(i) => `${fmtDay(v.dates[i])}: ${v.d.solar_kwh[i] == null ? 'no record' : `${v.d.solar_kwh[i]} kWh, peak ${v.d.solar_peak_w[i] ?? 0} W, ${Math.round((v.d.solar_cov_min[i] ?? 0) / 60)} h of readings`}`}
              />
              <Axis a={fmtDay(v.dates[0])} b={fmtDay(v.dates[v.d.n - 1])} />
            </Fig>
            <Fig title="An average day, last 30 days" caption={`Average panel power for each hour of the day (Pakistan time). The peak hour averages ${Math.max(...v.h.solar.profile_w).toLocaleString('en-US')} W.`}>
              <div className="max-w-[40rem]">
                <Bars unit="W" n={24} max={Math.ceil(Math.max(...v.h.solar.profile_w) / 500) * 500} height={72} label="Average solar power by hour of day" series={[{ values: v.h.solar.profile_w, color: C.amber }]} readout={(i) => `${String(i).padStart(2, '0')}:00 to ${String(i).padStart(2, '0')}:59: ${v.h.solar.profile_w[i]} W on average`} />
                <Axis a="00:00" b="23:00" />
              </div>
            </Fig>
            {v.solar.both ? (
              <p className={`mt-10 ${body}`}>
                <span className={strong}>Panels next to the server.</span> On the {v.solar.both.days} days where both meters have a full day, the panels delivered {v.solar.both.solar} kWh and the server used {v.solar.both.server} kWh, {v.solar.both.pct}% as much. The panels delivered more than the server used on {v.solar.both.solarWins} of those {v.solar.both.days} days. This compares sizes; it does not say the server ran only on sun, because the home shares the same panels and the server also runs at night.
              </p>
            ) : null}
            <Fig title="Lowest battery level each day" caption={`Scale 60% to 100%. Amber line: 86%, where the guard powers the server off during a grid cut. Red line: 80%, where the inverter cuts the server's circuit.${v.solar.socLow ? ` Lowest on record: ${v.solar.socLow.soc}% on ${v.solar.socLow.day}.` : ''}`}>
              <Bars
                testid="soc-days" n={v.d.n} base={60} max={100} label="Lowest battery state of charge per day, percent"
                marks={[{ v: 86, color: C.amber }, { v: 80, color: C.rose }]}
                series={[{ values: v.d.soc_min.map((x) => (x == null ? null : Math.max(x, 61))), color: (i) => (v.d.soc_min[i] <= 80 ? C.rose : v.d.soc_min[i] <= 86 ? C.amber : C.mint) }]}
                readout={(i) => `${fmtDay(v.dates[i])}: ${v.d.soc_min[i] == null ? 'no record' : `lowest ${v.d.soc_min[i]}%`}`}
              />
              <Axis a={fmtDay(v.dates[0])} b={fmtDay(v.dates[v.d.n - 1])} />
            </Fig>
            <h3 className="px-font mt-12 text-[24px] text-[#ece8df]">What happens in a power cut</h3>
            <ol className="mt-5 grid max-w-[60rem] gap-3 sm:grid-cols-2">
              {SHUTDOWN_STEPS.map(([t, d], i) => (
                <li key={t} className="border-2 border-[#2a2f38] bg-[#12151a] p-4">
                  <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#efb548]"><span aria-hidden="true">{i + 1}. </span>{t}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#9a978f]">{d}</p>
                </li>
              ))}
            </ol>
            {v.guard ? (
              <p className={`mt-8 ${body}`}>
                <span className={strong}>How often it has fired.</span> The battery guard shut the servers down cleanly {v.guard.battery} times on {v.guard.batteryDays} days, the last on {v.guard.lastBattery}. A second guard, which watches the load on the circuit, did it {v.guard.load} times on {v.guard.loadDays} days. And it has been wrong: on its first day ({v.guard.firstFalse}) it fired {v.guard.false_alarm} times on garbage battery readings, and was changed that day to need two readings and a real grid cut.{v.guard.falseIncident ? ` On ${v.guard.falseIncident.day} it lost contact with the inverter after a real cut and shut the servers down with the grid back up; the main server stayed off for ${v.guard.falseIncident.length} until it was started by hand.` : ''}
              </p>
            ) : null}
          </Block>

          <Block id="hardware" kicker="Hardware" sprite="server" title="What the machines are, and how you reach them">
            <ul data-testid="host-photos" className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {PHOTO_SLOTS.map((p) => <Photo key={p.slot} p={p} />)}
            </ul>
            <dl className="mt-10 max-w-[52rem]">
              {HARDWARE.map(([t, d]) => (
                <div key={t} className="grid gap-1 border-t-2 border-[#1a1e25] py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#efb548]">{t}</dt>
                  <dd className="text-[15px] leading-relaxed text-[#9a978f]">{d}</dd>
                </div>
              ))}
            </dl>
            <h3 className="px-font mt-12 text-[24px] text-[#ece8df]">How traffic reaches your machine</h3>
            <ol data-testid="host-path" className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-stretch">
              {TRAFFIC.map(([t, d], i) => (
                <li key={t} className="flex items-center gap-2">
                  <div className="min-w-[9.5rem] flex-1 border-2 border-[#2a2f38] bg-[#12151a] px-4 py-3">
                    <p className="px-font text-[18px] text-[#ece8df]">{t}</p>
                    <p className="font-mono text-[11px] text-[#9a978f]">{d}</p>
                  </div>
                  {i < TRAFFIC.length - 1 ? <span aria-hidden="true" className="hidden font-mono text-[#efb548] sm:inline">&gt;</span> : null}
                </li>
              ))}
            </ol>
            <ul className={`mt-6 space-y-3 ${body}`}>{TRAFFIC_NOTES.map((t) => <li key={t} className="border-l-2 border-[#2a2f38] pl-4">{t}</li>)}</ul>
            <h3 className="px-font mt-12 text-[24px] text-[#ece8df]">How your machine is kept apart</h3>
            <ul className={`mt-5 space-y-3 ${body}`}>{ISOLATION.map((t) => <li key={t} className="border-l-2 border-[#2a2f38] pl-4">{t}</li>)}</ul>
          </Block>

          <Block id="data" kicker="The data" sprite="scroll" title="How much data there is, and what you can download">
            <p className={`mt-6 ${body}`}>
              The telemetry database is <span className={strong}>{v.dataset.total}</span>. Most of it, {v.dataset.forecast}, is forecasts a model writes from the measurements, not measurements. The tables behind this page are <span className={strong}>{v.dataset.used}</span> and {v.dataset.rows.toLocaleString('en-US')} rows. Another {v.dataset.other} is sensors of the home itself, which we do not publish.
            </p>
            <More summary="The tables behind this page">
              <Table head={['What', 'Rows', 'Span', 'Size', 'Charted here']} rows={v.dataset.tables} />
            </More>
            <h3 className="px-font mt-10 text-[24px] text-[#ece8df]">Download</h3>
            <ul data-testid="host-downloads" className="mt-4 max-w-[44rem] space-y-2 font-mono text-[13px] text-[#9a978f]">
              <li><a href="/hosting/daily.csv" className={link}>daily.csv</a>: one row per day (up, down and no-record minutes, grid cuts, panel kWh, lowest battery, server kWh, packet loss)</li>
              <li><a href="/hosting/hourly.csv" className={link}>hourly.csv</a>: the last 14 days, per hour (share of checks answered, server watts)</li>
              <li><a href="/hosting/incidents.csv" className={link}>incidents.csv</a>: every gap of 10 minutes or more, with its cause</li>
              <li><a href="/hosting/summary.json" className={link}>summary.json</a>: everything on this page in one file</li>
            </ul>
            <p className={`mt-4 ${body}`}>Free to use with a link back to this page. A script rebuilds these files from the database; the page reads only the files, so it still loads when the server is off.</p>
            <h3 className="px-font mt-10 text-[24px] text-[#ece8df]">What we leave out</h3>
            <ul className={`mt-4 space-y-3 ${body}`}>{NOT_PUBLISHED.map((t) => <li key={t} className="border-l-2 border-[#2a2f38] pl-4">{t}</li>)}</ul>
            <p className={`mt-10 ${body}`}>
              Want a machine on this hardware? <a href="/machines" className={link}>Start a free machine</a>, or read <a href="/about" className={link}>why we built LogicPacks</a>.
            </p>
          </Block>
        </>
      ) : null}
    </MinimalShell>
  );
}
