import { Cmd } from './LabShell';

// "Do I have ssh?" (Waleed 2026-12-06): connecting to m.logicpacks.io needs only the ssh CLIENT, never a server.
// Browser first, then a one-step check, then installs for people who lack it. One block, reused on /machines and the
// /learn machine box. A <details>: the text stays in the HTML (and in the .md twins).
const INSTALL = [
  ['Windows 10/11', 'Settings > System > Optional features > OpenSSH Client, or in an admin PowerShell:', 'Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0'],
  ['Mac', 'Already installed.'],
  ['Ubuntu/Debian', '', 'sudo apt install openssh-client'],
  ['Fedora', '', 'sudo dnf install openssh-clients'],
  ['Android', 'Termux, then', 'pkg install openssh'],
  ['iPhone', 'Use the browser.'],
];

export default function SshGuide({ className = '' }) {
  return (
    <details data-testid="ssh-guide" className={`lp-sshguide rounded-xl border border-line bg-[#101010] px-4 py-3 ${className}`}>
      <summary className="cursor-pointer text-[14px] text-ink">No ssh, or not sure? Open in browser, or check in one step</summary>
      <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-muted">
        <p><strong className="font-medium text-ink">No terminal? Use the browser:</strong> <a href="/m" className="text-ink underline">logicpacks.io/m</a>. It works everywhere and needs nothing installed.</p>
        <p>Do I have ssh? Open a terminal (Mac: Terminal app. Windows: PowerShell. Linux: your terminal) and type:</p>
        <Cmd text="ssh -V" />
        <p>A version line means you are ready. &quot;Not recognized&quot; or &quot;command not found&quot; means use the browser, or install the ssh client below. You only need the client, never a server.</p>
        <ul className="space-y-2">
          {INSTALL.map(([os, how, cmd]) => (
            <li key={os}>
              <span className="text-ink">{os}.</span> {how}
              {cmd ? <div className="mt-1.5"><Cmd text={cmd} /></div> : null}
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-faint">Terminal (ssh) is faster and more powerful: copy files, port forwarding, VS Code Remote. The browser is easier but a bit slower.</p>
      </div>
    </details>
  );
}
