import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Prerendered pages keep their HTML (scripts/prerender.mjs renders the same <App />) and hydrate it in place, so the
// painted DOM and its LCP element are not thrown away and rebuilt when the bundle runs (/how-it-works phone LCP
// 5.6 s -> 1.6 s, 2026-12-06). A page hydrates only when its canonical URL is this address (a fallback shell, such as
// /packs/_pack.html for a pack published after the build or the 404 page, renders from scratch) and it is not in
// NO_HYDRATE. Every prerendered route was checked for React #418/#423 on 2026-12-06 (localStorage lp-hydrate-all=1
// forces hydration for that check); /v2 still mismatches.
const NO_HYDRATE = new Set(['/v2']); // /deploy hydrates cleanly since the deploy-page merge (2026-12-06)
const norm = (p) => p.replace(/\/$/, '') || '/';
const hydrates = (p) => {
  try { if (localStorage.getItem('lp-hydrate-all') === '1') return true; } catch { /* storage blocked */ }
  if (NO_HYDRATE.has(p)) return false;
  const c = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
  try { return !!c && norm(new URL(c, window.location.href).pathname) === p; } catch { return false; }
};
const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
if (root.firstElementChild && hydrates(norm(window.location.pathname))) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
