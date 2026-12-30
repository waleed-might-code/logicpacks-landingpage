import { freeCommitment } from '../release';
import Email from '../components/Email';
import { OPERATOR_SENTENCE } from '../spacesMd';
import { Link } from 'react-router-dom';
import { container } from '../components/Section';
import { useEffect, useState } from 'react';
import { MAIL, TALK } from '../talk';
import { COMPANY, DEVELOPER, LEGAL_EFFECTIVE, LINKS, PRIVACY_EFFECTIVE } from '../site';
import MEASURE from '../../measure.config.json';

// Plain, short privacy policy and terms. Both name the operator and are also
// prerendered to static HTML at build time (scripts/prerender.mjs), so they read
// the same without JavaScript.

const operator = `${COMPANY.name} (${COMPANY.form}), ${COMPANY.city}, ${COMPANY.country}`;

function Contact() {
  return (
    <>
      <Email address="hello@logicpacks.io" className="text-ink underline decoration-line underline-offset-4" /> or WhatsApp{' '}
      <a href={COMPANY.whatsappUrl} className="text-ink underline decoration-line underline-offset-4">
        {COMPANY.whatsapp}
      </a>
    </>
  );
}

function Operator() {
  return (
    <p>
      {OPERATOR_SENTENCE} {COMPANY.licence}. Address: {COMPANY.address}. Software developed by{' '}
      <a href={DEVELOPER.url} className="text-ink underline decoration-line underline-offset-4">
        {DEVELOPER.name}
      </a>
      . Contact:{' '}
      <Contact />.
    </p>
  );
}

function Page({ title, children, other, effective = LEGAL_EFFECTIVE }) {
  return (
    <article className={`${container} max-w-[760px] pb-24 pt-14 sm:pt-20`}>
      <h1 className="text-[28px] font-normal leading-[1.15] tracking-[-0.02em] sm:text-[34px]">{title}</h1>
      <p className="mt-2 font-mono text-[12px] text-faint">Effective {effective}</p>
      <div className="legal mt-10 space-y-8 text-[14px] leading-[1.65] text-muted">{children}</div>
      <p className="mt-12 text-[13px] text-faint">
        See also <Link to={other.to} className="text-ink underline decoration-line underline-offset-4">{other.label}</Link>.
      </p>
    </article>
  );
}

