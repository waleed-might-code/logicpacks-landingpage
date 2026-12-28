import { useEffect, useRef, useState } from 'react';
import HostInfo from './HostInfo';
import { createPortal } from 'react-dom';
import { EMBED_SCRIPT, fullTabUrl } from '../machines';

// Pop-up terminal for a launch card (Waleed 2026-12-05). Nothing of this loads before a card is opened: this module is a
// lazy chunk, and the embed script is injected on first open. The Machines agent's embed draws the terms, the outage note
// and the Start button inside the frame; we only mirror its real states (lpm-state events) in one status line, keep the
// command visible with Copy and "Open in a full tab", and offer Reconnect / the ssh fallback where the state calls for it.
// Closing removes the element; the machine keeps running until it idles out, and reopening reattaches (frame cookie).
let scriptPromise = null;
function loadEmbed() {
  if (typeof customElements !== 'undefined' && customElements.get('lp-machine')) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = EMBED_SCRIPT;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null;
        reject(new Error('embed script failed'));
      };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

// The pop-up never shows a raw state or error code (Waleed's screenshot 2026-12-06: "origin_offline Over ssh instead").
// Every embed state and code maps to a sentence; anything unknown gets a plain fallback.
export const MAINTENANCE = "We're doing maintenance. Your workspace and files are safe. Back in a minute or two.";
export const STATUS_URL = 'https://status.logicpacks.io';
const MAINT_CODES = new Set(['maintenance', 'offline', 'origin_offline', 'origin_down', 'origin_unreachable', 'upstream_down', 'bad_gateway', 'gateway_timeout', 'unavailable', 'service_unavailable', 'restarting', 'down']);
const CODE_TEXT = {
  rate_limited: 'Too many tries from this network right now. Wait a minute and try again.',
  limit: 'This network or browser has reached today\'s free sign-up limit. Use the command above, or try again tomorrow.',
  full: 'All workspaces are busy right now. Try again in a few minutes.',
  no_credits: "No workspace time left. Use an invite code or add credits.",
  timeout: 'The workspace is taking longer than usual to answer. Retrying…',
  network: 'The connection dropped. Check your internet and try again.',
  auth: 'Your session expired. Press Start in the window to sign in again.',
  unauthorized: 'Your session expired. Press Start in the window to sign in again.',
};
const GENERIC = 'Something went wrong starting the workspace. Try again, or open it in a full tab.';
const looksLikeCode = (t) => /^[\w.:-]+$/.test(String(t || '').trim()) || /^(error|err|code)[:\s]/i.test(String(t || '').trim());
const norm = (t) => String(t || '').trim().toLowerCase().replace(/[-\s]+/g, '_');
export const isMaintenance = (state, msg, code) => [state, code, looksLikeCode(msg) ? msg : ''].some((v) => MAINT_CODES.has(norm(v)));
// What the status line says for an lpm-state detail: the embed's own sentence when it sends one, else ours.
// The terminal is visible from the click (Machines embed 2026-12-06), so states it already shows need no text over it.
const QUIET = new Set(['account', 'machine']);
export function statusText(state, msg, code, step) {
  if (isMaintenance(state, msg, code)) return msg && !looksLikeCode(msg) && state === 'maintenance' ? msg : MAINTENANCE;
  if ((state === 'starting' || state === 'creating') && QUIET.has(step)) return '';
  if (state === 'reconnecting') return 'Reconnecting…';
  if (state === 'link-ready') return '';
  if (state === 'starting' && step === 'opening') return msg && !looksLikeCode(msg) ? msg : 'Opening the page…';
  if (msg && !looksLikeCode(msg)) return msg;
  const c = norm(looksLikeCode(msg) ? msg : code);
  if (c && CODE_TEXT[c]) return CODE_TEXT[c];
  if (Object.prototype.hasOwnProperty.call(STATUS, state)) return STATUS[state] || (state === 'error' ? GENERIC : '');
  return GENERIC;
}

