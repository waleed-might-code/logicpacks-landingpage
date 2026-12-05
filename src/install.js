// /install: step-by-step install guides for beginners on low-end machines (Windows, macOS, Linux, Android/Termux).
// Rules: every command was checked against the tool's own official docs on 2026-12-05 (linked in `official`), and
// LogicPacks commands against `uvx logicpacks@latest --help` (lp 1.0.21) the same day. Prices only from the official
// pricing pages that day; where a number could not be checked we link the page instead.
// Inline syntax in strings: `code`, [text](href) and **bold**. No em dashes or en dashes.

export const INSTALL = {
  title: 'Install the tools',
  lead: 'Plain, step-by-step guides to set up a computer for building with AI agents. Each one says what to type, how to check it worked, and what to do when it fails, even on an older laptop.',
  order: 'Suggested order: on Windows, WSL first if you want Linux tools; then git, Python + uv, Node.js, an editor (VS Code), a GitHub account, one AI agent (Claude Code, Codex or Cursor), and LogicPacks last.',
  lowEnd: [
    '4 GB of RAM is enough to start. Close Chrome tabs and other apps before you run an agent or install something big.',
    'Terminal agents (Claude Code, Codex) use much less memory than a full editor. You can skip the editor and use the terminal only.',
    'VS Code recommends 1 GB of RAM and a 1.6 GHz CPU. Open one project folder at a time and turn off extensions you do not use.',
    'Keep at least 10 GB of disk free. Node, Python and editors each take a few hundred MB, and WSL takes more.',
    'On Windows with WSL, you can cap its memory (for example `memory=2GB` in `.wslconfig`) so Windows stays usable.',
    'A slow internet line is fine. Install one tool at a time and let each download finish.',
  ],
  checked: '2026-12-05',
};

