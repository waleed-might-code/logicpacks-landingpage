// Inline figure for /learn/mcp. Each entry: { file, after (section index or 'try'), width, height, alt, caption, svg }.
import { C, spr, sprW, sprH, box, text, svg, kick } from '../lib/fig.mjs';

export default () => {
  const W = 800, H = 450, px = 4, agents = ['Claude Code', 'Codex', 'Cursor'], tools = ['search_packs', 'get_pack', 'convert_repo'];
  const bw = sprW('bot', px), bh = sprH('bot', px), ys = [84, 196, 308], x0 = 300, x1 = 470, yc = 235, dur = 6;
  const css = agents.map((_, i) => `@keyframes d${i}{0%,${i * 30}%{transform:translate(${x0}px,${ys[i] + bh / 2}px);opacity:0}${i * 30 + 3}%{opacity:1}${i * 30 + 25}%{transform:translate(${x1}px,${yc}px);opacity:1}${i * 30 + 30}%,100%{transform:translate(${x1}px,${yc}px);opacity:0}}.d${i}{animation:d${i} ${dur}s linear infinite}
@keyframes t${i}{0%,${i * 30 + 24}%{fill:${C.text}}${i * 30 + 27}%,${i * 30 + 38}%{fill:${C.amber}}${i * 30 + 42}%,100%{fill:${C.text}}}.t${i}{animation:t${i} ${dur}s linear infinite}`).join('\n');
  const body = kick('ONE SERVER, EVERY AGENT') +
    agents.map((a, i) => spr('bot', 36, ys[i], px) + text(36 + bw + 16, ys[i] + bh / 2 + 8, a, { size: 23 }) +
      `<line x1="${x0}" y1="${ys[i] + bh / 2}" x2="${x1}" y2="${yc}" stroke="${C.amberDeep}" stroke-width="4"/>` +
      `<rect class="d${i}" x="-7" y="-7" width="14" height="14" fill="${C.amber}" style="transform:translate(${x0}px,${ys[i] + bh / 2}px)"/>`).join('') +
    box(x1, 100, 302, 270, C.surface) + text(x1 + 24, 146, 'MCP server', { size: 24, weight: 600, fill: C.amber }) +
    text(x1 + 24, 184, 'its tools:', { size: 22, fill: C.muted }) +
    tools.map((t, i) => text(x1 + 24, 232 + i * 44, t, { size: 23, cls: `t${i}` })).join('') +
    text(36, 424, 'each agent is a client: it calls the tools', { size: 22, fill: C.muted });
  return [{ file: 'fig-mcp-plug.svg', after: 0, width: W, height: H,
    alt: 'Diagram: three agents, Claude Code, Codex and Cursor, each connect to the same MCP server. The server lists its tools: search_packs, get_pack and convert_repo. Each agent is a client that calls them.',
    caption: 'One MCP server lists its tools once. Every agent that speaks MCP can call them.',
    svg: svg(W, H, 'One MCP server, many agents', css, body) }];
};
