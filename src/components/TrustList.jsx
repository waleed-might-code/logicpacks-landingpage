import { Link } from 'react-router-dom';
import { COMING, LIVE, TRUST } from '../release';
import { mono } from './LabShell';

// "Why trust it": each promise, with "Coming in this release" until its flag is live, and what is true today.
export default function TrustList({ compact = false }) {
  return (
    <ol data-testid="trust-list" className="divide-y divide-line border-y border-line">
      {TRUST.map((t, i) => (
        <li key={t.title} className="grid gap-2 py-5 sm:grid-cols-[3rem_1fr]">
          <span className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</span>
          <div>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-[16px] text-ink">{t.title}</span>
              {!LIVE[t.flag] && <span className="text-[12px] text-faint">{COMING}</span>}
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{t.promise}</p>
            {!compact && !LIVE[t.flag] && <p className="mt-1.5 text-[13px] leading-relaxed text-faint">Today: {t.today}</p>}
          </div>
        </li>
      ))}
      {compact && (
        <li className="py-4">
          <Link to="/trust" className="text-[14px] text-muted underline decoration-line underline-offset-4 hover:text-ink">What is true today, and how to report a problem →</Link>
        </li>
      )}
    </ol>
  );
}
