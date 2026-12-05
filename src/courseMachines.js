// LogicPacks Machines, as the course uses them (Track 2 "Cybersecurity hands-on" and Track 3 "Build & deploy").
// Waleed 2026-12-05: "real embeds in the course so they can use tools ... a machine that they own".
// The Machines service (src/machines.js, /machines): ssh -p 2200 m.logicpacks.io, persistent machines with snapshots,
// images base/python/node/fullstack/ai/cyber/data, Juice Shop and DVWA inside the cyber image. The launcher,
// the embed, `lab check` and the lab names below were confirmed by the Machines agent in a real cyber machine (12-05).
// Live-only: tracks that need machines are built only on staged previews until MACHINES.live is true and the
// cyber image + lab checks pass end to end (coordinator 2026-12-05).

import { FRONT } from './machines';

export const MACHINES = {
  live: true, // the course tracks may be published (embed + lab checks verified end to end in a real machine)
  launcherLive: true, // logicpacks.io/m (machines.techrealm.online): sign in with `ssh -p 2200 m.logicpacks.io web`
  embedLive: true, // machines.techrealm.online/embed, allowed on logicpacks.io pages only (verified by the Machines agent)
  labChecksLive: true, // public/labs/<id>/check.sh published and passing in a real cyber machine
  deployLive: false, // `logicpacks deploy` + `deploy stats` released (lp 1.0.22). Not before 1.0.22: the deploy lab 1 recording shows `logicpacks deploy waitlist --paid` (1.0.22 only)
  host: 'm.logicpacks.io',
  launcher: 'https://logicpacks.io/m',
  embed: 'https://machines.techrealm.online/embed',
};

// One machine per image for the course, the same one the embedded terminal opens (learn-<image>), so files carry
// over between lessons and between the browser and ssh.
export const machineName = (image) => `learn-${image}`;
export const newMachineCmd = (image) => `ssh -t -p 2200 ${MACHINES.host} new ${image} --name ${machineName(image)}`;
export const sshCmd = (image) => `ssh -t -p 2200 ${machineName(image)}@${MACHINES.host}`;
export const webSignInCmd = `${FRONT} web`;
export const launchUrl = () => MACHINES.launcher;
// The embedded terminal; it runs the lesson's setup (public/labs/<id>/setup.sh) once.
export const embedUrl = (image, lab) => `${MACHINES.embed}?image=${image}&run=bash&lesson=${lab}`;
// `lab check` is built into the cyber image; /lpm/lab.sh works in every image; `logicpacks lab check` from lp 1.0.22.
export const labCheckCmd = (id, image = 'cyber') => (image === 'cyber' ? `lab check ${id}` : `/lpm/lab.sh check ${id}`);

// Inside every cyber machine (Machines agent, checked in a real machine 2026-12-05): `lab start|status|stop`; the
// names point at the machine itself (127.66.0.10-12), so nothing leaves it. No lab subnet exists.
export const LAB = {
  dvwa: 'http://dvwa.lab',
  juice: 'http://juice.lab:3000',
  target: 'target.lab',
  hosts: '127.66.0.10-12',
  assets: '~/lab',
  words: '/usr/share/seclists/Passwords/Common-Credentials/10k-most-common.txt',
};

export const ETHICS =
  'Only test systems you own or have written permission to test. Everything in this track runs against practice targets inside your own machine. Scanning or attacking anyone else’s system without permission is a crime in most countries.';
