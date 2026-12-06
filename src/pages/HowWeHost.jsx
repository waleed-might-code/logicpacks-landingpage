import { useEffect, useRef, useState } from 'react';
import { MinimalShell } from '../components/LabShell';
import { Sprite } from '../components/Pixel';
import { STATUS_URL } from '../computeNotice';
import {
  HARDWARE, HOSTING_QUESTION, NEXT_HARDWARE, PHOTO_SLOTS, PLANNED_STOP, PLANNED_STOP_LIVE, SUPPORT_EMAIL, SUPPORT_MAIL, SUPPORT_URL,
  WAITLIST_API, WAITLIST_SOURCE, WE_HOST, fmtDay, hostingView,
} from '../hosting';

// /how-we-host in the pixel theme (--px-* in src/index.css). Short on purpose (Waleed 2026-12-06: headline + 1-2 lines +
// the chart or number per section, under ~250 words of prose). Charts are plain SVG rects (no chart library). The
// markdown twin (/how-we-host.md) is this render: charts drop out, so each caption carries its numbers.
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


function Tag({ live }) {
  return <span className={`ml-2 inline-block border px-1.5 py-0.5 align-middle font-mono text-[10px] uppercase tracking-[0.12em] ${live ? 'border-[#7ed9a8] text-[#7ed9a8]' : 'border-[#efb548] text-[#efb548]'}`}>{live ? 'live' : 'planned'}</span>;
}

// Email only, straight to the deploy API's waitlist (CORS open, rate-limited per visitor there). Nothing is sent to you.
function Waitlist() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ s: 'idle', msg: '' });
  const submit = async (e) => {
    e.preventDefault();
    if (state.s === 'sending') return;
    setState({ s: 'sending', msg: 'Adding you...' });
    try {
      const r = await fetch(WAITLIST_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), source: WAITLIST_SOURCE }) });
      if (r.ok) { setState({ s: 'ok', msg: "You're on the list. We store your email only and write when the cluster opens." }); return; }
      if (r.status === 429) { setState({ s: 'error', msg: 'Too many tries from here. Wait a minute and try again.' }); return; }
      if (r.status === 400) { setState({ s: 'error', msg: 'That email does not look right.' }); return; }
      setState({ s: 'error', msg: `The cluster is napping (power cut?). Try again later, or write to ${SUPPORT_EMAIL}.` });
    } catch {
      setState({ s: 'error', msg: `Could not reach the waitlist. Try again later, or write to ${SUPPORT_EMAIL}.` });
    }
  };
  return (
    <form onSubmit={submit} data-testid="cluster-waitlist" className="mt-5 flex max-w-[34rem] flex-wrap gap-3">
      <input
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" autoComplete="email"
        disabled={state.s === 'ok'}
        className="h-12 min-w-0 flex-1 basis-full border-2 sm:basis-0 border-[#2a2f38] bg-[#0e1115] px-4 font-mono text-[15px] text-[#ece8df] placeholder:text-[#5e636c] focus:border-[#efb548] focus:outline-none"
      />
      <button type="submit" className="px-btn" disabled={state.s === 'sending' || state.s === 'ok'}>{state.s === 'ok' ? 'Joined' : 'Join the waitlist'}</button>
      <p role="status" aria-live="polite" data-testid="cluster-waitlist-msg" className={`w-full min-h-[1.4em] font-mono text-[13px] ${state.s === 'error' ? 'text-[#f08a7e]' : state.s === 'ok' ? 'text-[#7ed9a8]' : 'text-[#9a978f]'}`}>{state.msg}</p>
    </form>
  );
}

