import { memo, useEffect, useState } from 'react';
import { fmtShort, homeNumbers } from '../siteStats';
import { useCountUp, useInView, useReducedMotion } from '../lib/motion';
import { PixelDigit, PixelDigitDefs, PixelNumber } from './Pixel';

// Home numbers (Waleed 2026-12-05). Real data only (public/site-stats.json from scripts/update-stats.py), never rounded up.
// 1. Tokens: "53.2B: have this with the zeros, a large number in one section." Every digit, on split-flap tiles (NovaMotion:
//    Annnimate "Split Flap Board"; Écrin count-up), rolling up in ~2 s, then ticking at our real 7-day average rate
//    ("make the numbers always moving"); screen readers and /index.md get the measured total.
// 2. Requests: the 30-day total and a pixel bar chart of the daily totals.
// The caveats sit behind the * and the Source link (/index.md, "By the numbers").
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}` : '');
const DIGITS = '0123456789'.split('');

const MAX_EXTRAPOLATE_S = 7 * 86400; // a stale stats file holds its last value instead of running away

// One tile: a column of pixel digits that slides to `d`. Memoised, so a tick only re-renders the tiles that change.
const Tile = memo(function Tile({ d, lead }) {
  return (
    <span className="px-flap__d" data-lead={lead ? 'true' : 'false'}>
      <span style={{ transform: `translateY(${-d * 1.08}em)` }}>
        {DIGITS.map((n) => <b key={n}><PixelDigit d={n} /></b>)}
      </span>
    </span>
  );
});

// Every position is present from the start (an odometer), so nothing shifts while it counts or ticks. Comma groups never
// split; on a phone they wrap to two lines so the digits stay large. `width` = digits of the largest value it can show.
function Flap({ value, width }) {
  const now = Math.floor(value).toString().padStart(width, '0');
  const firstSig = now.search(/[1-9]/);
  const groups = [];
  for (let end = width; end > 0; end -= 3) groups.unshift([Math.max(0, end - 3), end]);
  return (
    <p className="px-flap" aria-hidden="true" data-md-skip="true">
      {groups.map(([from, to], gi) => (
        <span key={gi} className="px-flap__g">
          {[...now.slice(from, to)].map((ch, j) => {
            const pos = from + j;
            return <Tile key={pos} d={Number(ch)} lead={firstSig === -1 || pos < firstSig} />;
          })}
          {gi < groups.length - 1 ? <span className="px-flap__sep">,</span> : null}
        </span>
      ))}
    </p>
  );
}

const fmtDate = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '');

export function Tokens() {
  const nums = homeNumbers();
  // once: false, so the ticker stops while the section is off-screen.
  const [ref, inView] = useInView({ once: false, rootMargin: '0px 0px -25% 0px' });
  const reduced = useReducedMotion();
  const tk = nums?.tokens;
  const total = tk?.value ?? 0;
  const rate = tk?.ratePerSec > 0 ? tk.ratePerSec : 0;
  const t0 = tk?.measuredAt ? Date.parse(tk.measuredAt) : NaN;
  // Live estimate: the measured total plus our real average rate (last 7 full days) times the time since it was measured.
  const liveAt = (ms) => (rate && Number.isFinite(t0) ? total + rate * Math.min(Math.max((ms - t0) / 1000, 0), MAX_EXTRAPOLATE_S) : total);
  const [start] = useState(() => (typeof window === 'undefined' ? total : Math.floor(liveAt(Date.now()))));
  const v = useCountUp(start, inView, { duration: 2000 });
  const [live, setLive] = useState(null);
  const counted = v >= start;
  useEffect(() => {
    if (reduced || !rate || !inView || !counted) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) setLive(Math.floor(liveAt(Date.now())));
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, rate, inView, counted]);
  if (!tk) return null;
  const shown = reduced ? total : live ?? v;
  const width = Math.floor(liveAt(t0 + MAX_EXTRAPOLATE_S * 1000)).toString().length;
  const exact = Math.floor(total).toLocaleString('en-US');
  const note = rate && tk.measuredAt
    ? `Measured total as of ${fmtDate(tk.measuredAt)}, ticking at our average rate over the last 7 days; an estimate between measurements. ${tk.caveat}`
    : tk.caveat;
  return (
    <section id="numbers" ref={ref} aria-labelledby="tokens-title" className="lp-snap relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24">
      <div className="mx-auto w-full max-w-[90rem] px-3 sm:px-8">
        <PixelDigitDefs />
        <h2 id="tokens-title" className="px-kicker text-center">By the numbers</h2>
        <div className="mt-10" data-testid="stat-tokens" data-live={live != null ? 'true' : 'false'}>
          <span className="sr-only">{exact} </span>
          <Flap value={shown} width={width} />
          <p className="mt-8 text-center text-[18px] text-[#C9C5BC] sm:text-[22px]">
            <span className="px-font">tokens built with AI</span>
            <a
              href={nums.source}
              className="ml-1 align-super text-[14px] text-[#efb548] no-underline hover:underline"
              aria-label={`Footnote: ${note}. Source details.`}
              title={note}
            >
              *
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

function Bars({ daily, inView }) {
  const max = Math.max(...daily.map((d) => d.requests), 1);
  const lo = Math.min(...daily.map((d) => d.requests));
  const n = daily.length;
  const H = 32; // art pixels tall; bars snap to whole pixels
  return (
    <figure className="mt-10">
      <svg
        data-testid="requests-bars"
        role="img"
        aria-label={`Requests per day, ${day(daily[0].date)} to ${day(daily[n - 1].date)}: between ${fmtShort(lo, { kDecimals: true })} and ${fmtShort(max, { kDecimals: true })} a day.`}
        viewBox={`0 0 ${n * 4} ${H}`}
        preserveAspectRatio="none"
        className="px-bars block h-[140px] w-full sm:h-[200px]"
        data-in={inView ? 'true' : 'false'}
      >
        {daily.map((d, i) => {
          const h = Math.max(1, Math.round((d.requests / max) * H));
          return (
            <rect
              key={d.date}
              className="lp-dbar"
              x={i * 4 + 0.5}
              y={H - h}
              width="3"
              height={h}
              fill={i === n - 1 ? '#efb548' : i % 2 ? '#8a877f' : '#a19e95'}
              style={{ '--d': `${i * 30}ms`, transformBox: 'fill-box' }}
            >
              <title>{`${day(d.date)}: ${fmtShort(d.requests, { kDecimals: true })} requests`}</title>
            </rect>
          );
        })}
      </svg>
      <figcaption className="mt-3 flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E6C68]">
        <span>{day(daily[0].date)}</span>
        <span>{day(daily[n - 1].date)}</span>
      </figcaption>
    </figure>
  );
}

export function Requests() {
  const nums = homeNumbers();
  const [ref, inView] = useInView({ rootMargin: '0px 0px -20% 0px' });
  const req = useCountUp(nums?.requests?.value ?? 0, inView);
  if (!nums?.requests) return null;
  return (
    <section id="requests" ref={ref} aria-labelledby="requests-title" className="lp-snap relative flex min-h-[100svh] items-center">
      <div className="mx-auto w-full max-w-[64rem] px-5 py-24 sm:px-8">
        <h2 id="requests-title" className="sr-only">Requests</h2>
        <div data-testid="stat-requests">
          <p className="leading-[0.9] text-[#ECE8DF] text-[clamp(84px,20vw,200px)]">
            <span className="sr-only">{fmtShort(nums.requests.value)}</span>
            <span className="inline-block min-w-[4.2ch]"><PixelNumber text={fmtShort(Math.floor(req)) ?? "0"} /></span>
          </p>
          <p className="mt-4 text-[18px] text-[#C9C5BC] sm:text-[22px]"><span className="px-font">{nums.requests.label}</span></p>
        </div>
        {nums.requests.daily.length > 1 ? <Bars daily={nums.requests.daily} inView={inView} /> : null}
        <p className="mt-12 text-[13px]">
          <a href={nums.source} className="font-mono text-[#8C8A85] underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">Source</a>
        </p>
      </div>
    </section>
  );
}
