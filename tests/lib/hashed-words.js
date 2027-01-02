// Word lists the public repo must not spell out (our machines, internal host names and addresses, who we rent from, upstream
// suppliers, funders, the cities and areas we work from). Each entry is the first 16 hex digits of sha256(word), where a word is a lowercase run of letters and digits, two
// such words joined by one space, or an IPv4 address. Shared by the unit tests, the e2e specs and scripts/check-agent-read.mjs.
// To add a word: node -e 'console.log(require("crypto").createHash("sha256").update(process.argv[1]).digest("hex").slice(0,16))' "word"
import { createHash } from 'node:crypto';

// hardware models, internal host and box names, our server addresses, the server supplier
export const INFRA = new Set(['f54850b3232fc657', 'e7148d0d78a832f2', '00cb032c2c61a553', '26edd1d48f16f139', 'c318bda3a1e81f19',
  '1cfd0effc40cdea6', '1bbe1fcb000ffa63', '6db7e65368c888e7', 'd0e2ece166bdef23', '26b47209413e5776', '6199dd884aa2a188',
  'ed31672d124bf5ad', '27b5b0de3a06d07e', '09d527dc3a41e8e8', '2220ca98c311e4bb', '168a3276263242e0', '62a224ef7643c970',
  '9c3485293e76d12e', '447be5d51695a1ec', '9f87ba9dae9f064a', '5b69cb86b5995d65',
  // the usual server hosts (we name none of them as ours)
  '294aa8d75483b833', '645e3597571c5c8b', '9790b8f4a5994bc8', '68a5bbea9518e7e2', '200e997d97c7a78a', '439fc2dcdf5d69fa', 'acbe5993eb7b1715']);

// upstream suppliers that never show on the pages people pay from
export const SUPPLIERS = new Set(['dbabb443c6906a03', '45f86a4ebf7c8e30', '75e6490f90759646', '375eca5944bc3c25', '7060ed8f58514a4d',
  '22df1c188b2f4e2e', '0b79cf2de0ee6b8e', 'b23b068c8142639b', '954f775230679543']);

// funders and the funder's other spellings (the operator's legal name on the site is public and is not in here)
export const FUNDERS = new Set(['81cb1399b8e581d4', 'c84d520e29e420ce', '77c13d3c08d0f946']);

// who gives the credits behind grants: never on the grant pages
export const GRANT_FUNDERS = new Set(['a93f7a91f88ee389', '50b2676afbe30c83']);

// cities and areas: no page says where we are or host from (a time zone id such as Area/City is stripped first by noTz)
export const PLACES = new Set(['feb81ca45117d135', 'eca1dbf552edfe30', '2a495a6770e82bae', '83525b1cea2974db', '220a0577d659165e',
  'a0833560a58ccbe3', '4f42b01773015a85', '40ff6e443560599e', '3271881e8910b4d9']);
export const noTz = (s) => String(s).replace(/\b(Africa|America|Asia|Atlantic|Australia|Europe|Indian|Pacific)\/[A-Za-z_]+/g, '');

const memo = new Map();
const h = (w) => { let v = memo.get(w); if (v === undefined) { v = createHash('sha256').update(w).digest('hex').slice(0, 16); memo.set(w, v); } return v; };

// The words of `text` whose hash is in `set` (each once, in the order found).
export function hashedHits(text, set) {
  const s = String(text).toLowerCase(), seen = new Set(), hits = [];
  const look = (w) => { if (!seen.has(w)) { seen.add(w); if (set.has(h(w))) hits.push(w); } };
  for (const ip of s.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) || []) look(ip);
  const words = s.split(/[^a-z0-9]+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) { look(words[i]); if (i + 1 < words.length) look(words[i] + ' ' + words[i + 1]); }
  return hits;
}

// A RegExp stand-in for tables of [name, pattern] checks: pattern.test(s) and s.match(pattern)[0] both work.
// `prep` (optional) changes the text before it is looked at, e.g. noTz.
export const hashedPattern = (set, prep = (s) => s) => ({
  test: (s) => hashedHits(prep(s), set).length > 0,
  [Symbol.match]: (s) => { const x = hashedHits(prep(s), set); return x.length ? [x[0]] : null; },
  toString: () => 'hashed word list',
});
