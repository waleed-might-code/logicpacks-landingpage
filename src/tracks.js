// Course tracks for /learn (Waleed 2026-12-05: "real embeds in the course ... guides for cybersecurity ... a machine
// that they own"). Track 1 is the existing course (src/course.js, URLs /learn/<slug>). Tracks 2 and 3 need LogicPacks
// Machines (src/machines.js) and are shown only on staged previews until MACHINES.live (live-only rule).
// Lab lessons: goal, why, steps (text + commands), a machine (image + lab id), Check my work, Roman Urdu line.
// Inline syntax: `code`, [text](href), **bold**. No em dashes. No region claims.
import { COURSE, LESSONS, MODULES } from './course';
import { LAB, MACHINES } from './courseMachines';
import { STAGED } from './release';

const T = LAB.target;

const CYBER = [
  {
    slug: 'linux-and-your-machine',
    title: 'Linux and your own machine',
    lead: 'Start a machine that is yours: it keeps your files, tools and notes between sessions. Learn to move around it like a pro.',
    urdu: 'Apni machine start kro jo sirf aap ki ha: files aur tools save rehte hein. Linux mein ghoomna seekho.',
    goal: 'Start your cyber machine, find your way around Linux, and leave a note that is still there next time.',
    why: 'Every security tool runs on Linux. A machine you own, not a throwaway sandbox, means your notes, wordlists and reports build up as you learn.',
    steps: [
      ['See who and where you are.', ['whoami && hostname && uname -a', 'pwd && ls -la ~']],
      ['Check memory, disk and network.', ['free -h && df -h ~', 'ip -brief address']],
      ['Look at the lab folder that came with the machine.', [`ls -la ${LAB.assets}`]],
      ['Leave a note for your future self, then log out and back in and check it is still there.', ['echo "lesson 1 done $(date)" >> ~/notes.txt', 'cat ~/notes.txt']],
    ],
    lab: { image: 'cyber', id: 'cyber-01' },
  },
  {
    slug: 'networking-and-nmap',
    title: 'Networking basics and nmap against the lab',
    lead: 'IP addresses, ports and services, then map the lab network with nmap.',
    urdu: 'IP, ports aur services samjho, phir nmap se lab network ka naqsha banao.',
    goal: `Find every live host on the lab network and list the open ports and services on ${T}.`,
    why: 'You cannot defend or test what you have not found. Recon is the first step of every real assessment.',
    steps: [
      ['See your own address and route.', ['ip -brief address && ip route']],
      ['Find live hosts on the lab network (a ping sweep, no port scan).', [`nmap -sn ${LAB.net}`]],
      ['Scan the target for open ports.', [`nmap -p- --min-rate 2000 ${T}`]],
      ['Ask each open port what is running and which version.', [`nmap -sV -sC -p 22,80,3000 ${T} -oN ~/scans/target.txt`]],
      ['Write down what you found: host, port, service, version. Lesson 8 uses it.', ['cat ~/scans/target.txt']],
    ],
    lab: { image: 'cyber', id: 'cyber-02' },
  },
  {
    slug: 'web-basics-and-proxy',
    title: 'Web app basics and an intercepting proxy',
    lead: 'Requests, responses, headers and cookies, then watch traffic through ZAP or Burp.',
    urdu: 'Web request, response, headers aur cookies samjho, phir ZAP ya Burp se traffic dekho.',
    goal: 'Read a raw HTTP exchange, find the session cookie, and send a request through an intercepting proxy.',
    why: 'Most real bugs live in how a web app handles requests. A proxy lets you see and change every request your browser sends.',
    steps: [
      ['Read the response headers from DVWA.', [`curl -si ${LAB.dvwa}/login.php | head -20`]],
      ['Start ZAP headless as a proxy on port 8080.', ['zaproxy -daemon -port 8080 -config api.disablekey=true &']],
      ['Send a request through it, then look at it in ZAP (or point Burp at the same port in the browser).', [`curl -s -x http://127.0.0.1:8080 ${LAB.dvwa}/login.php -o /dev/null -w "%{http_code}\\n"`]],
      ['Run a quick passive scan and read the alerts.', [`zaproxy -cmd -quickurl ${LAB.dvwa} -quickout ~/scans/zap-dvwa.html`]],
    ],
    lab: { image: 'cyber', id: 'cyber-03' },
  },
  {
    slug: 'sql-injection-dvwa',
    title: 'SQL injection on DVWA, by hand and with sqlmap',
    lead: 'Break a database query by hand first, so you understand what sqlmap automates.',
    urdu: 'Pehle haath se SQL injection kro, phir sqlmap se. Samajh pehle, tool baad mein.',
    goal: 'Pull the users table out of DVWA (security level: low), first by hand, then with sqlmap.',
    why: 'SQL injection is still one of the most common serious web bugs. Doing it by hand teaches you what to fix.',
    steps: [
      [`Log in to DVWA (admin / password), set the security level to low, and open SQL Injection. Try \`1\`, then \`1'\` (an error means the input reaches the query), then \`1' OR '1'='1\`.`, []],
      ['Copy your PHPSESSID cookie from the browser (or ZAP) and let sqlmap list the databases.', [`sqlmap -u "${LAB.dvwa}/vulnerabilities/sqli/?id=1&Submit=Submit" --cookie="PHPSESSID=<yours>; security=low" --batch --dbs`]],
      ['Dump the users table.', [`sqlmap -u "${LAB.dvwa}/vulnerabilities/sqli/?id=1&Submit=Submit" --cookie="PHPSESSID=<yours>; security=low" --batch -D dvwa -T users --dump`]],
      ['Save the password hashes for lesson 6.', [`cp ~/.local/share/sqlmap/output/*/dump/dvwa/users.csv ${LAB.assets}/dvwa-users.csv`]],
    ],
    lab: { image: 'cyber', id: 'cyber-04' },
  },
  {
    slug: 'xss-and-auth-juice-shop',
    title: 'XSS and broken login on Juice Shop',
    lead: 'Make a page run your script, then log in as the admin without the password.',
    urdu: 'Page pe apna script chalao (XSS), phir bina password admin ban kr login kro.',
    goal: 'Solve two Juice Shop challenges: a DOM XSS and logging in as the admin with SQL injection.',
    why: 'XSS steals sessions and broken login hands over accounts. Both are on every web security checklist.',
    steps: [
      [`Open ${LAB.juice} and its score board at \`/#/score-board\`.`, []],
      ['In the search box, paste this payload and press Enter. An alert means the page ran your code.', ['<iframe src="javascript:alert(`xss`)">']],
      ["On the login page, use the email `' OR 1=1--` and any password. You are now the first user in the database: the admin.", []],
      ['Confirm from the terminal which challenges you solved.', [`curl -s ${LAB.juice}/api/Challenges/?solved=true | jq -r '.data[].name'`]],
    ],
    lab: { image: 'cyber', id: 'cyber-05' },
  },
  {
    slug: 'password-hashes',
    title: 'Password hashes with john and hashcat',
    lead: 'Why stored passwords are hashed, why fast hashes fail, and how cracking really works.',
    urdu: 'Password hash kyun hote hein, kamzor hash kaise toot-te hein, john aur hashcat se dekho.',
    goal: 'Identify the hash type of the provided hashes and crack them with a wordlist.',
    why: 'Leaked databases are cracked this way every day. Knowing how tells you why bcrypt and argon2 matter.',
    steps: [
      ['Look at the provided hashes and guess the type.', [`cat ${LAB.assets}/hashes.txt`, `hashid -m "$(head -1 ${LAB.assets}/hashes.txt)"`]],
      ['Crack them with john and a wordlist.', [`john --format=raw-md5 --wordlist=/usr/share/wordlists/rockyou.txt ${LAB.assets}/hashes.txt`, `john --show --format=raw-md5 ${LAB.assets}/hashes.txt`]],
      ['Do the same with hashcat (mode 0 is MD5).', [`hashcat -m 0 -a 0 ${LAB.assets}/hashes.txt /usr/share/wordlists/rockyou.txt`]],
      ['Now try the bcrypt hashes and notice how much slower it is. That slowness is the defence.', [`john --format=bcrypt --wordlist=/usr/share/wordlists/rockyou.txt ${LAB.assets}/bcrypt.txt`]],
    ],
    lab: { image: 'cyber', id: 'cyber-06' },
  },
  {
    slug: 'metasploit-basics',
    title: 'Metasploit basics against the lab target',
    lead: 'Search modules, set options, run a scanner, and keep results in the Metasploit database.',
    urdu: 'Metasploit mein module dhoondo, options set kro aur lab target pe scanner chalao.',
    goal: `Use Metasploit to fingerprint the web servers on ${T} and record the results.`,
    why: 'Metasploit is the standard framework for testing known vulnerabilities. Its scanners and database are useful long before any exploit.',
    steps: [
      ['Start Metasploit quietly.', ['msfconsole -q']],
      ['Inside msfconsole: find and load the HTTP version scanner.', ['search type:auxiliary http_version', 'use auxiliary/scanner/http/http_version']],
      ['Point it at the lab target and run it.', [`set RHOSTS ${T}`, 'set RPORT 80', 'run']],
      ['Scan into the database and list what it knows.', [`db_nmap -sV ${T}`, 'services']],
    ],
    lab: { image: 'cyber', id: 'cyber-07' },
  },
  {
    slug: 'writing-a-report',
    title: 'Writing a security report',
    lead: 'A finding nobody can reproduce or fix is not worth much. Write it so a developer can act on it today.',
    urdu: 'Report aisi likho ke developer foran samajh kr fix kr sake: kya mila, kaise dobara kren, kaise theek kren.',
    goal: 'Write a short report for the SQL injection you found in lesson 4.',
    why: 'Clients and bug bounty programs pay for clear reports, not for scans.',
    steps: [
      ['Start from the template in your lab folder.', [`mkdir -p ~/reports && cp ${LAB.assets}/report-template.md ~/reports/dvwa-sqli.md`]],
      ['Fill in each section: summary, scope, finding (title, severity, affected URL), steps to reproduce, evidence, impact, fix.', ['nano ~/reports/dvwa-sqli.md']],
      ['Keep evidence next to it: your nmap and sqlmap output, with any real passwords removed.', ['cp ~/scans/target.txt ~/reports/']],
    ],
    lab: { image: 'cyber', id: 'cyber-08' },
  },
  {
    slug: 'defending-patch-it',
    title: 'Defending: patch the bug you found',
    lead: 'Attack, then fix, then prove the fix: replace string-built SQL with a prepared statement.',
    urdu: 'Jo bug mila usay theek kro: SQL ko prepared statement se likho aur dobara test kr ke sabit kro.',
    goal: 'Fix the DVWA SQL injection in the source and show that sqlmap no longer finds it.',
    why: 'Finding bugs is half the job. Knowing the fix makes your reports better and your own code safer.',
    steps: [
      ['Read the vulnerable code. The id goes straight into the query.', [`cat ${LAB.assets}/dvwa/vulnerabilities/sqli/source/low.php`]],
      ['Compare it with the safe version DVWA ships: a prepared statement with a bound parameter.', [`diff ${LAB.assets}/dvwa/vulnerabilities/sqli/source/low.php ${LAB.assets}/dvwa/vulnerabilities/sqli/source/impossible.php`]],
      ['Patch low.php to use a prepared statement, then re-run lesson 4’s sqlmap command. It should now report the parameter is not injectable.', []],
    ],
    lab: { image: 'cyber', id: 'cyber-09' },
  },
  {
    slug: 'ai-agent-in-security-work',
    title: 'Using an AI agent safely in security work',
    lead: 'An agent on your own machine can speed up recon and reports. Give it a written scope and keep your hand on the exploit button.',
    urdu: 'AI agent ko apni machine pe use kro, magar likhi hui scope do aur exploit khud approve kro.',
    goal: 'Run an AI coding agent inside your machine with a scope file it must follow, and have it summarise your scans.',
    why: 'Agents run commands fast and confidently. In security that is a risk unless the scope is explicit and you approve anything intrusive.',
    steps: [
      ['Install an agent in your machine, for example Claude Code or OpenCode, and sign in with your own account.', ['curl -fsSL https://claude.ai/install.sh | bash', 'curl -fsSL https://opencode.ai/install | bash']],
      ['Write the rules it must follow in AGENTS.md (and CLAUDE.md for Claude Code).', [`printf -- "# Scope\\nOnly test: ${T}, dvwa.lab, juice.lab (${LAB.net}).\\nNever scan or contact anything else.\\nAsk before running any exploit, brute force or sqlmap --dump.\\nNever print or store real passwords; redact them in reports.\\n" | tee AGENTS.md > CLAUDE.md`]],
      ['Ask it for safe, useful work: "Summarise ~/scans/target.txt as a findings table" or "Review ~/reports/dvwa-sqli.md for missing steps to reproduce".', ['claude']],
    ],
    lab: { image: 'cyber', id: 'cyber-10' },
  },
];

