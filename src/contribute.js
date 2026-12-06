// /packs/contribute: the "First 30 packs" call (trust plan R2, approved by Waleed 2026-12-06). Commands checked against
// logicpacks-spaces main (lp/cli.py: pack new <name> --category, pack check, pack lint, space init/publish).
// The $50 GPU-grant credit per merged L2 pack is in the plan but needs Waleed's GPU grant budget: CREDIT_LIVE stays false.
import { FOCUS, goalPath } from './build';

export const CREDIT_LIVE = false;
export const CONTRIBUTE = {
  title: 'Write one of the first 30 packs',
  lead: 'Every pack on LogicPacks today was written by our team. We want the next 30 to come from you: one job an agent can finish and prove, with checks that pass.',
  template: 'https://github.com/Tech-Realm/pack-protocol/tree/main/examples/valid',
  spec: 'https://github.com/Tech-Realm/pack-protocol/blob/main/PROTOCOL.md',
  steps: [
    ['Start from the template', 'uvx logicpacks@latest pack new <name> --category <category>'],
    ['Write the spec, the code and the checks', 'spec/SPEC.md, code/, outcome/checks.yaml (what "done" means, as commands)'],
    ['Run the checks until they pass 3 of 3 (that is L2)', 'uvx logicpacks@latest pack check <name> --runs 3'],
    ['Lint and publish your space', 'uvx logicpacks@latest pack lint && uvx logicpacks@latest space publish'],
  ],
  review: 'Publishing asks for a public listing; a person on our team reviews it before it is listed. You keep ownership of your space and your code.',
  credit: 'Each merged pack at L2 gets $50 in GPU grant credit.',
};
// Good first packs: the weekend ideas from /build, each a job with a clear "done".
export const FIRST_PACKS = FOCUS.flatMap((g) => g.ideas.slice(0, 1).map((x) => ({ title: x.title, goal: g.name, href: `${goalPath(g)}#${x.slug}` }))).slice(0, 8);
