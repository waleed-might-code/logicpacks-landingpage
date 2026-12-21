// Team and contact (Waleed 2026-12-06, after an outside review asked "who is accountable?").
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

export const CONTACT_EMAIL = 'hello@logicpacks.io';
export const ACCOUNTABLE = `The people above answer for LogicPacks. Write to ${CONTACT_EMAIL}; security reports to security@logicpacks.io.`;

export function teamMarkdown() {
  return `## Team

${TEAM.map((p) => `- ${p.name}${p.role ? `, ${p.role}` : ''}`).join('\n')}

${ACCOUNTABLE}
`;
}

// Waleed 2026-12-21: no funders, own costs, own spending limits, hardware models or internal counts on public pages. Ask him first.