// "Support the initiative": a small dialog with our email and a prefilled mail. No payments here; SUPPORT_URL adds a link.
function Support() {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    box.current?.querySelector('a,button')?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); btn.current?.focus(); };
  }, [open]);
  return (
    <>
      <button ref={btn} type="button" className="px-btn mt-6" onClick={() => setOpen(true)} data-testid="support-open" aria-haspopup="dialog">Support the initiative</button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#0b0d10]/80 p-5" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div ref={box} role="dialog" aria-modal="true" aria-labelledby="support-title" data-testid="support-dialog" className="px-frame w-full max-w-[26rem] border-2 border-[#2a2f38] bg-[#12151a] p-6">
            <h3 id="support-title" className="px-font text-[24px] text-[#ece8df]">Support the initiative</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#9a978f]">RAM, a spare machine, a link or money: write to <a href={`mailto:${SUPPORT_EMAIL}`} className={link}>{SUPPORT_EMAIL}</a>.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={SUPPORT_MAIL} className="px-btn" data-testid="support-mail">Do you want to support?</a>
              {SUPPORT_URL ? <a href={SUPPORT_URL} className="px-btn px-btn--ghost" rel="noopener" target="_blank">Donate</a> : null}
              <button type="button" className="px-btn px-btn--ghost" onClick={() => setOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default function HowWeHost() {
  const v = hostingView();
  const f = v?.forecast;
  return (
    <MinimalShell>
      <section className="relative isolate overflow-hidden">
        <div className="mx-auto max-w-[76rem] px-5 pb-12 pt-32 sm:px-8 md:pt-40">
          <div className="flex items-end gap-4"><Sprite name="server" scale={4} /><p className="px-kicker pb-1">How we host</p></div>
          <h1 data-testid="host-title" className="px-font mt-8 max-w-[16ch] text-[40px] leading-[1.04] text-[#ece8df] sm:text-[64px]">{HOSTING_QUESTION}</h1>
          {v ? (
            <p data-testid="host-lead" className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-[#ece8df]">
              They say with enough data points you can predict what your dog is saying. Same with power cuts. We tracked every outage: {v.dataPoints.toLocaleString('en-US')} data points later, we see most of them coming.
            </p>
          ) : (
            <p className="mt-6 max-w-[42rem] text-[18px] leading-relaxed text-[#ece8df]">Free machines on our own hardware. The data file is missing from this build, so no numbers are shown.</p>
          )}
          {v ? <p data-testid="host-stamp" className="mt-4 font-mono text-[12px] text-[#9a978f]">Data: {v.stamp.from} to {v.stamp.through}, Pakistan time.</p> : null}
          <nav aria-label="On this page" data-md-skip="true" className="mt-8 flex flex-wrap gap-x-5 gap-y-3 font-mono text-[13px] text-[#9a978f]">
            {[['#forecast', 'Forecast'], ['#grid', 'Power cuts'], ['#data', 'The data'], ['#next', 'Next'], ['#support', 'Support']].map(([h, t]) => <a key={h} href={h} className={`${link} inline-flex min-h-[32px] items-center`}>{t}</a>)}
          </nav>
        </div>
      </section>

      {v ? (
        <>
          <section className="mx-auto max-w-[76rem] px-5 pb-14 sm:px-8">
            <ul data-testid="host-stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {f ? <Stat value={`${f.seen}/${f.cuts}`} color={C.mint} label="grid cuts we saw coming" note={`since ${f.sinceDay}`} /> : null}
              <Stat value={v.uptime.since_new_monitor.up_pct} unit="%" color={C.mint} label="uptime" note={`since ${v.uptime.newFrom}`} />
              <Stat value={v.cutEvery} unit="h" color={C.rose} label="between power cuts, on average" note={`${v.grid.cuts} cuts since ${v.grid.from}`} />
              <Stat value={v.dataPoints.toLocaleString('en-US')} color={C.amber} label="data points" note="and counting" />
            </ul>
          </section>

          {f ? (
            <Block id="forecast" kicker="Forecast" sprite="terminal" title={`We saw ${f.seen} of the last ${f.cuts} cuts coming.`}>
              <p className={`mt-6 ${body}`}>
                Our forecast flags the risky hours of the week. Since {f.sinceDay}, {f.seen} of {f.cuts} grid cuts hit a flagged hour, {f.minLead} to {f.maxLead} ahead. Replayed on older data: {f.replay_seen} of {f.replay_cuts}. Not exact. Getting better.
              </p>
              <p className="mt-3 font-mono text-[12px] text-[#5e636c]">Risky = a 1 in {Math.round(1 / f.risky_p)} chance or more; {f.risky_share_pct}% of the week is flagged.</p>
            </Block>
          ) : null}

          <Block id="how" kicker="How we do that" sprite="chip" title="Off cleanly, back on by itself.">
            <p className={`mt-6 ${body}`} data-testid="host-how">
              {PLANNED_STOP_LIVE ? `${PLANNED_STOP} ` : ''}When a long cut runs our reserve low anyway, every machine shuts down cleanly and comes back once power is stable.{v.guardTotal ? ` Our guard has done it ${v.guardTotal} times.` : ''}{PLANNED_STOP_LIVE && v.h.planned_stops?.stops ? ` Planned stops so far: ${v.h.planned_stops.stops}.` : ''}
            </p>
          </Block>

          <Block id="grid" kicker="Fun fact" sprite="block" title={`Electricity goes out every ${v.cutEvery} hours, and we still kept it alive.`}>
            <p className={`mt-6 ${body}`}>{v.grid.cuts} cuts, {Math.round(v.grid.hours_out)} hours in the dark since {v.grid.from}. Uptime since {v.uptime.newFrom}: <span className={strong}>{v.uptime.since_new_monitor.up_pct}%</span>.</p>
            <Fig title="Minutes without grid power, per day" caption={`Longest cut: ${v.grid.longest} on ${v.grid.longestDay}. Grey = no record that day.`}>
              <Bars
                testid="grid-days" unit="minutes" n={v.d.n} max={Math.max(...v.d.grid_out_min.map((x) => x ?? 0))} label="Minutes without grid power per day"
                series={[{ values: v.d.grid_out_min, color: C.rose }]}
                readout={(i) => `${fmtDay(v.dates[i])}: ${v.d.grid_out_min[i] == null ? 'no record' : `${v.d.grid_out_min[i]} min without grid, ${v.d.grid_cuts[i]} cut${v.d.grid_cuts[i] === 1 ? '' : 's'}`}`}
              />
              <Axis a={fmtDay(v.dates[0])} b={fmtDay(v.dates[v.d.n - 1])} />
            </Fig>
            <p className={`mt-8 ${body}`}>Nothing on this planet is perfect. Live checks every two minutes: <a href={STATUS_URL} className={link}>status.logicpacks.io</a>.</p>
          </Block>

          <Block id="data" kicker="The data" sprite="scroll" title="A snapshot of what we've collected.">
            <Fig title="Uptime, day by day" caption={`Since ${v.uptime.newFrom}: ${v.uptime.since_new_monitor.up_pct}% over ${v.uptime.newHours} hours. Earlier days have gaps where the monitor went off with the servers.`}>
              <Bars
                testid="uptime-days" unit="minutes (a full day)" n={v.d.n} max={1440} label="Minutes per day the main server answered, did not answer, or has no record"
                series={[{ values: v.d.up_min, color: C.mint }, { values: v.d.down_min, color: C.rose }, { values: v.d.norecord_min, color: '#3a404b' }]}
                readout={(i) => `${fmtDay(v.dates[i])}: up ${(v.d.up_min[i] / 60).toFixed(1)} h, down ${(v.d.down_min[i] / 60).toFixed(1)} h, no record ${(v.d.norecord_min[i] / 60).toFixed(1)} h`}
              />
              <Axis a={fmtDay(v.dates[0])} b={fmtDay(v.dates[v.d.n - 1])} />
              <Legend items={[[C.mint, 'answered'], [C.rose, 'no answer'], ['#3a404b', 'no record']]} />
            </Fig>
            <Fig title="The last 14 days, hour by hour" caption="Green: every check answered. Amber: some. Red: none. Grey: no record (the old monitor).">
              <HourGrid start={v.h.hourly.start} up={v.h.hourly.up} label="Share of checks the main server answered in each of the last 336 hours" />
            </Fig>
            <p data-testid="host-downloads" className="mt-8 font-mono text-[13px] text-[#9a978f]">
              Download: <a href="/hosting/daily.csv" className={link}>daily.csv</a> · <a href="/hosting/hourly.csv" className={link}>hourly.csv</a> · <a href="/hosting/incidents.csv" className={link}>incidents.csv</a> · <a href="/hosting/summary.json" className={link}>summary.json</a>
            </p>
          </Block>

          <Block id="today" kicker="Today" sprite="server" title="What runs it now.">
            <ul data-testid="host-photos" className="mt-8 grid max-w-[40rem] grid-cols-2 gap-3">
              {PHOTO_SLOTS.map((p) => <Photo key={p.slot} p={p} />)}
            </ul>
            <dl className="mt-8 max-w-[52rem]">
              {HARDWARE.map(([t, d]) => (
                <div key={t} className="grid gap-1 border-t-2 border-[#1a1e25] py-3 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="font-mono text-[12px] uppercase tracking-[0.12em] text-[#efb548]">{t}</dt>
                  <dd className="text-[15px] leading-relaxed text-[#9a978f]">{d}</dd>
                </div>
              ))}
            </dl>
          </Block>
        </>
      ) : null}

      <Block id="next" kicker="Next · planned" sprite="gpu" title="GPUs made people forget about cheap raw compute. We're bringing it back.">
        <ul data-testid="host-next" className={`mt-6 space-y-2 ${body}`}>
          {NEXT_HARDWARE.map((t) => <li key={t} className="border-l-2 border-[#efb548] pl-4">{t}<Tag live={false} /></li>)}
        </ul>
        <h3 className="px-font mt-10 text-[22px] text-[#ece8df]">Raw bare-metal compute, virtualised</h3>
        <ul data-testid="host-we-host" className={`mt-4 space-y-2 ${body}`}>
          {WE_HOST.map(([t, s, href]) => <li key={t} className="border-l-2 border-[#2a2f38] pl-4">{href ? <a href={href} className={link}>{t}</a> : t}<Tag live={s === 'live'} /></li>)}
        </ul>
        <p className={`mt-8 ${body}`} data-md="Want a machine on the new cluster first? Join the waitlist on this page (email only).">Want a machine on the new cluster first?</p>
        <Waitlist />
      </Block>

      <Block id="support" kicker="Support" sprite="block" title="Contribute your RAM and make Sam Altman jealous.">
        <p className={`mt-6 ${body}`} data-md={`Hardware, links or money: write to ${SUPPORT_EMAIL}.`}>Hardware, links or money: every bit goes into the cluster.</p>
        <Support />
      </Block>
    </MinimalShell>
  );
}
