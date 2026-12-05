// Inline figure for /learn/cyber/networking-and-nmap: a host, its doors, and the three answers a scanner gets. Concept only.
import { C, spr, sprW, box, text, svg, kick } from '../lib/fig.mjs';
export default () => {
  const W = 800, H = 460, dur = 9;
  const rows = [['open', 'a service answered', C.mint], ['closed', 'nothing is there', C.rose], ['filtered', 'a firewall dropped it', C.muted]];
  const css = `@keyframes kn{0%{transform:translateX(0);opacity:0}2%{opacity:1}24%{transform:translateX(250px);opacity:1}30%,100%{transform:translateX(250px);opacity:0}}
@keyframes kf{0%{transform:translateX(0);opacity:0}2%{opacity:1}20%{transform:translateX(290px);opacity:1}26%,100%{transform:translateX(290px);opacity:0}}
.k0{animation:kn ${dur}s linear -9s infinite}.k1{animation:kn ${dur}s linear -6s infinite}.k2{animation:kf ${dur}s linear -3s infinite}`;
  const body = kick('A SCANNER KNOCKS ON DOORS') +
    box(24, 80, 170, 300, C.surface) + spr('bot', 24 + (170 - sprW('bot', 8)) / 2, 120, 8) + text(109, 280, 'scanner', { anchor: 'middle', size: 24 }) +
    box(606, 80, 170, 300, C.raised) + spr('server', 606 + (170 - sprW('server', 8)) / 2, 124, 8) + text(691, 280, 'host', { anchor: 'middle', size: 24, fill: C.amber }) +
    rows.map(([a, b, c], i) => { const y = 130 + i * 96;
      return `<line x1="206" y1="${y}" x2="${i === 2 ? 520 : 594}" y2="${y}" stroke="${c}" stroke-width="4"/>` +
        (i === 2 ? `<rect x="520" y="${y - 22}" width="8" height="44" fill="${C.muted}"/>` : '') +
        `<rect class="k${i}" x="210" y="${y - 8}" width="16" height="16" fill="${c}" style="opacity:0"/>` +
        text(206, y - 16, a, { size: 24, fill: c }) + text(206, y + 34, b, { size: 22, fill: C.muted }); }).join('') +
    text(24, 428, 'only scan systems you own or are allowed to test', { size: 22, fill: C.muted });
  return [{ file: 'fig-doors.svg', after: 0, width: W, height: H,
    alt: 'Diagram: a scanner knocks on the ports of a host and gets one of three answers. Open: a service answered. Closed: nothing is there. Filtered: a firewall dropped the knock.',
    caption: 'A port scan is knocking on doors: each port answers open, closed or filtered. Only scan what you own or are allowed to test.',
    svg: svg(W, H, 'A scanner knocks on a host and gets open, closed or filtered', css, body) }];
};
