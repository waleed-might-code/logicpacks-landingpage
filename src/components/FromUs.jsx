import { FROM_US } from '../fromUs';
import { CONVERTER } from '../handover';

export default function FromUs() {
  if (!FROM_US.length) return null;
  return (
    <section id="from-us" aria-labelledby="from-us-title" className="relative mx-auto w-full max-w-[72rem] px-4 pb-24 sm:px-8 sm:pb-32">
      <h2 id="from-us-title" className="font-display text-[36px] leading-[1.05] tracking-[-0.02em] text-[#ECE8DF] sm:text-[54px]" style={{ fontVariationSettings: '"opsz" 144', fontWeight: 360 }}>
        From us, with love.
      </h2>
      <p className="mt-5 max-w-[40rem] text-[17px] leading-relaxed text-[#8C8A85]">Open source codebases we build and run with packs. Take one over with your agent.</p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {FROM_US.map((r) => (
          <li key={r.repo} className="flex flex-col rounded-[22px] border border-[#2A2D35] bg-[#16181E] p-6">
            <p className="font-mono text-[15px] text-[#ECE8DF]">{r.repo}</p>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[#8C8A85]">{r.what}</p>
            <p className="mt-4 text-[13px] text-[#8C8A85]">{r.stack} &middot; {r.contributors} {r.contributors === 1 ? 'contributor' : 'contributors'}</p>
            <p className="mt-4 flex gap-5 text-[14px]">
              <a href={`https://github.com/${r.repo}`} className="text-[#ECE8DF] underline decoration-[#3A3E48] underline-offset-4 hover:decoration-[#ECE8DF]">GitHub</a>
              {CONVERTER.live ? <a href={`/${r.repo}`} className="text-[#ECE8DF] underline decoration-[#3A3E48] underline-offset-4 hover:decoration-[#ECE8DF]">As a pack</a> : null}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
