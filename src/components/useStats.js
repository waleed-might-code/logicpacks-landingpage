import { useEffect, useState } from 'react';
import { STATIC_STATS, fetchLiveStats } from '../stats';

export default function useStats() {
  const [stats, setStats] = useState(STATIC_STATS);
  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 5000);
    fetchLiveStats(ctrl.signal).then((s) => s && setStats(s), () => {});
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, []);
  return stats;
}
