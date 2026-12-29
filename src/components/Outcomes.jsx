// Outcome-first showcase (Waleed, 2026-12-04): what you can get with AI, which tools/skills/packs it used, and how to get it
// into your agent. Only outcomes we have evidence for (~/Desktop/waleed_codes/lp/evidence: our own runs of lp machine images).
import { mono } from './LabShell';

export const OUTCOMES = [
  {
    id: 'train-llm',
    outcome: 'A small language model fine-tuned on your Mac, in 42 seconds',
    result: 'Held-out exact match 0.00 → 0.80 after 42 s of LoRA training on an Apple Silicon Mac. Free.',
    used: ['MLX LoRA', 'Qwen2.5 0.5B', 'train-llm machine image'],
    how: 'logicpacks machine up train-llm',
  },
  {
    id: 'comfyui',
    outcome: 'A video clip generated on a rented GPU',
    img: '/outcomes/comfyui-wan22.jpg',
    alt: 'A frame from a video generated with Wan 2.2 in ComfyUI: a red paper boat on blue water',
    used: ['ComfyUI', 'Wan 2.2 (5B)', 'RTX 4090 (rented, opt-in)'],
    how: 'logicpacks machine up comfyui --gpu 4090 --max-price 0.50',
  },
  {
    id: 'blender',
    outcome: 'A 3D scene rendered with Blender Cycles on a GPU',
    img: '/outcomes/blender-gpu.jpg',
    alt: 'A Blender Cycles render of a cube and the Suzanne monkey head',
    used: ['Blender', 'Cycles', 'RTX 3090 (rented, opt-in)'],
    how: 'logicpacks machine up blender-gpu --gpu any --max-price 0.30',
  },
  {
    id: 'android',
    outcome: 'A fresh Android phone your agent can drive',
    img: '/outcomes/android-chrome.jpg',
    alt: 'Chrome on an Android emulator showing example.com',
    used: ['Android 11 emulator', 'adb', 'Chrome'],
    how: 'logicpacks machine up android',
  },
];

export default function Outcomes() {
  return (
    <section id="outcomes" data-testid="outcomes" className="mx-auto w-full max-w-[64rem] px-4 pb-20 sm:px-8">
      <h2 className="text-center text-[22px] text-ink sm:text-[28px]">What people do with it.</h2>
      <p className="mt-2 text-center text-[13px] text-faint">Real results from our own runs.</p>
      <ul className="mt-10 grid gap-5 sm:grid-cols-2">
        {OUTCOMES.map((o) => (
          <li key={o.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-[#141413]/90">
            {o.img ? (
              <img src={o.img} alt={o.alt} loading="lazy" className="h-36 w-full object-cover object-top" />
            ) : (
              <div className="flex h-36 items-center justify-center bg-[#0f0f0e] px-6 text-center font-mono text-[13px] leading-relaxed text-ink">{o.result}</div>
            )}
            <div className="flex flex-1 flex-col p-5">
              <p className="text-[16px] leading-snug text-ink">{o.outcome}</p>
              <code className="mt-4 block break-all rounded-lg bg-[#0f0f0e] px-3 py-2 font-mono text-[12px] text-muted">{o.how}</code>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-[12px] text-faint">Runs on your own computer for free. Renting a GPU is optional.</p>
      <div className="mt-12 flex justify-center">
        <a href="https://logicpacks.io" aria-label="Built with LogicPacks"><img src="/badge/built-with-logicpacks-dark.svg" alt="Built with LogicPacks" width="176" height="28" /></a>
      </div>
      <p data-testid="built-with-home" className="mt-3 text-center text-[12px] text-faint">
        Used by <a href="https://bringit.now" className="underline decoration-line underline-offset-2">bringit</a> and <a href="https://doless.work" className="underline decoration-line underline-offset-2">DoLess</a>.
      </p>
    </section>
  );
}
