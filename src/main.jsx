import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Routes listed in HYDRATE keep their prerendered HTML (scripts/prerender.mjs renders the same <App />) and hydrate it in
// place, so the painted DOM and its LCP image are not thrown away and rebuilt when the bundle runs. On /templates that
// cut phone LCP from ~4.3 s, where the LCP was the client-rebuilt card image. Add a route only after checking it hydrates
// with no React #418/#423 mismatch: /deploy and /v2 mismatch today. Every other route renders from scratch as before.
const HYDRATE = new Set(['/templates', '/', '/packs', '/how-it-works']);
// /packs and /how-it-works checked 2026-12-06 (no #418/#423); pack detail pages still mismatch (spec/usage text), so they re-render.
const hydrates = (p) => HYDRATE.has(p);
const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
if (root.firstElementChild && hydrates(window.location.pathname.replace(/\/$/, '') || '/')) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
