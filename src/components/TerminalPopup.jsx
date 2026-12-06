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

const STATUS = {
  loading: 'Loading the terminal…',
  'signed-out': 'Read the note in the window and press Start. Free machines run on community hardware; expect outages.',
  creating: 'Creating your machine…',
  starting: 'Starting your machine and the tool…',
  connected: 'Connected.',
  full: '',
  'no-credits': "You've used this month's free hours.",
  limit: '',
  'needs-replace': 'Your free machine runs another image. The window asks before it replaces it (it snapshots first).',
  disconnected: 'The machine stopped or the connection dropped.',
  error: '',
  closed: 'Closed.',
};

export default function TerminalPopup({ tool, onClose }) {
  const [state, setState] = useState('loading');
  const [message, setMessage] = useState('');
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
      setState(d.state);
      setMessage(d.message || (d.step === 'account' ? 'Creating your free account…' : d.step === 'machine' ? 'Creating your machine…' : d.step === 'slow' ? 'Still starting: a first start can take about a minute…' : d.step === 'check' ? 'Checking this browser (a few seconds)…' : ''));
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
  }, [tool.run]);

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
  const status = (state === 'connected' && note) || message || STATUS[state] || '';
  const showSsh = state === 'full' || state === 'error' || state === 'limit' || state === 'no-credits';

  // Portal to <body>: the hero's entrance transforms would otherwise trap a fixed box inside the cards column.
  return createPortal(
    <div className="px-term" data-testid="term-popup" data-state={state}>
      <div className="px-term__scrim" onClick={onClose} aria-hidden="true" />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="term-title" className="px-term__box px-frame">
        <div className="px-term__head">
          <p id="term-title" className="px-font text-[18px] text-[#ECE8DF] sm:text-[22px]">{tool.name}</p>
          <code data-testid="term-cmd" className="px-launch__cmd px-term__cmd"><span aria-hidden="true" className="text-[#efb548]">$ </span>{tool.cmd}</code>
          <button type="button" onClick={copy} className="px-btn px-btn--ghost !px-3 !py-2 !text-[13px]" aria-label={`Copy the ${tool.name} command`}>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <a href={fullTabUrl(tool.run)} target="_blank" rel="noopener" data-testid="term-fulltab" className="px-btn px-btn--ghost !px-3 !py-2 !text-[13px]">
            Open in a full tab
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
          {showSsh ? <span className="ml-1">Over ssh instead: <code className="text-[#ECE8DF]">{tool.cmd}</code></span> : null}
        </p>
        <div ref={host} className="px-term__frame" />
      </div>
    </div>,
    document.body,
  );
}
