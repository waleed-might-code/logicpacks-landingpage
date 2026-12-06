// Team, funding and contact (Waleed 2026-12-06, after an outside review asked "who is accountable?").
// Photos: none from the internet. Each person gets a pixel avatar (src/components/TeamAvatar.jsx) until a real photo is
// added: put it at public/team/<slug>.webp (square, about 256 px) and set `photo: true` on that person.
// Roles: not decided yet. ROLE stays empty and is not shown; never invent titles. Fill a person's `role` to show it.
export const ROLE = '';

export const TEAM = [
  { slug: 'huzaifa-shafi', name: 'Huzaifa Shafi', role: ROLE, photo: false },
  { slug: 'ahad-ather', name: 'Ahad Ather', role: ROLE, photo: false },
  { slug: 'waleed-ajmal', name: 'Waleed Ajmal', role: ROLE, photo: false },
  { slug: 'haroon-ajmal', name: 'Haroon Ajmal', role: ROLE, photo: false },
];

export const teamPhoto = (p) => (p.photo ? `/team/${p.slug}.webp` : null);

// Coordinator 2026-12-06: one spelling everywhere, "Al Jash Trading (AJT) / DSM Ventures, with TechRealm".
export const FUNDERS = 'Al Jash Trading (AJT) / DSM Ventures, with TechRealm (agency)';
export const FUNDING = `Funded by ${FUNDERS}. They pay for the free tier.`;
export const CONTACT_EMAIL = 'hello@logicpacks.io';
export const ACCOUNTABLE = `The people above answer for LogicPacks. Write to ${CONTACT_EMAIL}; security reports to security@logicpacks.io.`;

export function teamMarkdown() {
  return `## Team

${TEAM.map((p) => `- ${p.name}${p.role ? `, ${p.role}` : ''}`).join('\n')}

${ACCOUNTABLE}

## Funding

${FUNDING}
`;
}

// /funding (trust plan T2, approved by Waleed 2026-12-06). GPU grant cap verified in logicpacks-spaces
// deployd/gpu.py:57 (LPD_GPU_GRANT_DAILY_CAP_USD, default 10). DSM Ventures: named only, no description until Waleed
// gives one line (Cherry notes do not say what it is).
export const FUNDING_PAGE = {
  title: 'Who pays for LogicPacks',
  lead: FUNDING,
  facts: [
    ['Who funds it', `${FUNDERS}. TechRealm is the software agency that builds LogicPacks; Al Jash Trading (AJT) operates it.`],
    ['What the money pays for', 'The free tier: the packs registry, the free course, free machines and GPU grants.'],
    ['GPU grants', 'Grant spend has a hard ceiling of $10 a day in total. When it is reached, new grant launches wait until 00:00 UTC.'],
    ['No investors', 'LogicPacks has no outside investors.'],
    ['We do not sell data', 'We do not sell or rent your data, and we never store your keys.'],
    ['Paid plans', 'Enterprise is for companies that need org-wide controls. What will never cost money is listed on /pricing.'],
  ],
};