const DEPLOY = [
  {
    slug: 'start-a-python-machine',
    title: 'Start a Python machine',
    lead: 'A machine with Python ready, yours to keep, from one command.',
    urdu: 'Ek command se Python wali machine start kro jo aap ki apni ha.',
    goal: 'Start a python machine and check the tools.',
    why: 'Building on a real machine means what works there will work when you deploy.',
    steps: [['Check Python and git.', ['python3 --version && pip --version && git --version']]],
    lab: { image: 'python', id: 'deploy-01' },
  },
  {
    slug: 'build-an-api',
    title: 'Build a small API',
    lead: 'A FastAPI app with one route, running on your machine, with your agent helping.',
    urdu: 'FastAPI se chhota sa API banao aur apni machine pe chalao.',
    goal: 'An API that answers /health and /hello on the port in $PORT.',
    why: 'Most apps start as a small API. Listening on $PORT is what hosts expect.',
    steps: [
      ['Make the project and install FastAPI.', ['mkdir hello-api && cd hello-api && git init', 'python3 -m venv .venv && . .venv/bin/activate && pip install fastapi uvicorn && pip freeze > requirements.txt']],
      ['Write the app (or ask your agent to).', ['printf -- "from fastapi import FastAPI\\napp = FastAPI()\\n\\n@app.get(\\"/health\\")\\ndef health():\\n    return {\\"ok\\": True}\\n\\n@app.get(\\"/hello\\")\\ndef hello(name: str = \\"world\\"):\\n    return {\\"hello\\": name}\\n" > main.py']],
      ['Run it and call it.', ['PORT=8000 uvicorn main:app --host 0.0.0.0 --port $PORT &', 'curl -s localhost:8000/hello?name=you']],
    ],
    lab: { image: 'python', id: 'deploy-02' },
  },
  {
    slug: 'deploy-it',
    title: 'Deploy it with logicpacks deploy',
    lead: 'One command puts the backend live. Your keys go on the app, never in the code.',
    urdu: 'Ek command se API live kro. Keys app pe set hon, code mein nahi.',
    goal: 'Your API answering on a public URL.',
    why: 'Shipping is where learning turns into something people can use.',
    steps: [
      ['Sign in for backends once, then deploy from the project folder with your start command.', ['logicpacks deploy login logicpacks', 'logicpacks deploy --backend-only --start "uvicorn main:app --host 0.0.0.0 --port $PORT"']],
      ['Set any secrets on the app, not in git.', ['logicpacks deploy env set GREETING=salaam']],
    ],
    lab: { image: 'python', id: 'deploy-03' },
  },
  {
    slug: 'watch-stats',
    title: 'Watch your app: logs and stats',
    lead: 'See who calls your API, how fast it answers and what fails.',
    urdu: 'Dekho API ko kaun call kr raha ha, kitni tezi se jawab deta ha aur kya fail hota ha.',
    goal: 'Read a week of calls, status codes and latency for your app.',
    why: 'Live apps need watching. Numbers tell you what to fix next.',
    steps: [['Show calls per day, status codes, p50/p95 latency and top paths.', ['logicpacks deploy stats --week']]],
    lab: { image: 'python', id: 'deploy-04' },
  },
];

