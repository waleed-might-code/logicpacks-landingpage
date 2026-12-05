// LogicPacks Machines, as the course uses them (Track 2 "Cybersecurity hands-on" and Track 3 "Build & deploy").
// Waleed 2026-12-05: "real embeds in the course so they can use tools ... a machine that they own".
// The Machines service (src/machines.js, /machines): ssh -p 2200 m.logicpacks.io, persistent machines with snapshots,
// images base/python/node/fullstack/ai/cyber/data, Juice Shop and DVWA inside the cyber image. Still to confirm:
// a browser launcher, an embeddable terminal and `lab check <lesson>`. Those command shapes and the lab hostnames below
// are PLACEHOLDERS kept in this one file: confirm each against the Machines docs before flipping any flag.
// Live-only: tracks that need machines are built only on staged previews until MACHINES.live is true and the
// cyber image + lab checks pass end to end (coordinator 2026-12-05).

import { FRONT } from './machines';

export const MACHINES = {
  live: false, // ssh m.logicpacks.io + the launcher work for anyone, verified
  launcherLive: false, // logicpacks.io/m opens a machine in the browser
  embedLive: false, // the embeddable terminal can be iframed on logicpacks.io
  labChecksLive: false, // `logicpacks lab check <id>` passes/fails the lesson labs in the cyber image
  deployLive: false, // `logicpacks deploy` + `deploy stats` released (1.0.22)
  host: 'm.logicpacks.io',
  launcher: 'https://logicpacks.io/m',
};

// The front door is real (src/machines.js FRONT, /machines): `new <image> --name <n>` makes the machine once,
// `<n>@host` goes back into it. One machine per track, so lab files carry over between lessons.
export const machineName = (image) => `${image}-lab`;
export const newMachineCmd = (image) => `${FRONT} new ${image} --name ${machineName(image)}`;
export const sshCmd = (image) => `ssh -t -p 2200 ${machineName(image)}@${MACHINES.host}`;
// PLACEHOLDER shapes (confirm with the Machines agent): browser launcher, embed, lab checks.
export const launchUrl = (image, lab) => `${MACHINES.launcher}?run=${image}${lab ? `&lab=${lab}` : ''}`;
export const embedUrl = (image, lab) => `${launchUrl(image, lab)}&embed=1`;
export const labCheckCmd = (id) => `logicpacks lab check ${id}`;

// PLACEHOLDER lab hostnames inside the cyber image (confirm).
export const LAB = {
  dvwa: 'http://dvwa.lab',
  juice: 'http://juice.lab:3000',
  target: 'target.lab',
  net: '10.66.0.0/24',
  assets: '~/lab',
};

export const ETHICS =
  'Only test systems you own or have written permission to test. Everything in this track runs against practice targets inside your own machine. Scanning or attacking anyone else’s system without permission is a crime in most countries.';
