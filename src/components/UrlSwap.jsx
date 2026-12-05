import { useState } from 'react';
import { CONVERTER, SWAP, swapUrl } from '../handover';

// Hero second line (branch hero-runnable): paste a GitHub repo link, get its logicpacks.io link.
// Open/Copy appear only once the converter is live on production (CONVERTER.live).
export default function UrlSwap() {
  const [path, setPath] = useState(SWAP.example);
  const [done, setDone] = useState(false);
  const clean = swapUrl(path) || SWAP.example;
  const target = `https://${SWAP.to}/${clean}`;
  return (
    <div data-testid="url-swap" className="mx-auto mt-5 flex w-full max-w-[40rem] flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[14px] text-[#8C8A85] sm:text-[15px]">
      <span>Or change the link:</span>
      <label className="flex min-w-0 items-center rounded-full border border-[#2A2D35] bg-[#16181E]/80 py-1.5 pl-3 pr-1.5 font-mono text-[13px] focus-within:border-[#F0B44C]/50 sm:text-[14px]">
        <span className="sr-only">A GitHub repository link</span>
        <span className="text-[#8C8A85] line-through decoration-[#6f6f6d]">{SWAP.from}</span>
        <span aria-hidden="true" className="px-1.5 text-[#6f6f6d]">&rarr;</span>
        <span className="text-[#ECE8DF]">{SWAP.to}/</span>
        <input
          value={path}
          onChange={(e) => setPath(swapUrl(e.target.value))}
          spellCheck="false"
          autoCapitalize="off"
          aria-label="owner/repo"
          size={Math.max(10, clean.length)}
          className="min-w-0 bg-transparent text-[#ECE8DF] outline-none"
        />
        {CONVERTER.live ? (
          <>
            <button type="button" onClick={() => navigator.clipboard?.writeText(target).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); }, () => {})} className="ml-2 rounded-full px-2.5 py-1 font-sans text-[12px] text-[#8C8A85] hover:text-[#ECE8DF]">{done ? 'Copied' : 'Copy'}</button>
            <a href={target} className="rounded-full bg-[#ECE8DF] px-3 py-1 font-sans text-[12px] font-medium text-[#121419] hover:bg-white">Open</a>
          </>
        ) : null}
      </label>
    </div>
  );
}
