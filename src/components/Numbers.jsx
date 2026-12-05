import { fmtShort, homeNumbers } from '../siteStats';
import { useCountUp, useInView } from '../lib/motion';

// Home numbers (Waleed 2026-12-05: "enlarged numbers, actually shown, rising up gradually ... a bar graph for requests").
// Real data only (public/site-stats.json from scripts/update-stats.py), rounded down. The caveats live behind the
// footnote and the Source link (/index.md, "By the numbers"); the cards carry only the number and a short label.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}` : '');
const big = 'font-display tabular-nums leading-[0.9] tracking-[-0.04em] text-[#ECE8DF] text-[clamp(84px,19vw,176px)]';

function Bars({ daily, inView }) {
  const max = Math.max(...daily.map((d) => d.requests), 1);
  const lo = Math.min(...daily.map((d) => d.requests));
  const n = daily.length;
  const w = 100 / n;
  return (
    <figure className="mt-8">
      <svg
        data-testid="requests-bars"
        role="img"
        aria-label={`Requests per day, ${day(daily[0].date)} to ${day(daily[n - 1].date)}: between ${fmtShort(lo, { kDecimals: true })} and ${fmtShort(max, { kDecimals: true })} a day.`}
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="block h-[110px] w-full sm:h-[140px]"
        data-in={inView ? 'true' : 'false'}
      >
        {daily.map((d, i) => {
          const h = Math.max(0.6, (d.requests / max) * 40);
          return (
            <rect
              key={d.date}
              className="lp-dbar"
              x={i * w + w * 0.18}
              y={40 - h}
              width={w * 0.64}
              height={h}
              rx="0.4"
              fill={i === n - 1 ? '#efb548' : 'rgba(236,232,223,0.55)'}
              style={{ '--d': `${i * 28}ms`, transformBox: 'fill-box' }}
            >
              <title>{`${day(d.date)}: ${fmtShort(d.requests, { kDecimals: true })} requests`}</title>
            </rect>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#6E6C68]">
        <span>{day(daily[0].date)}</span>
        <span>{day(daily[n - 1].date)}</span>
      </figcaption>
    </figure>
  );
}

function Stat({ n, children, foot, testid }) {
  return (
    <div data-testid={testid}>
      <p className={big}>
        <span className="inline-block min-w-[4.6ch]">{n}</span>
      </p>
      <p className="mt-4 text-[17px] text-[#C9C5BC] sm:text-[19px]">
        {children}
        {foot}
      </p>
    </div>
  );
}

export default function Numbers() {
  const nums = homeNumbers();
  const [ref, inView] = useInView({ rootMargin: '0px 0px -20% 0px' });
  const tok = useCountUp(nums?.tokens?.value ?? 0, inView);
  const req = useCountUp(nums?.requests?.value ?? 0, inView);
  if (!nums) return null;
  return (
    <section id="numbers" ref={ref} aria-labelledby="numbers-title" className="lp-snap relative flex min-h-[100svh] items-center">
      <div className="mx-auto w-full max-w-[72rem] px-5 py-24 sm:px-8">
        <h2 id="numbers-title" className="font-mono text-[12px] uppercase tracking-[0.18em] text-[#8C8A85]">By the numbers</h2>
        <div className="mt-10 grid gap-16 md:grid-cols-2 md:gap-12">
          {nums.tokens ? (
            <Stat
              testid="stat-tokens"
              n={fmtShort(Math.floor(tok))}
              foot={
                <a
                  href={nums.source}
                  className="ml-1 align-super text-[13px] text-[#efb548] no-underline hover:underline"
                  aria-label={`Footnote: ${nums.tokens.caveat}. Source details.`}
                  title={nums.tokens.caveat}
                >
                  *
                </a>
              }
            >
              {nums.tokens.label}
            </Stat>
          ) : null}
          {nums.requests ? (
            <div>
              <Stat testid="stat-requests" n={fmtShort(Math.floor(req))}>{nums.requests.label}</Stat>
              {nums.requests.daily.length > 1 ? <Bars daily={nums.requests.daily} inView={inView} /> : null}
            </div>
          ) : null}
        </div>
        <p className="mt-12 text-[13px]">
          <a href={nums.source} className="text-[#8C8A85] underline decoration-[#3A3E48] underline-offset-4 hover:text-[#ECE8DF]">Source</a>
        </p>
      </div>
    </section>
  );
}
