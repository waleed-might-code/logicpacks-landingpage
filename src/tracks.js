// Course tracks for /learn (Waleed 2026-12-05: "real embeds in the course ... guides for cybersecurity ... a machine
// that they own"). Track 1 is the existing course (src/course.js, URLs /learn/<slug>). Tracks 2 and 3 need LogicPacks
// Machines (src/machines.js) and are shown only on staged previews until MACHINES.live (live-only rule).
// Lab lessons: goal, why, steps (text + commands), a machine (image + lab id), Check my work, Roman Urdu line.
// Inline syntax: `code`, [text](href), **bold**. No em dashes. No region claims.
import { COURSE, LESSONS, MODULES } from './course';
import { LAB, MACHINES } from './courseMachines';
import { STAGED } from './release';

const T = LAB.target;

const W = LAB.words;
const START = ['Start the practice targets (about 20 seconds; Juice Shop is the slowest).', ['lab start', 'lab status']];

const CYBER = [
  {
    slug: 'linux-and-your-machine',
    title: 'Linux and your own machine',
    lead: 'Start a machine that is yours: it keeps your files, tools and notes between sessions. Learn to move around it like a pro.',
    urdu: 'Apni machine start kro jo sirf aap ki ha: files aur tools save rehte hein. Linux mein ghoomna seekho.',
    goal: 'Open your cyber machine, find your way around Linux, and leave a note that is still there next time.',
    why: 'Every security tool runs on Linux. A machine you own, not a throwaway sandbox, means your notes, wordlists and reports build up as you learn.',
    steps: [
      ['See who and where you are. Inside your machine you can use sudo; it is your sandbox.', ['whoami && hostname && uname -a', 'pwd && ls -la ~']],
      ['Check memory, disk and the tools that came with the image.', ['free -h && df -h ~', 'nmap --version | head -1 && sqlmap --version && john 2>&1 | head -1']],
      ['Look at the lab folder: hashes to crack, a report template, and the source of DVWA, one of your practice targets.', [`ls -la ${LAB.assets} && cat ${LAB.assets}/README.md`]],
      ['Leave a note for your future self, log out, come back and check it is still there.', ['echo "lesson 1 done $(date)" >> ~/notes.txt', 'cat ~/notes.txt']],
    ],
    lab: { image: 'cyber', id: 'cyber-01' },
  },
  {
    slug: 'networking-and-nmap',
    title: 'Networking basics and nmap against the lab',
    lead: 'IP addresses, ports and services, then map your practice targets with nmap.',
    urdu: 'IP, ports aur services samjho, phir nmap se apne practice targets ka naqsha banao.',
    goal: `Find the three practice hosts and list the open ports and services on ${T}.`,
    why: 'You cannot defend or test what you have not found. Recon is the first step of every real assessment.',
    steps: [
      START,
      [`The targets live inside your machine on their own addresses (${LAB.hosts}), so nothing you scan leaves it. See how the names resolve.`, ['getent hosts target.lab dvwa.lab juice.lab']],
      ['Find which of them are up (a ping sweep, no port scan).', [`nmap -sn ${LAB.hosts}`]],
      ['Scan the 1,000 most common ports on the target. (`nmap -p- ${T}` checks all 65,535; it takes about a minute and a half on a small machine.)', [`nmap ${T}`]],
      ['Ask each open port what is running and which version, and save it. Lesson 8 uses it.', [`mkdir -p ~/scans && nmap -sV -p 22,80,3000,3306 ${T} -oN ~/scans/target.txt`]],
    ],
    lab: { image: 'cyber', id: 'cyber-02' },
  },
  {
    slug: 'web-basics-and-proxy',
    title: 'Web app basics and an intercepting proxy',
    lead: 'Requests, responses, headers and cookies, then watch traffic through mitmproxy and scan with nikto.',
    urdu: 'Web request, response, headers aur cookies samjho, phir mitmproxy se traffic dekho aur nikto se scan kro.',
    goal: 'Read a raw HTTP exchange, find the session cookie, record traffic through an intercepting proxy and run a web scanner.',
    why: 'Most real bugs live in how a web app handles requests. A proxy lets you see and change every request a browser sends.',
    steps: [
      START,
      ['Read the response headers from DVWA. Find the Set-Cookie line: that is your session.', [`curl -si ${LAB.dvwa}/login.php | head -20`]],
      ['Start mitmdump, an intercepting proxy, on port 8080 and save every request it sees. It takes about 15 seconds to start on a small machine.', ['mkdir -p ~/scans && mitmdump -p 8080 -w ~/scans/dvwa.flows > /dev/null 2>&1 &', 'sleep 15']],
      ['Send requests through it, then read them back.', [`curl -s -x http://127.0.0.1:8080 ${LAB.dvwa}/login.php -o /dev/null -w "%{http_code}\\n"`, 'mitmdump -nr ~/scans/dvwa.flows']],
      ['Run a one-minute web scan and read what it says about headers and files.', [`nikto -h ${LAB.dvwa} -maxtime 60s -o ~/scans/nikto-dvwa.txt`]],
      ['Prefer Burp or ZAP? Run it on your own computer and reach the targets through ssh: then open http://localhost:8080.', ['ssh -p 2200 -L 8080:dvwa.lab:80 -L 3000:juice.lab:3000 m.logicpacks.io']],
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
      START,
      ['Open DVWA in your browser: the DVWA tile on your machine page, or the ssh tunnel from lesson 3. First time only: Setup / Reset DB, then Create / Reset Database. Log in as admin / password and set DVWA Security to low.', []],
      [`Open SQL Injection. Try \`1\`, then \`1'\` (an error means your input reaches the query), then \`1' OR '1'='1\`.`, []],
      ['Copy your PHPSESSID cookie (browser dev tools, Storage) and let sqlmap list the databases.', [`sqlmap -u "${LAB.dvwa}/vulnerabilities/sqli/?id=1&Submit=Submit" --cookie="PHPSESSID=<yours>; security=low" --batch --dbs`]],
      ['Dump the users table and keep a copy for lesson 6.', [`sqlmap -u "${LAB.dvwa}/vulnerabilities/sqli/?id=1&Submit=Submit" --cookie="PHPSESSID=<yours>; security=low" --batch -D dvwa -T users --dump`, `cp "$(find ~/.local/share/sqlmap/output -path '*dump/dvwa/users.csv' | head -1)" ~/scans/dvwa-users.csv`]],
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
      START,
      ['Open Juice Shop in your browser (the Juice Shop tile, or http://localhost:3000 through the lesson 3 tunnel) and find its score board at `/#/score-board`.', []],
      ['In the search box, paste this payload and press Enter. An alert means the page ran your code.', ['<iframe src="javascript:alert(`xss`)">']],
      ["On the login page, use the email `' OR 1=1--` and any password. You are now the first user in the database: the admin. The same attack from the terminal:", [`curl -s ${LAB.juice}/rest/user/login -H "Content-Type: application/json" -d "{\\"email\\":\\"' OR 1=1--\\",\\"password\\":\\"x\\"}" | head -c 200; echo`]],
      ['See which challenges you solved.', [`curl -s "${LAB.juice}/api/Challenges/?solved=true" | jq -r '.data[].name'`]],
    ],
    lab: { image: 'cyber', id: 'cyber-05' },
  },
  {
    slug: 'password-hashes',
    title: 'Password hashes with John the Ripper',
    lead: 'Why stored passwords are hashed, why fast hashes fail, and how cracking really works.',
    urdu: 'Password hash kyun hote hein, kamzor hash kaise toot-te hein, John the Ripper se dekho.',
    goal: 'Crack the weak MD5, SHA-1 and SHA-256 hashes in your lab folder with a wordlist, then see why bcrypt holds up.',
    why: 'Leaked databases are cracked this way every day. Knowing how tells you why bcrypt and argon2 matter.',
    steps: [
      ['Look at the hashes. The length gives the type away: 32 hex characters is MD5, 40 is SHA-1, 64 is SHA-256.', [`cat ${LAB.assets}/hashes.txt`, `awk '{ print length($0) }' ${LAB.assets}/hashes.txt | sort | uniq -c`]],
      ['Crack each type with a list of 10,000 common passwords.', [`john --format=raw-md5 --wordlist=${W} ${LAB.assets}/hashes.txt`, `john --format=raw-sha1 --wordlist=${W} ${LAB.assets}/hashes.txt`, `john --format=raw-sha256 --wordlist=${W} ${LAB.assets}/hashes.txt`]],
      ['Show what you cracked.', [`john --show --format=raw-md5 ${LAB.assets}/hashes.txt`, `john --show --format=raw-sha256 ${LAB.assets}/hashes.txt`]],
      ['Now bcrypt. It is slow on purpose: that slowness is the defence. Stop it with Ctrl+C whenever you have seen enough.', [`john --format=bcrypt --wordlist=${W} ${LAB.assets}/bcrypt.txt`]],
    ],
    lab: { image: 'cyber', id: 'cyber-06' },
  },
  {
    slug: 'metasploit-basics',
    title: 'Metasploit basics against the lab target',
    lead: 'Search modules, set options and run a scanner against your own target.',
    urdu: 'Metasploit mein module dhoondo, options set kro aur apne lab target pe scanner chalao.',
    goal: `Use Metasploit to fingerprint the web servers on ${T} and save the results.`,
    why: 'Metasploit is the standard framework for testing known vulnerabilities. Its scanners are useful long before any exploit.',
    steps: [
      START,
      ['Start Metasploit. The very first launch sets itself up and can take up to about 5 minutes on a small machine; let it finish. After that it starts much faster.', ['msfconsole -q']],
      ['Inside msfconsole: find and load the HTTP version scanner, point it at the target and run it. Then type exit.', ['search type:auxiliary http_version', 'use auxiliary/scanner/http/http_version', `set RHOSTS ${T}`, 'set RPORT 80', 'run']],
      ['The same in one line, saved for your report. Try RPORT 3000 too.', [`mkdir -p ~/scans && msfconsole -q -x "use auxiliary/scanner/http/http_version; set RHOSTS ${T}; set RPORT 80; run; set RPORT 3000; run; exit" | tee ~/scans/msf-http.txt`]],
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
      ['Fill in each section: title, severity, summary, steps to reproduce, evidence, impact, fix. Name the affected URL and the parameter (id).', ['nano ~/reports/dvwa-sqli.md']],
      ['Keep evidence next to it: your nmap output and the sqlmap result, with real passwords removed.', ['cp ~/scans/target.txt ~/reports/']],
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
      ['DVWA runs straight from the source in your lab folder, so a change there is live at once. Read the vulnerable code: the id goes straight into the query.', [`cat ${LAB.assets}/dvwa/vulnerabilities/sqli/source/low.php`]],
      ['Compare it with the safe version DVWA ships: a prepared statement with a bound parameter.', [`diff ${LAB.assets}/dvwa/vulnerabilities/sqli/source/low.php ${LAB.assets}/dvwa/vulnerabilities/sqli/source/impossible.php`]],
      ['Keep a backup, then patch low.php to use a prepared statement (copy the pattern from impossible.php, or ask your agent).', [`cp ${LAB.assets}/dvwa/vulnerabilities/sqli/source/low.php ~/low.php.orig`, `nano ${LAB.assets}/dvwa/vulnerabilities/sqli/source/low.php`]],
      ['Prove it: re-run the lesson 4 sqlmap command. It should now say the parameter does not seem to be injectable.', []],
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
      ['Write the rules it must follow in AGENTS.md (and CLAUDE.md for Claude Code), in your home folder.', [`cd ~ && printf -- "# Scope\\nOnly test: target.lab, dvwa.lab, juice.lab (${LAB.hosts}), all inside this machine.\\nNever scan or contact anything else.\\nAsk before running any exploit, brute force or sqlmap --dump.\\nNever print or store real passwords; redact them in reports.\\n" | tee AGENTS.md > CLAUDE.md`]],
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