const STATUS = {
  loading: 'Loading the terminal…',
  'signed-out': 'Read the note in the window and press Start. If something goes wrong, your work is kept and you can come back.',
  creating: 'Creating your workspace…',
  starting: 'Starting your workspace and the tool…',
  connected: 'Connected.',
  full: 'All workspaces are busy right now. Try again in a few minutes.',
  'no-credits': "No workspace time left. Use an invite code or add credits.",
  limit: "This network or browser has reached today's free sign-up limit. Use the command above, or try again tomorrow.",
  'needs-replace': 'Your workspace runs another image. The window asks before it replaces it (it snapshots first).',
  disconnected: 'The workspace stopped or the connection dropped.',
  error: '',
  maintenance: MAINTENANCE,
  closed: 'Closed.',
};

export default function TerminalPopup({ tool, onClose }) {
  const [state, setState] = useState('loading');
  const [message, setMessage] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('');
  const [statusUrl, setStatusUrl] = useState(STATUS_URL);
  const [openLink, setOpenLink] = useState(null); // { what, url }: Jupyter's "Open notebook" (refreshed every 8 min)
  const [retry, setRetry] = useState(0);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');
  const dialog = useRef(null);
  const host = useRef(null);
  const machine = useRef(null);
  const closeBtn = useRef(null);

  // Mount the embed element (after the script) and listen to its states.
  useEffect(() => {
    let alive = true;
    const onState = (e) => {
      const d = e.detail || {};
      if (!d.state) return;
      if (d.state === 'link-ready' && d.url) setOpenLink({ what: d.what || 'notebook', url: d.url });
      setState(String(d.state));
      setStep(d.step || '');
      setCode(d.code || d.error || '');
      if (d.status_url && /^https:\/\//.test(d.status_url)) setStatusUrl(d.status_url);
      setMessage(d.message || (d.step === 'account' ? 'Creating your free account…' : d.step === 'machine' ? 'Creating your workspace…' : d.step === 'slow' ? 'Still starting: a first start can take about a minute…' : d.step === 'check' ? 'Checking this browser (a few seconds)…' : ''));
    };
    loadEmbed()
      .then(() => {
        if (!alive || !host.current) return;
        const el = document.createElement('lp-machine');
        el.setAttribute('run', tool.run);
        el.setAttribute('source', 'home');
        el.setAttribute('chrome', 'min'); // our header already has Copy, full tab and Close
        el.addEventListener('lpm-state', onState);
        machine.current = el;
        host.current.replaceChildren(el);
      })
      .catch(() => {
        if (alive) {
          setState('error');
          setMessage('The terminal could not load. Use the command above, or open it in a full tab.');
        }
      });
    return () => {
      alive = false;
      const el = machine.current;
      if (el) {
        el.removeEventListener('lpm-state', onState);
        el.remove();
      }
      machine.current = null;
    };
  }, [tool.run, retry]);

  // The embed also posts {lpm:"state"|"link"} from its own origin: the notebook link and its 8-minute refresh.
  useEffect(() => {
    const origin = new URL(EMBED_SCRIPT).origin;
    const onMsg = (e) => {
      if (e.origin !== origin || !e.data || typeof e.data !== 'object') return;
      const d = e.data;
      if ((d.lpm === 'link' || (d.lpm === 'state' && d.state === 'link-ready')) && typeof d.url === 'string' && /^https:\/\//.test(d.url)) {
        setOpenLink({ what: d.what || 'notebook', url: d.url });
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Maintenance: retry on our own every 20 s (the machine and files are safe; the restart takes a minute or two).
  const maint = isMaintenance(state, message, code);
  const selfRetry = maint && state !== 'maintenance';
  useEffect(() => {
    if (!selfRetry) return undefined;
    const t = setTimeout(() => setRetry((n) => n + 1), 20000);
    return () => clearTimeout(t);
  }, [selfRetry, retry]);

  // Phones: size the box to the visible viewport, so the on-screen keyboard never covers the prompt.
  useEffect(() => {
    const vv = window.visualViewport;
    const box = dialog.current;
    if (!vv || !box) return undefined;
    const fit = () => {
      box.style.setProperty('--vvh', `${Math.round(vv.height)}px`);
      box.style.setProperty('--vvt', `${Math.round(vv.offsetTop)}px`);
    };
    fit();
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    return () => {
      vv.removeEventListener('resize', fit);
      vv.removeEventListener('scroll', fit);
    };
  }, []);

  // Some tools paint nothing for a while after the machine connects (OpenCode's first start): say so for 40 s.
  useEffect(() => {
    if (state !== 'connected' || !tool.startNote) return undefined;
    setNote(tool.startNote);
    const t = setTimeout(() => setNote(''), 40000);
    return () => clearTimeout(t);
  }, [state, tool.startNote]);

  // Escape closes, focus stays inside while open, and the page behind does not scroll.
  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialog.current) return;
      const f = [...dialog.current.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])')];
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = overflow;
    };
  }, [onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tool.cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the command is selectable text */
    }
  };
  const status = (state === 'connected' && note) || statusText(state, message, code, step);
  const showSsh = !maint && (state === 'full' || state === 'error' || state === 'limit' || state === 'no-credits');

  // Portal to <body>: the hero's entrance transforms would otherwise trap a fixed box inside the cards column.
  return createPortal(
    <div className="px-term" data-testid="term-popup" data-state={state}>
      <div className="px-term__scrim" onClick={onClose} aria-hidden="true" />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="term-title" className="px-term__box px-frame">
        <div className="px-term__head">
          <p id="term-title" className="px-font text-[18px] text-[#ECE8DF] sm:text-[22px]">{tool.name}</p>
          <code data-testid="term-cmd" className="px-launch__cmd px-term__cmd"><span aria-hidden="true" className="text-[#efb548]">$ </span>{tool.cmd}</code>
          {openLink ? (
            <a href={openLink.url} target="_blank" rel="noopener" data-testid="term-openlink" aria-label={`Open ${openLink.what}`} className="px-btn !px-3 !py-2 !text-[13px]">
              <span className="px-term__long">Open {openLink.what}</span><span className="px-term__short" aria-hidden="true">{openLink.what.replace(/^./, (c) => c.toUpperCase())}</span>
            </a>
          ) : null}
          <button type="button" onClick={copy} className="px-btn px-btn--ghost !px-3 !py-2 !text-[13px]" aria-label={`Copy the ${tool.name} command`}>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <a href={fullTabUrl(tool.run)} target="_blank" rel="noopener" data-testid="term-fulltab" aria-label="Open in a full tab" className="px-btn px-btn--ghost !px-3 !py-2 !text-[13px]">
            <span className="px-term__long">Open in a full tab</span><span className="px-term__short" aria-hidden="true">Full tab</span>
          </a>
          <button ref={closeBtn} type="button" onClick={onClose} className="px-btn !px-3 !py-2 !text-[13px]" aria-label="Close the terminal">
            Close
          </button>
        </div>
        <p className="px-term__status" role="status" aria-live="polite" data-testid="term-status">
          {status}
          {state === 'signed-out' && !message ? <HostInfo newTab /> : null}
          {state === 'disconnected' ? (
            <button type="button" className="ml-3 underline" onClick={() => machine.current?.reconnect?.()}>Reconnect</button>
          ) : null}
          {maint ? <> <a href={statusUrl} target="_blank" rel="noopener" className="ml-1 underline">Live status</a>{selfRetry ? <span className="ml-2 text-[#6f6e68]">Retrying on its own.</span> : null}</> : null}
          {showSsh ? <span className="ml-1">Over ssh instead: <code className="text-[#ECE8DF]">{tool.cmd}</code> <a href={fullTabUrl(tool.run)} target="_blank" rel="noopener" className="ml-1 underline">No ssh? Open in browser</a></span> : null}
        </p>
        <div ref={host} className="px-term__frame" />
      </div>
    </div>,
    document.body,
  );
}