export const GUIDES = [
  {
    slug: 'wsl',
    title: 'WSL',
    h1: 'Install WSL on Windows',
    what: 'WSL (Windows Subsystem for Linux) runs a real Linux, usually Ubuntu, inside Windows, so Linux-only tools and guides work on your PC.',
    urdu: 'WSL se Windows ke andar Linux chal jata ha. Agar aap ke tools Linux ke liye bane hein toh yeh install kr lein, warna zaroori nahi.',
    cost: 'Free, from Microsoft.',
    time: '15 min',
    official: [
      ['Microsoft Learn: Install WSL', 'https://learn.microsoft.com/en-us/windows/wsl/install'],
      ['Microsoft Learn: Troubleshooting WSL', 'https://learn.microsoft.com/en-us/windows/wsl/troubleshooting'],
      ['Microsoft Learn: WSL settings (.wslconfig)', 'https://learn.microsoft.com/en-us/windows/wsl/wsl-config'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: '**Do you need it?** Use WSL if a guide or tool says "Linux or macOS only", or you want the same commands as most tutorials. Skip it if you only use Windows apps, or your PC has 4 GB of RAM or less: every tool on this site also has a native Windows path.' },
          { text: 'Check your Windows version: press Win + R, type `winver`, press Enter. You need Windows 10 version 2004 or newer (build 19041+) or Windows 11.' },
          { text: 'Right-click the Start button, open **Terminal (Admin)** or **PowerShell (Admin)**, and run:', cmds: ['wsl --install'] },
          { text: 'Restart the computer when it asks. This installs WSL 2 with Ubuntu.' },
          { text: 'After the restart, open **Ubuntu** from the Start menu. Wait for it to unpack, then pick a Linux username and password. The password does not show while you type; that is normal.' },
          { text: 'Update Ubuntu once:', cmds: ['sudo apt update && sudo apt upgrade -y'] },
          { text: 'If it hangs at 0.0%, download the distro first:', cmds: ['wsl --install --web-download -d Ubuntu'] },
          { text: 'Low RAM? WSL 2 uses up to 50% of your memory by default. Open **WSL Settings** from the Start menu and lower the memory, or create `C:\\Users\\<you>\\.wslconfig` with the two lines `[wsl2]` and `memory=2GB`. Then restart WSL:', cmds: ['wsl --shutdown'] },
        ],
      },
    ],
    verify: { cmds: ['wsl -l -v'], expect: 'Ubuntu listed with VERSION 2' },
    errors: [
      ['Error 0x80370102: "The virtual machine could not be started because a required feature is not installed."', 'Turn on virtualization in your BIOS/UEFI (often under CPU settings, named Intel VT-x, AMD-V or SVM). Also make sure the Virtual Machine Platform Windows feature is on. See [Enable virtualization on Windows](https://support.microsoft.com/windows/c5578302-6e43-4b4b-a449-8ced115f58e1).'],
      ['`wsl --install` only prints the help text', 'WSL is already installed. Run `wsl --list --online` to see distros, then `wsl --install -d Ubuntu`.'],
      ['WslRegisterDistribution failed with error 0x8007019e', 'The WSL feature is not on. Run `wsl --install` again in an admin PowerShell and restart.'],
      ['"WSL 2 requires an update to its kernel component" (or error 0x1bc)', 'Run `wsl --update` in an admin PowerShell, then restart.'],
      ['Windows feels very slow while Ubuntu is open', 'Cap the memory in `.wslconfig` (see the last step), close Ubuntu when you are done, or run `wsl --shutdown`.'],
    ],
    next: 'git',
  },
  {
    slug: 'git',
    title: 'git',
    h1: 'Install git',
    what: 'git saves versions of your project so you (and your agent) can see every change and undo mistakes. Almost every coding tool expects it.',
    urdu: 'git aap ke project ka har version save krta ha, ghalti ho toh wapas ja sakte hein. Har coding tool isay use krta ha.',
    cost: 'Free, open source.',
    time: '5 min',
    official: [
      ['git-scm.com: Install', 'https://git-scm.com/install/'],
      ['git-scm.com: Windows', 'https://git-scm.com/install/windows'],
      ['git-scm.com: macOS', 'https://git-scm.com/install/mac'],
      ['git-scm.com: Linux', 'https://git-scm.com/install/linux'],
      ['Termux packages: git', 'https://github.com/termux/termux-packages/tree/master/packages/git'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Easiest: download the **standalone installer** from [git-scm.com/install/windows](https://git-scm.com/install/windows) and click Next through the defaults. It also gives you Git Bash, which Claude Code can use.' },
          { text: 'Or, from PowerShell, with winget (this package is not maintained by the Git for Windows team, but works):', cmds: ['winget install --id Git.Git -e --source winget'] },
          { text: 'Close and reopen the terminal so it finds `git`.' },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Apple ships git with the Command Line Tools. Run this and click Install in the window that opens:', cmds: ['xcode-select --install'] },
          { text: 'Or, if you use Homebrew:', cmds: ['brew install git'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'Ubuntu, Debian and WSL:', cmds: ['sudo apt update', 'sudo apt install git'] },
          { text: 'Fedora:', cmds: ['sudo dnf install git'] },
        ],
      },
      {
        os: 'android',
        label: 'Android (Termux)',
        steps: [
          { text: 'Install Termux from [F-Droid](https://f-droid.org/packages/com.termux/) or [GitHub releases](https://github.com/termux/termux-app/releases). The Google Play build is marked experimental, with missing features; the Termux team says most people should use F-Droid or GitHub. Needs Android 7 or newer.' },
          { text: 'In Termux:', cmds: ['pkg update', 'pkg install git'] },
        ],
      },
    ],
    verify: { cmds: ['git --version'], expect: 'git version 2.x.x (2.56.1 was the newest on 2026-12-05)' },
    errors: [
      ['`git` is not recognized as an internal or external command (Windows)', 'Close every terminal window and open a new one. If it still fails, run the installer again and keep the default PATH option.'],
      ['`winget` is not recognized', 'Use the standalone installer from git-scm.com instead, or install App Installer from the Microsoft Store.'],
      ['macOS: "xcode-select: error: command line tools are already installed"', 'git is already there. Run `git --version`.'],
      ['"Please tell me who you are" on your first commit', 'Set your name and email once: `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.'],
    ],
    next: 'python-uv',
  },
  {
    slug: 'python-uv',
    title: 'Python + uv',
    h1: 'Install Python and uv',
    what: 'uv is a fast tool that installs Python for you and runs Python apps (like LogicPacks) without setup headaches.',
    urdu: 'uv ek chota sa tool ha jo Python bhi install kr deta ha aur Python apps bhi chalata ha. Pehle uv install krein, Python woh khud le aayega.',
    cost: 'Free, open source.',
    time: '5 min',
    official: [
      ['uv docs: Installation', 'https://docs.astral.sh/uv/getting-started/installation/'],
      ['uv docs: Installing Python', 'https://docs.astral.sh/uv/guides/install-python/'],
      ['uv docs: Using tools (uvx)', 'https://docs.astral.sh/uv/guides/tools/'],
      ['Termux packages: python', 'https://github.com/termux/termux-packages/tree/master/packages/python'],
      ['Termux packages: uv', 'https://github.com/termux/termux-packages/tree/master/packages/uv'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Open PowerShell (no admin needed) and run the official installer:', cmds: ['powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"'] },
          { text: 'Or with winget:', cmds: ['winget install --id=astral-sh.uv -e'] },
          { text: 'Close and reopen PowerShell, then let uv install Python:', cmds: ['uv python install'] },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Open Terminal and run:', cmds: ['curl -LsSf https://astral.sh/uv/install.sh | sh'] },
          { text: 'Or, if you use Homebrew:', cmds: ['brew install uv'] },
          { text: 'Open a new Terminal window, then install Python:', cmds: ['uv python install'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'Run the official installer (works on Ubuntu, Debian, Fedora and WSL):', cmds: ['curl -LsSf https://astral.sh/uv/install.sh | sh'] },
          { text: 'No curl? Use wget:', cmds: ['wget -qO- https://astral.sh/uv/install.sh | sh'] },
          { text: 'Open a new terminal, then install Python:', cmds: ['uv python install'] },
        ],
      },
      {
        os: 'android',
        label: 'Android (Termux)',
        steps: [
          { text: 'Termux has its own Python and uv packages. Use them instead of the installer script:', cmds: ['pkg update', 'pkg install python uv'] },
        ],
      },
    ],
    verify: { cmds: ['uv --version', 'uv python list'], expect: 'uv 0.x.x, then a list where at least one Python version is installed' },
    errors: [
      ['`uv: command not found` or `uv` is not recognized', 'Open a new terminal window. The installer puts uv in `~/.local/bin` (Windows: `%USERPROFILE%\\.local\\bin`), which only new windows see.'],
      ['`python` is not found after `uv python install`', 'Normal: uv adds only a versioned name such as `python3.14`. Use `uv run python`, or add `--default` (experimental) to get plain `python` and `python3`.'],
      ['Windows: typing `python` opens the Microsoft Store', 'That is a Windows shortcut, not real Python. Use `uv run python`, or turn off the "App execution aliases" for python in Windows Settings.'],
      ['PowerShell: "running scripts is disabled on this system"', 'Use the exact installer command above. It includes `-ExecutionPolicy ByPass` for that reason.'],
    ],
    next: 'node',
  },
  {
    slug: 'node',
    title: 'Node.js',
    h1: 'Install Node.js (LTS)',
    what: 'Node.js runs JavaScript outside the browser. Many AI tools (Codex via npm, Gemini CLI, web projects) need it.',
    urdu: 'Node.js bohat se AI tools aur websites ke liye zaroori ha. Hamesha LTS version lein, woh stable hota ha.',
    cost: 'Free, open source.',
    time: '10 min',
    official: [
      ['nodejs.org: Download', 'https://nodejs.org/en/download'],
      ['nvm (Node Version Manager)', 'https://github.com/nvm-sh/nvm'],
      ['fnm (Fast Node Manager)', 'https://github.com/Schniz/fnm'],
      ['Termux packages: nodejs-lts', 'https://github.com/termux/termux-packages/tree/master/packages/nodejs-lts'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Easiest: on [nodejs.org/en/download](https://nodejs.org/en/download) pick the **LTS** version (v26 on 2026-12-05) and download the **Windows Installer (.msi)**. The page says to use the .msi for system-wide installs when possible. Click Next through the defaults.' },
          { text: 'Or use fnm, a version manager the Node.js page recommends for Windows, in PowerShell:', cmds: ['winget install Schniz.fnm', 'fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression', 'fnm install --use 26'] },
          { text: 'Close and reopen the terminal before you check.' },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Easiest: download the **macOS Installer (.pkg)** for the LTS version from [nodejs.org/en/download](https://nodejs.org/en/download) and open it.' },
          { text: 'Or use nvm, the default the Node.js page shows for macOS:', cmds: ['curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash', '\\. "$HOME/.nvm/nvm.sh"', 'nvm install 26'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'Use nvm, the default the Node.js page shows for Linux. No sudo needed (works on Fedora and WSL too):', cmds: ['curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash', '\\. "$HOME/.nvm/nvm.sh"', 'nvm install 26'] },
          { text: 'Skip `sudo apt install nodejs`: Ubuntu\'s own package is often several versions behind.' },
        ],
      },
      {
        os: 'android',
        label: 'Android (Termux)',
        steps: [
          { text: 'Termux packages its own LTS build. It can lag behind nodejs.org (v24 there on 2026-12-05):', cmds: ['pkg update', 'pkg install nodejs-lts'] },
        ],
      },
    ],
    verify: { cmds: ['node -v', 'npm -v'], expect: 'v26.x.x (the LTS on 2026-12-05 was v26.14.0), then an npm version number' },
    errors: [
      ['`node` is not recognized / `command not found` right after installing', 'Close every terminal window and open a new one.'],
      ['`nvm: command not found`', 'Run `\\. "$HOME/.nvm/nvm.sh"` or open a new terminal. The nvm installer adds itself to your shell profile for new windows.'],
      ['`npm install -g` fails with EACCES (permission denied)', 'Do not use sudo. Install Node with nvm or fnm, which keep global packages in your home folder.'],
      ['PowerShell: "npm.ps1 cannot be loaded because running scripts is disabled on this system"', 'Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once, then reopen PowerShell. Or use `npm.cmd` instead of `npm`.'],
      ['fnm: `node` disappears in a new PowerShell window', 'Add the line `fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression` to your PowerShell profile (`notepad $PROFILE`), or use the .msi installer instead.'],
    ],
    next: 'vscode',
  },
  {
    slug: 'vscode',
    title: 'VS Code',
    h1: 'Install VS Code',
    what: 'VS Code is a free code editor where you can read what your agent changed, run a terminal, and add agent extensions.',
    urdu: 'VS Code free editor ha, purane laptop pe bhi chal jata ha. Agent ne kya badla, yahan aaram se dekh sakte hein.',
    cost: 'Free.',
    time: '10 min',
    official: [
      ['VS Code: Setup overview', 'https://code.visualstudio.com/docs/setup/setup-overview'],
      ['VS Code: Requirements', 'https://code.visualstudio.com/docs/supporting/requirements'],
      ['VS Code: Windows', 'https://code.visualstudio.com/docs/setup/windows'],
      ['VS Code: macOS', 'https://code.visualstudio.com/docs/setup/mac'],
      ['VS Code: Linux', 'https://code.visualstudio.com/docs/setup/linux'],
      ['VS Code: Download', 'https://code.visualstudio.com/download'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Low-end machines are fine: VS Code recommends a 1.6 GHz CPU and 1 GB of RAM, and takes under 500 MB of disk.' },
          { text: 'Download the **User Installer** from [code.visualstudio.com/download](https://code.visualstudio.com/download). It needs no admin rights.' },
          { text: 'In the installer, keep **Add to PATH** checked. That gives you the `code` command in the terminal.' },
          { text: 'Open a new terminal and open any folder in VS Code:', cmds: ['code .'] },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Download VS Code for macOS, open the `.dmg`, and drag **Visual Studio Code** into **Applications**.' },
          { text: 'To get the `code` command: open VS Code, press Cmd + Shift + P, type `shell command`, and run **Shell Command: Install \'code\' ... in PATH**. Then restart Terminal.' },
          { text: 'Open any folder in VS Code:', cmds: ['code .'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'Download the `.deb` from [code.visualstudio.com/download](https://code.visualstudio.com/download), then install it from your Downloads folder (this also adds the update repository):', cmds: ['cd ~/Downloads', 'sudo apt install ./code_*.deb'] },
          { text: 'Or with Snap:', cmds: ['sudo snap install --classic code'] },
          { text: 'Fedora: follow the RPM repository steps on [the VS Code Linux page](https://code.visualstudio.com/docs/setup/linux), then `sudo dnf install --refresh code`.' },
          { text: 'Using WSL? Install VS Code on Windows, not inside Ubuntu. Typing `code .` in Ubuntu opens the Windows app connected to WSL.' },
        ],
      },
    ],
    verify: { cmds: ['code --version'], expect: 'a version number like 1.x.x on the first line' },
    errors: [
      ['`code` is not recognized (Windows)', 'Restart the terminal. If it still fails, run the installer again with **Add to PATH** checked, or add `%LOCALAPPDATA%\\Programs\\Microsoft VS Code\\bin` to PATH.'],
      ['`code: command not found` (macOS)', 'Run the **Shell Command: Install \'code\'** step from the Command Palette, then open a new Terminal window.'],
      ['VS Code is slow on an old laptop', 'Open one folder at a time, disable extensions you do not use (Extensions panel), and close other apps. Or use a terminal agent and skip the editor.'],
      ['Linux: the app does not start on an old distro', 'VS Code needs Ubuntu 20.04 / Debian 10 or newer (glibc 2.28+). Upgrade the OS or use a terminal agent instead.'],
    ],
    next: 'github',
  },
  {
    slug: 'github',
    title: 'GitHub + gh',
    h1: 'Set up GitHub and the gh CLI',
    what: 'GitHub stores your projects online. The `gh` command logs you in from the terminal, and an SSH key lets git push without typing a password.',
    urdu: 'GitHub pe aap ka code online save hota ha. gh se terminal se login hota ha aur SSH key se baar baar password nahi dalna parta.',
    cost: 'Free account: unlimited public and private repositories and 2,000 CI/CD minutes a month (github.com/pricing, 2026-12-05). gh is free and open source.',
    time: '15 min',
    official: [
      ['GitHub Docs: Create an account', 'https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github'],
      ['GitHub: Pricing', 'https://github.com/pricing'],
      ['GitHub Docs: Mandatory 2FA', 'https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/about-mandatory-two-factor-authentication'],
      ['gh: Install on Windows', 'https://github.com/cli/cli/blob/trunk/docs/install_windows.md'],
      ['gh: Install on macOS', 'https://github.com/cli/cli/blob/trunk/docs/install_macos.md'],
      ['gh: Install on Linux', 'https://github.com/cli/cli/blob/trunk/docs/install_linux.md'],
      ['gh manual: gh auth login', 'https://cli.github.com/manual/gh_auth_login'],
      ['gh manual: gh ssh-key add', 'https://cli.github.com/manual/gh_ssh-key_add'],
      ['GitHub Docs: Generate an SSH key', 'https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent'],
      ['GitHub Docs: Test your SSH connection', 'https://docs.github.com/en/authentication/connecting-to-github-with-ssh/testing-your-ssh-connection'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Create a free account on github.com ([how](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github)). GitHub requires two-factor authentication (2FA) for accounts that contribute code, such as making releases; you get an email and 45 days to turn it on. Set it up early with an authenticator app (TOTP), the recommended method.' },
          { text: 'Install gh in PowerShell:', cmds: ['winget install --id GitHub.cli --source winget'] },
          { text: 'Open a **new** terminal window (a new tab is not enough), then log in. Choose **GitHub.com**, **SSH**, and say yes when it offers to create and upload an SSH key:', cmds: ['gh auth login'] },
          { text: 'Already have a key, or skipped that step? Make one and upload it yourself (press Enter to accept the default file):', cmds: ['ssh-keygen -t ed25519 -C "you@example.com"', 'gh ssh-key add $HOME\\.ssh\\id_ed25519.pub --title "My laptop"'] },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Create a free account on github.com ([how](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github)) and turn on 2FA with an authenticator app (required for contributors, see the Windows tab).' },
          { text: 'Install gh with Homebrew:', cmds: ['brew install gh'] },
          { text: 'Log in. Choose **GitHub.com**, **SSH**, and let it create and upload an SSH key:', cmds: ['gh auth login'] },
          { text: 'Or make and upload a key yourself:', cmds: ['ssh-keygen -t ed25519 -C "you@example.com"', 'gh ssh-key add ~/.ssh/id_ed25519.pub --title "My laptop"'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'Create a free account on github.com ([how](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github)) and turn on 2FA with an authenticator app.' },
          { text: 'Install gh from GitHub\'s official apt repository (one long command, copy it whole):', cmds: ['(type -p wget >/dev/null || (sudo apt update && sudo apt install wget -y)) && sudo mkdir -p -m 755 /etc/apt/keyrings && out=$(mktemp) && wget -nv -O$out https://cli.github.com/packages/githubcli-archive-keyring.gpg && cat $out | sudo tee /etc/apt/keyrings/githubcli-archive-keyring.gpg > /dev/null && sudo chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg && sudo mkdir -p -m 755 /etc/apt/sources.list.d && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null && sudo apt update && sudo apt install gh -y'] },
          { text: 'Fedora (DNF5):', cmds: ['sudo dnf install dnf5-plugins', 'sudo dnf config-manager addrepo --from-repofile=https://cli.github.com/packages/rpm/gh-cli.repo', 'sudo dnf install gh'] },
          { text: 'Log in. Choose **GitHub.com**, **SSH**, and let it create and upload an SSH key:', cmds: ['gh auth login'] },
          { text: 'Or make and upload a key yourself:', cmds: ['ssh-keygen -t ed25519 -C "you@example.com"', 'gh ssh-key add ~/.ssh/id_ed25519.pub --title "My laptop"'] },
        ],
      },
      {
        os: 'android',
        label: 'Android (Termux)',
        steps: [
          { text: 'gh in Termux is a community package, not maintained by the GitHub CLI team, but it works for login and repos:', cmds: ['pkg install gh openssh'] },
          { text: 'Log in. Choose **SSH** and let it create and upload a key:', cmds: ['gh auth login'] },
        ],
      },
    ],
    verify: { cmds: ['gh auth status', 'ssh -T git@github.com'], expect: 'gh says you are logged in; ssh prints "Hi USERNAME! You\'ve successfully authenticated, but GitHub does not provide shell access."' },
    errors: [
      ['`gh` is not recognized right after winget (Windows)', 'Open a new terminal window, not just a new tab.'],
      ['`ssh -T` asks "Are you sure you want to continue connecting (yes/no)?"', 'Normal the first time. Type `yes` and press Enter.'],
      ['`git@github.com: Permission denied (publickey)`', 'Your key is not on GitHub yet. Run `gh ssh-key add` with your `.pub` file (see above), then try `ssh -T git@github.com` again.'],
      ['`gh ssh-key add` says it needs the "admin:public_key" scope', 'Run `gh auth refresh -h github.com -s admin:public_key`, approve in the browser, then run the add command again.'],
      ['Locked out after the 2FA deadline', 'Sign in and finish 2FA setup to get access back. Save the recovery codes GitHub shows you somewhere safe.'],
    ],
    next: 'claude-code',
  },
  {
    slug: 'claude-code',
    title: 'Claude Code',
    h1: 'Install Claude Code',
    what: 'Claude Code is Anthropic\'s coding agent. It runs in your terminal, reads your project, runs commands and edits files for you.',
    urdu: 'Claude Code terminal mein chalne wala AI agent ha. Iske liye paid Claude plan ya API credits chahiye, free plan mein nahi milta.',
    cost: 'Needs a paid account: Claude Pro, Max, Ultra, Team or Enterprise, or a Console (API) account billed per use. The free claude.ai plan does not include Claude Code. Pro is $20/month, or $17/month billed yearly ($200); Max starts at $100/month (claude.com/pricing, 2026-12-05).',
    time: '10 min',
    official: [
      ['Claude Code docs: Setup', 'https://code.claude.com/docs/en/setup'],
      ['Claude Code docs: Troubleshoot installation', 'https://code.claude.com/docs/en/troubleshoot-install'],
      ['Claude: Pricing', 'https://claude.com/pricing'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Needs Windows 10 1809 or newer and 4 GB of RAM or more. Install [git](/install/git) first: Git for Windows gives Claude Code a Bash shell (without it, Claude Code uses PowerShell).' },
          { text: 'In **PowerShell** (your prompt starts with `PS`), no admin needed:', cmds: ['irm https://claude.ai/install.ps1 | iex'] },
          { text: 'Or in **CMD** (prompt without `PS`):', cmds: ['curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd'] },
          { text: 'Or with winget (does not auto-update; run `winget upgrade Anthropic.ClaudeCode` now and then):', cmds: ['winget install Anthropic.ClaudeCode'] },
          { text: 'Using WSL? Open Ubuntu and follow the Linux tab instead.' },
          { text: 'Open a new terminal in your project folder, start it, and log in through the browser:', cmds: ['claude'] },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Needs macOS 13 or newer and 4 GB of RAM or more. Run the native installer (it updates itself):', cmds: ['curl -fsSL https://claude.ai/install.sh | bash'] },
          { text: 'Or with Homebrew (does not auto-update; run `brew upgrade claude-code` now and then):', cmds: ['brew install --cask claude-code'] },
          { text: 'Open a new Terminal in your project folder, start it, and log in through the browser:', cmds: ['claude'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'Needs Ubuntu 20.04+ or Debian 10+ (WSL works too) and 4 GB of RAM or more. Run the native installer:', cmds: ['curl -fsSL https://claude.ai/install.sh | bash'] },
          { text: 'Prefer npm? It is still documented and needs [Node.js](/install/node) 22 or newer. Never use sudo with it:', cmds: ['npm install -g @anthropic-ai/claude-code@latest'] },
          { text: 'Open a new terminal in your project folder, start it, and log in through the browser:', cmds: ['claude'] },
        ],
      },
    ],
    verify: { cmds: ['claude --version', 'claude doctor'], expect: 'a version like 2.1.x (Claude Code), then a health report with no errors' },
    errors: [
      ['`claude: command not found` or not recognized after installing', 'Open a new terminal window. If it still fails, the install folder is not on PATH yet; follow [Fix your PATH](https://code.claude.com/docs/en/troubleshoot-install).'],
      ['`\'irm\' is not recognized as an internal or external command`', 'You are in CMD, not PowerShell. Use the CMD command, or open PowerShell.'],
      ['`The token \'&&\' is not a valid statement separator`', 'You are in PowerShell, not CMD. Use the PowerShell command.'],
      ['`syntax error near unexpected token \'<\'` or a 403 during install', 'The download was blocked or redirected (often a network or region issue). See [Troubleshoot installation](https://code.claude.com/docs/en/troubleshoot-install) for other install methods. Claude Code works only in Anthropic supported countries.'],
      ['Login works but says your plan does not include Claude Code', 'The free plan has no Claude Code. Upgrade to Pro or higher, or log in with a Console account that has API credits.'],
    ],
    next: 'codex',
  },
  {
    slug: 'codex',
    title: 'Codex CLI',
    h1: 'Install Codex CLI',
    what: 'Codex CLI is OpenAI\'s coding agent for the terminal. It reads your project, runs commands and makes changes you approve.',
    urdu: 'Codex OpenAI ka terminal agent ha. ChatGPT account se login hota ha, free plan pe bhi kuch limit ke saath chal jata ha.',
    cost: 'Included with ChatGPT plans, Free included: Free $0, Go $8/month, Plus $20/month, Pro from $100/month, Business $20/user/month billed yearly. Usage limits differ by plan. With an API key instead, you pay standard API rates (Codex pricing page, 2026-12-05).',
    time: '10 min',
    official: [
      ['Codex docs: CLI', 'https://developers.openai.com/codex/cli'],
      ['Codex docs: Pricing', 'https://developers.openai.com/codex/pricing'],
      ['Codex docs: Sign in', 'https://developers.openai.com/codex/auth'],
      ['Codex docs: Windows', 'https://developers.openai.com/codex/windows'],
      ['Codex docs: WSL', 'https://developers.openai.com/codex/windows/wsl'],
      ['github.com/openai/codex', 'https://github.com/openai/codex'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Codex runs natively on Windows with its own Windows sandbox. In PowerShell:', cmds: ['powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"'] },
          { text: 'Or, if you have [Node.js](/install/node):', cmds: ['npm install -g @openai/codex'] },
          { text: 'Prefer Linux tools? Use WSL 2 (WSL 1 is no longer supported) and follow the Linux tab inside Ubuntu.' },
          { text: 'Open a new terminal in your project folder and start it. Pick **Sign in with ChatGPT**:', cmds: ['codex'] },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Run the official installer:', cmds: ['curl -fsSL https://chatgpt.com/codex/install.sh | sh'] },
          { text: 'Or with Homebrew:', cmds: ['brew install --cask codex'] },
          { text: 'Or with npm:', cmds: ['npm install -g @openai/codex'] },
          { text: 'Start it in your project folder and pick **Sign in with ChatGPT**:', cmds: ['codex'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'Run the official installer (Ubuntu, Debian, Fedora, WSL 2):', cmds: ['curl -fsSL https://chatgpt.com/codex/install.sh | sh'] },
          { text: 'Or with npm:', cmds: ['npm install -g @openai/codex'] },
          { text: 'Start it in your project folder and pick **Sign in with ChatGPT**:', cmds: ['codex'] },
          { text: 'No browser on this machine (a server, or a remote login)? Turn on device code login in your ChatGPT security settings first, then:', cmds: ['codex login --device-auth'] },
        ],
      },
    ],
    verify: { cmds: ['codex --version'], expect: 'codex-cli 0.x.x (npm had 0.174.0 on 2026-12-05)' },
    errors: [
      ['`codex: command not found` or not recognized', 'Open a new terminal window so it picks up the new PATH.'],
      ['`npm install -g` fails with EACCES', 'Do not use sudo. Use the official installer above, or install Node with nvm/fnm (see the [Node.js guide](/install/node)).'],
      ['Login page does not come back to the terminal (remote machine or WSL)', 'Use `codex login --device-auth` after turning on device code login in ChatGPT settings.'],
      ['You hit a usage limit', 'Each ChatGPT plan has its own limit. Wait for it to reset, upgrade, or sign in with an API key (`printenv OPENAI_API_KEY | codex login --with-api-key`), billed at API rates.'],
      ['Codex fails inside WSL 1', 'WSL 1 support ended with Codex 0.115. Upgrade the distro: `wsl --set-version Ubuntu 2`.'],
    ],
    next: 'cursor',
  },
  {
    slug: 'cursor',
    title: 'Cursor (Grok Build)',
    h1: 'Install Cursor (now Grok Build)',
    what: 'Cursor is a code editor with an AI agent built in. On 2026-11-30 it was renamed Grok Build; the desktop app is the same, and downloads still come from cursor.com.',
    urdu: 'Cursor ab Grok Build kehlata ha, app wohi ha. Free plan mein agent requests limited hein, zyada kaam ke liye paid plan lena parta ha.',
    cost: 'Free plan with limited agent requests (no exact number published). Paid plans start with Plus at $8/month, which includes the Grok Build agent; third-party models are billed separately (grok.com/pricing, where cursor.com/pricing now redirects, 2026-12-05). Check the current price on [grok.com/pricing](https://grok.com/pricing).',
    time: '10 min',
    official: [
      ['cursor.com: Downloads', 'https://cursor.com/downloads'],
      ['Grok Build docs: Get started', 'https://docs.grok.com/build/agents-window/get-started/quickstart'],
      ['Announcement: Cursor is now Grok Build', 'https://grok.com/news/cursor-is-now-grok-build'],
      ['Pricing (grok.com)', 'https://grok.com/pricing'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'Needs Windows 10 or newer. On [cursor.com/downloads](https://cursor.com/downloads) pick **Windows (x64) (User)** (no admin needed), or **(ARM64)** on ARM laptops. Run it and click through.' },
          { text: 'Open the app, sign in, and open your project folder.' },
          { text: 'It is a full editor like VS Code, so on 4 GB of RAM close your browser while you use it.' },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'Needs macOS 12 or newer. Download **Mac Universal** from [cursor.com/downloads](https://cursor.com/downloads), open the `.dmg` and drag the app into Applications.' },
          { text: 'Or with Homebrew (the cask was renamed):', cmds: ['brew install --cask grok-build-app'] },
          { text: 'Open the app, sign in, and open your project folder.' },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'The docs prefer the apt repository (desktop icon, automatic updates). Add the key and repository, then install:', cmds: ['curl -fsSL https://downloads.cursor.com/keys/anysphere.asc | gpg --dearmor | sudo tee /etc/apt/keyrings/cursor.gpg > /dev/null', 'echo "deb [arch=amd64,arm64 signed-by=/etc/apt/keyrings/cursor.gpg] https://downloads.cursor.com/aptrepo stable main" | sudo tee /etc/apt/sources.list.d/cursor.list > /dev/null', 'sudo apt update', 'sudo apt install cursor'] },
          { text: 'Or the portable AppImage: download **Linux AppImage (x64)** from [cursor.com/downloads](https://cursor.com/downloads), then in your Downloads folder:', cmds: ['chmod +x Cursor-*.AppImage', './Cursor-*.AppImage'] },
          { text: 'Fedora: the docs add a `cursor.repo` file and then `sudo dnf install cursor`; follow [the Get started page](https://docs.grok.com/build/agents-window/get-started/quickstart).' },
        ],
      },
    ],
    verify: { cmds: [], expect: 'The app opens, you can sign in, and the agent panel answers a first question about your project.' },
    errors: [
      ['`/etc/apt/keyrings/cursor.gpg: No such file or directory`', 'Older Ubuntu has no keyrings folder. Create it with `sudo install -d -m 0755 /etc/apt/keyrings`, then repeat the key command.'],
      ['AppImage does nothing when double-clicked', 'Make it executable first (`chmod +x`). Some distros also need FUSE for AppImages; the apt package avoids this.'],
      ['"Limited agent requests" used up on the Free plan', 'Wait for the limit to reset or move to a paid plan. A terminal agent like [Codex](/install/codex) is an option on a free ChatGPT account.'],
      ['Very slow on a low-end PC', 'Close other apps and browser tabs, open one folder at a time, or use a terminal agent instead of a full editor.'],
    ],
    next: 'logicpacks',
  },
  {
    slug: 'logicpacks',
    title: 'LogicPacks',
    h1: 'Install LogicPacks',
    what: 'LogicPacks gives your agent tested packs (spec + code + checks) and keeps your API keys in a local vault that programs can use without seeing them.',
    urdu: 'LogicPacks free ha, account ki zaroorat nahi. uv install ho toh ek command se chal jata ha.',
    cost: 'Free. No account, licence or API key needed.',
    time: '5 min',
    official: [
      ['LogicPacks: Set up', 'https://logicpacks.io/setup.md'],
      ['logicpacks on PyPI', 'https://pypi.org/project/logicpacks/'],
      ['uv docs: Using tools (uvx)', 'https://docs.astral.sh/uv/guides/tools/'],
    ],
    platforms: [
      {
        os: 'windows',
        label: 'Windows',
        steps: [
          { text: 'You need [uv](/install/python-uv) first. Try LogicPacks without installing anything:', cmds: ['uvx logicpacks@latest --version'] },
          { text: 'Install it for good (no admin). It goes to `%USERPROFILE%\\.logicpacks\\bin`, checks the download\'s SHA-256, and brings its own Python only if you have none:', cmds: ['irm https://logicpacks.io/lp.ps1 | iex'] },
          { text: 'Or install it with uv:', cmds: ['uv tool install logicpacks'] },
          { text: 'Open a new terminal and check the install. In Windows PowerShell 5.1, `lp` means Out-Printer, so use `logicpacks`:', cmds: ['logicpacks doctor'] },
          { text: 'Optional: connect your agent. Swap `claude` for `codex`, `cursor`, `opencode` or `gemini`:', cmds: ['logicpacks mcp install claude --apply'] },
        ],
      },
      {
        os: 'macos',
        label: 'macOS',
        steps: [
          { text: 'You need [uv](/install/python-uv) first. Try LogicPacks without installing anything:', cmds: ['uvx logicpacks@latest --version'] },
          { text: 'Install it for good (no sudo). It goes to `~/.logicpacks/bin` and checks the download\'s SHA-256:', cmds: ['curl -fsSL https://logicpacks.io/lp.sh | sh'] },
          { text: 'Or install it with uv:', cmds: ['uv tool install logicpacks'] },
          { text: 'Open a new Terminal and check the install. macOS has a printer command `/usr/bin/lp`, so use `logicpacks`:', cmds: ['logicpacks doctor'] },
          { text: 'Optional: connect your agent. Swap `claude` for `codex`, `cursor`, `opencode` or `gemini`:', cmds: ['logicpacks mcp install claude --apply'] },
        ],
      },
      {
        os: 'linux',
        label: 'Linux (Ubuntu/Debian)',
        steps: [
          { text: 'You need [uv](/install/python-uv) first. Try LogicPacks without installing anything:', cmds: ['uvx logicpacks@latest --version'] },
          { text: 'Install it for good (no sudo). It goes to `~/.logicpacks/bin` and checks the download\'s SHA-256:', cmds: ['curl -fsSL https://logicpacks.io/lp.sh | sh'] },
          { text: 'Or install it with uv:', cmds: ['uv tool install logicpacks'] },
          { text: 'Open a new terminal and check the install. Linux has a printer command `/usr/bin/lp`, so use `logicpacks`:', cmds: ['logicpacks doctor'] },
          { text: 'Optional: connect your agent. Swap `claude` for `codex`, `cursor`, `opencode` or `gemini`:', cmds: ['logicpacks mcp install claude --apply'] },
        ],
      },
    ],
    verify: { cmds: ['logicpacks --version', 'logicpacks doctor'], expect: 'lp 1.x (1.0.21 on 2026-12-05), then `python`, `lp`, `home` and `vault` marked ok; lines marked `--` are optional' },
    errors: [
      ['`lp --version` prints something that is not `lp 1.x`', 'That is the system printer command. Use `logicpacks` instead, or open a new terminal so `~/.logicpacks/bin` comes first on PATH.'],
      ['`uvx: command not found`', 'Install uv first ([Python + uv guide](/install/python-uv)), then open a new terminal.'],
      ['`logicpacks: command not found` after `uv tool install`', 'Run `uv tool update-shell`, then open a new terminal.'],
      ['Windows PowerShell: `lp` sends text to the printer', 'In PowerShell 5.1 `lp` is an alias for Out-Printer. Type `logicpacks` (or `lp.cmd`).'],
    ],
    next: null,
  },
];

export const guidePath = (g) => `/install/${g.slug}`;
export const guideBySlug = (slug) => GUIDES.find((g) => g.slug === slug) ?? null;
