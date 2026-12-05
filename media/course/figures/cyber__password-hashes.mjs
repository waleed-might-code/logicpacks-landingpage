// Inline figure for /learn/cyber/password-hashes.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 480, dur = 8;
  const css = `@keyframes g{0%,100%{opacity:.3}8%,24%{opacity:1}32%{opacity:.3}}@keyframes m{0%,62%{opacity:0}68%,96%{opacity:1}100%{opacity:0}}
.g0{animation:g ${dur}s linear infinite}.g1{animation:g ${dur}s linear -6s infinite}.g2{animation:g ${dur}s linear -4s infinite}.m{animation:m ${dur}s linear infinite}`;
  const body = kick('GUESS, HASH, COMPARE') +
    box(24, 80, 220, 270, C.surface) + text(44, 120, 'wordlist', { size: 22, fill: C.muted }) +
    text(44, 170, '123456', { size: 26, cls: 'g0' }) + text(44, 220, 'qwerty', { size: 26, cls: 'g1' }) + text(44, 270, 'password', { size: 26, cls: 'g2' }) + text(44, 320, '...', { size: 26, fill: C.faint }) +
    box(290, 130, 200, 170, C.raised) + spr('chip', 290 + (200 - sprW('chip', 6)) / 2, 150, 6) + text(390, 262, 'hash it', { anchor: 'middle', size: 24, fill: C.amber }) +
    box(536, 80, 240, 270, C.surface) + text(556, 120, 'leaked hash', { size: 22, fill: C.muted }) + text(556, 170, '5f4dcc3b...', { size: 26 }) +
    `<g class="m">${spr('check', 556, 214, 4)}${text(612, 240, 'match', { size: 26, fill: C.mint })}</g>` +
    `<line x1="244" y1="215" x2="290" y2="215" stroke="${C.amber}" stroke-width="4"/><line x1="490" y1="215" x2="536" y2="215" stroke="${C.amber}" stroke-width="4"/>` +
    text(24, 404, 'weak passwords and fast hashes fall quickly', { size: 24 }) +
    text(24, 442, 'slow, salted hashes (bcrypt, argon2) hold', { size: 24, fill: C.mint });
  return [{ file: 'fig-crack.svg', after: 0, width: W, height: H,
    alt: 'Diagram: a cracking tool takes each word from a wordlist, hashes it, and compares the result with a leaked hash. When a guess matches, the password is found.',
    caption: 'Cracking is guessing: hash each word from a list and compare it with the leaked hash.',
    svg: svg(W, H, 'A wordlist guess is hashed and compared with a leaked hash until one matches', css, body) }];
};
