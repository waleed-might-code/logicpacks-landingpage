import { fmtShort, homeNumbers } from '../siteStats';
import { useCountUp, useInView } from '../lib/motion';

// Home numbers (Waleed 2026-12-05). Real data only (public/site-stats.json from scripts/update-stats.py), never rounded up.
// 1. Tokens: "53.2B: have this with the zeros, a large number in one section." Every digit of the stored total,
//    on split-flap tiles (NovaMotion: Annnimate "Split Flap Board"; Écrin count-up), rolling up from zero in ~2 s.
// 2. Requests: the 30-day total and a pixel bar chart of the daily totals.
// The caveats sit behind the * and the Source link (/index.md, "By the numbers").
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}` : '');
const DIGITS = '0123456789'.split('');

// "53,226,214,888" with every position present from the start (an odometer), so nothing shifts while it counts.
// Comma groups never split; on a phone they wrap to two lines so the digits stay large.
function Flap({ value, target }) {
  const groups = Math.floor(target).toLocaleString('en-US').split(',');
  const now = Math.floor(value).toString().padStart(Math.floor(target).toString().length, '0');
  const firstSig = now.search(/[1-9]/);
  let k = 0;
  return (
    <p className="px-flap" aria-hidden="true" data-md-skip="true">
      {groups.map((g, gi) => (
        <span key={gi} className="px-flap__g">
          {[...g].map(() => {
            const pos = k++;
            const d = Number(now[pos]);
            return (
              <span key={pos} className="px-flap__d" data-lead={firstSig === -1 || pos < firstSig ? 'true' : 'false'}>
                <span style={{ transform: `translateY(${-d * 1.08}em)` }}>
                  {DIGITS.map((n) => <b key={n}>{n}</b>)}
                </span>
              </span>
            );
          })}
          {gi < groups.length - 1 ? <span className="px-flap__sep">,</span> : null}
        </span>
      ))}
    </p>
  );
}

export function Tokens() {
  const nums = homeNumbers();
  const [ref, inView] = useInView({ rootMargin: '0px 0px -25% 0px' });
  const target = nums?.tokens?.value ?? 0;
  const v = useCountUp(target, inView, { duration: 2000 });
  if (!nums?.tokens) return null;
  const exact = Math.floor(target).toLocaleString('en-US');
  return (
    <section id="numbers" ref={ref} aria-labelledby="tokens-title" className="lp-snap relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24">
      <div className="mx-auto w-full max-w-[90rem] px-3 sm:px-8">
        <h2 id="tokens-title" className="px-kicker text-center">By the numbers</h2>
        <div className="mt-10" data-testid="stat-tokens">
          <span className="sr-only">{exact} </span>
          <Flap value={v} target={target} />
          <p className="mt-8 text-center text-[18px] text-[#C9C5BC] sm:text-[22px]">
            <span className="px-font">tokens built with AI</span>
            <a
              href={nums.source}
              className="ml-1 align-super text-[14px] text-[#efb548] no-underline hover:underline"
              aria-label={`Footnote: ${nums.tokens.caveat}. Source details.`}
              title={nums.tokens.caveat}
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
          <p className="px-font tabular-nums leading-[0.9] text-[#ECE8DF] text-[clamp(84px,20vw,200px)]">
            <span className="inline-block min-w-[4.2ch]">{fmtShort(Math.floor(req))}</span>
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
