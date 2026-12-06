import { Cmd } from './LabShell';
import { TRACTION, TRY_CMD } from '../handover';

// Home "Used by us" (Waleed 2026-12-06, after an outside review): replaces the token counter and the requests chart.
// No self-reported headline numbers as proof; one honest line and the command to try it.
export default function Traction() {
  return (
    <section id="traction" aria-labelledby="traction-title" className="lp-snap relative mx-auto w-full max-w-[72rem] px-5 py-20 sm:px-8">
      <h2 id="traction-title" className="px-kicker">Used by us</h2>
      <p data-testid="traction" className="mt-6 max-w-[36ch] text-[22px] leading-snug text-[#ECE8DF] sm:text-[30px]">{TRACTION}</p>
      <div className="mt-8 max-w-[44rem]">
        <Cmd text={TRY_CMD} />
      </div>
    </section>
  );
}
