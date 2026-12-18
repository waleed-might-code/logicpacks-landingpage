// /reviewers (2026-12-06, Waleed via coordinator): review packs or our machines' security, all in the browser, no CLI.
// The live flow is src/components/ReviewApp.jsx; the server side is the registry's /v1/web/* routes
// (logicpacks-spaces registry/webreview.py) and the machines' run=review terminal (deployd/mreview.py, m-init/review.sh).
// /review redirects here (src/agent.js OLD_REDIRECTS).
import { HELLO_CONTACT, SECURITY_CONTACT } from './release';

export const REVIEW_API = 'https://api.logicpacks.io';
// Cloudflare Turnstile widget "LogicPacks Machines guests" (domains logicpacks.io + machines.techrealm.online)
export const TURNSTILE_SITEKEY = '0x4AAAAAAGimQJ7p4kupfG4J';

export const REVIEWERS = {
  title: 'Review with us',
  lead: 'All in your browser, nothing to install. Review a pack: run it in a live workspace and approve it. Or test how safe our workspaces are.',
  tabs: [['packs', 'Review packs'], ['security', 'Review workspace security']],
  steps: [
    ['Get a handle', 'Pick a handle and sign up right here. Letters, digits and _ only (no hyphens).'],
    ['Passkey or password', 'A passkey is the default: Touch ID, Windows Hello or your phone. No passkey? Use a password of 12 or more characters.'],
    ['Find a pack', 'Search, or pick one of the suggested L2 packs. You only see packs you did not write.'],
    ['Try it live', 'A workspace opens next to the form with the pack in it and review-check typed. Press Enter: it runs the checks 3 times and sends the result to us.'],
    ['Review and approve', 'Paste what you used and what you saw, add notes, then approve or request changes. Approve asks for your passkey or password.'],
    ['Send your reviewer ID', `After your first review you get an ID like rv_k3x9a2. Email it to ${HELLO_CONTACT} so we can verify you.`],
  ],
  rules: [
    'Never review a pack you wrote. The page hides them and the registry refuses them.',
    'Say in your notes if you have a conflict: your own tool, your employer, a client.',
    'Reviews are public under your handle, with how you confirmed them (passkey or password).',
    'Approve needs the check to pass in your workspace. The result and the evidence hash come from the workspace itself, not from what you paste.',
    'Your approvals count toward L3 once we have checked your reviewer ID with you and added you to the reviewer list (api.logicpacks.io/v1/reviewers). We can remove a review or a reviewer.',
  ],
  time: 'About 20 to 30 minutes per pack. Review as many or as few as you like.',
  cli: 'Prefer your own terminal? The CLI still works: uvx logicpacks@latest review <space>/<pack>@<version> --verdict approve (details in /docs).',
  contact: HELLO_CONTACT,
  security: {
    lead: 'Try to break our free workspaces, inside the rules below. A live workspace of your own opens next to the report form.',
    areas: [
      ['sandbox', 'Sandbox escape', 'Workspaces run under gVisor (runtime runsc-lpmvps). Try to reach the host or another workspace from inside yours.'],
      ['network', 'Network', 'Anti-spoofing, outbound rules, the mail and LAN blocks, ping limits. Test from your workspace at low rates.'],
      ['limits', 'Resource limits', 'Disk, RAM, CPU and process limits of your own workspace. Show a limit holds or not, then stop.'],
      ['guests', 'Guest and abuse limits', 'Sign-up rate limits and the human check (Turnstile). A few tries by hand, never many sign-ups.'],
      ['terminal', 'Browser terminal and embed', 'The browser terminal and the workspace embed on logicpacks.io: sign-in, clipboard, links, messages between frames.'],
    ],
    rules: [
      'Your own workspace and your own accounts only.',
      'Never touch other users, their workspaces or data, or any other service on our hosts.',
      'No denial of service and no volume tests: no floods, no load runs, no mass sign-ups.',
      'Stop at the first finding and report it here. Do not go further or keep access.',
      'Findings stay private and go to our security inbox. Only the number of reviews per area is public.',
    ],
    safeHarbour: 'Safe harbour: if you test in good faith within these rules and report to us privately, we will not take action against you. How we handle reports:',
    disclosure: '/docs/security',
    disclosureContact: SECURITY_CONTACT,
  },
};

const HANDLE = /^[a-z][a-z0-9_]{2,29}$/;
export function handleProblem(h) {
  if (!h) return '';
  if (h.includes('-')) return `No hyphens: use _ instead (${h.replace(/-/g, '_')}).`;
  if (/[A-Z]/.test(h)) return 'Lowercase only.';
  if (!/^[a-z]/.test(h)) return 'Start with a letter (a-z).';
  if (/[^a-z0-9_]/.test(h)) return 'Letters, digits and _ only.';
  if (h.length < 3) return 'At least 3 characters.';
  if (!HANDLE.test(h)) return '3 to 30 characters.';
  return '';
}

// The text the terminal shows from the last `review-check` on (the page's "Copy last output").
export function lastOutput(buf) {
  const lines = String(buf || '').split('\n');
  let i = -1;
  for (let k = lines.length - 1; k >= 0; k--) if (/review-check|logicpacks pack check/.test(lines[k])) { i = k; break; }
  const out = (i >= 0 ? lines.slice(i) : lines.slice(-60)).join('\n').replace(/\s+$/, '');
  return out.length > 20000 ? out.slice(-20000) : out;
}

export const REVIEWERS_MD = [
  'All of this works in the browser at https://logicpacks.io/reviewers (sign up, live workspace, review form). Agents: the page needs a person (a passkey or a password, and a human check).',
  'API used by the page (JSON sent as text/plain): POST https://api.logicpacks.io/v1/web/signup, /v1/web/run, /v1/web/review; GET /v1/web/packs?q= lists L2 packs to review; GET /v1/security-reviews shows the public counts per area.',
].join('\n\n');
