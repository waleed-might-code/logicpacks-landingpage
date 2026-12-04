import { useEffect, useState } from 'react';
import { fetchLiveStats } from '../stats';

// Live registry stats only (public-approved packs). No static fallback: old or private numbers are never shown.
export default function useStats() {
  const [stats, setStats] = useState(null);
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
