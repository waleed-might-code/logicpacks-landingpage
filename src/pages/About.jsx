import { Link } from 'react-router-dom';
import LabShell, { Label, serif } from '../components/LabShell';
import { CODEBASE_ACCESS, HERO, HISTORY, LEAD, WHEN_TO_USE, WHO_FOR, WHO_NOT } from '../handover';
import { COURSE, LESSONS, MISSION, lessonPath } from '../course';
import { COMPANY } from '../site';
import Email from '../components/Email';
import TeamAvatar from '../components/TeamAvatar';
import { CONTACT_EMAIL, FUNDING, TEAM } from '../team';

// /about (Waleed 2026-12-05): the mission, under the concrete product. The markdown twin is /about.md
// (src/spacesMd.js aboutMarkdown), which carries the same mission section after the product facts.

const linkCls = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export const ABOUT_TODAY = [
  'Today, LogicPacks gives agents free packs of skills and tools and a free guest Linux machine, and it lets you hand an app to someone and their AI agent without handing over your keys: they run it on local mocks first, then get their own key their agent can use but never see.',
  'A pack runs on your own computer, a server of yours or a GPU you rent. Skills, code and your own AI agent are all you need to start.',
  'The Pack Protocol is open source (Apache-2.0), and so are the CLI and the keys daemon that hold your keys.',
];

export default function About() {
  return (
    <LabShell>
      <section className="mx-auto max-w-site px-4 pb-12 pt-32 sm:px-8 md:pt-40">
        <Label>About</Label>
        <p data-testid="about-lead" className="mt-8 max-w-[40rem] text-[17px] leading-relaxed text-muted"><span className="text-ink">{LEAD.h1}</span> {LEAD.what}</p>
        <h2 className="mt-8 text-[20px] text-ink">Who it is for</h2>
        <ul data-testid="who-for" className="mt-4 max-w-[44rem] space-y-3 text-[16px] leading-relaxed text-muted">
          {WHO_FOR.map(([k, v]) => (
            <li key={k} className="border-l border-line pl-4"><span className="text-ink">{`${k}: `}</span>{v}</li>
          ))}
          <li className="border-l border-line pl-4">{WHO_NOT}</li>
        </ul>
        <p className="mt-6 max-w-[40rem] text-[15px] leading-relaxed text-muted">{CODEBASE_ACCESS} {WHEN_TO_USE}</p>
        <h1 data-testid="mission-title" style={serif} className="mt-12 max-w-[18ch] text-[44px] leading-[1] text-ink sm:text-[72px]">{`${MISSION.title}.`}</h1>
        <p data-testid="mission" className="mt-6 max-w-[40rem] text-[22px] leading-snug text-ink">{MISSION.lead}</p>
        <p className="mt-4 max-w-[40rem] text-[17px] leading-relaxed text-muted">{MISSION.initiative}</p>
        <ol data-testid="mission-steps" className="mt-6 max-w-[40rem] space-y-3 text-[16px] leading-relaxed text-muted">
          {MISSION.steps.map(([t, d], i) => (
            <li key={t} className="border-l border-line pl-4"><span className="text-ink">{`${i + 1}. ${t}: `}</span>{d}</li>
          ))}
        </ol>
        <p className="mt-4 max-w-[40rem] text-[15px] leading-relaxed text-muted">{MISSION.free}</p>
      </section>
      <section className="mx-auto max-w-site px-4 pb-12 sm:px-8">
        <h2 className="text-[20px] text-ink">What works today</h2>
        <ul className="mt-4 max-w-[40rem] list-disc space-y-3 pl-5 text-[16px] leading-relaxed text-muted marker:text-faint">
          {ABOUT_TODAY.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>
      <section className="mx-auto max-w-site px-4 pb-12 sm:px-8">
        <h2 className="text-[20px] text-ink">Learn for free</h2>
        <p className="mt-3 max-w-[40rem] text-[16px] leading-relaxed text-muted">
          {COURSE.lead} {COURSE.free} <Link to={COURSE.path} className={linkCls}>Start the course</Link>
        </p>
        <ol className="mt-4 grid max-w-[48rem] gap-x-8 gap-y-1.5 text-[14px] text-muted sm:grid-cols-2">
          {LESSONS.map((l, i) => (
            <li key={l.slug}>
              <span className="text-faint">{String(i + 1).padStart(2, '0')} </span>
              <Link to={lessonPath(l)} className="hover:text-ink">{l.title}</Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="mx-auto max-w-site px-4 pb-24 sm:px-8">
        <h2 id="team" className="text-[20px] text-ink">Who we are</h2>
        <ul data-testid="team" className="mt-6 grid max-w-[48rem] grid-cols-2 gap-6 sm:grid-cols-4">
          {TEAM.map((p) => (
            <li key={p.slug} id={p.slug}>
              <TeamAvatar person={p} />
              <p className="mt-3 text-[16px] text-ink">{p.name}</p>
              {p.role ? <p className="text-[14px] text-muted">{p.role}</p> : null}
            </li>
          ))}
        </ul>
        <p data-testid="accountable" className="mt-6 max-w-[40rem] text-[16px] leading-relaxed text-muted">
          The people above answer for LogicPacks. Write to <Email address={CONTACT_EMAIL} className={linkCls} />; security reports to <Email address="security@logicpacks.io" className={linkCls} />.
        </p>
        <p data-testid="funding" className="mt-4 max-w-[40rem] text-[16px] leading-relaxed text-ink">{FUNDING}</p>
        <p className="mt-3 max-w-[40rem] text-[16px] leading-relaxed text-muted">
          Developed by TechRealm, our AI development arm. Operated by {COMPANY.name}, {COMPANY.city}, since {COMPANY.since}. {HISTORY}
        </p>
        <p className="mt-4 max-w-[40rem] text-[16px] leading-relaxed text-muted">
          Contact: <Email address="hello@logicpacks.io" className={linkCls} /> or <a href={COMPANY.whatsappUrl} className={linkCls}>WhatsApp</a>. Facts for AI agents: <a href="/about.md" className={linkCls}>/about.md</a>.
        </p>
      </section>
    </LabShell>
  );
}
