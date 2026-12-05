// Cyber 02: Networking basics and nmap against the lab. Concept video (no commands, no hostnames or IPs, no recordings).
// One idea: a host is a building, ports are its doors; recon finds the hosts and the open doors before any testing.
import { kit } from './_cyber-kit.mjs';
export default (ctx) => {
  const { C, sprite } = ctx;
  const K = kit(ctx);
  const door = (cls, y, n, what) => `<div class="abs ${cls}" style="left:70px;top:${y}px;display:flex;gap:30px;align-items:center"><span class="chip" style="width:230px;text-align:center">door ${n}</span><span class="t40">${what}</span></div>`;
  const hostX = [196, 506, 816, 1126, 1436];
  return {
    title: 'Networking basics and nmap against the lab', kicker: 'Cyber 02 · Networking',
    scenes: [
      {
        id: 's1', label: '01 / 06',
        vo: ['You cannot defend, or test, what you have not found.', 'So every real assessment starts with recon: mapping what is there.'],
        html: `${K.title('Find it first.', 'Recon is step one.')}
<div class="abs k" style="left:150px;top:590px">${sprite('globe', 18)}</div>
<div class="abs n0" style="left:440px;top:610px"><span class="chip">which machines are there?</span></div>
<div class="abs n1" style="left:440px;top:700px"><span class="chip">which doors are open?</span></div>`,
        js: `type('.l0',T[0]+0.1,0.6); pop('.k',T[0]+1.2); type('.l1',T[1]+0.6,0.8); pop('.n0',T[1]+2.6); pop('.n1',T[1]+3.4);`,
      },
      {
        id: 's2', label: '02 / 06',
        vo: ['Every machine on a network has an address. Think of it as a building.', 'Ports are its numbered doors.', 'Behind an open door, a service is listening: a web server, a remote login, a database.'],
        html: `${K.label('ADDRESS, PORTS, SERVICES (diagram)')}
${K.node('h', 96, 270, 520, 560, 'server', 20, 'a host', 'one address', { raised: true, color: 'amber', st: 70 })}
${K.panel('p', 700, 270, 1124, 560, `
  <div class="abs t34 muted pt" style="left:70px;top:56px">ports are numbered doors</div>
  ${door('d0', 150, 80, 'a web server')}
  ${door('d1', 270, 22, 'a remote login')}
  ${door('d2', 390, 3306, 'a database')}`)}`,
        js: `
inn('.dl',0.1,{y:0}); inn('.h',T[0]+0.2,{y:0,x:-30}); inn('.p',T[1]-0.1,{y:0,x:30}); inn('.pt',T[1]+0.2,{y:0});
inn('.d0',T[2]+2.6,{y:0,x:-20}); inn('.d1',T[2]+3.7,{y:0,x:-20}); inn('.d2',T[2]+4.9,{y:0,x:-20});`,
      },
      {
        id: 's3', label: '03 / 06',
        vo: [{ text: 'A port scanner, like nmap, knocks on each door and notes the answer.', say: 'A port scanner, like en-map, knocks on each door and notes the answer.' }, 'Open: a service answered.', 'Closed: nothing is there.', 'Filtered: a firewall dropped the knock.'],
        html: `${K.head('a scanner knocks on doors')}
${K.node('f1', 96, 300, 400, 400, 'bot', 12, 'the scanner')}
${K.node('f2', 1424, 300, 400, 400, 'server', 12, 'the host', '', { raised: true, st: 52 })}
${K.lines([['a0', 'M510 380 H1410', C.mint], ['a1', 'M510 500 H1410', C.rose], ['a2', 'M510 620 H1100', C.faint]])}
${K.note('c0', 510, 322, 900, 'open: a service answered', 'mint')}
${K.note('c1', 510, 442, 900, 'closed: nothing is there', 'rose')}
${K.note('c2', 510, 562, 590, 'filtered: firewall dropped it', 'muted')}
<div class="abs fw" style="left:1100px;top:584px;width:16px;height:72px;background:${C.muted}"></div>`,
        js: `
inn('.hd',0.1,{y:0}); inn('.f1',T[0]+0.2,{y:0,x:-30}); inn('.f2',T[0]+0.6,{y:0,x:30});
draw('.a0',T[1],0.6); inn('.c0',T[1]+0.1,{y:0}); draw('.a1',T[2],0.6); inn('.c1',T[2]+0.1,{y:0});
hide('.fw'); tl.to(q('.fw'),{opacity:1,duration:0.2},T[3]); draw('.a2',T[3],0.6); inn('.c2',T[3]+0.1,{y:0});`,
      },
      {
        id: 's4', label: '04 / 06',
        vo: ['Recon goes in two steps.', 'First, find which hosts on the network are alive.', 'Then pick one, and list its open ports, and which service and version sits behind each.', 'Old versions are where known bugs live.'],
        html: `${K.head('two steps')}
<div class="abs t34 muted s1" style="left:96px;top:270px"><span class="amber">1</span> &nbsp;which hosts are alive?</div>
${hostX.map((x, i) => `<div class="abs hh h${i}" style="left:${x}px;top:350px">${sprite('server', 10)}</div>`).join('')}
${[0, 2, 3].map((i) => `<div class="abs tag up u${i}" style="left:${hostX[i] + 28}px;top:500px">alive</div>`).join('')}
<div class="abs t34 muted s2" style="left:96px;top:590px"><span class="amber">2</span> &nbsp;for one host:</div>
<div class="abs" style="left:96px;top:670px;display:flex;gap:30px"><span class="chip v0">open ports</span><span class="chip v1">the service on each</span><span class="chip v2">its version</span><span class="chip on v3">old version = known bugs</span></div>`,
        js: `
inn('.hd',T[0],{y:0}); inn('.s1',T[1],{y:0}); inn('.hh',T[1]+0.3,{y:16,s:0.12}); hide('.up'); pop('.up',T[1]+1.8,{s:0.25});
dim('.h1',T[1]+2.0,0.3); dim('.h4',T[1]+2.0,0.3);
inn('.s2',T[2],{y:0}); bump('.h2',T[2]+0.5); pop('.v0',T[2]+1.8); pop('.v1',T[2]+3.4); pop('.v2',T[2]+4.6); pop('.v3',T[3]+0.6);`,
      },
      {
        id: 's5', label: '05 / 06',
        vo: ['One rule before anything else.', 'Scanning is knocking on someone\'s doors.', 'Only scan systems you own, or have written permission to test.', 'The practice lab is yours to scan.'],
        html: `${K.head('the rule', 'rose')}
${K.panel('p', 96, 290, 1728, 520, `
  <div class="abs" style="left:110px;top:150px">${sprite('lock', 20)}</div>
  ${K.row('r0', 420, 80, 'check', 'systems you own')}
  ${K.row('r1', 420, 190, 'check', 'systems you have written permission to test')}
  ${K.row('r2', 420, 300, 'check', 'the practice lab')}
  ${K.row('r3', 420, 410, 'cross', 'anything else')}`)}`,
        js: `
inn('.hd',T[0],{y:0}); inn('.p',T[0]+0.3,{y:20}); inn('.r0',T[2]+0.6,{y:0,x:-24}); inn('.r1',T[2]+1.8,{y:0,x:-24});
inn('.r2',T[3]+0.2,{y:0,x:-24}); inn('.r3',T[3]+1.4,{y:0,x:-24});`,
      },
      {
        id: 's6', label: '06 / 06', tail: 1.6,
        vo: ['So: find it first, then test it.', 'In the lab, you map the practice network: every live host, then the open ports and services on the target.'],
        html: K.end('Find it first.', 'Then test it.', ['Find every live host on the lab network.', 'List the open ports and services on the target.'], 'globe', 20),
        js: K.endJs,
      },
    ],
  };
};
