import { Link } from 'react-router-dom';
import { TRUST, trustItem } from '../release';
import { mono } from './LabShell';

// "Why trust it": each item as it stands (the full promise once its part is live, else the plain fact).
export default function TrustList({ compact = false }) {
  return (
    <ol data-testid="trust-list" className="divide-y divide-line border-y border-line">
      {TRUST.map(trustItem).map((t, i) => (
        <li key={t.title} className="grid gap-2 py-5 sm:grid-cols-[3rem_1fr]">
          <span className={`${mono} text-faint`}>{String(i + 1).padStart(2, '0')}</span>
          <div>
            <span className="text-[16px] text-ink">{t.title}</span>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{t.text}</p>
          </div>
        </li>
      ))}
      {compact && (
        <li className="py-4">
          <Link to="/trust" className="text-[14px] text-muted underline decoration-line underline-offset-4 hover:text-ink">Why trust it, and how to report a problem →</Link>
        </li>
      )}
    </ol>
  );
}