const withTrack = (track, lessons) => lessons.map((l) => ({ ...l, track }));

export const TRACKS = [
  {
    id: 'agents',
    letter: 'A',
    title: 'AI agents & LogicPacks',
    lead: COURSE.lead,
    path: COURSE.path,
    lessons: withTrack('agents', LESSONS),
    modules: MODULES,
    live: true,
  },
  {
    id: 'cyber',
    letter: 'C',
    title: 'Cybersecurity hands-on',
    lead: 'Ten labs on a machine you own: recon, web bugs, passwords, Metasploit, reports and the fix. Practice targets come inside your machine.',
    path: '/learn/cyber',
    lessons: withTrack('cyber', CYBER),
    modules: [
      { n: 1, title: 'Your machine & recon', lessons: ['linux-and-your-machine', 'networking-and-nmap', 'web-basics-and-proxy'] },
      { n: 2, title: 'Attack the lab', lessons: ['sql-injection-dvwa', 'xss-and-auth-juice-shop', 'password-hashes', 'metasploit-basics'] },
      { n: 3, title: 'Report, fix, automate', lessons: ['writing-a-report', 'defending-patch-it', 'ai-agent-in-security-work'] },
    ],
    live: MACHINES.live && MACHINES.labChecksLive,
  },
  {
    id: 'deploy',
    letter: 'D',
    title: 'Build & deploy with your machine',
    lead: 'From a Python machine to a live API you can watch: build, deploy, read the stats.',
    path: '/learn/deploy',
    lessons: withTrack('deploy', DEPLOY),
    modules: [{ n: 1, title: 'Build & deploy', lessons: DEPLOY.map((l) => l.slug) }],
    live: MACHINES.live && MACHINES.deployLive,
  },
];

