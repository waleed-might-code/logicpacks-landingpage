// /reviewers (coordinator 2026-12-06): the call for outside reviewers, so packs can reach L3.
// Commands checked against lp 1.0.23 on PyPI in a dry run on the live registry (throwaway handle, removed after).
// Rules in code: registry/server.py qualifying_reviews + registry/presence.py (LP_REVIEWERS_VETTED_ONLY=1 on api.logicpacks.io).
import { HELLO_CONTACT } from './release';

const L = 'uvx logicpacks@latest';

export const REVIEWERS = {
  title: 'Review packs with us',
  lead: 'A pack reaches L3 when a person who did not write it runs it, reads it and approves the exact version with a passkey. We are looking for a few outside reviewers.',
  who: [
    ['Maintainers', 'of the tools and libraries the packs use. You know when a pack uses your tool the wrong way.'],
    ['Security people', 'who read scripts for what they really do: network calls, file writes, secrets.'],
    ['Educators', 'who can tell whether the steps make sense to someone doing it for the first time.'],
  ],
  what: [
    'Run the pack\'s checks yourself, on your own machine.',
    'Read the code, the steps and the evidence.',
    'Approve, reject or ask for work, with notes that say what you ran and what you saw. You confirm with your passkey (Touch ID, Windows Hello or your phone).',
    'Your approval covers that exact version and evidence. If the pack changes, it drops back to L2 until someone reviews it again.',
  ],
  time: 'About 20 to 30 minutes per pack. Review as many or as few as you like.',
  rules: [
    'Never review a pack you wrote. The registry ignores it anyway.',
    'Disclose conflicts in your notes: your own tool, your employer, a client.',
    'Approvals are public, under your handle (api.logicpacks.io/v1/reviews).',
    'Only you run logicpacks review, in your own terminal. A review made by an agent is recorded as an agent review and never counts.',
    'A review counts toward L3 once we have added your handle and passkey to the reviewer list (api.logicpacks.io/v1/reviewers). We can remove a review or a reviewer.',
  ],
  steps: [
    {
      title: 'Pick a handle',
      body: 'No email or password. Handles are 3 to 30 characters: a-z first, then a-z, 0-9 or _. Uses uv; pipx install logicpacks also works.',
      cmds: [`${L} login --handle <you>`],
    },
    {
      title: 'Add your passkey',
      body: 'This opens a page on api.logicpacks.io. Use Touch ID, Windows Hello or your phone. Then copy your passkey id.',
      cmds: [`${L} passkey add`, `${L} passkey ls`],
    },
    {
      title: 'Pick an L2 pack and get it',
      body: 'Choose a pack marked L2 on logicpacks.io/packs that you did not write. Its address is logicpacks.io/packs/<space>/<pack>. The files land in ~/.logicpacks/spaces/<space>/<pack>.',
      cmds: [`${L} space clone <space>`, `${L} pack use <space>/<pack>`],
    },
    {
      title: 'Run the checks and read the code',
      body: 'Run the checks three times. The queue shows the version and the evidence hash you are about to approve.',
      cmds: [`${L} pack check <space>/<pack> --runs 3`, `${L} review queue`],
    },
    {
      title: 'Approve the exact evidence',
      body: 'Run it in your own terminal. A page opens with the review; confirm it with your passkey. Use --verdict reject or needs-work when it is not right.',
      cmds: [`${L} review <space>/<pack>@<version> --verdict approve --notes "what you ran and what you saw"`],
    },
  ],
  send: `Send your handle + passkey id to ${HELLO_CONTACT}.`,
  sendMore: 'We check them with you and add you to the reviewer list. Your approvals count from then on, including the ones you already made with that passkey.',
  contact: HELLO_CONTACT,
};
