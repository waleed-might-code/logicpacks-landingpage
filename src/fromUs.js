// "From us, with love" (Waleed 2026-12-05): our own public repos that use packs. Waleed approves each repo before it is
// listed here. Rules: public repos only, our own products only (no client work or client names), nothing bringit, S10,
// phonegw or payments, and only repos that really use packs (pack.yaml / SKILL.md / AGENTS.md from lp).
// Each: { repo: 'owner/name', what: 'one line', stack: 'Python, Flask', contributors: 4 }
// The LogicPacks link (logicpacks.io/<owner>/<name>) shows only once CONVERTER.live is true.
// Approved by Waleed via the coordinator 2026-12-05. Contributor counts from the GitHub contributors API (incl. anonymous),
// checked 2026-12-05; each repo converts on logicpacks.io/<owner>/<name>.
export const FROM_US = [
  { repo: 'Tech-Realm/pack-protocol', what: 'The open format behind packs: spec, JSON Schemas, registry API and a conformance suite. Apache-2.0.', stack: 'Python', contributors: 1 },
  { repo: 'Majboor/cherry-note-taker', what: 'LogicPacks for Mac: a menu-bar app for your spaces, packs, invites and keys, plus notes and a clipboard history. MIT.', stack: 'Swift', contributors: 1 },
  { repo: 'Tech-Realm/space-documents-public', what: 'Seven packs that turn templates into PDFs, Word files, decks, reports and certificates. MIT.', stack: 'Python, HTML, CSS', contributors: 1 },
  { repo: 'Tech-Realm/space-web-development-public', what: 'Eight self-contained web packs: landing pages, navbars, heroes, footers, motion backgrounds and a 3D site. MIT.', stack: 'HTML, CSS, JavaScript', contributors: 1 },
  { repo: 'Tech-Realm/space-scraping-automation-public', what: 'Three scraping packs: a generic actor template, ATS job boards and Google Maps leads. MIT.', stack: 'Python', contributors: 1 },
];