// A track is shown when it is live, or on a staged preview (src/release.js STAGED). Production never links or
// prerenders a track that is not live.
export const visibleTracks = (staged = STAGED) => TRACKS.filter((t) => t.live || staged);
export const trackById = (id) => TRACKS.find((t) => t.id === id) ?? null;
export const trackPath = (t) => t.path;
export const trackLessonPath = (t, l) => (t.id === 'agents' ? `/learn/${l.slug}` : `${t.path}/${l.slug}`);

// Resolve /learn/... to a track (index) or a lesson in a visible track.
export function resolveLearn(pathname, staged = STAGED) {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean); // ['learn', ...]
  const vis = visibleTracks(staged);
  if (parts.length === 1) return { track: TRACKS[0] };
  if (parts.length === 2) {
    const t = vis.find((x) => x.id === parts[1] && x.id !== 'agents');
    if (t) return { track: t };
    const l = TRACKS[0].lessons.find((x) => x.slug === parts[1]);
    return l ? { track: TRACKS[0], lesson: l } : null;
  }
  if (parts.length === 3) {
    const t = vis.find((x) => x.id === parts[1] && x.id !== 'agents');
    const l = t?.lessons.find((x) => x.slug === parts[2]);
    return l ? { track: t, lesson: l } : null;
  }
  return null;
}