function Part({ title, children, id }) {
  return (
    <section id={id} className={id ? 'scroll-mt-24' : undefined}>
      <h2 className="text-[15px] font-medium text-ink">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

// Turning the pixel off removes what Meta's script kept in this browser, not only its two cookies
// (r4-site-meta-pixel-optout-localstorage: multiFbc held the ad click id). scripts/measure/measure.js does the same.
export const PIXEL_KEYS = ['multiFbc', 'lastExternalReferrer', 'lastExternalReferrerTime'];
export function forgetPixel() {
  for (const k of PIXEL_KEYS) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch { /* blocked */ } }
  const h = window.location.hostname.split('.');
  for (const c of ['_fbp', '_fbc']) for (const d of ['', ...h.slice(1).map((_, i) => `; domain=.${h.slice(i).join('.')}`)]) document.cookie = `${c}=; path=/; max-age=0${d}`;
}

// This browser's answer (localStorage lp-ads = yes | no). The script on the page (scripts/measure/measure.js) does the rest.
function AdChoice() {
  const [v, setV] = useState(null);
  useEffect(() => {
    try { setV(navigator.globalPrivacyControl ? 'gpc' : localStorage.getItem('lp-ads') || ''); } catch { setV(''); }
    if (window.location.hash === '#ads') document.getElementById('ads')?.scrollIntoView();
  }, []);
  if (v === null) return null;
  if (v === 'gpc') return <p data-md-skip="true" role="status" className="text-ink">Your browser sends Global Privacy Control, so the pixel is off here.</p>;
  const set = (n) => {
    try { localStorage.setItem('lp-ads', n); } catch { return; }
    if (n === 'no') forgetPixel();
    window.dispatchEvent(new CustomEvent('lp-ads', { detail: n }));
    setV(n);
  };
  const btn = 'mr-2 border border-line px-3 py-2 text-ink';
  return (
    <p data-md-skip="true">
      <button type="button" className={btn} onClick={() => set('no')}>Turn off</button>
      <button type="button" className={btn} onClick={() => set('yes')}>Allow</button>
      <span role="status">{v === 'no' ? 'The pixel is off in this browser.' : v === 'yes' ? 'You allowed the pixel in this browser.' : 'You have not chosen in this browser.'}</span>
    </p>
  );
}

export function Privacy() {
  return (
    <Page title="Privacy" effective={PRIVACY_EFFECTIVE} other={{ to: LINKS.terms, label: 'the terms' }}>
      <Part title="Who we are">
        <Operator />
      </Part>
      <Part title="What stays on your machine">
        <ul className="list-disc space-y-1 pl-5">
          <li>Your API key values: encrypted in a local vault (~/.logicpacks). The master key sits in your operating system&rsquo;s keychain.</li>
          <li>Your preferences and notes (your ledger): local, unless you sync a ledger or invite someone to it.</li>
          <li>The work itself: packs run on your own computer or on machines you choose.</li>
          <li>Run logs, under ~/.logicpacks on your machine.</li>
        </ul>
      </Part>
      <Part title="What the registry stores">
        <ul className="list-disc space-y-1 pl-5">
          <li>Your @handle and the public key of each machine you sign in from.</li>
          <li>Metadata for the spaces and packs you push, and the pack files you push (scanned for secrets first).</li>
          <li>Invites, grants and masked key details: name, a hint that is only …*** (no characters of the key), provider, owner and host.</li>
          <li>Request logs with method, path, status and time only, kept for a short time to run the service.</li>
          <li>Usage counts: one hashed address per pack per day, never the address itself.</li>
        </ul>
      </Part>
      <Part title="Workspaces, deployed apps and GPUs" id="hosted">
        <ul className="list-disc space-y-1 pl-5">
          <li>Your email, @handle and ssh public keys; your workspaces, their snapshots and archives; your plan, credit balance and use.</li>
          <li>The IP address of new workspace sign-ups, to limit abuse.</li>
          <li>Deploy logs, and the environment values you set for a deployed app, kept on the server that runs the app.</li>
          <li>For a GPU grant request: a hash of your IP address, never the address itself.</li>
          <li>Payments: you enter card details on the payment provider&rsquo;s card page; we receive the payment&rsquo;s state, never your card number.</li>
        </ul>
      </Part>
      <Part title="What we never store">
        <p className="mb-3 text-ink">We never store your keys. Your real key never leaves your machine: calls made with a guest's key are made from your machine, so access pauses when your machine is offline.</p>
        <p>
          Key values, never: not in the registry, a log, a ticket or a file we hold. We do not store or proxy your model logins; your agent runs on
          your own Claude Code, Codex or other subscription on your machine.
        </p>
      </Part>
      <Part title="The remote connector">
        <p>
          An MCP client can use the public tools of mcp.logicpacks.io (search and read public packs, convert a public repo) without an account. For private tools it signs in with OAuth as your @handle and can share packs; running
          stays on your machine.
        </p>
      </Part>
      {MEASURE.on && (
        <Part title="Ads and the Meta pixel" id="ads">
          <p>
            We use the Meta pixel, a script from Meta (Facebook and Instagram), to learn whether our ads work. It runs on the public pages of
            logicpacks.io: the home page, pricing, grants, docs, the course, packs and similar pages.
          </p>
          <p>It tells Meta three things:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>that a page was opened;</li>
            <li>that a button that opens a workspace was clicked;</li>
            <li>that a grant or waitlist form was sent, and for which program.</li>
          </ul>
          <p>
            With that, Meta receives your IP address, your browser and screen details, and the address of the page. If you came from an ad,
            it also gets the ad&rsquo;s click code. The pixel keeps two cookies on logicpacks.io, _fbp and _fbc. We never send Meta your email, your @handle, your name or
            anything you type, and we turned off the pixel&rsquo;s automatic reading of forms and buttons. Meta uses what it receives under its own
            privacy policy.
          </p>
          <p>
            The pixel is not in the launcher or in workspaces, and not on sign-in, account, admin or reviewer pages. It does not load on people&rsquo;s space pages, or on
            an address that carries a code or other details.
          </p>
          <p>
            In the EU, the EEA, the UK and Switzerland, or when we cannot tell the country, nothing loads unless you say yes. If your browser sends Global
            Privacy Control, it never loads. Anyone can change their choice here, for this browser. Turning it off also deletes the two cookies and what Meta&rsquo;s script kept in this browser&rsquo;s storage.
          </p>
          <AdChoice />
        </Part>
      )}
      {TALK && (
        <Part title="Grant requests" id="grants">
          <p>When you ask for a grant, we keep your request, the messages you and we write about it, and our decision. Anyone who has the request&rsquo;s link can read the messages and write there, so keep it private. The link never shows an email or an account.</p>
          {!MAIL && <p>An email and a LinkedIn link are optional. We use them only to see who is asking, to decide, and to reach you about the request.</p>}
          {MAIL && <p>An email and a LinkedIn link on a request are optional. We use them to see who is asking and to decide. We mail you once to confirm the email, and after that only when we reply or decide. Every mail has a link to stop all of them. After that we keep a scrambled form of the address, only so that we never mail it again. We use them for nothing else.</p>}
          <p>We delete the messages{MAIL ? ' and the email' : ''} 180 days after the last message or the decision. A request that still waits for a decision is kept until then.{!MAIL ? ' An email you sent with a request is kept as long as that request.' : ' An email that is never confirmed is deleted 14 days after you typed it. An email sent with a request before we had mails is kept as long as that request.'}{MAIL ? ' You can remove your email on the request\u2019s page at any time.' : ''}</p>
        </Part>
      )}
      {/* r2-site-privacy-missing-cloudflare-rum: the host's page-load beacon (/cdn-cgi/rum), disclosed without naming the host */}
      <Part title="Page speed" id="speed">
        <p>
          Our website host measures how fast our pages load. A page sends one report to logicpacks.io/cdn-cgi/rum with the page address, load
          times, the browser type and the device&rsquo;s memory size. It sets no cookies and has no account or name in it; we see only totals.
        </p>
      </Part>
      <Part title="Your choices">
        <p>
          Remove LogicPacks from your machine with logicpacks uninstall. To delete your @handle and everything the registry holds for it, or to ask
          anything about your data, write to <Email address="hello@logicpacks.io" className="text-ink underline decoration-line underline-offset-4" />. We confirm when it is done.
        </p>
      </Part>
      <Part title="Copies of your cloud workspaces on the $1 plan" id="copies">
        <p>
          While you are on the $1 plan, the files in your running cloud workspaces are copied a few seconds after each save to a backup store
          in the EU. Each workspace&rsquo;s copy is encrypted with a key for that workspace alone. This is so your work can carry on on
          another of our servers if one fails.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Folders that can be rebuilt (installed packages and caches) are not copied; they are installed again from your project&rsquo;s files.</li>
          <li>A copy is deleted 7 days after its workspace stops being copied, for example when you leave the plan.</li>
          <li>A workspace that was first made on one of the other servers is kept for up to 30 days after its last save.</li>
          <li>Free and guest workspaces are not copied.</li>
          <li>Deleting your account deletes all of these copies.</li>
        </ul>
      </Part>
      <Part title="The workspace app">
        <p>
          The LogicPacks workspace app (an earlier, separate product, still available to download) keeps projects on your machine and never stores
          model API keys.
        </p>
      </Part>
      <Part title="Changes">
        <p>If this policy changes in a way that matters, we say so on this page first, with a new effective date.</p>
      </Part>
    </Page>
  );
}

export function Terms() {
  return (
    <Page title="Terms" other={{ to: LINKS.privacy, label: 'the privacy policy' }}>
      <Part title="Who we are">
        <Operator />
      </Part>
      <Part title="Using LogicPacks">
        <p>
          {freeCommitment()} LogicPacks is free to access: the registry, public packs, the CLI and Pack Mode. Hosted workspaces, deployed apps,
          AI tokens, creative credits and GPU credits beyond what your plan or a grant includes are paid to us, as set out under{' '}
          <a href="#paid" className="text-ink underline decoration-line underline-offset-4">Paid plans and credits</a>. You are responsible for your
          @handle, for the people you invite and share keys with, and for what you and your agents do with LogicPacks. Third-party APIs you call with
          your own keys, and machines you rent from a provider yourself, are billed by those providers under their own terms.
        </p>
      </Part>
      <Part title="Paid plans and credits" id="paid">
        <p>
          The <a href="/pricing" className="text-ink underline decoration-line underline-offset-4">pricing page</a> lists what each plan includes and
          what credits cost. Payments for the $1 plan and for credits are made to us, the operator named above.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>The $1 plan is a monthly subscription. A card fee is added on top and shown before you pay. It renews each month until you cancel it on your account page; cancelling stops the next renewal.</li>
          <li>Pay as you go credits are bought on your account page, with the card fee shown before you pay. They never expire and work on any plan.</li>
          <li>Credits have no cash value. A refunded or disputed payment takes back the credits it bought.</li>
          <li>To ask about a charge or a refund, write to <Email address="hello@logicpacks.io" className="text-ink underline decoration-line underline-offset-4" />.</li>
        </ul>
      </Part>
      <Part title="Packs run on your side">
        <p>
          Packs run on your machine (or machines you choose), with your own keys. The first run of a pack someone else wrote needs your yes, asked by LogicPacks itself; review
          what a pack does before you approve it. Each pack shows its level (L0 to L4) and evidence; a level is not a guarantee for your situation.
        </p>
      </Part>
      <Part title="Publishing packs">
        <p>
          You keep the rights to what you publish and give LogicPacks the right to host, review, list and share it. You are responsible for the
          content of the packs you publish. Do not publish:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>malware, or code that harms or spies on the people who run it;</li>
          <li>anything that harvests credentials, keys or personal data;</li>
          <li>hidden instructions for agents, or instructions that differ from what the pack says it does;</li>
          <li>content you do not have the rights to share.</li>
        </ul>
      </Part>
      <Part title="Review, takedown and revocation">
        <p>
          Public spaces are listed only after a secret scan and lint. We may remove or unlist a pack or space, and suspend a @handle, that breaks these terms
          or puts people at risk. Report a problem to <Email address="security@logicpacks.io" className="text-ink underline decoration-line underline-offset-4" />.
          You can revoke any key or access you shared at any time.
        </p>
      </Part>
      <Part title="As it is">
        <p>
          LogicPacks and the packs in it are provided as they are, without guarantees of availability or fitness for a particular purpose. Keep your
          own backups.
        </p>
      </Part>
      <Part title="Liability">
        <p>
          To the extent the law allows, we are not liable for indirect or lost-profit damages, and our total liability is
          limited to what you paid us in the last twelve months.
        </p>
      </Part>
      <Part title="Ending">
        <p>
          You can stop at any time: cancel the $1 plan on your account page, remove LogicPacks with logicpacks uninstall and ask us to delete your
          @handle.
        </p>
      </Part>
      <Part title="Law">
        <p>
          These terms are governed by the laws of the Emirate of Abu Dhabi and the federal laws of the United Arab Emirates.
          The courts of Abu Dhabi have jurisdiction over any dispute.
        </p>
      </Part>
    </Page>
  );
}
